import { redirect } from 'next/navigation'
import {
  RECORDS_PAGE_SIZE,
  RecordList,
  RecordSearchForm,
  buildRecordsHref,
  parseRecordSearchParams,
  type RecordsSearchParams,
} from '@/features/records'
import { getRecords } from '@/lib/api/records'

export const metadata = {
  title: '書誌情報 — JemRef',
}

export default async function RecordsPage({ searchParams }: { searchParams: Promise<RecordsSearchParams> }) {
  const { page: currentPage, conditions } = parseRecordSearchParams(await searchParams)
  const response = await getRecords({
    limit: RECORDS_PAGE_SIZE,
    offset: (currentPage - 1) * RECORDS_PAGE_SIZE,
    title: conditions.title,
    contributorName: conditions.contributorName,
    publishYear: conditions.publishYear,
    sortKey: conditions.sort?.key,
    sortType: conditions.sort?.type,
  })

  // 範囲外のページは最後のページへ
  const totalPages = Math.ceil(response.count / RECORDS_PAGE_SIZE)
  if (totalPages > 0 && currentPage > totalPages) {
    redirect(buildRecordsHref(conditions, totalPages))
  }

  return (
    <>
      <h1 className="text-3xl font-bold text-slate-900">書誌情報</h1>
      <div className="mt-8">
        <RecordSearchForm conditions={conditions} />
      </div>
      <div className="mt-6">
        <RecordList records={response.records} count={response.count} currentPage={currentPage} conditions={conditions} />
      </div>
    </>
  )
}
