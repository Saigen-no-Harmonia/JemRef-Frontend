import 'server-only'
import { z } from 'zod'
import type { UserAgreementSchema, UserSchema } from '../users'
import type { MockRoute } from './index'
import { mockPolicies } from './policies'

type UserWire = z.input<typeof UserSchema>
type UserAgreementWire = z.input<typeof UserAgreementSchema>

// MARK: - データ
export const MOCK_USER_ID = '001JSUFP94SNN0000000000000'

const mockUser: UserWire = { user_id: MOCK_USER_ID }

const mockReagreedPolicyTypes = new Set<string>()

const UpdateAgreementsBodySchema = z.object({
  policies: z.array(z.object({ policy_type: z.string() })),
})

function buildAgreements(): UserAgreementWire[] {
  return mockPolicies.map((policy) => {
    const requiresReagreement =
      process.env.API_MOCK_REAGREEMENT === 'true' && !mockReagreedPolicyTypes.has(policy.policy_type)
    return {
      policy_type: policy.policy_type,
      label: policy.label,
      agreed_version: requiresReagreement ? '1.0' : policy.latest_version,
      latest_version: policy.latest_version,
      status: requiresReagreement ? 'update_required' : 'agreed',
    }
  })
}

// MARK: - ルート
export const userMockRoutes: MockRoute[] = [
  { method: 'POST', path: '/join', handler: () => mockUser },
  { method: 'PUT', path: '/users/login', handler: () => mockUser },
  { method: 'DELETE', path: '/users', handler: () => undefined },
  { method: 'GET', path: '/users/agreements', handler: () => ({ agreements: buildAgreements() }) },
  {
    method: 'PUT',
    path: '/users/agreements',
    handler: ({ body }) => {
      const { policies } = UpdateAgreementsBodySchema.parse(body)
      for (const policy of policies) mockReagreedPolicyTypes.add(policy.policy_type)
      return undefined
    },
  },
]
