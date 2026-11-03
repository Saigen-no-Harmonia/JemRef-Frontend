import Link from 'next/link'
import type { RecordListItem } from '@/types/records'
import { RecordListRow } from './RecordListRow'

type Props = {
  records: RecordListItem[]
  count: number
}

export function RecordList({ records, count }: Props) {
  if (records.length === 0) {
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

  return (
    <section aria-label="書誌情報一覧">
      <p className="text-sm text-slate-500">{count}件</p>
      <ul className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm divide-y divide-slate-100">
        {records.map((record) => (
          <RecordListRow key={record.recordID} record={record} />
        ))}
      </ul>
    </section>
  )
}
