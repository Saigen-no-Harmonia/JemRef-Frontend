'use client'
import { useId, type ComponentProps, type ReactNode } from 'react'

// 登録フォーム用の入力部品。melta-ui/patterns/form.md の「ラベルは上・エラーは直下」に合わせる。

// MARK: - スタイル
export function inputClassName(hasError = false) {
  return `w-full rounded-lg border bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/50 ${
    hasError ? 'border-red-500' : 'border-slate-300'
  }`
}

// MARK: - 枠
type ControlProps = {
  id: string
  'aria-invalid': boolean
  'aria-describedby': string | undefined
}

type FieldProps = {
  label: string
  required?: boolean
  hint?: string
  error?: string
  children: (controlProps: ControlProps) => ReactNode
}

// ラベル・ヒント・エラーと入力欄を id でつなぐ
export function Field({ label, required, hint, error, children }: FieldProps) {
  const id = useId()
  const hintID = `${id}-hint`
  const errorID = `${id}-error`
  const describedBy = [hint && hintID, error && errorID].filter(Boolean).join(' ') || undefined

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      {children({ id, 'aria-invalid': !!error, 'aria-describedby': describedBy })}
      {hint && (
        <p id={hintID} className="mt-1 text-xs text-slate-500">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorID} className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

// MARK: - 入力欄
type TextFieldProps = Omit<FieldProps, 'children'> & Omit<ComponentProps<'input'>, 'id' | 'className'>

export function TextField({ label, required, hint, error, ...inputProps }: TextFieldProps) {
  return (
    <Field label={label} required={required} hint={hint} error={error}>
      {(controlProps) => (
        <input {...inputProps} {...controlProps} required={required} className={inputClassName(!!error)} />
      )}
    </Field>
  )
}

type SelectFieldProps = Omit<FieldProps, 'children'> & Omit<ComponentProps<'select'>, 'id' | 'className'>

export function SelectField({ label, required, hint, error, ...selectProps }: SelectFieldProps) {
  return (
    <Field label={label} required={required} hint={hint} error={error}>
      {(controlProps) => <SelectControl {...selectProps} {...controlProps} required={required} hasError={!!error} />}
    </Field>
  )
}

// select はネイティブの矢印を消して自前のシェブロンを出す（melta-ui/components/select.md）
export function SelectControl({ hasError, ...selectProps }: ComponentProps<'select'> & { hasError?: boolean }) {
  return (
    <div className="relative">
      <select
        {...selectProps}
        className={`${inputClassName(hasError)} appearance-none pr-10 disabled:cursor-not-allowed disabled:opacity-50`}
      />
      <svg
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
      </svg>
    </div>
  )
}

// melta-ui/components/radio.md の横並び。丸の見た目は globals.css の input[type="radio"] で整える
type RadioOptionProps = { label: string } & Omit<ComponentProps<'input'>, 'type' | 'className'>

export function RadioOption({ label, disabled, ...inputProps }: RadioOptionProps) {
  return (
    <label className={`inline-flex items-center gap-2 ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
      <input
        {...inputProps}
        type="radio"
        disabled={disabled}
        className="border-slate-300 text-primary-500 focus:ring-2 focus:ring-primary-500/50"
      />
      <span className={`text-sm ${disabled ? 'text-slate-400' : 'text-slate-700'}`}>{label}</span>
    </label>
  )
}

// MARK: - グループ
export function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-4 text-lg font-semibold text-slate-900">{title}</legend>
      <div className="space-y-5">{children}</div>
    </fieldset>
  )
}
