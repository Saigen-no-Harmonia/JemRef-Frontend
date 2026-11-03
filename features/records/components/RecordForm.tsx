'use client'
import { useState, useTransition, type SubmitEvent } from 'react'
import Link from 'next/link'
import { useToast } from '@/components/ui/Toast'
import { CONTRIBUTOR_ROLES, READ_STATUSES, RECORD_TYPES, type ContributorRole, type RecordType } from '@/types/records'
import { createRecordAction } from '../actions'
import type { FieldErrors } from '../formData'
import { useUnsavedChangesGuard } from '../hooks/useUnsavedChangesGuard'
import { CONTRIBUTOR_ROLE_LABELS, READ_STATUS_LABELS, RECORD_TYPE_LABELS } from '../labels'
import { FormSection, SelectControl, SelectField, TextField, inputClassName } from './FormFields'
import { RepeatableRows } from './RepeatableRows'

export function RecordForm() {
  const toast = useToast()
  const [type, setType] = useState<RecordType>('authored_book')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [isPending, startTransition] = useTransition()
  const [isDirty, setIsDirty] = useState(false)
  useUnsavedChangesGuard(isDirty)

  const isAuthoredBook = type === 'authored_book'
  const isJournalArticle = type === 'journal_article'
  const hasErrors = Object.keys(fieldErrors).length > 0

  // <form action> は完了時にフォームをリセットするので、検証エラーで入力が消えないよう onSubmit から呼ぶ
  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    startTransition(async () => {
      // 成功時は詳細画面へ redirect されるので、戻ってくるのは失敗のときだけ
      const result = await createRecordAction(formData)
      if (result.reason === 'invalid') {
        setFieldErrors(result.fieldErrors)
        return
      }
      setFieldErrors({})
      toast.error('登録に失敗しました。時間をおいてもう一度お試しください')
    })
  }

  return (
    <form onSubmit={handleSubmit} onInput={() => setIsDirty(true)} className="space-y-10">
      <fieldset>
        <legend className="mb-4 text-lg font-semibold text-slate-900">種別</legend>
        <div className="grid grid-cols-3 gap-3">
          {RECORD_TYPES.map((recordType) => (
            <label
              key={recordType}
              className="flex cursor-pointer items-center justify-center rounded-lg border text-center border-slate-300 bg-white px-4 py-3 text-base font-medium text-slate-700 transition-colors hover:bg-slate-50 has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50 has-[:checked]:text-primary-700 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary-500/50"
            >
              <input
                type="radio"
                name="type"
                value={recordType}
                checked={type === recordType}
                onChange={() => setType(recordType)}
                className="sr-only"
              />
              {RECORD_TYPE_LABELS[recordType]}
            </label>
          ))}
        </div>
        {fieldErrors.type && <p className="mt-1 text-sm text-red-600">{fieldErrors.type}</p>}
      </fieldset>

      <FormSection title="題名">
        <TextField label="題名" name="mainTitle" required error={fieldErrors.mainTitle} />
        <TextField label="副題" name="subTitle" />
        <TextField label="原題" name="originalTitle" hint="翻訳書の場合など" />
      </FormSection>

      <FormSection title="著者等">
        <ContributorRows
          namePrefix="contributor"
          rowLabel="著者等"
          defaultRole="author"
          error={fieldErrors.contributors}
        />
      </FormSection>

      <FormSection title="出版情報">
        {!isJournalArticle && <TextField label="出版社" name="publisher" />}
        <TextField
          label="出版年月日"
          name="publicationDate"
          placeholder="2022-11-30"
          hint="年のみ（2022）や年月（2022-11）でも登録できます"
          inputMode="numeric"
          error={fieldErrors.publicationDate}
        />
        {!isAuthoredBook && <TextField label="ページ範囲" name="pageRange" placeholder="15-46" />}
        {!isJournalArticle && (
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="版" name="edition" placeholder="第2版" />
            <TextField label="ISBN" name="isbn" inputMode="numeric" placeholder="9784130513555" />
          </div>
        )}
      </FormSection>

      {!isAuthoredBook && (
        <FormSection title={isJournalArticle ? '掲載誌' : '収録書籍'}>
          <TextField
            label={isJournalArticle ? '誌名' : '書名'}
            name="containerMainTitle"
            required
            error={fieldErrors['container.mainTitle']}
          />
          <TextField label="副題" name="containerSubTitle" />
          {!isJournalArticle && (
            <div>
              <p className="mb-1 text-sm font-medium text-slate-700">編者等</p>
              <ContributorRows
                namePrefix="containerContributor"
                rowLabel="編者等"
                defaultRole="compiler"
                error={fieldErrors['container.contributors']}
              />
            </div>
          )}
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="巻" name="containerVolume" placeholder="第1巻" />
            {isJournalArticle && <TextField label="号" name="containerIssue" placeholder="第11号" />}
          </div>
        </FormSection>
      )}

      <FormSection title="既読ステータス">
        <SelectField label="既読ステータス" name="readStatus" defaultValue="" error={fieldErrors.readStatus}>
          <option value="">未設定</option>
          {READ_STATUSES.map((readStatus) => (
            <option key={readStatus} value={readStatus}>
              {READ_STATUS_LABELS[readStatus]}
            </option>
          ))}
        </SelectField>
      </FormSection>

      <FormSection title="メモ">
        <RepeatableRows
          rowLabel="メモ"
          error={fieldErrors.memos}
          renderRow={(index) => (
            <div className="space-y-2">
              <input name="memoLabel" aria-label={`メモ${index + 1}のラベル`} placeholder="ラベル（例: 要約）" className={inputClassName()} />
              <textarea
                name="memoContent"
                aria-label={`メモ${index + 1}の内容`}
                rows={3}
                className={`${inputClassName()} resize-y`}
              />
            </div>
          )}
        />
      </FormSection>

      <FormSection title="URL">
        <RepeatableRows
          rowLabel="URL"
          error={fieldErrors.urls}
          renderRow={(index) => (
            <div className="grid gap-2 sm:grid-cols-[12rem_1fr]">
              <input name="urlLabel" aria-label={`URL${index + 1}のラベル`} placeholder="ラベル（例: PDF）" className={inputClassName()} />
              <input
                name="urlValue"
                type="url"
                aria-label={`URL${index + 1}`}
                placeholder="https://"
                className={inputClassName(!!fieldErrors.urls)}
              />
            </div>
          )}
        />
      </FormSection>

      <div className="border-t border-slate-200 pt-6">
        {hasErrors && (
          <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            入力内容に誤りがあります。赤字の項目を確認してください
          </p>
        )}
        <div className="flex justify-end gap-3">
          <Link
            href="/records"
            className="inline-flex h-10 items-center justify-center rounded-lg px-4 text-base font-medium text-slate-700 transition-colors hover:bg-gray-100"
          >
            キャンセル
          </Link>
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary-500 px-4 text-base font-medium text-white transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-75 cursor-pointer"
          >
            {isPending && <div aria-hidden="true" className="inline-spinner" />}
            登録する
          </button>
        </div>
      </div>
    </form>
  )
}

// MARK: - 著者等の行
type ContributorRowsProps = {
  namePrefix: 'contributor' | 'containerContributor'
  rowLabel: string
  defaultRole: ContributorRole
  error?: string
}

function ContributorRows({ namePrefix, rowLabel, defaultRole, error }: ContributorRowsProps) {
  return (
    <RepeatableRows
      rowLabel={rowLabel}
      initialCount={1}
      error={error}
      renderRow={(index) => (
        <div className="grid grid-cols-[1fr_9rem] gap-2">
          <input
            name={`${namePrefix}Name`}
            aria-label={`${rowLabel}${index + 1}の名前`}
            placeholder="名前（例: 木村元）"
            className={inputClassName()}
          />
          <SelectControl name={`${namePrefix}Role`} aria-label={`${rowLabel}${index + 1}の役割`} defaultValue={defaultRole}>
            {CONTRIBUTOR_ROLES.map((role) => (
              <option key={role} value={role}>
                {CONTRIBUTOR_ROLE_LABELS[role]}
              </option>
            ))}
          </SelectControl>
        </div>
      )}
    />
  )
}
