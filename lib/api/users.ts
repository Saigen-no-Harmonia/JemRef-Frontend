import 'server-only'
import { z } from 'zod'
import { requestAPI } from './client'
import { nullishToUndefined } from './common'
import {
  POLICY_AGREEMENT_STATUSES,
  type CreateUserInput,
  type UpdateUserAgreementsInput,
  type User,
  type UserAgreement,
} from '@/types/users'

// MARK: - 列挙値スキーマ
export const PolicyAgreementStatusSchema = z.enum(POLICY_AGREEMENT_STATUSES)

// MARK: - Model スキーマ
export const UserSchema = z
  .object({
    user_id: z.string(),
  })
  .transform((raw): User => ({
    userID: raw.user_id,
  }))

export const UserAgreementSchema = z
  .object({
    agreed_version: z.string(),
    label: z.string(),
    latest_version: z.string(),
    policy_type: z.string(),
    status: PolicyAgreementStatusSchema,
  })
  .transform((raw): UserAgreement => ({
    agreedVersion: raw.agreed_version,
    label: raw.label,
    latestVersion: raw.latest_version,
    policyType: raw.policy_type,
    status: raw.status,
  }))

// MARK: - レスポンススキーマ
export const UserAgreementsResponseSchema = z
  .object({
    agreements: nullishToUndefined(z.array(UserAgreementSchema)),
  })
  .transform((raw): UserAgreement[] => raw.agreements ?? [])

// MARK: - リクエスト変換（ドメイン → wire）
function toCreateUserPayload(input: CreateUserInput) {
  return {
    privacy_policy_agreed_version: input.privacyPolicyAgreedVersion,
    terms_agreed_version: input.termsAgreedVersion,
  }
}

function toUpdateAgreementsPayload(input: UpdateUserAgreementsInput) {
  return {
    policies: input.policies.map((policy) => ({
      policy_type: policy.policyType,
      version: policy.version,
    })),
  }
}

// MARK: - API
export async function createUser(input: CreateUserInput) {
  return requestAPI(
    '/join',
    { method: 'POST', body: JSON.stringify(toCreateUserPayload(input)) },
    UserSchema
  )
}

// 対象ユーザは Backend が ID トークンから特定し、Firebase ユーザも Admin SDK で削除する。
// Admin SDK には requires-recent-login の確認がないため、再認証直後のトークンを送り Backend に auth_time を確認させる
export async function deleteUser(reauthenticatedIDToken: string) {
  return requestAPI('/users', {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${reauthenticatedIDToken}` },
  })
}

export async function loginUser() {
  return requestAPI('/users/login', { method: 'PUT' }, UserSchema)
}

export async function getUserAgreements() {
  return requestAPI('/users/agreements', { method: 'GET' }, UserAgreementsResponseSchema)
}

export async function updateUserAgreements(input: UpdateUserAgreementsInput) {
  return requestAPI(
    '/users/agreements',
    { method: 'PUT', body: JSON.stringify(toUpdateAgreementsPayload(input)) }
  )
}
