import { notFound } from 'next/navigation'
import { RecordDetailView } from '@/features/records'
import { getRecord } from '@/lib/api/records'
import { APIError } from '@/lib/api/errors'

export const metadata = {
  title: '書誌情報 — JemRef',
}

export default async function RecordDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const record = await getRecord(id).catch((error: unknown) => {
    if (error instanceof APIError && error.status === 404) notFound()
    throw error
  })

  return <RecordDetailView record={record} />
}
