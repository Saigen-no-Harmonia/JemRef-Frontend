'use client'
import { useRouter } from 'next/navigation'
import { logout } from '../services/logout'

export function LogoutButton({ className }: { className?: string }) {
  const router = useRouter()

  const handleClick = () => logout(router)

  return (
    <button onClick={handleClick} className={className} type="button"> 
      ログアウト
    </button>
  )
}
