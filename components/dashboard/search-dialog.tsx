'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Search, Users, Stethoscope, CalendarDays, Pill, FileText, UserCog, ArrowRight } from 'lucide-react'

const TYPE_ICONS: Record<string, typeof Users> = {
  patient: Users,
  doctor: Stethoscope,
  appointment: CalendarDays,
  medicine: Pill,
  document: FileText,
  staff: UserCog,
}

type SearchResult = {
  type: string
  id: string
  title: string
  subtitle: string
  href: string
}

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [selected, setSelected] = useState(0)
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (open) {
      setQuery('')
      setResults([])
      setSelected(0)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    if (query.length < 2) { setResults([]); return }
    setLoading(true)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(async () => {
      const r = await fetch(`/api/search?q=${encodeURIComponent(query)}`)
      const data = await r.json()
      setResults(data)
      setSelected(0)
      setLoading(false)
    }, 200)
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [query, open])

  const navigate = useCallback((href: string) => {
    onClose()
    router.push(href)
  }, [router, onClose])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelected((s) => Math.min(s + 1, results.length - 1)) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setSelected((s) => Math.max(s - 1, 0)) }
    if (e.key === 'Enter' && results[selected]) { navigate(results[selected].href) }
    if (e.key === 'Escape') { onClose() }
  }

  if (!open) return null

  return (
    <>
      <div className="fixed inset-0 z-50 bg-foreground/30 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed left-1/2 top-[15%] z-50 w-full max-w-xl -translate-x-1/2">
        <div className="overflow-hidden rounded-2xl border border-border bg-popover shadow-2xl">
          <div className="flex items-center gap-3 border-b border-border px-4 py-3">
            <Search className="size-5 text-muted-foreground shrink-0" />
            <input
              ref={inputRef}
              type="text"
              placeholder="Search patients, doctors, records…"
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <kbd className="hidden rounded-md border border-border bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground sm:inline-block">
              ESC
            </kbd>
          </div>

          {loading && (
            <div className="flex items-center justify-center py-8 text-sm text-muted-foreground">
              <span className="animate-pulse">Searching…</span>
            </div>
          )}

          {!loading && query.length >= 2 && results.length === 0 && (
            <div className="py-8 text-center text-sm text-muted-foreground">
              No results found for &quot;{query}&quot;
            </div>
          )}

          {results.length > 0 && (
            <ul className="max-h-80 overflow-y-auto p-2">
              {results.map((r, i) => {
                const Icon = TYPE_ICONS[r.type] ?? Search
                return (
                  <li key={`${r.type}-${r.id}`}>
                    <button
                      onClick={() => navigate(r.href)}
                      onMouseEnter={() => setSelected(i)}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                        i === selected ? 'bg-primary/10 text-primary' : 'hover:bg-muted'
                      }`}
                    >
                      <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${
                        i === selected ? 'bg-primary/15 text-primary' : 'bg-muted text-muted-foreground'
                      }`}>
                        <Icon className="size-4" />
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{r.title}</p>
                        <p className="truncate text-xs text-muted-foreground">{r.subtitle}</p>
                      </div>
                      <ArrowRight className={`size-4 shrink-0 ${i === selected ? 'text-primary' : 'text-muted-foreground/40'}`} />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}

          {query.length < 2 && (
            <div className="px-4 py-6 text-center text-sm text-muted-foreground">
              Type at least 2 characters to search across patients, doctors, appointments, medicines, documents, and staff.
            </div>
          )}

          <div className="flex items-center gap-4 border-t border-border px-4 py-2.5 text-[11px] text-muted-foreground">
            <span><kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-medium">↑↓</kbd> Navigate</span>
            <span><kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-medium">↵</kbd> Open</span>
            <span><kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-medium">Esc</kbd> Close</span>
          </div>
        </div>
      </div>
    </>
  )
}
