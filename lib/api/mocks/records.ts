import 'server-only'
import type { z } from 'zod'
import type { StatusResponseSchema } from '../common'
import { APIError } from '../errors'
import type {
  CreateRecordResultSchema,
  RecordDetailSchema,
  RecordListItemSchema,
  RecordListResponseSchema,
} from '../records'
import type { MockRoute } from './index'
import { MOCK_USER_ID } from './users'

type RecordDetailWire = z.input<typeof RecordDetailSchema>
type RecordListItemWire = z.input<typeof RecordListItemSchema>
type RecordRequestWire = Omit<RecordDetailWire, 'record_id'>

// MARK: - データ
// サーバープロセス内のメモリに保持する。登録・更新・削除は再起動（HMR を含む）で元に戻る。
// swagger の example の値で組み立てた、種別ごとに 1 件ずつの書誌情報。
const records: RecordDetailWire[] = [
  {
    record_id: 'AHIF98DJ0SJUFY874H000000000000000001',
    type: 'contributed_book_article',
    main_title: '第1章 「学校」制度の境界線',
    sub_title: 'その形成と展開',
    contributors: [{ name: '木村元', role: 'author' }],
    publisher: '東京大学出版会',
    publication_date: '2022-11-30',
    page_range: '15-46',
    read_status: 'partially_read',
    option_values: {
      edition: '第２版',
      isbn: '9784130513555',
      original_title: 'School History of Boundary',
    },
    container: {
      main_title: '境界線の学校史',
      sub_title: '戦後日本の学校か社会の周辺と周縁',
      contributors: [{ name: '木村元', role: 'compiler' }],
      volume: '日本教育史講座第1巻',
    },
    memos: [{ label: '要約', content: '学校の戦後史。少し難しい。' }],
    urls: [{ label: 'オンラインPDFのリンク', value: 'https://example.com/sample' }],
  },
  {
    record_id: 'AHIF98DJ0SJUFY874H000000000000000002',
    type: 'journal_article',
    main_title: '第1章 「学校」制度の境界線',
    sub_title: 'その形成と展開',
    contributors: [{ name: '木村元', role: 'author' }],
    publication_date: '2022-11-30',
    page_range: '15-46',
    read_status: 'reading',
    container: {
      main_title: '境界線の学校史',
      sub_title: '戦後日本の学校か社会の周辺と周縁',
      volume: '日本教育史講座第1巻',
      issue: '第11号',
    },
    urls: [{ label: 'オンラインPDFのリンク', value: 'https://example.com/sample' }],
  },
  {
    record_id: 'AHIF98DJ0SJUFY874H000000000000000003',
    type: 'authored_book',
    main_title: '境界線の学校史',
    sub_title: '戦後日本の学校か社会の周辺と周縁',
    contributors: [{ name: '木村元', role: 'author' }],
    publisher: '東京大学出版会',
    publication_date: '2022-11-30',
    read_status: 'unread',
    option_values: {
      edition: '第２版',
      isbn: '9784130513555',
      original_title: 'School History of Boundary',
    },
    memos: [{ label: '要約', content: '学校の戦後史。少し難しい。' }],
  },
  ...generateSampleRecords(40),
]

// ページングの確認用。番号から値を決めるので、再起動しても同じ内容になる
function generateSampleRecords(length: number): RecordDetailWire[] {
  const types = ['authored_book', 'journal_article', 'contributed_book_article'] as const
  const readStatuses = ['unread', 'reading', 'partially_read', 'read'] as const

  return Array.from({ length }, (_, index): RecordDetailWire => {
    const number = index + 1
    const type = types[index % types.length]
    return {
      record_id: `AHIF98DJ0SJUFY874H${String(100 + number).padStart(18, '0')}`,
      type,
      main_title: `サンプル書誌 ${number}`,
      contributors: [{ name: `著者${number}`, role: 'author' }],
      publisher: type === 'journal_article' ? undefined : 'サンプル出版',
      publication_date: `${1980 + number}-04-01`,
      page_range: type === 'authored_book' ? undefined : `${number}-${number + 20}`,
      read_status: readStatuses[index % readStatuses.length],
      container:
        type === 'authored_book'
          ? undefined
          : { main_title: type === 'journal_article' ? 'サンプル紀要' : 'サンプル論集', issue: type === 'journal_article' ? `第${number}号` : undefined },
    }
  })
}

