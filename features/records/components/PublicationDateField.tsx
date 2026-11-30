'use client'
import { useId, useState } from 'react'
import { SelectControl } from './FormFields'

// 年・月・日を分けて選ばせる。年だけ・年月だけでも登録できるので、カレンダー型のピッカーは使わない。
// 配置は melta-ui/foundations/prohibited.md の日付セレクト（flex・年 w-28・月日 w-20・年月日のサフィックス）に合わせる。

type Props = {
  // Backend の形（2022 / 2022-11 / 2022-11-30）
  defaultValue?: string
  error?: string
}

const OLDEST_YEAR = 1800
const MONTHS = Array.from({ length: 12 }, (_, index) => index + 1)

export function PublicationDateField({ defaultValue, error }: Props) {
  const id = useId()
  const hintID = `${id}-hint`
  const errorID = `${id}-error`
  const describedBy = [hintID, error && errorID].filter(Boolean).join(' ')

  const initial = splitPublicationDate(defaultValue)
  const [year, setYear] = useState(initial.year)
  const [month, setMonth] = useState(initial.month)
  const [day, setDay] = useState(initial.day)
  const years = getYearOptions(initial.year)
  const dayCount = getDayCount(year, month)

  // 上位の欄を外したら下位も外す。選択中の日がなくなったとき（2月30日など）も日を未選択に戻す
  const handleYearChange = (value: string) => {
    setYear(value)
    if (!value) {
      setMonth('')
      setDay('')
    } else if (Number(day) > getDayCount(value, month)) {
      setDay('')
    }
  }

  const handleMonthChange = (value: string) => {
    setMonth(value)
    if (!value || Number(day) > getDayCount(year, value)) setDay('')
  }

  return (
    <fieldset aria-describedby={describedBy}>
      <legend className="mb-1 block text-sm font-medium text-slate-700">出版年月日</legend>
      <div className="flex flex-wrap items-center gap-2">
        <div className="w-28">
          <SelectControl
            name="publicationYear"
            aria-label="出版年"
            aria-invalid={!!error}
            value={year}
            onChange={(event) => handleYearChange(event.target.value)}
            hasError={!!error}
          >
            <option value="">—</option>
            {years.map((value) => (
              <option key={value} value={String(value)}>
                {value}
              </option>
            ))}
          </SelectControl>
        </div>
        <span className="text-sm text-body" aria-hidden="true">年</span>
        <div className="w-20">
          <SelectControl
            name="publicationMonth"
            aria-label="出版月"
            aria-invalid={!!error}
            value={month}
            onChange={(event) => handleMonthChange(event.target.value)}
            disabled={!year}
            hasError={!!error}
          >
            <option value="">—</option>
            {MONTHS.map((value) => (
              <option key={value} value={String(value)}>
                {value}
              </option>
            ))}
          </SelectControl>
        </div>
        <span className="text-sm text-body" aria-hidden="true">月</span>
        <div className="w-20">
          <SelectControl
            name="publicationDay"
            aria-label="出版日"
            aria-invalid={!!error}
            value={day}
            onChange={(event) => setDay(event.target.value)}
            disabled={!month}
            hasError={!!error}
          >
            <option value="">—</option>
            {Array.from({ length: dayCount }, (_, index) => index + 1).map((value) => (
              <option key={value} value={String(value)}>
                {value}
              </option>
            ))}
          </SelectControl>
        </div>
        <span className="text-sm text-body" aria-hidden="true">日</span>
      </div>
      <p id={hintID} className="mt-1 text-xs text-slate-500">
        年だけ、年と月だけでも登録できます
      </p>
      {error && (
        <p id={errorID} className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
    </fieldset>
  )
}

function splitPublicationDate(value?: string) {
  const [year = '', month, day] = value?.split('-') ?? []
  return {
    year,
    month: month ? String(Number(month)) : '',
    day: day ? String(Number(day)) : '',
  }
}

// 新しい年から並べる。範囲外の年で登録済みの書誌を編集しても値が消えないよう、その年も加える
function getYearOptions(registeredYear: string): number[] {
  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: currentYear - OLDEST_YEAR + 1 }, (_, index) => currentYear - index)
  const registered = Number(registeredYear)
  if (registeredYear && !years.includes(registered)) {
    years.push(registered)
    years.sort((a, b) => b - a)
  }
  return years
}

function getDayCount(year: string, month: string): number {
  if (!month) return 31
  const date = new Date(0)
  date.setUTCFullYear(Number(year), Number(month), 0)
  return date.getUTCDate()
}
