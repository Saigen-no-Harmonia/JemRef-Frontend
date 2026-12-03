import { Markdown } from '@/components/ui/Markdown'
import { getPolicy } from '@/lib/api/policies'

export const metadata = {
  title: 'プライバシーポリシー — JemRef',
}

export default async function PrivacyPolicyPage() {
  const policy = await getPolicy('privacy_policy')

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-16 sm:px-8 sm:py-20">
      <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
        {policy.label}
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        発効日: {policy.effectiveDate}（バージョン {policy.latestVersion}）
      </p>

      <div className="mt-10 text-base leading-relaxed text-body">
        <Markdown>{policy.content}</Markdown>
      </div>
    </main>
  )
}
