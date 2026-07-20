'use client'

import { useEffect, useState } from 'react'
import { X, ShieldAlert, AlertTriangle, Info, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'

type Toast = {
  id: number
  title: string
  message: string
  priority: string
}

const PRIORITY_COLORS: Record<string, string> = {
  critical: 'bg-red-500/10 border-red-500/30 text-red-600',
  high: 'bg-amber-500/10 border-amber-500/30 text-amber-600',
  medium: 'bg-blue-500/10 border-blue-500/30 text-blue-600',
  low: 'bg-muted border-border text-muted-foreground',
}

const PRIORITY_ICONS: Record<string, typeof Info> = {
  critical: ShieldAlert,
  high: AlertTriangle,
  medium: Info,
  low: CheckCircle2,
}

export function NotificationToast() {
  const [toasts, setToasts] = useState<Toast[]>([])

  useEffect(() => {
    const es = new EventSource('/api/events?channel=notifications')
    es.addEventListener('notification', (e) => {
      try {
        const data = JSON.parse(e.data).data
        const toast: Toast = {
          id: data.id ?? Date.now(),
          title: data.title ?? 'Notification',
          message: data.message ?? '',
          priority: data.priority ?? 'medium',
        }
        setToasts((prev) => [toast, ...prev].slice(0, 5))
        setTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.id !== toast.id))
        }, 6000)
      } catch { /* ignore */ }
    })
    return () => es.close()
  }, [])

  if (toasts.length === 0) return null

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
      {toasts.map((t) => {
        const Icon = PRIORITY_ICONS[t.priority] ?? Info
        return (
          <div
            key={t.id}
            className={cn(
              'flex items-start gap-3 rounded-lg border p-3 shadow-lg backdrop-blur-sm transition-all',
              PRIORITY_COLORS[t.priority],
            )}
          >
            <Icon className="size-4 shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">{t.title}</p>
              <p className="text-xs opacity-80">{t.message}</p>
            </div>
            <button
              onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
              className="shrink-0 opacity-60 hover:opacity-100"
            >
              <X className="size-3.5" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
