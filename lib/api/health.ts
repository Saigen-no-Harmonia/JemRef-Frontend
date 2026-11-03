import 'server-only'
import { fetchAPI } from './client'

// MARK: - 型
export type HealthStatus = 'ok' | 'maintenance'

// MARK: - API
// requestAPI は 503 で /maintenance に redirect するため、fetchAPI で素の status を見る。
// 503 以外の異常も「まだ復帰していない」とみなして 'maintenance' を返す。
export async function getHealthStatus(): Promise<HealthStatus> {
  if (process.env.API_MOCK === 'true') {
    return process.env.API_MOCK_MAINTENANCE === 'true' ? 'maintenance' : 'ok'
  }
  const response = await fetchAPI('/health', { method: 'GET' })
  return response.ok ? 'ok' : 'maintenance'
}
