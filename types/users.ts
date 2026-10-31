// ユーザ（users）と規約同意のドメインモデル。

// MARK: - 列挙値
/**
 * PolicyAgreementStatus の値一覧。
 * z.enum() などランタイムで列挙するときに使う。
 */
export const POLICY_AGREEMENT_STATUSES = ['agreed', 'update_required'] as const

/**
 * 規約の同意ステータス。
 * - agreed: 最新版に同意済み
 * - update_required: 再同意が必要
 */
export type PolicyAgreementStatus = (typeof POLICY_AGREEMENT_STATUSES)[number]

// MARK: - Model
/**
 * ユーザ。
 * @property userID - 公開用ユーザID（26文字固定ULID）
 */
export type User = {
  userID: string
}

/**
 * ユーザの規約同意状況（規約ごとに1件）。
 * @property agreedVersion - ユーザが同意したバージョン
 * @property label - 規約の表示名 例: プライバシーポリシー
 * @property latestVersion - 規約の最新バージョン
 * @property policyType - 規約タイプ（swagger 上は string のため PolicyType に絞っていない）
 * @property status - 同意ステータス
 */
export type UserAgreement = {
  agreedVersion: string
  label: string
  latestVersion: string
  policyType: string
  status: PolicyAgreementStatus
}

// MARK: - 入力（フォーム → API）
/**
 * ユーザ登録の入力値。
 * @property privacyPolicyAgreedVersion - 同意したプライバシーポリシーのバージョン
 * @property termsAgreedVersion - 同意した利用規約のバージョン
 */
export type CreateUserInput = {
  privacyPolicyAgreedVersion: string
  termsAgreedVersion: string
}

/**
 * 規約1件分の同意。
 * @property policyType - 規約タイプ
 * @property version - 同意するバージョン
 */
export type AgreementPolicyInput = {
  policyType: string
  version: string
}

/**
 * 規約同意状況の更新の入力値。
 * @property policies - 同意する規約の一覧
 */
export type UpdateUserAgreementsInput = {
  policies: AgreementPolicyInput[]
}
