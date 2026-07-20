'use client'

import { useState, useEffect } from 'react'
import { API_BASE } from '@/lib/api-base'
import { CalendarDays, Users, Stethoscope, ClipboardList, Clock, AlertCircle, Activity } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/dashboard/page-header'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/lib/auth-context'

export default function DoctorDashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState<any>({ patients: 0, appointments: 0, critical: 0, labs: 0 })
  const [appointments, setAppointments] = useState<any[]>([])

  useEffect(() => {
    Promise.all([
      fetch(API_BASE + '/api/patients').then((r) => r.json()),
      fetch(API_BASE + '/api/appointments').then((r) => r.json()),
    ]).then(([patients, appointments]) => {
      const rows = patients.rows ?? (Array.isArray(patients) ? patients : [])
      const apts = appointments.rows ?? (Array.isArray(appointments) ? appointments : [])
      const critical = rows.filter((p: any) => p.status === 'Critical' || p.risk === 'High')
      const today = apts.filter((a: any) => a.status === 'Confirmed' || a.status === 'In Progress' || a.status === 'Checked In')
      setStats({ patients: rows.length, appointments: apts.length, critical: critical.length, labs: 0 })
      setAppointments(today.slice(0, 5))
    })
  }, [])

  const statItems = [
    { label: 'Total Patients', value: stats.patients, icon: Users },
    { label: 'Appointments', value: stats.appointments, icon: CalendarDays },
    { label: 'Critical Patients', value: stats.critical, icon: AlertCircle },
    { label: 'Lab Orders', value: stats.labs, icon: ClipboardList },
  ]

  return (
    <>
      <PageHeader
        title={`Welcome, ${user?.name?.split(' ')[0] ?? 'Doctor'}`}
        description={user?.department ? `${user.department} Department` : 'Your clinical overview'}
      />

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {statItems.map((s) => (
          <Card key={s.label}>
            <CardContent className="flex items-center gap-3 p-4">
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <s.icon className="size-5" />
              </span>
              <div>
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className="text-xl font-semibold">{s.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {stats.critical > 0 && (
        <Card className="mb-6 border-destructive/30 bg-destructive/5">
          <CardContent className="flex items-center gap-3 p-4">
            <AlertCircle className="size-5 text-destructive shrink-0" />
            <p className="text-sm font-medium">
              You have <span className="text-destructive">{stats.critical} critical patients</span> that need immediate attention.
            </p>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CalendarDays className="size-4" /> Today&apos;s Appointments
            </CardTitle>
          </CardHeader>
          <CardContent>
            {appointments.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">No upcoming appointments today.</p>
            ) : (
              <div className="space-y-2">
                {appointments.map((a: any) => (
                  <div key={a.id} className="flex items-center justify-between rounded-lg border p-2.5">
                    <div>
                      <p className="text-sm font-medium">{a.patient}</p>
                      <p className="text-xs text-muted-foreground">{a.type} · {a.room}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="size-3.5 text-muted-foreground" />
                      <span className="text-sm tabular-nums">{a.time}</span>
                      <Badge variant={a.status === 'In Progress' ? 'warning' : 'default'} className="text-[10px]">{a.status}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Stethoscope className="size-4" /> Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <a href="/patients" className="flex items-center gap-3 rounded-lg border p-3 hover:bg-muted/50 transition-colors">
              <Users className="size-4 text-primary" />
              <span className="text-sm font-medium">View My Patients</span>
            </a>
            <a href="/appointments" className="flex items-center gap-3 rounded-lg border p-3 hover:bg-muted/50 transition-colors">
              <CalendarDays className="size-4 text-primary" />
              <span className="text-sm font-medium">Manage Appointments</span>
            </a>
            <a href="/emr" className="flex items-center gap-3 rounded-lg border p-3 hover:bg-muted/50 transition-colors">
              <ClipboardList className="size-4 text-primary" />
              <span className="text-sm font-medium">View EMR Records</span>
            </a>
            <a href="/scheduling" className="flex items-center gap-3 rounded-lg border p-3 hover:bg-muted/50 transition-colors">
              <Clock className="size-4 text-primary" />
              <span className="text-sm font-medium">Schedule Appointments</span>
            </a>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
