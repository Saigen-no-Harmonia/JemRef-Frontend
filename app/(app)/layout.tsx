import { unstable_rethrow } from 'next/navigation'
import { ReagreementDialog } from '@/features/auth'
import { getUserAgreements } from '@/lib/api/users'
import type { UserAgreement } from '@/types/users'

// layout で throw したエラーは同階層の (app)/error.tsx では捕捉されないため、ここでは握りつぶす。
// SessionExpiredError などはページ側の API 呼び出しで同じエラーになり、error.tsx が処理する。
async function getPendingAgreements(): Promise<UserAgreement[]> {
  try {
    const agreements = await getUserAgreements()
    return agreements.filter((agreement) => agreement.status === 'update_required')
  } catch (error) {
    unstable_rethrow(error)
    console.error('getPendingAgreements error', error)
    return []
  }
}

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const pendingAgreements = await getPendingAgreements()

  return (
    <main className="flex-1">
      <div className="mx-auto max-w-5xl px-6 py-8">
        {/* 再同意が必要な間はページ本体を描画しない */}
        {pendingAgreements.length > 0
          ? <ReagreementDialog agreements={pendingAgreements} />
          : children}
      </div>
    </main>
  )
}
