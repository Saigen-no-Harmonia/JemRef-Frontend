'use server'
import { createRecord, deleteRecord, updateRecord } from '@/lib/api/records'
import { APIError } from '@/lib/api/errors'
import { parseRecordFormData, type FieldErrors } from './formData'

export type RecordFormResult =
  | { ok: true; recordID: string }
  | { ok: false; reason: 'invalid'; fieldErrors: FieldErrors }
  | { ok: false; reason: 'save_failed' }

export type DeleteRecordResult = { ok: true } | { ok: false; reason: 'delete_failed' }

// 成功のトーストを出せるよう、成功時も redirect せず結果を返して遷移は Client 側に任せる。
// SessionExpiredError などの APIError 以外はそのまま投げて (app)/error.tsx に任せる。

export async function createRecordAction(formData: FormData): Promise<RecordFormResult> {
  const parsed = parseRecordFormData(formData)
  if (!parsed.ok) return { ok: false, reason: 'invalid', fieldErrors: parsed.fieldErrors }

  try {
    const { recordID } = await createRecord(parsed.input)
    return { ok: true, recordID }
  } catch (error) {
    if (!(error instanceof APIError)) throw error
    console.error('createRecordAction error', error)
    return { ok: false, reason: 'save_failed' }
  }
}

export async function updateRecordAction(recordID: string, formData: FormData): Promise<RecordFormResult> {
  const parsed = parseRecordFormData(formData)
  if (!parsed.ok) return { ok: false, reason: 'invalid', fieldErrors: parsed.fieldErrors }

  try {
    await updateRecord(recordID, parsed.input)
    return { ok: true, recordID }
  } catch (error) {
    if (!(error instanceof APIError)) throw error
    console.error('updateRecordAction error', error)
    return { ok: false, reason: 'save_failed' }
  }
}

export async function deleteRecordAction(recordID: string): Promise<DeleteRecordResult> {
  try {
    await deleteRecord(recordID)
    return { ok: true }
  } catch (error) {
    if (!(error instanceof APIError)) throw error
    console.error('deleteRecordAction error', error)
    return { ok: false, reason: 'delete_failed' }
  }
}
