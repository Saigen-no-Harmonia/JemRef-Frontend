import { NextRequest, NextResponse } from 'next/server'
import { ID_TOKEN_COOKIE_NAME } from '@/lib/auth/cookie'

export function proxy(request: NextRequest) {
  const IDToken = request.cookies.get(ID_TOKEN_COOKIE_NAME)?.value
  if (!IDToken) {
    return NextResponse.redirect(new URL('/', request.url))
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/records/:path*', '/settings/:path*']
}
