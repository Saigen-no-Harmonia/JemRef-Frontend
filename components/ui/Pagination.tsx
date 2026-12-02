import Link from 'next/link'

// melta-ui/components/pagination.md に合わせたページ送り。ページは ?page=N で表す（1 ページ目はクエリなし）

type Props = {
  currentPage: number
  totalPages: number
  basePath: string
  query?: Record<string, string>
  // 1 画面に複数置くときは、読み上げで区別できるよう別々の名前にする
  label?: string
}

const PAGE_BUTTON_CLASS_NAME = 'inline-flex h-10 w-10 items-center justify-center rounded-lg'
const INACTIVE_CLASS_NAME = 'border border-slate-200 bg-white text-slate-700 hover:bg-gray-50'

export function Pagination({ currentPage, totalPages, basePath, query, label = 'ページネーション' }: Props) {
  if (totalPages <= 1) return null

  const hrefForPage = (page: number) => {
    const searchParams = new URLSearchParams(query)
    if (page > 1) searchParams.set('page', String(page))
    const queryString = searchParams.toString()
    return queryString ? `${basePath}?${queryString}` : basePath
  }

  return (
    <nav aria-label={label}>
      <ul className="flex items-center gap-1">
        <li>
          <StepLink direction="previous" href={currentPage > 1 ? hrefForPage(currentPage - 1) : undefined} />
        </li>
        {getPageItems(currentPage, totalPages).map((item, index) =>
          item === 'ellipsis' ? (
            <li key={`ellipsis-${index}`}>
              <span aria-hidden="true" className={`${PAGE_BUTTON_CLASS_NAME} text-slate-500`}>
                …
              </span>
            </li>
          ) : (
            <li key={item}>
              <Link
                href={hrefForPage(item)}
                aria-label={`ページ ${item}`}
                aria-current={item === currentPage ? 'page' : undefined}
                className={`${PAGE_BUTTON_CLASS_NAME} text-base font-medium tabular-nums ${
                  item === currentPage ? 'bg-primary-500 text-white' : INACTIVE_CLASS_NAME
                }`}
              >
                {item}
              </Link>
            </li>
          )
        )}
        <li>
          <StepLink direction="next" href={currentPage < totalPages ? hrefForPage(currentPage + 1) : undefined} />
        </li>
      </ul>
    </nav>
  )
}

// MARK: - 前へ・次へ
// 移動先がないときはリンクにせず、押せない見た目にする
function StepLink({ direction, href }: { direction: 'previous' | 'next'; href?: string }) {
  const label = direction === 'previous' ? '前のページ' : '次のページ'
  const icon = (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d={direction === 'previous' ? 'M15 19l-7-7 7-7' : 'M9 5l7 7-7 7'}
      />
    </svg>
  )

  if (!href) {
    return (
      <span aria-label={label} aria-disabled="true" className={`${PAGE_BUTTON_CLASS_NAME} cursor-not-allowed text-slate-300`}>
        {icon}
      </span>
    )
  }

  return (
    <Link href={href} aria-label={label} className={`${PAGE_BUTTON_CLASS_NAME} ${INACTIVE_CLASS_NAME} transition-colors`}>
      {icon}
    </Link>
  )
}

// MARK: - 表示するページ番号
// 最初・最後・現在の前後 1 ページを出し、間を省略する 例: 10 ページ中 5 ページ目 → 1 … 4 5 6 … 10
const MAX_PAGES_WITHOUT_ELLIPSIS = 7

function getPageItems(currentPage: number, totalPages: number): (number | 'ellipsis')[] {
  if (totalPages <= MAX_PAGES_WITHOUT_ELLIPSIS) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  const pages = [1, currentPage - 1, currentPage, currentPage + 1, totalPages]
    .filter((page) => page >= 1 && page <= totalPages)
    .filter((page, index, array) => array.indexOf(page) === index)
    .sort((left, right) => left - right)

  return pages.flatMap((page, index) => {
    const previousPage = pages[index - 1]
    if (previousPage === undefined || page - previousPage === 1) return [page]
    // 1 ページだけ飛ぶなら省略せずにそのページを出す 例: 1 … 3 ではなく 1 2 3
    if (page - previousPage === 2) return [page - 1, page]
    return ['ellipsis' as const, page]
  })
}
