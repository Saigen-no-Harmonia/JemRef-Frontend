// 書誌情報（records）のドメインモデル。
// API の wire 形式（snake_case）からの変換は lib/api/records.ts が担う。

// MARK: - 列挙値
/**
 * ReadStatus の値一覧。
 * セレクトボックスの選択肢や z.enum() に使う。
 */
export const READ_STATUSES = ['unread', 'reading', 'partially_read', 'read'] as const

/**
 * 既読ステータス。
 * - unread: 未読
 * - reading: 読書中
 * - partially_read: 一部読了
 * - read: 読了
 */
export type ReadStatus = (typeof READ_STATUSES)[number]

/**
 * ContributorRole の値一覧。
 * セレクトボックスの選択肢や z.enum() に使う。
 */
export const CONTRIBUTOR_ROLES = ['author', 'interpreter', 'compiler', 'compiler_author'] as const

/**
 * 貢献者の役割。
 * - author: 著者
 * - interpreter: 訳者
 * - compiler: 編者
 * - compiler_author: 編著者
 */
export type ContributorRole = (typeof CONTRIBUTOR_ROLES)[number]

/**
 * RecordType の値一覧。
 * セレクトボックスの選択肢や z.enum() に使う。
 */
export const RECORD_TYPES = ['authored_book', 'journal_article', 'contributed_book_article'] as const

/**
 * 書誌情報の種別。
 * - authored_book: 著書
 * - journal_article: 論文（コンテナは定期刊行物）
 * - contributed_book_article: 編著に収録された章（コンテナは編著）
 */
export type RecordType = (typeof RECORD_TYPES)[number]

/**
 * RecordSortKey の値一覧。
 * セレクトボックスの選択肢や z.enum() に使う。
 */
export const RECORD_SORT_KEYS = ['publish_year', 'insert_date'] as const

/**
 * 書誌情報一覧の並び替えキー。
 * - publish_year: 出版年
 * - insert_date: 登録日
 */
export type RecordSortKey = (typeof RECORD_SORT_KEYS)[number]

/**
 * RecordSortType の値一覧。
 * セレクトボックスの選択肢や z.enum() に使う。
 */
export const RECORD_SORT_TYPES = ['asc', 'desc'] as const

/**
 * 書誌情報一覧の並び順。
 * - asc: 昇順
 * - desc: 降順
 */
export type RecordSortType = (typeof RECORD_SORT_TYPES)[number]

// MARK: - 貢献者
/**
 * 貢献者情報。
 * @property name - 貢献者名（人物名、研究会名など） 例: 木村元
 * @property role - 役割
 */
export type ContributorInfo = {
  name: string
  role: ContributorRole
}

// MARK: - メモ
/**
 * 書誌情報に付けるメモ。
 * @property content - メモの内容
 * @property label - ラベル 例: 要約
 */
export type MemoInfo = {
  content: string
  label?: string
}

// MARK: - URL
/**
 * 書誌情報に付ける URL。
 * @property label - ラベル 例: オンラインPDFのリンク
 * @property value - URL
 */
export type UrlInfo = {
  label?: string
  value: string
}

// MARK: - 書誌項目
/**
 * オプションの書誌項目。
 * @property edition - 版 例: 第２版
 * @property isbn - ISBN 例: 9784130513555
 * @property originalTitle - 原題 例: School History of Boundary
 */
export type OptionValues = {
  edition?: string
  isbn?: string
  originalTitle?: string
}

// MARK: - コンテナ
/**
 * コンテナの詳細。
 * 論文・章が収録されている親の書誌情報（定期刊行物や編著）。
 * @property contributors - コンテナの貢献者
 * @property issue - 号 例: 第11号
 * @property mainTitle - 主題
 * @property optionValues - オプション書誌項目
 * @property readStatus - 既読ステータス
 * @property subTitle - 副題
 * @property volume - 巻 例: 日本教育史講座第1巻
 */
export type ContainerDetailItem = {
  contributors?: ContributorInfo[]
  issue?: string
  mainTitle: string
  optionValues?: OptionValues
  readStatus?: ReadStatus
  subTitle?: string
  volume?: string
}

