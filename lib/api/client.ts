import 'server-only'
import type { z } from 'zod'
import { redirect } from 'next/navigation'
import { getIDToken } from '@/lib/auth/session'
import { SessionExpiredError, APIError, MAINTENANCE_PATH, INVALID_ID_TOKEN_CODE } from './errors'
import { ErrorResponseSchema } from './common'
import { resolveMock } from './mocks'

// MARK: - 接続設定
const API_VERSION_PATH = '/api/v0'
const API_KEY_HEADER = 'X-API-Key'

function requireEnvironmentVariable(name: 'API_BASE_URL' | 'API_KEY'): string {
  const value = process.env[name]
  if (!value) throw new Error(`環境変数 ${name} が設定されていません`)
  return value
}

// MARK: - fetch ラッパー（認証ヘッダ付与・401 検知）
export async function fetchAPI(path: string, init: RequestInit = {}): Promise<Response> {
  const baseURL = requireEnvironmentVariable('API_BASE_URL')
  const apiKey = requireEnvironmentVariable('API_KEY')
  const token = await getIDToken()
  const headers = new Headers(init.headers)
  if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
  headers.set(API_KEY_HEADER, apiKey)
  if (token && !headers.has('Authorization')) headers.set('Authorization', `Bearer ${token}`)

  const response = await fetch(`${baseURL.replace(/\/+$/, '')}${API_VERSION_PATH}${path}`, {
    ...init,
    headers,
    cache: 'no-store'
  })

  if (response.status === 401) {
    // 呼び出し元（requestAPI）でもボディを読むので clone してから読む
    const body = await response.clone().json().catch(() => null)
    const parsed = ErrorResponseSchema.safeParse(body)
    if (parsed.success && parsed.data.code === INVALID_ID_TOKEN_CODE) {
      throw new SessionExpiredError()
    }
  }

  return response
}

// MARK: - リクエスト（エラー変換・スキーマ検証・モック切り替え）
export async function requestAPI<TSchema extends z.ZodTypeAny>(
  path: string,
  init: RequestInit,
  schema: TSchema
): Promise<z.output<TSchema>>
export async function requestAPI(path: string, init?: RequestInit): Promise<void>
export async function requestAPI<TSchema extends z.ZodTypeAny>(
  path: string,
  init: RequestInit = {},
  schema?: TSchema
): Promise<z.output<TSchema> | void> {
  if (process.env.API_MOCK === 'true') {
    if (process.env.API_MOCK_MAINTENANCE === 'true') redirect(MAINTENANCE_PATH)
    const json = resolveMock(init.method ?? 'GET', path, init.body)
    if (!schema) return
    return schema.parse(json)
  }

  const response = await fetchAPI(path, init)

  if (!response.ok) {
    // メンテナンス中。error boundary ではなく専用画面へ遷移させる
    if (response.status === 503) redirect(MAINTENANCE_PATH)

    const body = await response.json().catch(() => null)
    const parsed = ErrorResponseSchema.safeParse(body)
    const code = parsed.success ? (parsed.data.code ?? 'unknown') : 'unknown'
    const message = parsed.success
      ? (parsed.data.message ?? response.statusText)
      : response.statusText
    throw new APIError(response.status, code, message)
  }

  if (!schema) return

  const json = await response.json()
  return schema.parse(json)
}
