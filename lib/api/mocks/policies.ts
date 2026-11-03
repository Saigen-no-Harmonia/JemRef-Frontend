import 'server-only'
import type { z } from 'zod'
import { APIError } from '../errors'
import type { PolicySchema } from '../policies'
import type { MockRoute } from './index'

type PolicyWire = z.input<typeof PolicySchema>

// MARK: - データ
export const mockPolicies: PolicyWire[] = [
  {
    policy_type: 'terms',
    label: '利用規約',
    latest_version: '1.2',
    effective_date: '2026-09-30',
    content: Array.from({ length: 30 }, (_, index) =>
      `第${index + 1}条（モック）\nこれはモックの規約本文です。長い規約でダイアログ内がスクロールすることを確認するための文章です。`
    ).join('\n\n'),
  },
  {
    policy_type: 'privacy_policy',
    label: 'プライバシーポリシー',
    latest_version: '1.4',
    effective_date: '2026-09-30',
    content: Array.from({ length: 30 }, (_, index) =>
      `${index + 1}. モック\nこれはモックのプライバシーポリシー本文です。長い本文でダイアログ内がスクロールすることを確認するための文章です。`
    ).join('\n\n'),
  },
]

// MARK: - ルート
export const policyMockRoutes: MockRoute[] = [
  {
    method: 'GET',
    path: '/policies/:policy_type',
    handler: ({ pathParameters }) => {
      const policy = mockPolicies.find((item) => item.policy_type === pathParameters.policy_type)
      if (!policy) throw new APIError(404, 'not_found', '規約が見つかりません')
      return policy
    },
  },
]
