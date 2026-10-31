import 'server-only'
import type { z } from 'zod'
import type { UserAgreementSchema, UserSchema } from '../users'
import type { MockRoute } from './index'
import { mockPolicies } from './policies'

type UserWire = z.input<typeof UserSchema>
type UserAgreementWire = z.input<typeof UserAgreementSchema>

// MARK: - データ
/** モックのログインユーザの公開用ユーザID（26文字固定ULID） */
export const MOCK_USER_ID = '001JSUFP94SNN0000000000000'

const mockUser: UserWire = { user_id: MOCK_USER_ID }

function buildAgreements(): UserAgreementWire[] {
  return mockPolicies.map((policy) => ({
    policy_type: policy.policy_type,
    label: policy.label,
    agreed_version: policy.latest_version,
    latest_version: policy.latest_version,
    status: 'agreed',
  }))
}

// MARK: - ルート
export const userMockRoutes: MockRoute[] = [
  { method: 'POST', path: '/join', handler: () => mockUser },
  { method: 'PUT', path: '/users/login', handler: () => mockUser },
  { method: 'DELETE', path: '/users', handler: () => undefined },
  { method: 'GET', path: '/users/agreements', handler: () => ({ agreements: buildAgreements() }) },
  { method: 'PUT', path: '/users/agreements', handler: () => undefined },
]
