'use client'

import { useState, useEffect } from 'react'
import { API_BASE } from '@/lib/api-base'
import {
  AlertTriangle,
  Info,
  CalendarDays,
  Sparkles,
  ArrowUpRight,
  Users,
  Clock,
} from 'lucide-react'
import Link from 'next/link'
import { Button, buttonVariants } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/dashboard/page-header'
import {
  AdmissionsChart,
  DemographicsChart,
  RevenueChart,
  UtilizationChart,
} from '@/components/dashboard/charts'
import { AvatarInitials } from '@/components/ui/avatar-initials'
import { useAuth } from '@/lib/auth-context'
import { cn } from '@/lib/utils'

const COLORS = ['var(--color-chart-1)', 'var(--color-chart-2)', 'var(--color-chart-3)', 'var(--color-chart-4)', 'var(--color-chart-5)']

export default function DashboardPage() {
  const { user } = useAuth()
  const [patients, setPatients] = useState<any[]>([])
  const [appointments, setAppointments] = useState<any[]>([])
  const [todayApts, setTodayApts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch(API_BASE + '/api/patients').then((r) => r.json()),
      fetch(API_BASE + '/api/appointments').then((r) => r.json()),
    ]).then(([patData, aptData]) => {
      const pats = patData.rows ?? (Array.isArray(patData) ? patData : [])
      const apts = aptData.rows ?? (Array.isArray(aptData) ? aptData : [])
      setPatients(pats)
      setAppointments(apts)
      const today = apts.filter((a: any) =>
        a.status === 'Confirmed' || a.status === 'In Progress' || a.status === 'Checked In')
      setTodayApts(today.slice(0, 5))
    }).finally(() => setLoading(false))
  }, [])

  const criticalCount = patients.filter((p: any) => p.status === 'Critical' || p.risk === 'High').length
  const admittedCount = patients.filter((p: any) => p.status === 'Admitted' || p.status === 'ICU').length
  const outpatientCount = patients.filter((p: any) => p.status === 'Outpatient').length

  const kpis = [
    { label: 'Total Patients', value: patients.length, trend: 0, icon: Users },
    { label: 'Critical', value: criticalCount, trend: 0, icon: AlertTriangle },
    { label: 'Admitted', value: admittedCount, trend: 0, icon: Clock },
    { label: 'Today\'s Appointments', value: todayApts.length, trend: 0, icon: CalendarDays },
  ]

  const deptMap: Record<string, number> = {}
  for (const p of patients) {
    const dept = p.department || 'Other'
    deptMap[dept] = (deptMap[dept] || 0) + 1
  }
  const departmentUtilization = Object.entries(deptMap).map(([department, count], i) => ({
    department,
    utilization: Math.round((count / patients.length) * 100),
    fill: COLORS[i % COLORS.length],
  }))

  const ageGroups: Record<string, number> = { '0-18': 0, '19-35': 0, '36-55': 0, '56+': 0 }
  for (const p of patients) {
    const age = p.age ?? 0
    if (age <= 18) ageGroups['0-18']++
    else if (age <= 35) ageGroups['19-35']++
    else if (age <= 55) ageGroups['36-55']++
    else ageGroups['56+']++
  }
  const totalPatients = patients.length || 1
  const patientDemographics = Object.entries(ageGroups).map(([name, value], i) => ({
    name,
    value: Math.round((value / totalPatients) * 100),
    fill: COLORS[i % COLORS.length],
  }))

  const statusCounts: Record<string, number> = {}
  for (const p of patients) {
    const s = p.status || 'Unknown'
    statusCounts[s] = (statusCounts[s] || 0) + 1
  }
  const weeklyAdmissions = [
    { day: 'Mon', outpatient: 0, inpatient: 0, emergency: 0 },
    { day: 'Tue', outpatient: 0, inpatient: 0, emergency: 0 },
    { day: 'Wed', outpatient: 0, inpatient: 0, emergency: 0 },
    { day: 'Thu', outpatient: 0, inpatient: 0, emergency: 0 },
    { day: 'Fri', outpatient: 0, inpatient: 0, emergency: 0 },
    { day: 'Sat', outpatient: 0, inpatient: 0, emergency: 0 },
    { day: 'Sun', outpatient: 0, inpatient: 0, emergency: 0 },
  ]
  if (statusCounts['Outpatient']) weeklyAdmissions[0].outpatient = statusCounts['Outpatient']
  if (statusCounts['Admitted']) weeklyAdmissions[1].inpatient = statusCounts['Admitted']
  if (statusCounts['Critical']) weeklyAdmissions[2].emergency = statusCounts['Critical']

  return (
    <>
      <PageHeader
        title="Executive Dashboard"
        description="Real-time overview of hospital operations, finance, and clinical performance."
      >
        <Button variant="outline" size="sm">
          <CalendarDays className="size-4" /> Last 30 days
        </Button>
        <Button size="sm">
          <Sparkles className="size-4" /> Export
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <Card key={k.label}>
            <CardContent className="p-5">
              <k.icon className="mb-2 size-5 text-primary" />
              <p className="text-xs text-muted-foreground">{k.label}</p>
              <p className="text-2xl font-semibold tracking-tight">{k.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Patient Status Overview</CardTitle>
              <p className="text-sm text-muted-foreground">
                Distribution by status type
              </p>
            </div>
          </CardHeader>
          <CardContent>
            <RevenueChart
              data={[
                ...Object.entries(statusCounts).map(([status, count]) => ({
                  month: status,
                  revenue: count as number,
                  expenses: 0,
                })),
              ]}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Alerts</CardTitle>
            <Badge variant="destructive">{criticalCount} active</Badge>
          </CardHeader>
          <CardContent className="flex flex-col gap-2.5">
            {criticalCount > 0 ? (
              <div className="flex gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-destructive/12 text-destructive">
                  <AlertTriangle className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium leading-tight">Critical Patients</p>
                  <p className="text-xs text-muted-foreground">
                    {criticalCount} patient{criticalCount > 1 ? 's' : ''} need immediate attention
                  </p>
                </div>
              </div>
            ) : (
              <p className="py-6 text-center text-sm text-muted-foreground">No active alerts</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Weekly Admissions</CardTitle>
            <p className="text-sm text-muted-foreground">By admission type</p>
          </CardHeader>
          <CardContent>
            <AdmissionsChart data={weeklyAdmissions} />
            <div className="mt-2 flex flex-wrap gap-3 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-chart-1" /> Outpatient
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-chart-2" /> Inpatient
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-chart-4" /> Emergency
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Department Utilization</CardTitle>
            <p className="text-sm text-muted-foreground">Capacity used per unit</p>
          </CardHeader>
          <CardContent>
            <UtilizationChart data={departmentUtilization} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Patient Demographics</CardTitle>
            <p className="text-sm text-muted-foreground">By age group</p>
          </CardHeader>
          <CardContent>
            <DemographicsChart data={patientDemographics} />
            <div className="mt-2 grid grid-cols-2 gap-1.5 text-xs">
              {patientDemographics.map((d) => (
                <span key={d.name} className="flex items-center gap-1.5">
                  <span
                    className="size-2.5 rounded-full"
                    style={{ background: d.fill }}
                  />
                  {d.name}: {d.value}%
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Today&apos;s Schedule</CardTitle>
              <p className="text-sm text-muted-foreground">Upcoming appointments</p>
            </div>
            <Link
              href="/appointments"
              className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}
            >
              View all <ArrowUpRight className="size-4" />
            </Link>
          </CardHeader>
          <CardContent className="flex flex-col gap-1">
            {todayApts.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">No appointments today</p>
            ) : (
              todayApts.map((a: any) => (
                <div
                  key={a.id}
                  className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-muted/50"
                >
                  <span className="w-14 shrink-0 text-sm font-medium tabular-nums text-muted-foreground">
                    {a.time}
                  </span>
                  <AvatarInitials name={a.patient} className="size-8" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{a.patient}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {a.type} · {a.doctor}
                    </p>
                  </div>
                  <Badge variant="outline" className="hidden sm:inline-flex">
                    Room {a.room}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Patients by Department</CardTitle>
            <p className="text-sm text-muted-foreground">Current distribution</p>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {departmentUtilization.slice(0, 6).map((d) => (
                <div key={d.department} className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{d.department}</span>
                  <span className="font-medium tabular-nums">{d.utilization}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}