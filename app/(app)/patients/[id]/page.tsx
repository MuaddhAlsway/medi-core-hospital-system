import { notFound } from 'next/navigation'
import { ArrowLeft, FileText, Pill, AlertTriangle, FlaskConical, Stethoscope, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { AvatarInitials } from '@/components/ui/avatar-initials'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { db } from '@/lib/db'
import { CopilotToggle } from '@/components/dashboard/copilot-toggle'

export const dynamic = 'force-dynamic'

export default async function PatientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [patientResult, timelineResult, medsResult, allergiesResult, vitalsResult] = await Promise.all([
    db.execute('SELECT * FROM patients WHERE id = ?', [id]),
    db.execute('SELECT * FROM emr_timeline WHERE patient_id = ? ORDER BY date DESC', [id]),
    db.execute('SELECT * FROM emr_medications WHERE patient_id = ?', [id]),
    db.execute('SELECT * FROM emr_allergies WHERE patient_id = ?', [id]),
    db.execute('SELECT * FROM vitals WHERE patient_id = ?', [id]),
  ])

  const patient = (patientResult.rows as Array<any>)[0]
  if (!patient) notFound()

  const timeline = timelineResult.rows as Array<any>
  const medications = medsResult.rows as Array<any>
  const allergies = allergiesResult.rows as Array<any>
  const vitals = vitalsResult.rows as Array<any>

  const typeIcon: Record<string, any> = { Diagnosis: Stethoscope, Medication: Pill, Lab: FlaskConical, Procedure: FileText, Visit: Stethoscope }
  const typeColor: Record<string, string> = { Diagnosis: 'bg-info/12 text-info', Medication: 'bg-success/12 text-success', Lab: 'bg-chart-2/15 text-chart-2', Procedure: 'bg-primary/10 text-primary', Visit: 'bg-secondary text-secondary-foreground' }

  return (
    <>
      <div className="mb-4 flex items-center gap-4">
        <Link href="/patients" className={buttonVariants({ variant: 'ghost', size: 'icon' })}>
          <ArrowLeft className="size-5" />
        </Link>
        <div className="flex items-center gap-3">
          <AvatarInitials name={patient.name} className="size-10" />
          <div>
            <h1 className="text-xl font-semibold tracking-tight">{patient.name}</h1>
            <p className="text-sm text-muted-foreground">{patient.id} · {patient.mrn}</p>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <CopilotToggle patientId={id} />
          <StatusBadge status={patient.status} />
          <StatusBadge status={patient.risk} />
        </div>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        <Card><CardContent className="p-3 text-center"><p className="text-xs text-muted-foreground">Age</p><p className="text-lg font-semibold">{patient.age}</p></CardContent></Card>
        <Card><CardContent className="p-3 text-center"><p className="text-xs text-muted-foreground">Gender</p><p className="text-lg font-semibold">{patient.gender}</p></CardContent></Card>
        <Card><CardContent className="p-3 text-center"><p className="text-xs text-muted-foreground">Blood</p><p className="text-lg font-semibold">{patient.blood_type}</p></CardContent></Card>
        <Card><CardContent className="p-3 text-center"><p className="text-xs text-muted-foreground">Dept</p><p className="text-lg font-semibold">{patient.department}</p></CardContent></Card>
        <Card><CardContent className="p-3 text-center"><p className="text-xs text-muted-foreground">Physician</p><p className="text-lg font-semibold">{patient.physician}</p></CardContent></Card>
        <Card><CardContent className="p-3 text-center"><p className="text-xs text-muted-foreground">Insurance</p><p className="text-lg font-semibold">{patient.insurance}</p></CardContent></Card>
      </div>

      {vitals.length > 0 && (
        <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {vitals.map((v: any) => (
            <Card key={v.id}>
              <CardContent className="p-3">
                <p className="text-xs text-muted-foreground">{v.label}</p>
                <p className="text-xl font-semibold tabular-nums">{v.value}<span className="ml-0.5 text-xs font-normal text-muted-foreground">{v.unit}</span></p>
                <Badge variant={v.status === 'normal' ? 'success' : 'warning'} className="mt-1">{v.status}</Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Clinical Timeline</CardTitle></CardHeader>
          <CardContent className="flex flex-col gap-3">
            {timeline.length === 0 && <p className="text-sm text-muted-foreground">No records yet.</p>}
            {timeline.map((event: any) => {
              const Icon = typeIcon[event.type] ?? FileText
              return (
                <div key={event.id} className="flex gap-3 rounded-lg border border-border p-3">
                  <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-lg', typeColor[event.type])}><Icon className="size-4" /></span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2"><p className="text-sm font-medium">{event.title}</p><Badge variant="outline" className="text-[10px]">{event.type}</Badge></div>
                    <p className="mt-0.5 text-xs text-muted-foreground">{event.detail}</p>
                    <div className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground/70"><span>{event.date}</span><span>·</span><span>{event.provider}</span></div>
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4">
          {medications.length > 0 && (
            <Card>
              <CardHeader className="flex-row items-center gap-2">
                <span className="flex size-8 items-center justify-center rounded-lg bg-success/12 text-success"><Pill className="size-4" /></span>
                <CardTitle>Medications</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                {medications.map((m: any) => (
                  <div key={m.id} className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
                    <div><p className="text-sm font-medium">{m.name}</p><p className="text-xs text-muted-foreground">{m.dose}</p></div>
                    <Badge variant={m.status === 'Active' ? 'success' : 'secondary'}>{m.status}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
          {allergies.length > 0 && (
            <Card className="border-destructive/30 bg-destructive/[0.04]">
              <CardHeader className="flex-row items-center gap-2">
                <span className="flex size-8 items-center justify-center rounded-lg bg-destructive/12 text-destructive"><AlertTriangle className="size-4" /></span>
                <CardTitle>Allergies</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                {allergies.map((a: any) => (
                  <div key={a.id} className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
                    <div><p className="text-sm font-medium">{a.allergen}</p><p className="text-xs text-muted-foreground">{a.reaction}</p></div>
                    <Badge variant={a.severity === 'Severe' ? 'destructive' : a.severity === 'Moderate' ? 'warning' : 'secondary'}>{a.severity}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </>
  )
}
