import 'server-only'
import { z } from 'zod'
import { CONTRIBUTOR_ROLES, READ_STATUSES, RECORD_TYPES, type CreateRecordInput } from '@/types/records'

// 登録フォームの FormData を CreateRecordInput に変換・検証する。
// 複数行の欄（著者等・メモ・URL）は同じ name を繰り返して送られてくるので、getAll() で順番に組み合わせる。

// MARK: - 型
// 欄ごとのエラーメッセージ。キーは欄の名前 例: mainTitle, container.mainTitle, urls
export type FieldErrors = Partial<Record<string, string>>

type ParseResult = { ok: true; input: CreateRecordInput } | { ok: false; fieldErrors: FieldErrors }

// MARK: - スキーマ
const PUBLICATION_DATE_PATTERN = /^\d{4}(-\d{2}(-\d{2})?)?$/

const ContributorSchema = z.object({
  name: z.string(),
  role: z.enum(CONTRIBUTOR_ROLES, { error: '役割を選択してください' }),
})

const RecordFormSchema = z.object({
  type: z.enum(RECORD_TYPES, { error: '種別を選択してください' }),
  mainTitle: z.string({ error: '題名を入力してください' }),
  subTitle: z.string().optional(),
  contributors: z.array(ContributorSchema).optional(),
  publisher: z.string().optional(),
  publicationDate: z
    .string()
    .regex(PUBLICATION_DATE_PATTERN, '年・月・日の順に選んでください')
    .refine(isExistingDate, '存在しない日付です')
    .optional(),
  pageRange: z.string().optional(),
  optionValues: z
    .object({
      edition: z.string().optional(),
      isbn: z.string().optional(),
      originalTitle: z.string().optional(),
    })
    .optional(),
  container: z
    .object({
      mainTitle: z.string({ error: 'タイトルを入力してください' }),
      subTitle: z.string().optional(),
      contributors: z.array(ContributorSchema).optional(),
      volume: z.string().optional(),
      issue: z.string().optional(),
    })
    .optional(),
  readStatus: z.enum(READ_STATUSES, { error: '既読ステータスを選択してください' }).optional(),
  memos: z.array(z.object({ label: z.string().optional(), content: z.string() })).optional(),
  urls: z
    .array(
      z.object({
        label: z.string().optional(),
        value: z.string().refine(isWebURL, 'http:// または https:// で始まる URL を入力してください'),
      })
    )
    .optional(),
})

// MARK: - 変換
export function parseRecordFormData(formData: FormData): ParseResult {
  const type = getText(formData, 'type')
  const hasContainer =
    (type === 'journal_article' || type === 'contributed_book_article') && getText(formData, 'hasContainer') === 'true'

  const raw = {
    type,
    mainTitle: getText(formData, 'mainTitle'),
    subTitle: getText(formData, 'subTitle'),
    contributors: getContributors(formData, 'contributor'),
    publisher: getText(formData, 'publisher'),
    publicationDate: getPublicationDate(formData),
    pageRange: getText(formData, 'pageRange'),
    optionValues: omitEmpty({
      edition: getText(formData, 'edition'),
      isbn: getText(formData, 'isbn'),
      originalTitle: getText(formData, 'originalTitle'),
    }),
    container: hasContainer
      ? {
          mainTitle: getText(formData, 'containerMainTitle'),
          subTitle: getText(formData, 'containerSubTitle'),
          contributors: getContributors(formData, 'containerContributor'),
          volume: getText(formData, 'containerVolume'),
          issue: getText(formData, 'containerIssue'),
        }
      : undefined,
    readStatus: getText(formData, 'readStatus'),
    memos: nonEmptyArray(
      zipRows(formData, ['memoLabel', 'memoContent'])
        .filter(([, content]) => content)
        .map(([label, content]) => ({ label, content }))
    ),
    urls: nonEmptyArray(
      zipRows(formData, ['urlLabel', 'urlValue'])
        .filter(([, value]) => value)
        .map(([label, value]) => ({ label, value }))
    ),
  }

  const result = RecordFormSchema.safeParse(raw)
  if (!result.success) return { ok: false, fieldErrors: toFieldErrors(result.error) }
  return { ok: true, input: result.data }
}

// MARK: - FormData の読み取り
// 前後の空白を除き、空文字は undefined にする
function getText(formData: FormData, name: string): string | undefined {
  const value = formData.get(name)
  if (typeof value !== 'string') return undefined
  return value.trim() || undefined
}

// 同じ name で送られた複数の値を、行ごとの組にする 例: [['要約', '本文'], [undefined, '本文2']]
function zipRows(formData: FormData, names: string[]): (string | undefined)[][] {
  const columns = names.map((name) =>
    formData.getAll(name).map((value) => (typeof value === 'string' ? value.trim() || undefined : undefined))
  )
  return columns[0].map((_, rowIndex) => columns.map((column) => column[rowIndex]))
}

// 年・月・日の欄を Backend の形（2022 / 2022-11 / 2022-11-30）にまとめる。
// 年のない月や月のない日は、形式エラーになる形のまま返してスキーマに弾かせる
function getPublicationDate(formData: FormData): string | undefined {
  const year = getText(formData, 'publicationYear') ?? ''
  const month = getText(formData, 'publicationMonth')
  const day = getText(formData, 'publicationDay')
  if (!year && !month && !day) return undefined

  let value = year
  if (month || day) value += `-${month?.padStart(2, '0') ?? ''}`
  if (day) value += `-${day.padStart(2, '0')}`
  return value
}

// 名前が空の行は入力されなかったものとして捨てる
function getContributors(formData: FormData, prefix: string) {
  return nonEmptyArray(
    zipRows(formData, [`${prefix}Name`, `${prefix}Role`])
      .filter(([name]) => name)
      .map(([name, role]) => ({ name, role }))
  )
}

function nonEmptyArray<T>(items: T[]): T[] | undefined {
  return items.length > 0 ? items : undefined
}

function omitEmpty<T extends Record<string, string | undefined>>(values: T): T | undefined {
  return Object.values(values).some(Boolean) ? values : undefined
}

// MARK: - エラー
// container 配下は「container.mainTitle」、それ以外は先頭の欄名をキーにする（配列の何行目かまでは区別しない）
function toFieldErrors(error: z.ZodError): FieldErrors {
  const fieldErrors: FieldErrors = {}
  for (const issue of error.issues) {
    const [first, second] = issue.path
    const key = first === 'container' && typeof second === 'string' ? `container.${second}` : String(first)
    fieldErrors[key] ??= issue.message
  }
  return fieldErrors
}

// Backend は time.Parse で実在する日付かまで確かめるので、2022-02-30 などはここで弾いて欄の下に出す
function isExistingDate(value: string): boolean {
  const [year, month = 1, day = 1] = value.split('-').map(Number)
  // Date.UTC は 0〜99 年を 1900 年代に読み替えるので setUTCFullYear で組み立てる
  const date = new Date(0)
  date.setUTCFullYear(year, month - 1, day)
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

function isWebURL(value: string): boolean {
  try {
    const { protocol } = new URL(value)
    return protocol === 'http:' || protocol === 'https:'
  } catch {
    return false
  }
}
