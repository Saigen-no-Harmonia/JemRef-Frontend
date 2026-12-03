'use client'
import { useEffect } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { useRouter } from 'next/navigation'
import { firebaseAuth } from '@/lib/firebase/client'
import { refreshSession } from '@/features/auth/services/sessionSync'
import NProgress from 'nprogress'
import { SESSION_EXPIRED } from '@/lib/api/errors'

export default function AppError({
  error,
  reset,
  unstable_retry,
}: {
  error: Error & { digest?: string }
  reset: () => void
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

    let cancelled = false
    const unsubscribe = onAuthStateChanged(firebaseAuth, async (user) => {
      if (cancelled) return
      unsubscribe()

      if (!user) {
        router.replace('/')
        return
      }

      const ok = await refreshSession()
      if (cancelled) return
      if (ok) {
        reset()
      } else {
        router.replace('/')
      }
    })

    return () => {
      cancelled = true
      unsubscribe()
      NProgress.done()
    }
  }, [error, reset, router])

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
