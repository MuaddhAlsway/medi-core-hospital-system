'use client'

import { useState, useEffect, useCallback } from 'react'
import { API_BASE } from '@/lib/api-base'
import {
  Activity, AlertTriangle, Users, Stethoscope, CalendarDays, Pill, FlaskConical,
  Receipt, BedDouble, UserCog, ScanLine, ShieldCheck, Timer, TrendingUp,
  AlertCircle, CheckCircle2, XCircle, Gauge,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { useSSE } from '@/hooks/use-sse'
import { cn } from '@/lib/utils'
import {
  Area, AreaChart, Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Pie, PieChart, Cell,
} from 'recharts'

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))']

export default function CommandCenterPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const fetchData = useCallback(async () => {
    try {
      const r = await fetch(API_BASE + '/api/command-center')
      setData(await r.json())
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  useSSE('broadcast', {
    patient_created: fetchData,
    patient_updated: fetchData,
    patient_deleted: fetchData,
    appointment_created: fetchData,
    appointment_updated: fetchData,
    bed_updated: fetchData,
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <Activity className="size-8 animate-pulse" />
          <p>Loading command center…</p>
        </div>
      </div>
    )
  }

  if (!data) return <p className="text-center text-muted-foreground py-12">Failed to load data.</p>

  const { kpis, alerts, departmentStats } = data

  const kpiCards = [
    { label: 'Patients', value: kpis.patients.total, icon: Users, color: 'text-blue-500 bg-blue-500/10', sub: `${kpis.patients.critical} critical · ${kpis.patients.admitted} admitted` },
    { label: 'Doctors', value: kpis.doctors.total, icon: Stethoscope, color: 'text-emerald-500 bg-emerald-500/10', sub: `${kpis.doctors.available} available` },
    { label: 'Appointments', value: kpis.appointments.total, icon: CalendarDays, color: 'text-purple-500 bg-purple-500/10', sub: `${kpis.appointments.inProgress} in progress` },
    { label: 'Medications', value: kpis.pharmacy.total, icon: Pill, color: 'text-amber-500 bg-amber-500/10', sub: `${kpis.pharmacy.lowStock} low stock` },
    { label: 'Lab Tests', value: kpis.lab.total, icon: FlaskConical, color: 'text-cyan-500 bg-cyan-500/10', sub: `${kpis.lab.pending} pending` },
    { label: 'Radiology', value: kpis.radiology.total, icon: ScanLine, color: 'text-rose-500 bg-rose-500/10', sub: `${kpis.radiology.scheduled} scheduled` },
    { label: 'Billing', value: `$${(kpis.billing.totalBilled / 1000).toFixed(0)}k`, icon: Receipt, color: 'text-orange-500 bg-orange-500/10', sub: `${kpis.billing.overdue} overdue` },
    { label: 'Claims', value: kpis.claims.total, icon: ShieldCheck, color: 'text-indigo-500 bg-indigo-500/10', sub: `${kpis.claims.approved} approved` },
    { label: 'Beds', value: `${kpis.beds.occupied}/${kpis.beds.total}`, icon: BedDouble, color: 'text-teal-500 bg-teal-500/10', sub: `${kpis.beds.occupancyPct}% occupancy` },
    { label: 'Staff', value: kpis.staff.total, icon: UserCog, color: 'text-sky-500 bg-sky-500/10', sub: `${kpis.staff.active} active` },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Command Center</h1>
          <p className="text-sm text-muted-foreground">Real-time hospital operations overview · {data.timestamp?.slice(0, 19).replace('T', ' ')}</p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchData}>
          <Activity className="size-4" /> Refresh
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {kpiCards.map((k) => (
          <Card key={k.label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-muted-foreground uppercase">{k.label}</p>
                <span className={cn('flex size-7 items-center justify-center rounded-lg', k.color)}>
                  <k.icon className="size-3.5" />
                </span>
              </div>
              <p className="text-2xl font-semibold tabular-nums">{k.value}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{k.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {alerts.length > 0 && (
        <Card className="border-amber-500/30 bg-amber-500/[0.03]">
          <CardHeader className="flex-row items-center gap-2">
            <AlertTriangle className="size-5 text-amber-500" />
            <CardTitle>Active Alerts ({alerts.length})</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 sm:grid-cols-2">
            {alerts.map((a: any, i: number) => (
              <div key={i} className={cn('flex items-start gap-3 rounded-lg border p-3',
                a.severity === 'critical' ? 'border-destructive/30 bg-destructive/[0.04]' : 'border-amber-500/20 bg-amber-500/[0.04]',
              )}>
                {a.severity === 'critical'
                  ? <XCircle className="size-4 text-destructive shrink-0 mt-0.5" />
                  : <AlertCircle className="size-4 text-amber-500 shrink-0 mt-0.5" />
                }
                <div>
                  <p className="text-sm font-medium">{a.title}</p>
                  <p className="text-xs text-muted-foreground">{a.detail}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><TrendingUp className="size-4" /> Department Distribution</CardTitle></CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={departmentStats}>
                  <XAxis dataKey="name" {...{ tick: { fontSize: 11 } }} />
                  <YAxis {...{ tick: { fontSize: 11 } }} />
                  <Tooltip />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {departmentStats.map((_: any, i: number) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Gauge className="size-4" /> Capacity Overview</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {[
              { label: 'Bed Occupancy', value: kpis.beds.occupancyPct, max: 100, color: kpis.beds.occupancyPct > 85 ? 'bg-destructive' : kpis.beds.occupancyPct > 70 ? 'bg-warning' : 'bg-success' },
              { label: 'Doctor Availability', value: kpis.doctors.total > 0 ? Math.round((kpis.doctors.available / kpis.doctors.total) * 100) : 0, max: 100, color: 'bg-info' },
              { label: 'Lab Completion', value: kpis.lab.total > 0 ? Math.round((kpis.lab.completed / kpis.lab.total) * 100) : 0, max: 100, color: 'bg-emerald-500' },
              { label: 'Claims Approved', value: kpis.claims.total > 0 ? Math.round((kpis.claims.approved / kpis.claims.total) * 100) : 0, max: 100, color: 'bg-purple-500' },
              { label: 'Billing Collected', value: kpis.billing.totalBilled > 0 ? Math.round((kpis.billing.totalPaid / kpis.billing.totalBilled) * 100) : 0, max: 100, color: 'bg-amber-500' },
              { label: 'Appointments Completed', value: kpis.appointments.total > 0 ? Math.round((kpis.appointments.completed / kpis.appointments.total) * 100) : 0, max: 100, color: 'bg-cyan-500' },
            ].map((g) => (
              <div key={g.label}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">{g.label}</span>
                  <span className="font-medium tabular-nums">{g.value}%</span>
                </div>
                <Progress value={g.value} indicatorClassName={g.color} />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
        {(() => {
          const pieData = [
            { name: 'Critical', value: kpis.patients.critical, fill: 'hsl(var(--destructive))' },
            { name: 'Admitted', value: kpis.patients.admitted, fill: 'hsl(var(--chart-1))' },
            { name: 'Outpatient', value: kpis.patients.outpatient, fill: 'hsl(var(--chart-2))' },
            { name: 'Discharged', value: kpis.patients.discharged, fill: 'hsl(var(--chart-3))' },
          ]
          const legend = [
            { name: 'Critical', color: 'bg-destructive' },
            { name: 'Admitted', color: 'bg-chart-1' },
            { name: 'Outpatient', color: 'bg-chart-2' },
            { name: 'Discharged', color: 'bg-chart-3' },
          ]
          return (
            <Card className="lg:col-span-2">
              <CardHeader><CardTitle className="flex items-center gap-2"><Timer className="size-4" /> Patient Status</CardTitle></CardHeader>
              <CardContent>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} innerRadius={40}>
                        {pieData.map((entry, i) => (<Cell key={i} fill={entry.fill} />))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-center gap-4 text-xs text-muted-foreground">
                  {legend.map((l) => (
                    <span key={l.name} className="flex items-center gap-1.5">
                      <span className={`size-2.5 rounded-full ${l.color}`} />
                      {l.name}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          )
        })()}

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><CheckCircle2 className="size-4 text-success" /> Appointments</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: 'Completed', value: kpis.appointments.completed, color: 'text-success' },
              { label: 'In Progress', value: kpis.appointments.inProgress, color: 'text-info' },
              { label: 'Confirmed', value: kpis.appointments.confirmed, color: 'text-amber-500' },
              { label: 'Cancelled', value: kpis.appointments.cancelled, color: 'text-destructive' },
            ].map((a) => (
              <div key={a.label} className="flex justify-between text-sm">
                <span className="text-muted-foreground">{a.label}</span>
                <span className={cn('font-medium tabular-nums', a.color)}>{a.value}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Activity className="size-4 text-primary" /> ICU Status</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="text-center">
              <p className="text-3xl font-semibold tabular-nums">{kpis.beds.icuTotal}</p>
              <p className="text-xs text-muted-foreground">Total ICU Beds</p>
            </div>
            <div className="space-y-2">
              {[
                { label: 'Available', value: kpis.beds.icuAvailable, color: 'bg-success' },
                { label: 'Critical', value: kpis.beds.icuCritical, color: 'bg-destructive' },
                { label: 'Occupied', value: kpis.beds.icuTotal - kpis.beds.icuAvailable - kpis.beds.icuCritical, color: 'bg-info' },
              ].map((b) => (
                <div key={b.label} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{b.label}</span>
                  <span className={cn('font-medium tabular-nums', b.color.replace('bg-', 'text-'))}>{b.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
