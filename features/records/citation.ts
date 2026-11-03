import type { ContributorInfo, ContributorRole, RecordListItem } from '@/types/records'

// 日本の人文系で一般的な出典表記に整形する。
// - 著書: 著者『書名——副題』出版社、2022年。
// - 論文: 著者「論文名——副題」『誌名』巻号、2022年、15-46頁。
// - 章:   著者「章題——副題」編者編『書名——副題』巻、出版社、2022年、15-46頁。
// 表示側で強弱を付けられるよう、著者・題名・出典情報の 3 つに分けて返す。

// MARK: - 型
/**
 * 出典表記を部分ごとに分けたもの。順に連結すると 1 文の出典表記になる。
 * @property authors - 著者等 例: 木村元
 * @property title - 括弧付きの題名 例: 『境界線の学校史——戦後日本の…』
 * @property source - 題名より後ろ 例: 東京大学出版会、2022年。
 */
export type Citation = {
  authors?: string
  title: string
  source?: string
}

// MARK: - 役割の接尾辞
const ROLE_SUFFIXES: Record<ContributorRole, string> = {
  author: '著',
  interpreter: '訳',
  compiler: '編',
  compiler_author: '編著',
}

/**
 * 書誌情報一覧の 1 件を出典表記にする。
 * @param record - 書誌情報
 * @returns 著者・題名・出典情報に分けた出典表記
 */
export function formatCitation(record: RecordListItem): Citation {
  const authors = formatContributors(record.contributors)
  const title = joinTitle(record.mainTitle, record.subTitle)
  const publicationYear = getPublicationYear(record)
  const year = publicationYear && `${publicationYear}年`
  const pages = record.pageRange && `${record.pageRange}頁`
  const { container } = record
  const containerTitle =
    container?.mainTitle &&
    `『${joinTitle(container.mainTitle, container.subTitle)}』${container.volume ?? ''}${container.issue ?? ''}`

  switch (record.type) {
    case 'authored_book':
      return { authors, title: `『${title}』`, source: joinSource([record.publisher, year]) }
    case 'journal_article':
      return { authors, title: `「${title}」`, source: joinSource([containerTitle, year, pages]) }
    case 'contributed_book_article': {
      const editors = formatContributors(container?.contributors) ?? ''
      // 巻があるときは「…第1巻、出版社」のように区切る
      const publisher = record.publisher && `${containerTitle && container?.volume ? '、' : ''}${record.publisher}`
      const book = `${editors}${containerTitle ?? ''}${publisher ?? ''}`
      return { authors, title: `「${title}」`, source: joinSource([book, year, pages]) }
    }
  }
}

/**
 * 出版年月日から年だけを取り出す。
 * @param record - 書誌情報
 * @returns 出版年 例: 2022
 */
export function getPublicationYear(record: RecordListItem): string | undefined {
  return record.publicationDate?.slice(0, 4) || undefined
}

// MARK: - 整形
// 同じ役割の人を「・」でまとめ、役割ごとに「、」で区切る。著者だけのときは「著」を付けない。
function formatContributors(contributors?: ContributorInfo[]): string | undefined {
  if (!contributors || contributors.length === 0) return undefined

  const namesByRole = new Map<ContributorRole, string[]>()
  for (const contributor of contributors) {
    namesByRole.set(contributor.role, [...(namesByRole.get(contributor.role) ?? []), contributor.name])
  }

  const isAuthorOnly = namesByRole.size === 1 && namesByRole.has('author')
  return [...namesByRole]
    .map(([role, names]) => `${names.join('・')}${isAuthorOnly ? '' : ROLE_SUFFIXES[role]}`)
    .join('、')
}

function joinTitle(mainTitle: string, subTitle?: string): string {
  return subTitle ? `${mainTitle}——${subTitle}` : mainTitle
}

// 値のある部分だけを「、」で区切り、末尾に「。」を付ける
function joinSource(parts: (string | undefined)[]): string | undefined {
  const presentParts = parts.filter(Boolean)
  return presentParts.length > 0 ? `${presentParts.join('、')}。` : undefined
}
