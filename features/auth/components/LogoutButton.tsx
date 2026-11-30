'use client'
import { useRouter } from 'next/navigation'
import { signOut } from 'firebase/auth'
import { firebaseAuth } from '@/lib/firebase/client'
import { clearSession } from '../services/sessionSync'

export function LogoutButton({ className }: { className?: string }) {
  const router = useRouter()

  const handleClick = async() => {
    try {
      await clearSession()
    } finally {
      try {
        await signOut(firebaseAuth)
      } catch {}
      router.push('/')
      router.refresh()
    }
  }

  return (
    <button onClick={handleClick} className={className} type="button"> 
      ログアウト
    </button>
  )
}
