'use client'

import { useState, useEffect } from 'react'
import { API_BASE } from '@/lib/api-base'
import { Bell, CheckCheck, ShieldAlert, AlertTriangle, Info, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/dashboard/page-header'
import { Badge } from '@/components/ui/badge'
import { Select } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'

const PRIORITY_ICONS: Record<string, typeof Bell> = {
  critical: ShieldAlert,
  high: AlertTriangle,
  medium: Info,
  low: CheckCircle2,
}

const PRIORITY_COLORS: Record<string, string> = {
  critical: 'text-red-500 bg-red-500/10',
  high: 'text-amber-500 bg-amber-500/10',
  medium: 'text-blue-500 bg-blue-500/10',
  low: 'text-muted-foreground bg-muted',
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [unread, setUnread] = useState(0)
  const [typeFilter, setTypeFilter] = useState('')

  useEffect(() => { fetchNotifications() }, [])

  const fetchNotifications = async () => {
    const params = new URLSearchParams({ userId: 'U-001', limit: '100' })
    if (typeFilter) params.set('type', typeFilter)
    const r = await fetch(`/api/notifications?${params}`)
    const data = await r.json()
    setNotifications(data.rows)
    setTotal(data.total)
    setUnread(data.unread)
  }

  const markRead = async (id: number) => {
    await fetch(API_BASE + '/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'U-001', id }),
    })
    fetchNotifications()
  }

  const markAllRead = async () => {
    await fetch(API_BASE + '/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'U-001' }),
    })
    fetchNotifications()
  }

  return (
    <>
      <PageHeader title="Notifications" description="System alerts, reminders, and updates.">
        {unread > 0 && (
          <Button variant="outline" size="sm" onClick={markAllRead}>
            <CheckCheck className="size-4" /> Mark All Read
          </Button>
        )}
      </PageHeader>

      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Badge variant="default" className="text-base">{unread} unread</Badge>
          <Badge variant="outline">{total} total</Badge>
        </div>
        <Select
          options={[
            { value: '', label: 'All Types' },
            { value: 'appointment_reminder', label: 'Appointment' },
            { value: 'lab_result_ready', label: 'Lab Results' },
            { value: 'medication_low_stock', label: 'Low Stock' },
            { value: 'critical_patient_alert', label: 'Critical Alert' },
            { value: 'invoice_overdue', label: 'Overdue Invoice' },
          ]}
          value={typeFilter}
          onChange={setTypeFilter}
        />
      </div>

      <Card>
        <CardContent className="p-0">
          {notifications.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Bell className="size-10 mb-2" />
              <p>No notifications</p>
            </div>
          )}
          {notifications.map((n: any, i: number) => {
            const PriorityIcon = PRIORITY_ICONS[n.priority] ?? Info
            return (
              <div key={n.id}>
                {i > 0 && <Separator />}
                <div className={`flex items-start gap-4 p-4 ${!n.read ? 'bg-primary/5' : ''}`}>
                  <div className={`flex size-10 shrink-0 items-center justify-center rounded-full ${PRIORITY_COLORS[n.priority] ?? 'bg-muted'}`}>
                    <PriorityIcon className="size-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium">{n.title}</p>
                        <p className="text-sm text-muted-foreground mt-0.5">{n.message}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <Badge variant={n.priority === 'critical' || n.priority === 'high' ? 'destructive' : 'default'} className="text-[10px]">
                          {n.priority}
                        </Badge>
                        {!n.read && (
                          <Button variant="ghost" size="icon-xs" onClick={() => markRead(n.id)} title="Mark read">
                            <CheckCheck className="size-3.5" />
                          </Button>
                        )}
                      </div>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {n.created_at?.slice(0, 19).replace('T', ' ')}
                      {n.entity_type && ` · ${n.entity_type}`}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </CardContent>
      </Card>
    </>
  )
}
