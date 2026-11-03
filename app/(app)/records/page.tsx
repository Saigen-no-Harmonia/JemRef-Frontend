import { RecordList } from '@/features/records'
import { getRecords } from '@/lib/api/records'

export const metadata = {
  title: '書誌情報 — JemRef',
}

export default async function RecordsPage() {
  const response = await getRecords()

  return (
    <>
      <h1 className="text-3xl font-bold text-slate-900">書誌情報</h1>
      <div className="mt-8">
        <RecordList records={response.records} count={response.count} />
      </div>
    </>
  )
}
