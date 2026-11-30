import 'server-only'
import { z } from 'zod'
import { requestAPI } from './client'
import { StatusResponseSchema, nullishToUndefined } from './common'
import {
  CONTRIBUTOR_ROLES,
  READ_STATUSES,
  RECORD_TYPES,
  type ContainerDetailInput,
  type ContainerDetailItem,
  type ContainerListItem,
  type ContributorInfo,
  type CreateRecordInput,
  type CreateRecordResult,
  type GetRecordsParams,
  type MemoInfo,
  type OptionValues,
  type RecordDetail,
  type RecordInput,
  type RecordListItem,
  type RecordListResponse,
  type UpdateRecordInput,
  type UrlInfo,
} from '@/types/records'

// MARK: - 列挙値スキーマ
export const ReadStatusSchema = z.enum(READ_STATUSES)
export const ContributorRoleSchema = z.enum(CONTRIBUTOR_ROLES)
export const RecordTypeSchema = z.enum(RECORD_TYPES)

// MARK: - 貢献者スキーマ
export const ContributorInfoSchema = z
  .object({
    name: z.string(),
    role: ContributorRoleSchema,
  })
  .transform((raw): ContributorInfo => ({
    name: raw.name,
    role: raw.role,
  }))

// MARK: - メモスキーマ
export const MemoInfoSchema = z
  .object({
    content: z.string(),
    label: nullishToUndefined(z.string()),
  })
  .transform((raw): MemoInfo => ({
    content: raw.content,
    label: raw.label,
  }))

// MARK: - URL スキーマ
export const UrlInfoSchema = z
  .object({
    label: nullishToUndefined(z.string()),
    value: z.string(),
  })
  .transform((raw): UrlInfo => ({
    label: raw.label,
    value: raw.value,
  }))

// MARK: - 書誌項目スキーマ
export const OptionValuesSchema = z
  .object({
    edition: nullishToUndefined(z.string()),
    isbn: nullishToUndefined(z.string()),
    original_title: nullishToUndefined(z.string()),
  })
  .transform((raw): OptionValues => ({
    edition: raw.edition,
    isbn: raw.isbn,
    originalTitle: raw.original_title,
  }))

// MARK: - コンテナスキーマ
export const ContainerDetailItemSchema = z
  .object({
    contributors: nullishToUndefined(z.array(ContributorInfoSchema)),
    issue: nullishToUndefined(z.string()),
    main_title: z.string(),
    option_values: nullishToUndefined(OptionValuesSchema),
    read_status: nullishToUndefined(ReadStatusSchema),
    sub_title: nullishToUndefined(z.string()),
    volume: nullishToUndefined(z.string()),
  })
  .transform((raw): ContainerDetailItem => ({
    contributors: raw.contributors,
    issue: raw.issue,
    mainTitle: raw.main_title,
    optionValues: raw.option_values,
    readStatus: raw.read_status,
    subTitle: raw.sub_title,
    volume: raw.volume,
  }))

export const ContainerListItemSchema = z
  .object({
    contributors: nullishToUndefined(z.array(ContributorInfoSchema)),
    issue: nullishToUndefined(z.string()),
    main_title: z.string().optional(),
    sub_title: nullishToUndefined(z.string()),
    volume: nullishToUndefined(z.string()),
  })
  .transform((raw): ContainerListItem => ({
    contributors: raw.contributors,
    issue: raw.issue,
    mainTitle: raw.main_title,
    subTitle: raw.sub_title,
    volume: raw.volume,
  }))

// MARK: - 書誌情報スキーマ
export const RecordDetailSchema = z
  .object({
    container: nullishToUndefined(ContainerDetailItemSchema),
    contributors: nullishToUndefined(z.array(ContributorInfoSchema)),
    main_title: z.string(),
    memos: nullishToUndefined(z.array(MemoInfoSchema)),
    option_values: nullishToUndefined(OptionValuesSchema),
    page_range: nullishToUndefined(z.string()),
    publication_date: nullishToUndefined(z.string()),
    publisher: nullishToUndefined(z.string()),
    read_status: nullishToUndefined(ReadStatusSchema),
    record_id: z.string(),
    sub_title: nullishToUndefined(z.string()),
    type: RecordTypeSchema,
    urls: nullishToUndefined(z.array(UrlInfoSchema)),
  })
  .transform((raw): RecordDetail => ({
    container: raw.container,
    contributors: raw.contributors,
    mainTitle: raw.main_title,
    memos: raw.memos,
    optionValues: raw.option_values,
    pageRange: raw.page_range,
    publicationDate: raw.publication_date,
    publisher: raw.publisher,
    readStatus: raw.read_status,
    recordID: raw.record_id,
    subTitle: raw.sub_title,
    type: raw.type,
    urls: raw.urls,
  }))

