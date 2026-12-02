import { RECORD_SORT_KEYS, RECORD_SORT_TYPES, type RecordSortKey, type RecordSortType } from '@/types/records'

export const RECORDS_PAGE_SIZE = 20

type SearchParamValue = string | string[] | undefined
export type RecordsSearchParams = { [key: string]: SearchParamValue }

export type RecordSort = {
  key: RecordSortKey
  type: RecordSortType
}

export type RecordSearchConditions = {
  title?: string
  contributorName?: string
  publishYear?: string
  sort?: RecordSort
}

export const SORT_OPTIONS: { sort: RecordSort; label: string }[] = [
  { sort: { key: 'publish_year', type: 'desc' }, label: '出版年が新しい順' },
  { sort: { key: 'publish_year', type: 'asc' }, label: '出版年が古い順' },
  { sort: { key: 'insert_date', type: 'desc' }, label: '登録日が新しい順' },
  { sort: { key: 'insert_date', type: 'asc' }, label: '登録日が古い順' },
]

export function toSortValue(sort: RecordSort): string {
  return `${sort.key}-${sort.type}`
}

function firstValue(value: SearchParamValue): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

function parseText(value: SearchParamValue): string | undefined {
  const text = firstValue(value)?.trim()
  return text ? text : undefined
}

// URL の ?page= を読む。整数でない・1 未満は 1 ページ目として扱う
function parsePageNumber(value: SearchParamValue): number {
  const page = Number(firstValue(value))
  return Number.isInteger(page) && page >= 1 ? page : 1
}

function parsePublishYear(value: SearchParamValue): string | undefined {
  const year = parseText(value)
  return year && /^\d{4}$/.test(year) ? year : undefined
}

function parseSort(value: SearchParamValue): RecordSort | undefined {
  const text = firstValue(value)
  for (const key of RECORD_SORT_KEYS) {
    for (const type of RECORD_SORT_TYPES) {
      if (text === toSortValue({ key, type })) return { key, type }
    }
  }
  return undefined
}

export function parseRecordSearchParams(searchParams: RecordsSearchParams): {
  page: number
  conditions: RecordSearchConditions
} {
  return {
    page: parsePageNumber(searchParams.page),
    conditions: {
      title: parseText(searchParams.title),
      contributorName: parseText(searchParams.contributor),
      publishYear: parsePublishYear(searchParams.year),
      sort: parseSort(searchParams.sort),
    },
  }
}

export function toRecordsQuery(conditions: RecordSearchConditions): Record<string, string> {
  const query: Record<string, string> = {}
  if (conditions.title) query.title = conditions.title
  if (conditions.contributorName) query.contributor = conditions.contributorName
  if (conditions.publishYear) query.year = conditions.publishYear
  if (conditions.sort) query.sort = toSortValue(conditions.sort)
  return query
}

export function hasFilterConditions(conditions: RecordSearchConditions): boolean {
  return Boolean(conditions.title || conditions.contributorName || conditions.publishYear)
}

export function buildRecordsHref(conditions: RecordSearchConditions, page = 1): string {
  const query = new URLSearchParams(toRecordsQuery(conditions))
  if (page > 1) query.set('page', String(page))
  const queryString = query.toString()
  return queryString ? `/records?${queryString}` : '/records'
}
