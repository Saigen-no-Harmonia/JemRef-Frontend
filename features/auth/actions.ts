'use server'
import { unstable_rethrow } from 'next/navigation'
import { setIDTokenCookie, clearIDTokenCookie } from '@/lib/auth/session'
import { getPolicy } from '@/lib/api/policies'
import { createUser, deleteUser, loginUser, updateUserAgreements } from '@/lib/api/users'
import type { AgreementPolicyInput } from '@/types/users'

export type RegisterFailure = { ok: false, reason: 'registration_failed' }
export type LoginFailure = { ok: false, reason: 'login_failed' }
export type WithdrawFailure = { ok: false, reason: 'withdraw_failed' }
export type AgreementFailure = { ok: false, reason: 'agreement_failed' }

export async function loginAction(IDToken: string): Promise<{ ok: true } | LoginFailure> {
  await setIDTokenCookie(IDToken)
  try {
    await loginUser()
  } catch (error) {
    unstable_rethrow(error)
    console.error('loginAction error', error)
    await clearIDTokenCookie()
    return { ok: false, reason: 'login_failed' }
  }
  return { ok: true }
}

export async function agreeToPoliciesAction(policies: AgreementPolicyInput[]): Promise<{ ok: true } | AgreementFailure> {
  try {
    await updateUserAgreements({ policies })
  } catch (error) {
    unstable_rethrow(error)
    console.error('agreeToPoliciesAction error', error)
    return { ok: false, reason: 'agreement_failed' }
  }
  return { ok: true }
}

export async function registerAction(IDToken: string): Promise<{ ok: true } | RegisterFailure> {
  await setIDTokenCookie(IDToken)
  try {
    const [terms, privacyPolicy] = await Promise.all([
      getPolicy('terms'),
      getPolicy('privacy_policy'),
    ])
    await createUser({
      termsAgreedVersion: terms.latestVersion,
      privacyPolicyAgreedVersion: privacyPolicy.latestVersion,
    })
  } catch (error) {
    unstable_rethrow(error)
    console.error('registerAction error', error)
    await clearIDTokenCookie()
    return { ok: false, reason: 'registration_failed' }
  }
  return { ok: true }
}

export async function logoutAction() {
  await clearIDTokenCookie()
}

export async function withdrawAction(): Promise<{ ok: true } | WithdrawFailure> {
  try {
    await deleteUser()
  } catch (error) {
    unstable_rethrow(error)
    console.error('withdrawAction error', error)
    return { ok: false, reason: 'withdraw_failed' }
  }
  await clearIDTokenCookie()
  return { ok: true }
}
