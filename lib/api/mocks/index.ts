import 'server-only'
import { APIError } from '../errors'
import { healthMockRoutes } from './health'
import { policyMockRoutes } from './policies'
import { recordMockRoutes } from './records'
import { userMockRoutes } from './users'

// API 疎通前の開発用モック。API_MOCK=true のとき requestAPI から呼ばれる。
// レスポンスは wire 形式（snake_case）で返し、本物と同じく Zod スキーマを通す。

// MARK: - 型
/**
 * モックハンドラが受け取るリクエスト情報。
 * @property pathParameters - パスパラメータ（'/records/:id' の id など）
 * @property searchParams - クエリパラメータ
 * @property body - JSON をパースしたリクエストボディ
 */
export type MockRequest = {
  pathParameters: Record<string, string>
  searchParams: URLSearchParams
  body: unknown
}

/**
 * モックの 1 ルート。
 * @property method - HTTP メソッド
 * @property path - パスのパターン（'/records/:id' のように : でパラメータを表す）
 * @property handler - wire 形式のレスポンスを返す関数。エラーは APIError を throw する
 */
export type MockRoute = {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE'
  path: string
  handler: (request: MockRequest) => unknown
}

// MARK: - ルーティング
const routes: MockRoute[] = [
  ...healthMockRoutes,
  ...policyMockRoutes,
  ...userMockRoutes,
  ...recordMockRoutes,
]

function matchPath(pattern: string, pathname: string): Record<string, string> | null {
  const patternSegments = pattern.split('/')
  const pathSegments = pathname.split('/')
  if (patternSegments.length !== pathSegments.length) return null

  const pathParameters: Record<string, string> = {}
  for (const [index, patternSegment] of patternSegments.entries()) {
    const pathSegment = pathSegments[index]
    if (patternSegment.startsWith(':')) {
      pathParameters[patternSegment.slice(1)] = decodeURIComponent(pathSegment)
    } else if (patternSegment !== pathSegment) {
      return null
    }
  }
  return pathParameters
}

/**
 * メソッドとパスに対応するモックレスポンスを返す。
 * @param method - HTTP メソッド
 * @param path - クエリ文字列を含むパス
 * @param body - fetch に渡すリクエストボディ（JSON 文字列）
 * @returns wire 形式のレスポンス。ボディのない API は undefined
 */
export function resolveMock(method: string, path: string, body: RequestInit['body']): unknown {
  const url = new URL(path, 'http://mock.local')
  const parsedBody = typeof body === 'string' ? JSON.parse(body) : undefined

  for (const route of routes) {
    if (route.method !== method) continue
    const pathParameters = matchPath(route.path, url.pathname)
    if (!pathParameters) continue
    return route.handler({ pathParameters, searchParams: url.searchParams, body: parsedBody })
  }

  throw new APIError(404, 'mock_not_found', `モック未定義: ${method} ${url.pathname}`)
}
