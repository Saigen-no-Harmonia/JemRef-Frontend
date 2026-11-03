'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { checkHealthAction } from '../actions'

const POLLING_INTERVAL_MILLISECONDS = 30_000

// メンテナンス画面上で health を定期的に確認し、復帰したらトップへ戻す。
// 前回の確認が終わってから次を予約するので、応答が遅くてもリクエストは重ならない。
export function useHealthPolling() {
  const router = useRouter()

  useEffect(() => {
    let cancelled = false
    let timeoutID: ReturnType<typeof setTimeout> | undefined

    const poll = async () => {
      const status = await checkHealthAction()
      if (cancelled) return
      if (status === 'ok') {
        router.replace('/')
        return
      }
      timeoutID = setTimeout(poll, POLLING_INTERVAL_MILLISECONDS)
    }

    timeoutID = setTimeout(poll, POLLING_INTERVAL_MILLISECONDS)

    return () => {
      cancelled = true
      clearTimeout(timeoutID)
    }
  }, [router])
}
