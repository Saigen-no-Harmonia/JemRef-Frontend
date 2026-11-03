import { notFound } from 'next/navigation'
import { EditRecordForm } from '@/features/records'
import { getRecord } from '@/lib/api/records'
import { APIError } from '@/lib/api/errors'

export const metadata = {
  title: '書誌情報を編集 — JemRef',
}

export default async function EditRecordPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const record = await getRecord(id).catch((error: unknown) => {
    if (error instanceof APIError && error.status === 404) notFound()
    throw error
  })

  return (
    <>
      <h1 className="text-3xl font-bold text-slate-900">書誌情報を編集</h1>
      <div className="mt-8">
        <EditRecordForm record={record} />
      </div>
    </>
  )
}
