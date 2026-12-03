'use client'
import { useEffect } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { useRouter } from 'next/navigation'
import { firebaseAuth } from '@/lib/firebase/client'
import { clearSession, refreshSession } from '@/features/auth/services/sessionSync'
import NProgress from 'nprogress'
import { SESSION_EXPIRED } from '@/lib/api/errors'

// 更新したばかりのトークンでも E0001 が返るなら更新では直らないので、繰り返さずにログアウトさせる
const REFRESH_COOLDOWN_MILLISECONDS = 10_000
let lastRefreshedAt = 0

export default function AppError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string }
  unstable_retry: () => void
}) {
  const router = useRouter()
  const isSessionExpired = error.message === SESSION_EXPIRED

  useEffect(() => {
    if (!isSessionExpired) console.error(error)
  }, [error, isSessionExpired])

  useEffect(() => {
    if (error.message !== SESSION_EXPIRED) return

    NProgress.start()

    // Cookie を残したまま / に行くと /records へ戻され、また E0001 になる
    async function signOutAndLeave() {
      await clearSession()
      await signOut(firebaseAuth)
      if (!cancelled) router.replace('/')
    }

    let cancelled = false
    const unsubscribe = onAuthStateChanged(firebaseAuth, async (user) => {
      if (cancelled) return
      unsubscribe()

      if (!user || Date.now() - lastRefreshedAt < REFRESH_COOLDOWN_MILLISECONDS) {
        await signOutAndLeave()
        return
      }

      lastRefreshedAt = Date.now()
      const ok = await refreshSession()
      if (cancelled) return
      if (ok) {
        // reset() は Server Component を再取得せず同じエラーを再 throw するので、retry で取り直す
        unstable_retry()
      } else {
        await signOutAndLeave()
      }
    })

    return () => {
      cancelled = true
      unsubscribe()
      NProgress.done()
    }
  }, [error, unstable_retry, router])

  if (isSessionExpired) return null

  return (
    <div className="py-16 text-center sm:py-20">
      <h1 className="text-3xl font-bold text-slate-900">
        エラーが発生しました
      </h1>
      <p className="mt-6 text-base leading-relaxed text-body">
        サーバーとの通信に失敗しました。
        <br />
        時間をおいて再度お試しください。
      </p>
      <button
        type="button"
        onClick={() => unstable_retry()}
        className="mt-8 inline-flex h-10 cursor-pointer items-center justify-center rounded-lg bg-primary-500 px-4 text-base font-medium text-white transition-colors hover:bg-primary-700"
      >
        再読み込み
      </button>
    </div>
  )
}
