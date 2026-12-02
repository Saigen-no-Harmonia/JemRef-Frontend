'use client'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import Link from 'next/link'
import { CheckIcon, PullDownIcon } from '@/components/ui/icons'

export type SortMenuOption = {
  label: string
  href: string
  selected: boolean
}

type Props = {
  options: SortMenuOption[]
}

export function RecordSortMenu({ options }: Props) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([])
  const menuID = useId()
  const selectedOption = options.find((option) => option.selected)

  useEffect(() => {
    if (!open) return
    itemRefs.current[0]?.focus()
    const handler = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  const focusItem = (index: number) => {
    const count = options.length
    itemRefs.current[(index + count) % count]?.focus()
  }

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const currentIndex = itemRefs.current.findIndex((item) => item === document.activeElement)
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        focusItem(currentIndex + 1)
        break
      case 'ArrowUp':
        event.preventDefault()
        focusItem(currentIndex - 1)
        break
      case 'Home':
        event.preventDefault()
        focusItem(0)
        break
      case 'End':
        event.preventDefault()
        focusItem(options.length - 1)
        break
      case 'Escape':
        event.preventDefault()
        setOpen(false)
        triggerRef.current?.focus()
        break
      case 'Tab':
        setOpen(false)
        break
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuID : undefined}
        onClick={() => setOpen(!open)}
        className="inline-flex h-10 shrink-0 items-center whitespace-nowrap justify-center gap-2 rounded-lg border border-slate-200 bg-white pl-4 pr-3 text-[1rem] font-medium text-slate-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500/50 cursor-pointer"
      >
        並び順：{selectedOption?.label}
        <PullDownIcon
          className={`h-4 w-4 text-slate-500 transition-transform duration-200 motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          id={menuID}
          role="menu"
          aria-label="並び順"
          onKeyDown={handleMenuKeyDown}
          className="absolute right-0 top-full z-20 mt-1 w-56 rounded-lg border border-slate-200 bg-white py-1 shadow-md transition-opacity duration-150 ease-out starting:opacity-0 motion-reduce:transition-none"
        >
          {options.map((option, index) => (
            <Link
              key={option.href}
              ref={(element) => {
                itemRefs.current[index] = element
              }}
              href={option.href}
              role="menuitem"
              tabIndex={-1}
              aria-current={option.selected ? 'true' : undefined}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-2 px-3 py-2 text-sm transition-colors hover:bg-gray-50 hover:text-slate-900 focus:outline-none focus-visible:bg-gray-50 focus-visible:text-slate-900 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-500/50 ${
                option.selected ? 'font-medium text-slate-900' : 'text-slate-700'
              }`}
            >
              {option.selected ? (
                <CheckIcon className="h-4 w-4 flex-shrink-0 text-primary-500" />
              ) : (
                <span className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
              )}
              {option.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
