import 'server-only'
import { z } from 'zod'
import { requestAPI } from './client'
import { POLICY_TYPES, type Policy, type PolicyType } from '@/types/policies'

// MARK: - スキーマ
export const PolicyTypeSchema = z.enum(POLICY_TYPES)

export const PolicySchema = z
  .object({
    content: z.string(),
    effective_date: z.string(),
    label: z.string(),
    latest_version: z.string(),
    policy_type: PolicyTypeSchema,
  })
  .transform((raw): Policy => ({
    content: raw.content,
    effectiveDate: raw.effective_date,
    label: raw.label,
    latestVersion: raw.latest_version,
    policyType: raw.policy_type,
  }))

// MARK: - API
export async function getPolicy(policyType: PolicyType) {
  return requestAPI(`/policies/${encodeURIComponent(policyType)}`, { method: 'GET' }, PolicySchema)
}
