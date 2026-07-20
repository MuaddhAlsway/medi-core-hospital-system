'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Bell, Menu, Search, AlertTriangle, Info, Plus, LogOut } from 'lucide-react'
import { useAuth } from '@/lib/auth-context'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/theme-toggle'
import { AvatarInitials } from '@/components/ui/avatar-initials'
import { SearchDialog } from '@/components/dashboard/search-dialog'
import { alerts } from '@/lib/data'
import { flatNav } from '@/lib/nav'
import { cn } from '@/lib/utils'

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const pathname = usePathname()
  const { user, logout } = useAuth()
  const [notifOpen, setNotifOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const notifRef = useRef<HTMLDivElement>(null)

  const current =
    flatNav.find((n) =>
      n.href === '/' ? pathname === '/' : pathname.startsWith(n.href),
    )?.title ?? 'Dashboard'

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen((v) => !v)
      }
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [])

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-md lg:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={onMenu}
        aria-label="Open menu"
      >
        <Menu />
      </Button>

      <div className="hidden md:block">
        <h1 className="text-sm font-semibold tracking-tight">{current}</h1>
        <p className="text-xs text-muted-foreground">
          St. Vincent Medical Center · Main Campus
        </p>
      </div>

      <button
        onClick={() => setSearchOpen(true)}
        className="relative ml-auto hidden w-full max-w-sm items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:border-ring sm:flex"
      >
        <Search className="size-4 shrink-0" />
        <span className="flex-1 text-left">Search patients, doctors, records…</span>
        <kbd className="hidden rounded-md border border-border bg-muted px-1.5 py-0.5 text-[11px] font-medium lg:inline-block">
          ⌘K
        </kbd>
      </button>

      <Button className="ml-auto gap-1.5 sm:ml-0" size="sm">
        <Plus className="size-4" />
        <span className="hidden sm:inline">New</span>
      </Button>

      <div ref={notifRef} className="relative">
        <Button
          variant="outline"
          size="icon"
          aria-label="Notifications"
          onClick={() => setNotifOpen((v) => !v)}
        >
          <Bell />
          <span className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-semibold text-destructive-foreground">
            {alerts.length}
          </span>
        </Button>
        {notifOpen && (
          <div className="absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-xl border border-border bg-popover shadow-lg">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <p className="text-sm font-semibold">Notifications</p>
              <span className="text-xs text-muted-foreground">{alerts.length} new</span>
            </div>
            <ul className="max-h-80 divide-y divide-border overflow-y-auto">
              {alerts.map((a) => (
                <li key={a.id} className="flex gap-3 px-4 py-3 hover:bg-muted/50">
                  <span
                    className={cn(
                      'mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full',
                      a.severity === 'critical'
                        ? 'bg-destructive/12 text-destructive'
                        : a.severity === 'warning'
                          ? 'bg-warning/18 text-warning-foreground dark:text-warning'
                          : 'bg-info/12 text-info',
                    )}
                  >
                    {a.severity === 'info' ? (
                      <Info className="size-3.5" />
                    ) : (
                      <AlertTriangle className="size-3.5" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium leading-tight">{a.title}</p>
                    <p className="truncate text-xs text-muted-foreground">{a.detail}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground/70">{a.time}</p>
                  </div>
                </li>
              ))}
            </ul>
            <button className="w-full border-t border-border py-2.5 text-center text-xs font-medium text-primary hover:bg-muted/50">
              View all notifications
            </button>
          </div>
        )}
      </div>

      <ThemeToggle />

      <div className="flex items-center gap-2">
        <AvatarInitials name={user?.name ?? 'User'} className="size-9" />
        <button onClick={logout} title="Logout"><LogOut className="size-4 cursor-pointer text-muted-foreground hover:text-foreground" /></button>
      </div>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  )
}
