'use client'
import { signOut } from 'firebase/auth'
import type { useRouter } from 'next/navigation'
import { firebaseAuth } from '@/lib/firebase/client'
import { clearSession } from './sessionSync'

let loggingOut: Promise<void> | null = null

export function logout(router: ReturnType<typeof useRouter>): Promise<void> {
  loggingOut ??= (async () => {
    try { await clearSession() } catch {}
    try { await signOut(firebaseAuth) } catch {}
    router.push('/')
    router.refresh()
  })()
  return loggingOut
}
