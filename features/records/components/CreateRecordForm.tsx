import { createRecordAction } from '../actions'
import { RecordForm } from './RecordForm'

export function CreateRecordForm() {
  return (
    <RecordForm
      action={createRecordAction}
      submitLabel="登録する"
      successMessage="書誌情報を登録しました"
      cancelHref="/records"
    />
  )
}
