'use server'
import { redirect } from 'next/navigation'
import { createRecord, deleteRecord, updateRecord } from '@/lib/api/records'
import { APIError } from '@/lib/api/errors'
import { parseRecordFormData, type FieldErrors } from './formData'

export type RecordFormFailure =
  | { ok: false; reason: 'invalid'; fieldErrors: FieldErrors }
  | { ok: false; reason: 'save_failed' }

export type DeleteRecordFailure = { ok: false; reason: 'delete_failed' }

// どの action も成功時は redirect するので、戻り値は失敗のときだけ。
// SessionExpiredError などの APIError 以外はそのまま投げて (app)/error.tsx に任せる。
// redirect は例外を投げて動くので try の外で呼ぶ。

export async function createRecordAction(formData: FormData): Promise<RecordFormFailure> {
  const parsed = parseRecordFormData(formData)
  if (!parsed.ok) return { ok: false, reason: 'invalid', fieldErrors: parsed.fieldErrors }

  let recordID: string
  try {
    ({ recordID } = await createRecord(parsed.input))
  } catch (error) {
    if (!(error instanceof APIError)) throw error
    console.error('createRecordAction error', error)
    return { ok: false, reason: 'save_failed' }
  }

  redirect(`/records/${encodeURIComponent(recordID)}`)
}

export async function updateRecordAction(recordID: string, formData: FormData): Promise<RecordFormFailure> {
  const parsed = parseRecordFormData(formData)
  if (!parsed.ok) return { ok: false, reason: 'invalid', fieldErrors: parsed.fieldErrors }

  try {
    await updateRecord(recordID, parsed.input)
  } catch (error) {
    if (!(error instanceof APIError)) throw error
    console.error('updateRecordAction error', error)
    return { ok: false, reason: 'save_failed' }
  }

  redirect(`/records/${encodeURIComponent(recordID)}`)
}

export async function deleteRecordAction(recordID: string): Promise<DeleteRecordFailure> {
  try {
    await deleteRecord(recordID)
  } catch (error) {
    if (!(error instanceof APIError)) throw error
    console.error('deleteRecordAction error', error)
    return { ok: false, reason: 'delete_failed' }
  }

  redirect('/records')
}
