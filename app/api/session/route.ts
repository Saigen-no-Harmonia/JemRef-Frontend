import { NextRequest, NextResponse } from 'next/server'
import { setIDTokenCookie, clearIDTokenCookie } from '@/lib/auth/session'

// Route Handler には Server Actions のような CSRF 対策がないため、他サイトのフォームから
// 攻撃者の ID トークンを Cookie に書き込まれないよう、Origin を Host と照合する（Next の Server Actions と同じ方式）
function isSameOriginRequest(request: NextRequest): boolean {
  const origin = request.headers.get('origin')
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  if (!origin || !host) return false
  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 })
  }
  // text/plain のフォーム送信は CORS のプリフライトなしで届くので、JSON 以外は受け付けない
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return NextResponse.json({ error: 'unsupported media type' }, { status: 415 })
  }
  const body = await request.json().catch(() => null)
  const IDToken = body?.IDToken
  if (typeof IDToken !== 'string' || !IDToken) {
    return NextResponse.json({ error: 'IDToken required' }, { status: 400 })
  }
  await setIDTokenCookie(IDToken)
  return NextResponse.json({ ok: true })
}

export async function DELETE(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 })
  }
  await clearIDTokenCookie()
  return NextResponse.json({ ok: true })
}
