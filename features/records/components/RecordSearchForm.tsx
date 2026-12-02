'use client'
import { Fragment, useId, useState } from 'react'
import Form from 'next/form'
import { PullDownIcon, SearchIcon } from '@/components/ui/icons'
import { buildRecordsHref, toSortValue, type RecordSearchConditions } from '../searchParams'

type Props = {
  conditions: RecordSearchConditions
}

const LABEL_CLASS_NAME = 'mb-1.5 block text-sm font-medium text-slate-900'
const TEXT_INPUT_CLASS_NAME =
  'h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base leading-normal text-slate-900 caret-primary-500 outline-none transition-colors placeholder:text-slate-500 hover:border-slate-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/50 [&::-webkit-search-cancel-button]:cursor-pointer'

export function RecordSearchForm({ conditions }: Props) {
  const [detailOpen, setDetailOpen] = useState(Boolean(conditions.contributorName || conditions.publishYear))
  const id = useId()
  const panelID = `${id}-detail`

  return (
    <Form
      action="/records"
      role="search"
      aria-label="書誌情報の検索"
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      {conditions.sort && <input type="hidden" name="sort" value={toSortValue(conditions.sort)} />}

      {/* defaultValue は再描画では入力欄に反映されないため、条件が変わったら作り直す。開閉の state まで初期化しないよう、作り直すのはこの中だけ */}
      <Fragment key={buildRecordsHref({ ...conditions, sort: undefined })}>
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[240px] flex-1 leading-normal">
            <label htmlFor={`${id}-title`} className={LABEL_CLASS_NAME}>
              タイトル
            </label>
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
              <input
                id={`${id}-title`}
                type="search"
                name="title"
                defaultValue={conditions.title}
                placeholder="主題・副題の一部"
                className={`${TEXT_INPUT_CLASS_NAME} pl-10`}
              />
            </div>
          </div>
          <button
            type="button"
            aria-expanded={detailOpen}
            aria-controls={panelID}
            onClick={() => setDetailOpen(!detailOpen)}
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg pl-3 pr-2 text-[1rem] font-medium leading-normal text-slate-700 transition-colors hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50 cursor-pointer"
          >
            詳細検索
            <PullDownIcon
              className={`h-5 w-5 text-slate-500 transition-transform duration-200 motion-reduce:transition-none ${detailOpen ? 'rotate-180' : ''}`}
            />
          </button>
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary-500 px-4 text-[1rem] font-medium leading-normal text-white transition-colors hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500/50 cursor-pointer"
          >
            検索
          </button>
        </div>

        {/* 閉じても入力値は送信する。閉じただけで条件が外れると、意図せず絞り込みが解除されるため */}
        <div
          id={panelID}
          inert={!detailOpen}
          className={`grid transition-[grid-template-rows] duration-200 motion-reduce:transition-none ${
            detailOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
          }`}
        >
          {/* overflow-hidden でフォーカスリングが切れないよう、リングの幅だけ内側に余白を取る */}
          <div className="-m-1 overflow-hidden p-1">
            <fieldset className="flex flex-wrap items-end gap-4 pt-4">
              <legend className="sr-only">詳細検索の条件</legend>
              <div className="min-w-[200px] flex-1 leading-normal">
                <label htmlFor={`${id}-contributor`} className={LABEL_CLASS_NAME}>
                  著者・編者名
                </label>
                <input
                  id={`${id}-contributor`}
                  type="search"
                  name="contributor"
                  defaultValue={conditions.contributorName}
                  placeholder="名前の一部"
                  className={TEXT_INPUT_CLASS_NAME}
                />
              </div>
              <div className="w-28 leading-normal">
                <label htmlFor={`${id}-year`} className={LABEL_CLASS_NAME}>
                  出版年
                </label>
                <input
                  id={`${id}-year`}
                  type="text"
                  name="year"
                  inputMode="numeric"
                  autoComplete="off"
                  data-1p-ignore
                  pattern="\d{4}"
                  maxLength={4}
                  title="西暦4桁で入力してください"
                  defaultValue={conditions.publishYear}
                  placeholder="2026"
                  className={`${TEXT_INPUT_CLASS_NAME} tabular-nums`}
                />
              </div>
            </fieldset>
          </div>
        </div>
      </Fragment>
    </Form>
  )
}