export const RecordListItemSchema = z
  .object({
    container: nullishToUndefined(ContainerListItemSchema),
    contributors: nullishToUndefined(z.array(ContributorInfoSchema)),
    main_title: z.string(),
    page_range: nullishToUndefined(z.string()),
    publication_date: nullishToUndefined(z.string()),
    publisher: nullishToUndefined(z.string()),
    read_status: nullishToUndefined(ReadStatusSchema),
    record_id: z.string(),
    sub_title: nullishToUndefined(z.string()),
    type: RecordTypeSchema,
  })
  .transform((raw): RecordListItem => ({
    container: raw.container,
    contributors: raw.contributors,
    mainTitle: raw.main_title,
    pageRange: raw.page_range,
    publicationDate: raw.publication_date,
    publisher: raw.publisher,
    readStatus: raw.read_status,
    recordID: raw.record_id,
    subTitle: raw.sub_title,
    type: raw.type,
  }))

// MARK: - レスポンススキーマ
export const RecordListResponseSchema = z
  .object({
    count: z.number(),
    records: z.array(RecordListItemSchema),
  })
  .transform((raw): RecordListResponse => ({
    count: raw.count,
    records: raw.records,
  }))

export const CreateRecordResultSchema = z
  .object({
    record_id: z.string(),
    user_id: z.string(),
  })
  .transform((raw): CreateRecordResult => ({
    recordID: raw.record_id,
    userID: raw.user_id,
  }))

// MARK: - リクエスト変換（ドメイン → wire）
function toOptionValuesPayload(optionValues?: OptionValues) {
  if (!optionValues) return undefined
  return {
    edition: optionValues.edition,
    isbn: optionValues.isbn,
    original_title: optionValues.originalTitle,
  }
}

function toContainerPayload(container?: ContainerDetailInput) {
  if (!container) return undefined
  return {
    contributors: container.contributors,
    issue: container.issue,
    main_title: container.mainTitle,
    option_values: toOptionValuesPayload(container.optionValues),
    read_status: container.readStatus,
    sub_title: container.subTitle,
    volume: container.volume,
  }
}

function toRecordRequestPayload(input: RecordInput) {
  return {
    container: toContainerPayload(input.container),
    contributors: input.contributors,
    main_title: input.mainTitle,
    memos: input.memos,
    option_values: toOptionValuesPayload(input.optionValues),
    page_range: input.pageRange,
    publication_date: input.publicationDate,
    publisher: input.publisher,
    read_status: input.readStatus,
    sub_title: input.subTitle,
    type: input.type,
    urls: input.urls,
  }
}

function buildRecordsQuery(params: GetRecordsParams = {}): string {
  const query = new URLSearchParams()
  if (params.contributorName !== undefined) query.set('contributor_name', params.contributorName)
  if (params.limit !== undefined) query.set('limit', String(params.limit))
  if (params.offset !== undefined) query.set('offset', String(params.offset))
  if (params.publishYear !== undefined) query.set('publish_year', params.publishYear)
  if (params.sortKey !== undefined) query.set('sort_key', params.sortKey)
  if (params.sortType !== undefined) query.set('sort_type', params.sortType)
  if (params.title !== undefined) query.set('title', params.title)
  const queryString = query.toString()
  return queryString ? `?${queryString}` : ''
}

// MARK: - API
export async function getRecords(params?: GetRecordsParams) {
  return requestAPI(`/records${buildRecordsQuery(params)}`, { method: 'GET' }, RecordListResponseSchema)
}

export async function getRecord(id: string) {
  return requestAPI(`/records/${encodeURIComponent(id)}`, { method: 'GET' }, RecordDetailSchema)
}

export async function createRecord(input: CreateRecordInput) {
  return requestAPI(
    '/records',
    { method: 'POST', body: JSON.stringify(toRecordRequestPayload(input)) },
    CreateRecordResultSchema
  )
}

export async function updateRecord(id: string, input: UpdateRecordInput) {
  return requestAPI(
    `/records/${encodeURIComponent(id)}`,
    { method: 'PUT', body: JSON.stringify(toRecordRequestPayload(input)) },
    StatusResponseSchema
  )
}

export async function deleteRecord(id: string) {
  return requestAPI(
    `/records/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
    StatusResponseSchema
  )
}