// swagger の record_id（36桁固定文字列）の形式に合わせて採番する
function generateRecordID(): string {
  const characters = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  return Array.from({ length: 36 }, () => characters[Math.floor(Math.random() * characters.length)]).join('')
}

function findRecord(id: string): RecordDetailWire {
  const record = records.find((item) => item.record_id === id)
  if (!record) throw new APIError(404, 'not_found', '書誌情報が見つかりません')
  return record
}

function toListItem(record: RecordDetailWire): RecordListItemWire {
  return {
    record_id: record.record_id,
    type: record.type,
    main_title: record.main_title,
    sub_title: record.sub_title,
    contributors: record.contributors,
    publisher: record.publisher,
    publication_date: record.publication_date,
    page_range: record.page_range,
    read_status: record.read_status,
    container: record.container && {
      main_title: record.container.main_title,
      sub_title: record.container.sub_title,
      contributors: record.container.contributors,
      volume: record.container.volume,
      issue: record.container.issue,
    },
  }
}

function filterAndSort(searchParams: URLSearchParams): RecordDetailWire[] {
  const title = searchParams.get('title')
  const contributorName = searchParams.get('contributorName')
  const publishYear = searchParams.get('publish_year')

  const filtered = records.filter((record) => {
    if (title && !`${record.main_title}${record.sub_title ?? ''}`.includes(title)) return false
    if (contributorName && !record.contributors?.some((contributor) => contributor.name.includes(contributorName))) {
      return false
    }
    if (publishYear && !record.publication_date?.startsWith(publishYear)) return false
    return true
  })

  // insert_date は配列の並び（登録順）をそのまま使う
  const sorted =
    (searchParams.get('sort_key') ?? 'publish_year') === 'publish_year'
      ? [...filtered].sort((left, right) =>
          (left.publication_date ?? '').localeCompare(right.publication_date ?? '')
        )
      : [...filtered]

  return searchParams.get('sort_type') === 'desc' ? sorted.reverse() : sorted
}

// MARK: - ルート
export const recordMockRoutes: MockRoute[] = [
  {
    method: 'GET',
    path: '/records',
    handler: ({ searchParams }): z.input<typeof RecordListResponseSchema> => {
      const matched = filterAndSort(searchParams)
      const limit = Number(searchParams.get('limit') ?? 20)
      const offset = Number(searchParams.get('offset') ?? 0)
      return {
        count: matched.length,
        records: matched.slice(offset, offset + limit).map(toListItem),
      }
    },
  },
  {
    method: 'GET',
    path: '/records/:id',
    handler: ({ pathParameters }) => findRecord(pathParameters.id),
  },
  {
    method: 'POST',
    path: '/records',
    handler: ({ body }): z.input<typeof CreateRecordResultSchema> => {
      const recordID = generateRecordID()
      records.push({ ...(body as RecordRequestWire), record_id: recordID })
      return { record_id: recordID, user_id: MOCK_USER_ID }
    },
  },
  {
    method: 'PUT',
    path: '/records/:id',
    handler: ({ pathParameters, body }): z.input<typeof StatusResponseSchema> => {
      const index = records.indexOf(findRecord(pathParameters.id))
      records[index] = { ...(body as RecordRequestWire), record_id: pathParameters.id }
      return { status: 'OK' }
    },
  },
  {
    method: 'DELETE',
    path: '/records/:id',
    handler: ({ pathParameters }): z.input<typeof StatusResponseSchema> => {
      records.splice(records.indexOf(findRecord(pathParameters.id)), 1)
      return { status: 'OK' }
    },
  },
]
