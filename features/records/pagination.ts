export const RECORDS_PAGE_SIZE = 20

// URL の ?page= を読む。整数でない・1 未満は 1 ページ目として扱う
export function parsePageNumber(value: string | string[] | undefined): number {
  const page = Number(Array.isArray(value) ? value[0] : value)
  return Number.isInteger(page) && page >= 1 ? page : 1
}
