import { CreateRecordForm } from '@/features/records'

export const metadata = {
  title: '書誌情報を登録 — JemRef',
}

export default function NewRecordPage() {
  return (
    <>
      <h1 className="text-3xl font-bold text-slate-900">書誌情報を登録</h1>
      <div className="mt-8">
        <CreateRecordForm />
      </div>
    </>
  )
}
