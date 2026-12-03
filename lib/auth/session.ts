import 'server-only'
import { cookies } from 'next/headers'
import { ID_TOKEN_COOKIE_NAME } from './cookie'

const SESSION_MAX_AGE = 60 * 60 * 24 * 14 // 14日

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: 'lax',
  path: '/',
} as const

export async function getIDToken(): Promise<string | undefined> {
  return (await cookies()).get(ID_TOKEN_COOKIE_NAME)?.value
}

export async function setIDTokenCookie(token: string) {
  (await cookies()).set(ID_TOKEN_COOKIE_NAME, token, { ...COOKIE_OPTIONS, maxAge: SESSION_MAX_AGE })
}

export async function clearIDTokenCookie() {
  // __Host- の Cookie は Secure・Path=/ を付けた Set-Cookie でないとブラウザが削除を受け付けない
  (await cookies()).delete({ name: ID_TOKEN_COOKIE_NAME, ...COOKIE_OPTIONS })
}
