'use client'
import { useEffect, useId, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useToast } from '@/components/ui/Toast'
import { agreeToPoliciesAction } from '@/features/auth/actions'
import type { UserAgreement } from '@/types/users'

const POLICY_PATHS: Record<string, string> = {
  terms: '/terms',
  privacy_policy: '/privacy-policy',
}

type Props = {
  agreements: UserAgreement[]
}

export function ReagreementDialog({ agreements }: Props) {
  const titleId = useId()
  const router = useRouter()
  const toast = useToast()
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const original = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = original }
  }, [])

  const handleAgree = async () => {
    if (submitting) return
    setSubmitting(true)
    const result = await agreeToPoliciesAction(
      agreements.map(({ policyType, latestVersion }) => ({ policyType, version: latestVersion }))
    )
    if (!result.ok) {
      setSubmitting(false)
      toast.error('同意の送信に失敗しました。もう一度お試しください')
      return
    }
    router.refresh()
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div className="fixed inset-0 bg-black/50" aria-hidden="true" />

      <div className="relative w-full max-w-sm rounded-xl bg-white p-6 shadow-md">
        <h2 id={titleId} className="text-lg font-semibold text-slate-900">
          規約が更新されました
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-body">
          引き続きご利用いただくには、更新された以下の内容をご確認のうえ同意してください。
        </p>

        <ul className="mt-4 space-y-2">
          {agreements.map((agreement) => {
            const path = POLICY_PATHS[agreement.policyType]
            return (
              <li
                key={agreement.policyType}
                className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                {path ? (
                  <a
                    href={path}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-primary-600 underline hover:text-primary-700"
                  >
                    {agreement.label}
                  </a>
                ) : (
                  <span className="font-medium text-slate-900">{agreement.label}</span>
                )}
                <span className="text-slate-500">
                  v{agreement.agreedVersion} → v{agreement.latestVersion}
                </span>
              </li>
            )
          })}
        </ul>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={handleAgree}
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 h-10 px-4 text-[1rem] font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600 active:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500/50 transition-colors disabled:cursor-not-allowed disabled:opacity-75"
          >
            {submitting && <div aria-hidden="true" className="inline-spinner" />}
            同意する
          </button>
        </div>
      </div>
    </div>
  )
}
