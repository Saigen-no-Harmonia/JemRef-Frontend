import { createRecordAction } from '../actions'
import { RecordForm } from './RecordForm'

export function CreateRecordForm() {
  return <RecordForm action={createRecordAction} submitLabel="登録する" cancelHref="/records" />
}
