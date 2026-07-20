import { FileText, AlertTriangle, Pill, FlaskConical, Stethoscope } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/dashboard/page-header'
import { Badge } from '@/components/ui/badge'
import { AvatarInitials } from '@/components/ui/avatar-initials'
import { db } from '@/lib/db'
import { cn } from '@/lib/utils'

export const dynamic = 'force-dynamic'

const typeIcon: Record<string, typeof FileText> = { Diagnosis: Stethoscope, Medication: Pill, Lab: FlaskConical, Procedure: FileText, Visit: Stethoscope }
const typeColor: Record<string, string> = { Diagnosis: 'bg-info/12 text-info', Medication: 'bg-success/12 text-success', Lab: 'bg-chart-2/15 text-chart-2', Procedure: 'bg-primary/10 text-primary', Visit: 'bg-secondary text-secondary-foreground' }

export default async function EmrPage() {
  const [patientResult, timelineResult, medsResult, allergiesResult, vitalsResult] = await Promise.all([
    db.execute('SELECT * FROM patients ORDER BY id LIMIT 1'),
    db.execute('SELECT * FROM emr_timeline ORDER BY date DESC'),
    db.execute('SELECT * FROM emr_medications'),
    db.execute('SELECT * FROM emr_allergies'),
    db.execute('SELECT * FROM vitals'),
  ])
  const rowsTo = <T,>(rows: unknown): T[] => (rows as T[])
  const patient = rowsTo<{ id: string; name: string }>(patientResult.rows)[0]
  const timeline = rowsTo<{ id: number; date: string; title: string; type: string; detail: string; provider: string }>(timelineResult.rows)
  const emrMedications = rowsTo<{ id: number; name: string; dose: string; started: string; status: string }>(medsResult.rows)
  const emrAllergies = rowsTo<{ id: number; allergen: string; reaction: string; severity: string }>(allergiesResult.rows)
  const vitals = rowsTo<{ id: number; label: string; value: string; unit: string; status: string }>(vitalsResult.rows)

  return (
    <>
      <PageHeader title="Electronic Medical Records" description="Patient clinical records, history, and vitals.">
        <Button size="sm" variant="outline"><FileText className="size-4" /> Export</Button>
      </PageHeader>

      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-4">
        {vitals.map((v) => (
          <Card key={v.id}>
            <CardContent className="p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{v.label}</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">{v.value}<span className="ml-1 text-sm font-normal text-muted-foreground">{v.unit}</span></p>
              <Badge variant={v.status === 'normal' ? 'success' : 'warning'} className="mt-2">{v.status}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Clinical Timeline</CardTitle>
              <p className="text-sm text-muted-foreground">Recent events for {patient?.name}</p>
            </div>
            {patient && <div className="flex items-center gap-2"><AvatarInitials name={patient.name} className="size-8" /><span className="text-sm font-medium">{patient.name}</span></div>}
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3">
              {timeline.map((event) => {
                const Icon = typeIcon[event.type] ?? FileText
                return (
                  <div key={event.id} className="flex gap-3 rounded-lg border border-border p-3">
                    <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-lg', typeColor[event.type])}>
                      <Icon className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium">{event.title}</p>
                        <Badge variant="outline" className="text-[10px]">{event.type}</Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">{event.detail}</p>
                      <div className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground/70">
                        <span>{event.date}</span><span>·</span><span>{event.provider}</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader className="flex-row items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-success/12 text-success"><Pill className="size-4" /></span>
              <CardTitle>Medications</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {emrMedications.map((m) => (
                <div key={m.id} className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
                  <div>
                    <p className="text-sm font-medium">{m.name}</p>
                    <p className="text-xs text-muted-foreground">{m.dose}</p>
                  </div>
                  <Badge variant={m.status === 'Active' ? 'success' : 'secondary'}>{m.status}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-destructive/30 bg-destructive/[0.04]">
            <CardHeader className="flex-row items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-destructive/12 text-destructive"><AlertTriangle className="size-4" /></span>
              <CardTitle>Allergies</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {emrAllergies.map((a) => (
                <div key={a.id} className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
                  <div>
                    <p className="text-sm font-medium">{a.allergen}</p>
                    <p className="text-xs text-muted-foreground">{a.reaction}</p>
                  </div>
                  <Badge variant={a.severity === 'Severe' ? 'destructive' : a.severity === 'Moderate' ? 'warning' : 'secondary'}>{a.severity}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
