import { unstable_rethrow } from 'next/navigation'
import { Markdown } from '@/components/ui/Markdown'
import { ReagreementDialog } from '@/features/auth'
import { getPolicy, PolicyTypeSchema } from '@/lib/api/policies'
import { getUserAgreements } from '@/lib/api/users'
import type { Policy } from '@/types/policies'

// layout で throw したエラーは同階層の (app)/error.tsx では捕捉されないため、ここでは握りつぶす。
// SessionExpiredError などはページ側の API 呼び出しで同じエラーになり、error.tsx が処理する。
async function getPendingPolicies(): Promise<Policy[]> {
  try {
    const agreements = await getUserAgreements()
    const pendingPolicyTypes = agreements
      .filter((agreement) => agreement.status === 'update_required')
      .flatMap((agreement) => {
        const result = PolicyTypeSchema.safeParse(agreement.policyType)
        return result.success ? [result.data] : []
      })
    return await Promise.all(pendingPolicyTypes.map((policyType) => getPolicy(policyType)))
  } catch (error) {
    unstable_rethrow(error)
    console.error('getPendingPolicies error', error)
    return []
  }
}

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const [pendingPolicy] = await getPendingPolicies()

  return (
    <main className="flex-1">
      <div className="mx-auto max-w-5xl px-6 py-8">
        {pendingPolicy
          ? (
            <ReagreementDialog key={pendingPolicy.policyType} policy={pendingPolicy}>
              <Markdown>{pendingPolicy.content}</Markdown>
            </ReagreementDialog>
          )
          : children}
      </div>
    </main>
  )
}
