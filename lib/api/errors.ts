// MARK: - エラーコード
export const SESSION_EXPIRED = 'SESSION_EXPIRED' as const

// Backend の 401 のうち、ID トークンの更新で解消するもの（ヘッダ不備・VerifyIDToken 失敗など）。
// 同じ 401 でも E0007（退会済み）/ E0008（未登録）はトークン更新では解消しないので含めない。
export const INVALID_ID_TOKEN_CODE = 'E0001' as const

// MARK: - 遷移先
// API が 503 を返したときに redirect するメンテナンス画面
export const MAINTENANCE_PATH = '/maintenance' as const

// MARK: - エラークラス
export class SessionExpiredError extends Error {
  constructor() {
    super(SESSION_EXPIRED)
  }
}

export class APIError extends Error {
  readonly status: number
  readonly code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.name = 'APIError'
    this.status = status
    this.code = code
  }
}
