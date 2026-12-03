import Link from 'next/link'

export const metadata = {
  title: 'ページが見つかりません — JemRef',
}

// (app)/layout.tsx の <main> の外で描画されるので、自前で flex-1 の <main> を持つ
export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-16 text-center sm:px-8 sm:py-20">
      <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
        ページが見つかりません
      </h1>
      <p className="mt-6 text-base leading-relaxed text-body">
        お探しのページは削除されたか、URL が間違っている可能性があります。
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex h-10 items-center justify-center rounded-lg bg-primary-500 px-4 text-base font-medium text-white transition-colors hover:bg-primary-700"
      >
        トップへ戻る
      </Link>
    </main>
  )
}
