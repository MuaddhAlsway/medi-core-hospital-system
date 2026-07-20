'use client'

import { useState, useEffect } from 'react'
import { API_BASE } from '@/lib/api-base'
import { User, CalendarDays, FileText, Receipt, Download, ExternalLink } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/dashboard/page-header'
import { Badge } from '@/components/ui/badge'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { AvatarInitials } from '@/components/ui/avatar-initials'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { Tabs } from '@/components/ui/tabs'

export default function PortalPage() {
  const [data, setData] = useState<any>(null)
  const [patientId, setPatientId] = useState('P-10231')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetch(`/api/portal?patientId=${patientId}`)
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false))
  }, [patientId])

  const patients = [
    { value: 'P-10231', label: 'Emma Richardson' },
    { value: 'P-10232', label: 'Michael Torres' },
    { value: 'P-10233', label: 'Sofia Nguyen' },
    { value: 'P-10234', label: 'David Okafor' },
    { value: 'P-10235', label: 'Olivia Martins' },
  ]

  if (loading) return <div className="flex items-center justify-center min-h-[60vh] text-muted-foreground">Loading patient portal…</div>
  if (!data?.patient) return <div className="text-center py-12 text-muted-foreground">Patient not found.</div>

  const { patient, appointments, documents, invoices } = data

  return (
    <>
      <PageHeader title="Patient Portal" description="Self-service view of your health records and appointments.">
        <Select options={patients} value={patientId} onChange={setPatientId} />
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4 mb-4">
        <Card className="lg:col-span-1">
          <CardContent className="p-4 flex flex-col items-center text-center">
            <AvatarInitials name={patient.name} className="size-16 mb-3" />
            <h2 className="text-lg font-semibold">{patient.name}</h2>
            <p className="text-sm text-muted-foreground">{patient.mrn}</p>
            <div className="flex gap-2 mt-2">
              <StatusBadge status={patient.status} />
              <StatusBadge status={patient.risk} />
            </div>
            <div className="mt-4 w-full space-y-1 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Age</span><span>{patient.age}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Gender</span><span>{patient.gender}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Blood Type</span><span>{patient.blood_type}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Physician</span><span>{patient.physician}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Insurance</span><span>{patient.insurance}</span></div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader><CardTitle className="flex items-center gap-2"><CalendarDays className="size-4" /> Upcoming Appointments</CardTitle></CardHeader>
          <CardContent>
            {appointments.length === 0 && <p className="text-sm text-muted-foreground">No appointments scheduled.</p>}
            <div className="space-y-2">
              {appointments.map((a: any) => (
                <div key={a.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div>
                    <p className="text-sm font-medium">{a.type} with {a.doctor}</p>
                    <p className="text-xs text-muted-foreground">{a.time} · {a.duration}min · Room {a.room}</p>
                  </div>
                  <StatusBadge status={a.status} />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><FileText className="size-4" /> Medical Documents</CardTitle></CardHeader>
          <CardContent>
            {documents.length === 0 && <p className="text-sm text-muted-foreground">No documents available.</p>}
            <div className="space-y-2">
              {documents.map((d: any) => (
                <div key={d.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="size-4 shrink-0 text-muted-foreground" />
                    <span className="text-sm truncate">{d.original_name}</span>
                  </div>
                  <a href={`/api/documents/${d.id}`} download>
                    <Button variant="ghost" size="icon-xs"><Download className="size-3.5" /></Button>
                  </a>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Receipt className="size-4" /> Billing Summary</CardTitle></CardHeader>
          <CardContent>
            {invoices.length === 0 && <p className="text-sm text-muted-foreground">No invoices.</p>}
            <div className="space-y-2">
              {invoices.map((i: any) => (
                <div key={i.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div>
                    <p className="text-sm font-medium">{i.id}</p>
                    <p className="text-xs text-muted-foreground">{i.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">${i.amount.toLocaleString()}</p>
                    <Badge variant={i.status === 'Paid' ? 'success' : i.status === 'Overdue' ? 'destructive' : 'default'}>{i.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
