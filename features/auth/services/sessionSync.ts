'use client'
import { firebaseAuth } from "@/lib/firebase/client"

export async function syncSession(IDToken: string): Promise<boolean> {
  const response = await fetch('/api/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ IDToken }),
  })
  return response.ok
}

// ログアウトは Server Action ではなくこれで Cookie を消す。Server Action で Cookie を変えると、
// Next が今のページを Cookie なしで再描画し、認証付き API が 401 になるため
export async function clearSession(): Promise<boolean> {
  const response = await fetch('/api/session', {
    method: 'DELETE'
  })
  return response.ok
}

export async function refreshSession(): Promise<boolean> {
  const user = firebaseAuth.currentUser
  if (!user) return false
  try {
    const IDToken = await user.getIdToken(true)
    return await syncSession(IDToken)
  } catch {
    return false
  }
}
