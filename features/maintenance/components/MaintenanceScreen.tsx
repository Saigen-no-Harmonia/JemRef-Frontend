'use client'
import { useHealthPolling } from '../hooks/useHealthPolling'

export function MaintenanceScreen() {
  useHealthPolling()

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-16 text-center sm:px-8 sm:py-20">
      <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
        ただいまメンテナンス中です
      </h1>
      <p className="mt-6 text-base leading-relaxed text-body">
        ご不便をおかけして申し訳ありません。
        <br />
        メンテナンスが終わり次第、自動的に元の画面へ戻ります。
      </p>
    </main>
  )
}
