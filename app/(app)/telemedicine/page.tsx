'use client'

import { useState, useEffect } from 'react'
import { API_BASE } from '@/lib/api-base'
import { useRouter } from 'next/navigation'
import { Video, Phone, Clock, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/dashboard/page-header'
import { Badge } from '@/components/ui/badge'
import { AvatarInitials } from '@/components/ui/avatar-initials'
import { Tabs } from '@/components/ui/tabs'

export default function TelemedicinePage() {
  const router = useRouter()
  const [sessions, setSessions] = useState<any[]>([])
  const [tab, setTab] = useState('all')

  useEffect(() => { fetchSessions() }, [])

  const fetchSessions = async () => {
    const r = await fetch(API_BASE + '/api/appointments')
    const data = await r.json()
    setSessions(data.map((a: any) => ({
      id: a.id,
      patient: a.patient,
      doctor: a.doctor,
      time: a.time,
      duration: a.duration,
      type: a.type,
      status: a.status === 'Confirmed' ? 'Scheduled' : a.status === 'In Progress' ? 'In Progress' : a.status === 'Completed' ? 'Completed' : a.status === 'Cancelled' ? 'Cancelled' : 'Scheduled',
      notes: '',
    })))
  }

  const tabOptions = [
    { value: 'all', label: 'All', count: sessions.length },
    { value: 'scheduled', label: 'Scheduled', count: sessions.filter((s) => s.status === 'Scheduled').length },
    { value: 'in-progress', label: 'In Progress', count: sessions.filter((s) => s.status === 'In Progress').length },
    { value: 'completed', label: 'Completed', count: sessions.filter((s) => s.status === 'Completed').length },
  ]

  const filtered = tab === 'all' ? sessions : sessions.filter((s) => {
    const key = s.status.toLowerCase().replace(/\s+/g, '-')
    return key === tab
  })

  return (
    <>
      <PageHeader title="Telemedicine" description="Virtual consultation sessions and video calls.">
        <Button size="sm" onClick={() => {
          const s = sessions.find(s => s.status === 'Scheduled')
          if (s) router.push(`/telemedicine/room/${s.id}`)
        }}><Video className="size-4" /> Start Session</Button>
      </PageHeader>

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card><CardContent className="flex items-center justify-between p-4"><div><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Today</p><p className="text-2xl font-semibold">{sessions.length}</p></div><Video className="size-5 text-muted-foreground/50" /></CardContent></Card>
        <Card><CardContent className="flex items-center justify-between p-4"><div><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Completed</p><p className="text-2xl font-semibold text-success">{sessions.filter((s) => s.status === 'Completed').length}</p></div><Phone className="size-5 text-success/50" /></CardContent></Card>
        <Card><CardContent className="flex items-center justify-between p-4"><div><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">In Progress</p><p className="text-2xl font-semibold text-info">{sessions.filter((s) => s.status === 'In Progress').length}</p></div><Clock className="size-5 text-info/50" /></CardContent></Card>
        <Card><CardContent className="flex items-center justify-between p-4"><div><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Scheduled</p><p className="text-2xl font-semibold text-warning">{sessions.filter((s) => s.status === 'Scheduled').length}</p></div><Users className="size-5 text-warning/50" /></CardContent></Card>
      </div>

      <div className="mb-4"><Tabs tabs={tabOptions} value={tab} onValueChange={setTab} /></div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {filtered.map((s) => (
          <Card key={s.id}>
            <CardHeader className="flex-row items-center justify-between">
              <div className="flex items-center gap-3">
                <AvatarInitials name={s.patient} className="size-9" />
                <div><p className="text-sm font-medium">{s.patient}</p><p className="text-xs text-muted-foreground">{s.doctor}</p></div>
              </div>
              <Badge variant={s.status === 'Completed' ? 'success' : s.status === 'In Progress' ? 'info' : s.status === 'Cancelled' ? 'destructive' : 'secondary'}>{s.status}</Badge>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Clock className="size-3" /> {s.time} · {s.duration}min</span>
                <Badge variant="outline">{s.type}</Badge>
              </div>
              {s.notes && <p className="mt-2 rounded-lg bg-muted/50 px-3 py-2 text-xs text-muted-foreground">{s.notes}</p>}
              {s.status === 'Scheduled' && <Button size="sm" className="mt-3" onClick={() => router.push(`/telemedicine/room/${s.id}`)}><Video className="size-3.5" /> Join Call</Button>}
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  )
}
