'use client'
import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useToast } from '@/components/ui/Toast'
import { deleteRecordAction } from '../actions'

type Props = {
  recordID: string
  title: string
}

export function DeleteRecordButton({ recordID, title }: Props) {
  const router = useRouter()
  const toast = useToast()
  const [isPending, startTransition] = useTransition()

  const handleClick = () => {
    if (!window.confirm(`「${title}」を削除しますか？この操作は取り消せません`)) return
    startTransition(async () => {
      const result = await deleteRecordAction(recordID)
      if (!result.ok) {
        toast.error('削除に失敗しました。時間をおいてもう一度お試しください')
        return
      }
      toast.success('書誌情報を削除しました')
      router.push('/records')
    })
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      className="inline-flex h-9 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-75 cursor-pointer"
    >
      {isPending && <div aria-hidden="true" className="inline-spinner" />}
      削除
    </button>
  )
}
