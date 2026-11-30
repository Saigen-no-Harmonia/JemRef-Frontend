'use client'
import { useState, useTransition, type SubmitEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useToast } from '@/components/ui/Toast'
import {
  CONTRIBUTOR_ROLES,
  READ_STATUSES,
  RECORD_TYPES,
  type ContributorInfo,
  type ContributorRole,
  type RecordDetail,
  type RecordType,
} from '@/types/records'
import type { RecordFormResult } from '../actions'
import type { FieldErrors } from '../formData'
import { useUnsavedChangesGuard } from '../hooks/useUnsavedChangesGuard'
import { CONTRIBUTOR_ROLE_LABELS, READ_STATUS_LABELS, RECORD_TYPE_LABELS } from '../labels'
import { FormSection, RadioOption, SelectControl, SelectField, TextField, inputClassName } from './FormFields'
import { PublicationDateField } from './PublicationDateField'
import { RepeatableRows } from './RepeatableRows'

type Props = {
  action: (formData: FormData) => Promise<RecordFormResult>
  record?: RecordDetail
  submitLabel: string
  successMessage: string
  cancelHref: string
}

// 登録と編集で使う。編集では record の値を各入力欄の初期値にする
export function RecordForm({ action, record, submitLabel, successMessage, cancelHref }: Props) {
  const router = useRouter()
  const toast = useToast()
  const [type, setType] = useState<RecordType>(record?.type ?? 'authored_book')
  const [hasContainer, setHasContainer] = useState(!!record?.container)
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
      const result = await action(formData)
      if (result.ok) {
        toast.success(successMessage)
        router.push(`/records/${encodeURIComponent(result.recordID)}`)
        return
      }
      if (result.reason === 'invalid') {
        setFieldErrors(result.fieldErrors)
        return
      }
      setFieldErrors({})
      toast.error('保存に失敗しました。時間をおいてもう一度お試しください')
    })
  }

  return (
    <form onSubmit={handleSubmit} onInput={() => setIsDirty(true)} className="space-y-10">
      <fieldset>
        <legend className="mb-4 text-lg font-semibold text-slate-900">種別</legend>
        {/* 種別を変えると入力済みの項目と合わなくなるので、編集では変更させない。disabled の radio は送信されないので hidden で送る */}
        {record && <input type="hidden" name="type" value={record.type} />}
        <div className="grid grid-cols-3 gap-3">
          {RECORD_TYPES.map((recordType) => (
            <label
              key={recordType}
              className="flex items-center justify-center rounded-lg border text-center border-slate-300 bg-white px-4 py-3 text-base font-medium text-slate-700 transition-colors has-[:enabled]:cursor-pointer has-[:enabled]:hover:bg-slate-50 has-[:disabled]:cursor-not-allowed has-[:disabled:not(:checked)]:opacity-50 has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50 has-[:checked]:text-primary-700 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary-500/50"
            >
              <input
                type="radio"
                name="type"
                value={recordType}
                checked={type === recordType}
                onChange={() => setType(recordType)}
                disabled={!!record}
                className="sr-only"
              />
              {RECORD_TYPE_LABELS[recordType]}
            </label>
          ))}
        </div>
        {record && <p className="mt-1 text-xs text-slate-500">種別は登録後に変更できません</p>}
        {fieldErrors.type && <p className="mt-1 text-sm text-red-600">{fieldErrors.type}</p>}
      </fieldset>

      <FormSection title="題名">
        <TextField label="題名" name="mainTitle" required defaultValue={record?.mainTitle} error={fieldErrors.mainTitle} />
        <TextField label="副題" name="subTitle" defaultValue={record?.subTitle} />
        <TextField
          label="原題"
          name="originalTitle"
          hint="翻訳書の場合など"
          defaultValue={record?.optionValues?.originalTitle}
        />
      </FormSection>

      <FormSection title="著者等">
        <ContributorRows
          namePrefix="contributor"
          rowLabel="著者等"
          defaultRole="author"
          contributors={record?.contributors}
          error={fieldErrors.contributors}
        />
      </FormSection>

      <FormSection title="出版情報">
        {!isJournalArticle && <TextField label="出版社" name="publisher" defaultValue={record?.publisher} />}
        <PublicationDateField defaultValue={record?.publicationDate} error={fieldErrors.publicationDate} />
        {!isAuthoredBook && <TextField label="ページ範囲" name="pageRange" placeholder="15-46" defaultValue={record?.pageRange} />}
        {!isJournalArticle && (
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="版" name="edition" placeholder="第2版" defaultValue={record?.optionValues?.edition} />
            <TextField
              label="ISBN"
              name="isbn"
              inputMode="numeric"
              placeholder="9784130513555"
              defaultValue={record?.optionValues?.isbn}
            />
          </div>
        )}
      </FormSection>

      {!isAuthoredBook && (
        <FormSection title={isJournalArticle ? '掲載誌' : '収録書籍'}>
          {/* swagger 上は書名／誌名が必須だが、コンテナ自体は任意。登録するときだけ書名／誌名を必須にする */}
          <fieldset>
            <legend className="mb-3 text-sm font-medium text-slate-700">
              {isJournalArticle ? '掲載誌' : '収録書籍'}の情報
            </legend>
            <div className="flex flex-wrap gap-6">
              <RadioOption
                name="hasContainer"
                value="true"
                label="入力する"
                checked={hasContainer}
                onChange={() => setHasContainer(true)}
              />
              <RadioOption
                name="hasContainer"
                value="false"
                label="入力しない"
                checked={!hasContainer}
                onChange={() => setHasContainer(false)}
              />
            </div>
          </fieldset>
          {hasContainer && (
            <>
              <TextField
                label={isJournalArticle ? '誌名' : '書名'}
                name="containerMainTitle"
                required
                defaultValue={record?.container?.mainTitle}
                error={fieldErrors['container.mainTitle']}
              />
              <TextField label="副題" name="containerSubTitle" defaultValue={record?.container?.subTitle} />
              {!isJournalArticle && (
                <div>
                  <p className="mb-1 text-sm font-medium text-slate-700">編者等</p>
                  <ContributorRows
                    namePrefix="containerContributor"
                    rowLabel="編者等"
                    defaultRole="compiler"
                    contributors={record?.container?.contributors}
                    error={fieldErrors['container.contributors']}
                  />
                </div>
              )}
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField label="巻" name="containerVolume" placeholder="第1巻" defaultValue={record?.container?.volume} />
                {isJournalArticle && (
                  <TextField label="号" name="containerIssue" placeholder="第11号" defaultValue={record?.container?.issue} />
                )}
              </div>
            </>
          )}
        </FormSection>
      )}

      <FormSection title="既読ステータス">
        <SelectField
          label="既読ステータス"
          name="readStatus"
          defaultValue={record?.readStatus ?? ''}
          error={fieldErrors.readStatus}
        >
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
          initialCount={record?.memos?.length}
          error={fieldErrors.memos}
          renderRow={(rowKey, index) => (
            <div className="space-y-2">
              <input
                name="memoLabel"
                aria-label={`メモ${index + 1}のラベル`}
                placeholder="ラベル（例: 要約）"
                defaultValue={record?.memos?.[rowKey]?.label}
                className={inputClassName()}
              />
              <textarea
                name="memoContent"
                aria-label={`メモ${index + 1}の内容`}
                defaultValue={record?.memos?.[rowKey]?.content}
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
          initialCount={record?.urls?.length}
          error={fieldErrors.urls}
          renderRow={(rowKey, index) => (
            <div className="grid gap-2 sm:grid-cols-[12rem_1fr]">
              <input
                name="urlLabel"
                aria-label={`URL${index + 1}のラベル`}
                placeholder="ラベル（例: PDF）"
                defaultValue={record?.urls?.[rowKey]?.label}
                className={inputClassName()}
              />
              <input
                name="urlValue"
                type="url"
                aria-label={`URL${index + 1}`}
                placeholder="https://"
                defaultValue={record?.urls?.[rowKey]?.value}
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
            href={cancelHref}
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
            {submitLabel}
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
  contributors?: ContributorInfo[]
  error?: string
}

// 0 件でも空の 1 行を出す
function ContributorRows({ namePrefix, rowLabel, defaultRole, contributors, error }: ContributorRowsProps) {
  return (
    <RepeatableRows
      rowLabel={rowLabel}
      initialCount={Math.max(contributors?.length ?? 0, 1)}
      error={error}
      renderRow={(rowKey, index) => (
        <div className="grid grid-cols-[1fr_9rem] gap-2">
          <input
            name={`${namePrefix}Name`}
            aria-label={`${rowLabel}${index + 1}の名前`}
            placeholder="名前（例: 木村元）"
            defaultValue={contributors?.[rowKey]?.name}
            autoComplete="off"
            data-1p-ignore
            className={inputClassName()}
          />
          <SelectControl
            name={`${namePrefix}Role`}
            aria-label={`${rowLabel}${index + 1}の役割`}
            defaultValue={contributors?.[rowKey]?.role ?? defaultRole}
          >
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
