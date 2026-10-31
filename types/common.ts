// API 横断で使う共通モデル。

// MARK: - Model
/**
 * 更新・削除系 API の処理結果。
 * @property status - ステータス 例: OK, Created
 */
export type StatusResponse = {
  status?: string
}
