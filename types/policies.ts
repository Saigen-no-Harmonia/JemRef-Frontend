// 規約（policies）のドメインモデル。

// MARK: - 列挙値
/**
 * PolicyType の値一覧。
 * z.enum() などランタイムで列挙するときに使う。
 */
export const POLICY_TYPES = ['terms', 'privacy_policy'] as const

/**
 * 規約タイプ。
 * - terms: 利用規約
 * - privacy_policy: プライバシーポリシー
 */
export type PolicyType = (typeof POLICY_TYPES)[number]

// MARK: - Model
/**
 * 規約の最新版。
 * @property content - 規約本文（改行文字入りテキスト）
 * @property effectiveDate - 発効日（yyyy-mm-dd）
 * @property label - 表示名 例: 利用規約
 * @property latestVersion - 最新バージョン 例: 1.2
 * @property policyType - 規約タイプ
 */
export type Policy = {
  content: string
  effectiveDate: string
  label: string
  latestVersion: string
  policyType: PolicyType
}
