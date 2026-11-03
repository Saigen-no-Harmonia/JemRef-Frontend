import Link from 'next/link'
import { Pagination } from '@/components/ui/Pagination'
import type { RecordListItem } from '@/types/records'
import { RECORDS_PAGE_SIZE } from '../pagination'
import { RecordListRow } from './RecordListRow'

type Props = {
  records: RecordListItem[]
  count: number
  currentPage: number
}

export function RecordList({ records, count, currentPage }: Props) {
  if (count === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
        <p className="text-base font-medium text-slate-900">書誌情報がまだありません</p>
        <p className="mt-1 text-sm text-slate-500">最初の書誌情報を登録してみましょう</p>
        <Link
          href="/records/new"
          className="mt-6 inline-flex h-10 items-center rounded-lg bg-primary-500 px-4 text-sm font-medium text-white transition-colors hover:bg-primary-700"
        >
          書誌情報を登録
        </Link>
      </div>
    )
  }

  const firstIndex = (currentPage - 1) * RECORDS_PAGE_SIZE + 1
  const lastIndex = firstIndex + records.length - 1
  const totalPages = Math.ceil(count / RECORDS_PAGE_SIZE)

  return (
    <section aria-label="書誌情報一覧">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          {count}件中 {firstIndex}〜{lastIndex}件
        </p>
        <Pagination currentPage={currentPage} totalPages={totalPages} basePath="/records" label="ページネーション（上）" />
      </div>
      <ul className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm divide-y divide-slate-100">
        {records.map((record) => (
          <RecordListRow key={record.recordID} record={record} />
        ))}
      </ul>
      <div className="mt-6 flex justify-center">
        <Pagination currentPage={currentPage} totalPages={totalPages} basePath="/records" label="ページネーション（下）" />
      </div>
    </section>
  )
}
