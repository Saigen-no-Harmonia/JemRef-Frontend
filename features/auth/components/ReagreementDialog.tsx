'use client'
import { useEffect, useId, useState, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { useToast } from '@/components/ui/Toast'
import { agreeToPoliciesAction } from '@/features/auth/actions'
import type { Policy } from '@/types/policies'

type Props = {
  policy: Policy
  children: ReactNode
}

export function ReagreementDialog({ policy, children }: Props) {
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
    const result = await agreeToPoliciesAction([
      { policyType: policy.policyType, version: policy.latestVersion },
    ])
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

      <div className="relative flex max-h-full w-full max-w-lg flex-col rounded-xl bg-white p-6 shadow-md">
        <h2 id={titleId} className="text-lg font-semibold text-slate-900">
          {policy.label}が更新されました
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-body">
          引き続きご利用いただくには、以下の内容をご確認のうえ同意してください。
        </p>

        <div
          tabIndex={0}
          aria-label={`${policy.label}本文`}
          className="mt-4 max-h-[60vh] min-h-0 flex-1 overflow-y-auto rounded-lg border border-slate-200 bg-gray-50 p-4 text-sm leading-relaxed text-body focus:outline-none focus:ring-2 focus:ring-primary-500/30"
        >
          {children}
        </div>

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
