'use client'

import { useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

type Option = { value: string; label: string }

export function Select({
  options,
  value,
  onChange,
  placeholder = 'Select...',
}: {
  options: Option[]
  value: string
  onChange: (v: string) => void
  placeholder?: string
}) {
  const [open, setOpen] = useState(false)
  const selected = options.find((o) => o.value === value)

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={cn(
          'flex h-9 w-full min-w-0 items-center justify-between rounded-lg border border-border bg-background px-3 py-1 text-sm shadow-sm transition-colors',
          'hover:bg-muted/50 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40',
        )}
      >
        <span className={selected ? '' : 'text-muted-foreground'}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown className="size-4 text-muted-foreground" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-xl border border-border bg-popover shadow-lg">
            {options.map((o) => (
              <button
                key={o.value}
                type="button"
                onClick={() => { onChange(o.value); setOpen(false) }}
                className={cn(
                  'flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors hover:bg-muted',
                  o.value === value && 'bg-primary/5 font-medium text-primary',
                )}
              >
                {o.value === value && <Check className="size-3.5 shrink-0" />}
                <span className={o.value !== value ? 'ml-5' : ''}>{o.label}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
