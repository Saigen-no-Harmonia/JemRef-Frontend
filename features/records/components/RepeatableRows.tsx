'use client'
import { useRef, useState, type ReactNode } from 'react'

type Props = {
  rowLabel: string
  initialCount?: number
  error?: string
  renderRow: (rowKey: number, index: number) => ReactNode
}

// 行の追加・削除ができる入力欄の並び。
// key を index にすると途中の行を消したときに入力値がずれるので、行ごとに採番した key を持つ。
// 初期の行の key は 0〜initialCount-1、追加した行はそれ以降なので、初期値は rowKey で引く（index だと行を消した後にずれる）。
export function RepeatableRows({ rowLabel, initialCount = 0, error, renderRow }: Props) {
  const nextKeyRef = useRef(initialCount)
  const [rowKeys, setRowKeys] = useState(() => Array.from({ length: initialCount }, (_, index) => index))

  const addRow = () => {
    setRowKeys((keys) => [...keys, nextKeyRef.current])
    nextKeyRef.current += 1
  }

  const removeRow = (removedKey: number) => {
    setRowKeys((keys) => keys.filter((key) => key !== removedKey))
  }

  return (
    <div className="space-y-3">
      {rowKeys.map((key, index) => (
        <div key={key} className="flex items-start gap-2">
          <div className="min-w-0 flex-1">{renderRow(key, index)}</div>
          <button
            type="button"
            onClick={() => removeRow(key)}
            aria-label={`${rowLabel}${index + 1}を削除`}
            className="mt-1.5 inline-flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      ))}
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="button"
        onClick={addRow}
        className="inline-flex h-9 items-center gap-1 rounded-lg px-3 text-sm font-medium text-primary-600 transition-colors hover:bg-primary-50 cursor-pointer"
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m-8-8h16" />
        </svg>
        {rowLabel}を追加
      </button>
    </div>
  )
}
