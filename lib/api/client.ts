import 'server-only'
import type { z } from 'zod'
import { getIDToken } from '@/lib/auth/session'
import { SessionExpiredError, APIError } from './errors'
import { ErrorResponseSchema } from './common'
import { resolveMock } from './mocks'

// MARK: - fetch ラッパー（認証ヘッダ付与・403 検知）
export async function fetchAPI(path: string, init: RequestInit = {}): Promise<Response> {
  const token = await getIDToken()
  const headers = new Headers(init.headers)
  if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)

  const response = await fetch(`${process.env.API_BASE_URL}${path}`, {
    ...init,
    headers,
    cache: 'no-store'
  })

  if (response.status === 403) {
    throw new SessionExpiredError()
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
    const json = resolveMock(init.method ?? 'GET', path, init.body)
    if (!schema) return
    return schema.parse(json)
  }

  const response = await fetchAPI(path, init)

  if (!response.ok) {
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
