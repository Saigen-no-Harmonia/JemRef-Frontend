import Link from 'next/link'
import { Pagination } from '@/components/ui/Pagination'
import type { RecordListItem } from '@/types/records'
import {
  RECORDS_PAGE_SIZE,
  SORT_OPTIONS,
  buildRecordsHref,
  hasFilterConditions,
  toRecordsQuery,
  toSortValue,
  type RecordSearchConditions,
} from '../searchParams'
import { RecordListRow } from './RecordListRow'
import { RecordSortMenu, type SortMenuOption } from './RecordSortMenu'

type Props = {
  records: RecordListItem[]
  count: number
  currentPage: number
  conditions: RecordSearchConditions
}

function buildSortMenuOptions(conditions: RecordSearchConditions): SortMenuOption[] {
  const currentSort = conditions.sort && toSortValue(conditions.sort)
  return [
    { label: '指定なし', href: buildRecordsHref({ ...conditions, sort: undefined }), selected: !currentSort },
    ...SORT_OPTIONS.map((option) => ({
      label: option.label,
      href: buildRecordsHref({ ...conditions, sort: option.sort }),
      selected: toSortValue(option.sort) === currentSort,
    })),
  ]
}

export function RecordList({ records, count, currentPage, conditions }: Props) {
  if (count === 0 && hasFilterConditions(conditions)) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
        <p className="text-base font-medium text-slate-900">条件に一致する書誌情報がありません</p>
        <p className="mt-1 text-sm text-slate-500">キーワードを変えるか、条件を減らしてお試しください</p>
      </div>
    )
  }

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
  const query = toRecordsQuery(conditions)

  return (
    <section aria-label="書誌情報一覧">
      <div className="grid grid-cols-[1fr_auto] items-center gap-3 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <p className="col-start-1 row-start-1 justify-self-start text-sm text-slate-500">
          {count}件中 {firstIndex}〜{lastIndex}件
        </p>
        {totalPages > 1 && (
          <div className="col-span-2 row-start-2 justify-self-center lg:col-span-1 lg:col-start-2 lg:row-start-1">
            <Pagination currentPage={currentPage} totalPages={totalPages} basePath="/records" query={query} label="ページネーション（上）" />
          </div>
        )}
        <div className="col-start-2 row-start-1 justify-self-end lg:col-start-3">
          <RecordSortMenu options={buildSortMenuOptions(conditions)} />
        </div>
      </div>
      <ul className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm divide-y divide-slate-100">
        {records.map((record) => (
          <RecordListRow key={record.recordID} record={record} />
        ))}
      </ul>
      <div className="mt-6 flex justify-center">
        <Pagination currentPage={currentPage} totalPages={totalPages} basePath="/records" query={query} label="ページネーション（下）" />
      </div>
    </section>
  )
}