/**
 * コンテナの一覧表示用の形。
 * 詳細版から readStatus / optionValues を除いたもの。
 * @property contributors - コンテナの貢献者
 * @property issue - 号
 * @property mainTitle - 主題（swagger 上、一覧では必須ではない）
 * @property subTitle - 副題
 * @property volume - 巻
 */
export type ContainerListItem = {
  contributors?: ContributorInfo[]
  issue?: string
  mainTitle?: string
  subTitle?: string
  volume?: string
}

// MARK: - 書誌情報
/**
 * 書誌情報の詳細（詳細画面用）。
 * @property container - コンテナ（論文・章の場合の収録先）
 * @property contributors - 貢献者
 * @property mainTitle - 主題
 * @property memos - メモ
 * @property optionValues - オプション書誌項目
 * @property pageRange - ページ範囲 例: 15-46
 * @property publicationDate - 出版年月日 例: 2022-11-30
 * @property publisher - 出版社 / 出版者 例: 東京大学出版会
 * @property readStatus - 既読ステータス
 * @property recordID - 書誌情報ID（36桁固定文字列）
 * @property subTitle - 副題
 * @property type - 種別
 * @property urls - URL
 */
export type RecordDetail = {
  container?: ContainerDetailItem
  contributors?: ContributorInfo[]
  mainTitle: string
  memos?: MemoInfo[]
  optionValues?: OptionValues
  pageRange?: string
  publicationDate?: string
  publisher?: string
  readStatus?: ReadStatus
  recordID: string
  subTitle?: string
  type: RecordType
  urls?: UrlInfo[]
}

/**
 * 書誌情報の一覧表示用の形。
 * 詳細版から memos / urls / optionValues を除いたもの。
 * @property container - コンテナ
 * @property contributors - 貢献者
 * @property mainTitle - 主題
 * @property pageRange - ページ範囲
 * @property publicationDate - 出版年月日
 * @property publisher - 出版社 / 出版者
 * @property readStatus - 既読ステータス
 * @property recordID - 書誌情報ID
 * @property subTitle - 副題
 * @property type - 種別
 */
export type RecordListItem = {
  container?: ContainerListItem
  contributors?: ContributorInfo[]
  mainTitle: string
  pageRange?: string
  publicationDate?: string
  publisher?: string
  readStatus?: ReadStatus
  recordID: string
  subTitle?: string
  type: RecordType
}

// MARK: - API の結果
/**
 * 書誌情報一覧の取得結果。
 * @property count - 件数
 * @property records - 書誌情報の一覧
 */
export type RecordListResponse = {
  count: number
  records: RecordListItem[]
}

/**
 * 書誌情報登録の結果。
 * @property recordID - 書誌情報ID
 * @property userID - 公開用ユーザID（26桁固定ULID）
 */
export type CreateRecordResult = {
  recordID: string
  userID: string
}

// MARK: - 入力（登録・更新フォーム → API）
/**
 * コンテナの入力値。
 * 詳細（ContainerDetailItem）と同じ形。
 */
export type ContainerDetailInput = ContainerDetailItem

/**
 * 書誌情報の入力値。
 * 詳細（RecordDetail）から、サーバーが採番する recordID を除いた形。
 */
export type RecordInput = Omit<RecordDetail, 'recordID' | 'container'> & {
  container?: ContainerDetailInput
}

/**
 * 書誌情報登録の入力値。
 */
export type CreateRecordInput = RecordInput

/**
 * 書誌情報更新の入力値。
 */
export type UpdateRecordInput = RecordInput

/**
 * 書誌情報一覧の検索・ページング条件。
 * @property contributorName - 貢献者名（部分一致）
 * @property limit - 取得件数（デフォルト 20）
 * @property offset - 開始位置（デフォルト 0）
 * @property publishYear - 出版年 例: 2026
 * @property sortKey - 並び替えキー（デフォルト publish_year）
 * @property sortType - 並び順（デフォルト asc）
 * @property title - タイトル（主題または副題の部分一致）
 */
export type GetRecordsParams = {
  contributorName?: string
  limit?: number
  offset?: number
  publishYear?: string
  sortKey?: RecordSortKey
  sortType?: RecordSortType
  title?: string
}
