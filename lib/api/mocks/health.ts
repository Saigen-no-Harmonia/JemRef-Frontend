import 'server-only'
import type { MockRoute } from './index'

// MARK: - ルート
export const healthMockRoutes: MockRoute[] = [
  { method: 'GET', path: '/health', handler: () => undefined },
]
