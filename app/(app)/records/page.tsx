import { redirect } from 'next/navigation'
import { RECORDS_PAGE_SIZE, RecordList, parsePageNumber } from '@/features/records'
import { getRecords } from '@/lib/api/records'

export const metadata = {
  title: '書誌情報 — JemRef',
}

export default async function RecordsPage({ searchParams }: { searchParams: Promise<{ page?: string | string[] }> }) {
  const currentPage = parsePageNumber((await searchParams).page)
  const response = await getRecords({ limit: RECORDS_PAGE_SIZE, offset: (currentPage - 1) * RECORDS_PAGE_SIZE })

  // 範囲外のページは最後のページへ
  const totalPages = Math.ceil(response.count / RECORDS_PAGE_SIZE)
  if (totalPages > 0 && currentPage > totalPages) {
    redirect(totalPages === 1 ? '/records' : `/records?page=${totalPages}`)
  }

  return (
    <>
      <h1 className="text-3xl font-bold text-slate-900">書誌情報</h1>
      <div className="mt-8">
        <RecordList records={response.records} count={response.count} currentPage={currentPage} />
      </div>
    </>
  )
}
