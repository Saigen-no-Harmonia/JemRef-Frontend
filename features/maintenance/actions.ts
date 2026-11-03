'use server'
import { getHealthStatus, type HealthStatus } from '@/lib/api/health'

// ネットワークエラーなども復帰していないものとして扱い、ポーリングを続けさせる。
export async function checkHealthAction(): Promise<HealthStatus> {
  try {
    return await getHealthStatus()
  } catch (error) {
    console.error('checkHealthAction error', error)
    return 'maintenance'
  }
}
