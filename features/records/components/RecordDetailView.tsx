import Link from 'next/link'
import type { ContributorInfo, MemoInfo, RecordDetail, UrlInfo } from '@/types/records'
import { CONTRIBUTOR_ROLE_LABELS, READ_STATUS_LABELS, RECORD_TYPE_LABELS } from '../labels'
import { DeleteRecordButton } from './DeleteRecordButton'

type Props = {
  record: RecordDetail
}

type DetailItem = {
  label: string
  value?: string
  // 空でも「未入力」として表示し、書誌に何が足りないかを見せる
  alwaysShow?: boolean
}

export function RecordDetailView({ record }: Props) {
  const { container, optionValues } = record
  const isJournalArticle = record.type === 'journal_article'

  const bibliographyItems: DetailItem[] = [
    { label: '著者等', value: formatContributors(record.contributors), alwaysShow: true },
    // 雑誌論文は登録フォームに出版社の欄がない
    { label: '出版社', value: record.publisher, alwaysShow: !isJournalArticle },
    { label: '出版年月日', value: record.publicationDate, alwaysShow: true },
    { label: 'ページ範囲', value: record.pageRange },
    { label: '版', value: optionValues?.edition },
    { label: 'ISBN', value: optionValues?.isbn },
  ]

  const containerItems: DetailItem[] = container
    ? [
        { label: 'タイトル', value: joinTitle(container.mainTitle, container.subTitle) },
        { label: '編者等', value: formatContributors(container.contributors) },
        { label: '巻', value: container.volume },
        { label: '号', value: container.issue },
        { label: '版', value: container.optionValues?.edition },
        { label: 'ISBN', value: container.optionValues?.isbn },
        { label: '既読', value: container.readStatus && READ_STATUS_LABELS[container.readStatus] },
      ]
    : []

  return (
    <article>
      <div className="flex items-center justify-between gap-4">
        <Link href="/records" className="text-sm text-slate-500 transition-colors hover:text-slate-900">
          ← 一覧に戻る
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href={`/records/${encodeURIComponent(record.recordID)}/edit`}
            className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            編集
          </Link>
          <DeleteRecordButton recordID={record.recordID} title={record.mainTitle} />
        </div>
      </div>

      <header className="mt-6">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-primary-50 px-2 py-0.5 text-xs font-medium text-primary-700">
            {RECORD_TYPE_LABELS[record.type]}
          </span>
          {record.readStatus && (
            <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
              {READ_STATUS_LABELS[record.readStatus]}
            </span>
          )}
        </div>
        <h1 className="mt-3 text-3xl font-bold text-slate-900">{record.mainTitle}</h1>
        {record.subTitle && <p className="mt-1 text-lg text-slate-600">{record.subTitle}</p>}
        {optionValues?.originalTitle && (
          <p className="mt-2 text-sm text-slate-500">原題: {optionValues.originalTitle}</p>
        )}
      </header>

      <div className="mt-10 space-y-8">
        <DetailListSection title="書誌情報" items={bibliographyItems} />
        <DetailListSection
          title={isJournalArticle ? '掲載誌' : '収録書籍'}
          items={containerItems}
        />
        {record.memos && record.memos.length > 0 && <MemoSection memos={record.memos} />}
        {record.urls && record.urls.length > 0 && <UrlSection urls={record.urls} />}
      </div>
    </article>
  )
}

// MARK: - セクション
function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-lg font-bold text-slate-900">{title}</h2>
      <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm divide-y divide-slate-100">
        {children}
      </div>
    </section>
  )
}

function DetailListSection({ title, items }: { title: string; items: DetailItem[] }) {
  const visibleItems = items.filter((item) => item.value || item.alwaysShow)
  if (visibleItems.length === 0) return null

  return (
    <DetailSection title={title}>
      <dl className="divide-y divide-slate-100">
        {visibleItems.map((item) => (
          <div key={item.label} className="px-6 py-3 sm:grid sm:grid-cols-[8rem_1fr] sm:gap-4">
            <dt className="text-sm text-body">{item.label}</dt>
            {item.value ? (
              <dd className="mt-0.5 text-sm text-slate-900 sm:mt-0">{item.value}</dd>
            ) : (
              <dd className="mt-0.5 text-sm text-slate-500 sm:mt-0">未入力</dd>
            )}
          </div>
        ))}
      </dl>
    </DetailSection>
  )
}

function MemoSection({ memos }: { memos: MemoInfo[] }) {
  return (
    <DetailSection title="メモ">
      {memos.map((memo, index) => (
        <div key={index} className="space-y-1 px-6 py-4">
          {memo.label && <p className="text-xs font-medium text-slate-500">{memo.label}</p>}
          <p className="whitespace-pre-wrap text-sm text-body">{memo.content}</p>
        </div>
      ))}
    </DetailSection>
  )
}

function UrlSection({ urls }: { urls: UrlInfo[] }) {
  return (
    <DetailSection title="URL">
      {urls.map((url, index) => (
        <div key={index} className="px-6 py-3 text-sm">
          {isWebURL(url.value) ? (
            <a
              href={url.value}
              target="_blank"
              rel="noopener noreferrer"
              className="break-all text-primary-600 underline-offset-2 hover:underline"
            >
              {url.label ?? url.value}
            </a>
          ) : (
            <span className="break-all text-slate-700">{url.label ? `${url.label}: ${url.value}` : url.value}</span>
          )}
        </div>
      ))}
    </DetailSection>
  )
}

// MARK: - 整形
function formatContributors(contributors?: ContributorInfo[]): string | undefined {
  if (!contributors || contributors.length === 0) return undefined
  return contributors
    .map((contributor) => `${contributor.name}（${CONTRIBUTOR_ROLE_LABELS[contributor.role]}）`)
    .join('、')
}

function joinTitle(mainTitle: string, subTitle?: string): string {
  return subTitle ? `${mainTitle} — ${subTitle}` : mainTitle
}

// javascript: などのスキームをリンクにしないため、http(s) のみ許可する
function isWebURL(value: string): boolean {
  try {
    const { protocol } = new URL(value)
    return protocol === 'http:' || protocol === 'https:'
  } catch {
    return false
  }
}
