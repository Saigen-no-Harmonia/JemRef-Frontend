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
    content: '第1条（目的）\n本規約は、JemRef の利用条件を定めるものです。\n\n第2条（モック）\nこれはモックの規約本文です。',
  },
  {
    policy_type: 'privacy_policy',
    label: 'プライバシーポリシー',
    latest_version: '1.4',
    effective_date: '2026-09-30',
    content: '1. 取得する情報\nGoogle アカウントのメールアドレス等を取得します。\n\n2. モック\nこれはモックのプライバシーポリシー本文です。',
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
