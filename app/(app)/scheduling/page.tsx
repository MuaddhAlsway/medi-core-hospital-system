'use client'

import { useState, useEffect } from 'react'
import { API_BASE } from '@/lib/api-base'
import { CalendarDays, Clock, Stethoscope, CheckCircle2, XCircle, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/dashboard/page-header'
import { Badge } from '@/components/ui/badge'
import { Select } from '@/components/ui/select'

export default function SchedulingPage() {
  const [slots, setSlots] = useState<any[]>([])
  const [insights, setInsights] = useState<any>(null)
  const [doctorFilter, setDoctorFilter] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchSlots(); fetchInsights() }, [])

  const fetchSlots = async () => {
    const params = new URLSearchParams()
    if (doctorFilter) params.set('doctorId', doctorFilter)
    const r = await fetch(`/api/scheduling/slots?${params}`)
    setSlots(await r.json())
  }

  const fetchInsights = async () => {
    const r = await fetch(API_BASE + '/api/scheduling/insights')
    setInsights(await r.json())
    setLoading(false)
  }

  const grouped = slots.reduce((acc: Record<string, any[]>, s: any) => {
    if (!acc[s.doctor]) acc[s.doctor] = []
    acc[s.doctor].push(s)
    return acc
  }, {})

  return (
    <>
      <PageHeader title="Smart Scheduling" description="AI-powered appointment slot optimization and insights." />

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground uppercase">Available Slots</p><p className="text-2xl font-semibold">{slots.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground uppercase">Completion Rate</p><p className="text-2xl font-semibold">{insights?.completionRate ?? '—'}%</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground uppercase">Cancellation Rate</p><p className="text-2xl font-semibold">{insights?.cancellationRate ?? '—'}%</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground uppercase">Available Doctors</p><p className="text-2xl font-semibold">{insights?.availableDoctors ?? '—'}</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2"><Clock className="size-4" /> Available Time Slots</CardTitle>
          <Button variant="outline" size="sm" onClick={fetchSlots}><TrendingUp className="size-4" /> Refresh</Button>
        </CardHeader>
        <CardContent>
          {Object.keys(grouped).length === 0 && !loading && (
            <p className="text-center text-muted-foreground py-8">No available slots found.</p>
          )}
          <div className="space-y-4">
            {Object.entries(grouped).map(([doctor, doctorSlots]: [string, any[]]) => (
              <div key={doctor}>
                <div className="flex items-center gap-2 mb-2">
                  <Stethoscope className="size-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{doctor}</span>
                  <Badge variant="outline">{doctorSlots.length} slots</Badge>
                </div>
                <div className="flex flex-wrap gap-2">
                  {doctorSlots.slice(0, 12).map((s: any, i: number) => (
                    <div key={i} className="rounded-lg border border-border bg-muted/30 px-3 py-1.5 text-xs">
                      <p className="font-medium">{s.time}</p>
                      <p className="text-muted-foreground">{s.duration}min · {s.room}</p>
                    </div>
                  ))}
                  {doctorSlots.length > 12 && (
                    <div className="rounded-lg border border-border bg-muted/30 px-3 py-1.5 text-xs text-muted-foreground">
                      +{doctorSlots.length - 12} more
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </>
  )
}
