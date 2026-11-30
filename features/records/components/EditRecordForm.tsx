import type { RecordDetail } from '@/types/records'
import { updateRecordAction } from '../actions'
import { RecordForm } from './RecordForm'

type Props = {
  record: RecordDetail
}

// Server Component で recordID を bind してから RecordForm（Client Component）に渡す
export function EditRecordForm({ record }: Props) {
  return (
    <RecordForm
      action={updateRecordAction.bind(null, record.recordID)}
      record={record}
      submitLabel="保存する"
      successMessage="書誌情報を更新しました"
      cancelHref={`/records/${encodeURIComponent(record.recordID)}`}
    />
  )
}
