import 'server-only'
import { requestAPI } from './client'

// MARK: - API
export async function getHealth() {
  return requestAPI('/health', { method: 'GET' })
}
