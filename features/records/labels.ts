import type { ContributorRole, ReadStatus, RecordType } from '@/types/records'

// MARK: - 表示ラベル
export const RECORD_TYPE_LABELS: Record<RecordType, string> = {
  authored_book: '著書',
  journal_article: '雑誌論文 / 記事',
  contributed_book_article: '編著書論文 / 記事',
}

export const READ_STATUS_LABELS: Record<ReadStatus, string> = {
  unread: '未読',
  reading: '読書中',
  partially_read: '一部読了',
  read: '読了',
}

export const CONTRIBUTOR_ROLE_LABELS: Record<ContributorRole, string> = {
  author: '著者',
  interpreter: '訳者',
  compiler: '編者',
  compiler_author: '編著者',
}
