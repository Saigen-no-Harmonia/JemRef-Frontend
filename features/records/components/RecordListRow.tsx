import Link from 'next/link'
import type { RecordListItem } from '@/types/records'
import { formatCitation, getPublicationYear } from '../citation'
import { READ_STATUS_LABELS, RECORD_TYPE_LABELS } from '../labels'

type Props = {
  record: RecordListItem
}

export function RecordListRow({ record }: Props) {
  const citation = formatCitation(record)
  const publicationYear = getPublicationYear(record)

  return (
    <li>
      <Link
        href={`/records/${encodeURIComponent(record.recordID)}`}
        className="flex items-center gap-4 px-6 py-5 transition-colors hover:bg-slate-50"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {publicationYear && (
              <span className="inline-flex items-center rounded-md bg-slate-800 px-2 py-0.5 text-sm font-bold tabular-nums text-white">
                {publicationYear}
              </span>
            )}
            <span className="inline-flex items-center rounded-full bg-primary-50 px-2 py-0.5 text-xs font-medium text-primary-700">
              {RECORD_TYPE_LABELS[record.type]}
            </span>
            {record.readStatus && (
              <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                {READ_STATUS_LABELS[record.readStatus]}
              </span>
            )}
          </div>
          <p className="mt-2 text-lg font-bold leading-snug text-slate-900">{citation.title}</p>
          {citation.authors && <p className="mt-1 text-sm font-medium text-slate-700">{citation.authors}</p>}
          {citation.source && <p className="mt-0.5 text-sm leading-relaxed text-slate-500">{citation.source}</p>}
        </div>
        <svg className="h-5 w-5 flex-shrink-0 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
        </svg>
      </Link>
    </li>
  )
}
