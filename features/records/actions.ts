'use server'
import { redirect } from 'next/navigation'
import { createRecord } from '@/lib/api/records'
import { APIError } from '@/lib/api/errors'
import { parseRecordFormData, type FieldErrors } from './formData'

export type CreateRecordFailure =
  | { ok: false; reason: 'invalid'; fieldErrors: FieldErrors }
  | { ok: false; reason: 'create_failed' }

// 成功時は登録した書誌情報の詳細へ redirect するので、戻り値は失敗のときだけ
export async function createRecordAction(formData: FormData): Promise<CreateRecordFailure> {
  const parsed = parseRecordFormData(formData)
  if (!parsed.ok) return { ok: false, reason: 'invalid', fieldErrors: parsed.fieldErrors }

  let recordID: string
  try {
    ({ recordID } = await createRecord(parsed.input))
  } catch (error) {
    // SessionExpiredError などはそのまま投げて (app)/error.tsx に任せる
    if (!(error instanceof APIError)) throw error
    console.error('createRecordAction error', error)
    return { ok: false, reason: 'create_failed' }
  }

  // redirect は例外を投げて動くので try の外で呼ぶ
  redirect(`/records/${encodeURIComponent(recordID)}`)
}
