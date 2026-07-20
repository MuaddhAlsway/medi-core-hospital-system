'use client'

import { useState, useEffect } from 'react'
import { API_BASE } from '@/lib/api-base'
import { FileText, AlertTriangle, Pill, FlaskConical, Stethoscope, Search, Plus, Minimize2, Maximize2, ChevronDown, ChevronUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/dashboard/page-header'
import { Badge } from '@/components/ui/badge'
import { AvatarInitials } from '@/components/ui/avatar-initials'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

const typeIcon: Record<string, typeof FileText> = { Diagnosis: Stethoscope, Medication: Pill, Lab: FlaskConical, Procedure: FileText, Visit: Stethoscope }
const typeColor: Record<string, string> = { Diagnosis: 'bg-info/12 text-info', Medication: 'bg-success/12 text-success', Lab: 'bg-chart-2/15 text-chart-2', Procedure: 'bg-primary/10 text-primary', Visit: 'bg-secondary text-secondary-foreground' }

export default function EmrPage() {
  const [patient, setPatient] = useState<any>(null)
  const [timeline, setTimeline] = useState<any[]>([])
  const [meds, setMeds] = useState<any[]>([])
  const [allergies, setAllergies] = useState<any[]>([])
  const [vitals, setVitals] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [expandedEntries, setExpandedEntries] = useState<Set<string>>(new Set())
  const [expandedMeds, setExpandedMeds] = useState<Set<string>>(new Set())
  const [expandedAllergies, setExpandedAllergies] = useState<Set<string>>(new Set())

  useEffect(() => {
    Promise.all([
      fetch(API_BASE + '/api/emr').then(r => r.json()),
    ]).then(([data]) => {
      if (data.patient) setPatient(data.patient)
      if (data.timeline) setTimeline(data.timeline)
      if (data.medications) setMeds(data.medications)
      if (data.allergies) setAllergies(data.allergies)
      if (data.vitals) setVitals(data.vitals)
    })
  }, [])

  const toggleEntry = (id: string) => { const n = new Set(expandedEntries); n.has(id) ? n.delete(id) : n.add(id); setExpandedEntries(n) }
  const toggleMed = (id: string) => { const n = new Set(expandedMeds); n.has(id) ? n.delete(id) : n.add(id); setExpandedMeds(n) }
  const toggleAllergy = (id: string) => { const n = new Set(expandedAllergies); n.has(id) ? n.delete(id) : n.add(id); setExpandedAllergies(n) }

  const filteredTimeline = timeline.filter(e => e.entry?.toLowerCase().includes(search.toLowerCase()) || e.type?.toLowerCase().includes(search.toLowerCase()))

  return (
    <>
      <PageHeader title="Electronic Medical Records" description="Patient EMR timeline, medications, allergies, and vitals">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search records..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </PageHeader>

      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-4">
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Patient</p><p className="text-lg font-semibold">{patient?.name ?? '—'}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">DOB / Age</p><p className="text-lg font-semibold">{patient?.age ? `${patient.age} yrs` : '—'}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Blood Type</p><p className="text-lg font-semibold">{patient?.blood_type ?? '—'}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Allergies</p><p className="text-lg font-semibold">{allergies.length}</p></CardContent></Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="text-base">Timeline</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {filteredTimeline.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No records found.</p>
            ) : filteredTimeline.map(e => {
              const Icon = typeIcon[e.type] ?? FileText
              const isExpanded = expandedEntries.has(e.id)
              return (
                <div key={e.id} className="rounded-lg border p-3">
                  <button onClick={() => toggleEntry(e.id)} className="flex w-full items-start gap-3 text-left">
                    <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-lg', typeColor[e.type] ?? 'bg-muted text-muted-foreground')}>
                      <Icon className="size-4" />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium">{e.type}</p>
                        <Badge variant="outline" className="text-[10px]">{e.date}</Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">Dr. {e.provider ?? 'Unknown'}</p>
                    </div>
                    {isExpanded ? <ChevronUp className="size-4 shrink-0 text-muted-foreground" /> : <ChevronDown className="size-4 shrink-0 text-muted-foreground" />}
                  </button>
                  {isExpanded && e.entry && <p className="mt-2 text-sm leading-relaxed text-muted-foreground border-t pt-2">{e.entry}</p>}
                </div>
              )
            })}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Active Medications</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {meds.length === 0 ? <p className="py-6 text-center text-sm text-muted-foreground">No medications.</p> : meds.map(m => {
                const isExpanded = expandedMeds.has(m.id)
                return (
                  <div key={m.id} className="rounded-lg border p-2.5">
                    <button onClick={() => toggleMed(m.id)} className="flex w-full items-center justify-between text-left">
                      <div>
                        <p className="text-sm font-medium">{m.medication}</p>
                        <p className="text-xs text-muted-foreground">{m.dosage} · {m.frequency}</p>
                      </div>
                      <Badge variant={m.status === 'Active' ? 'default' : 'secondary'} className="text-[10px]">{m.status ?? 'Active'}</Badge>
                    </button>
                    {isExpanded && <p className="mt-1.5 text-xs text-muted-foreground border-t pt-1.5">Prescribed: {m.prescribed_date ?? 'Unknown'} · {m.notes ?? ''}</p>}
                  </div>
                )
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Allergies</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {allergies.length === 0 ? <p className="py-6 text-center text-sm text-muted-foreground">No allergies on record.</p> : allergies.map(a => {
                const isExpanded = expandedAllergies.has(a.id)
                return (
                  <div key={a.id} className="flex items-start gap-2 rounded-lg border p-2.5">
                    <AlertTriangle className={cn('mt-0.5 size-4 shrink-0', a.severity === 'Severe' ? 'text-destructive' : a.severity === 'Moderate' ? 'text-warning' : 'text-muted-foreground')} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{a.allergen}</p>
                      <p className="text-xs text-muted-foreground">{a.severity} · {a.reaction}</p>
                    </div>
                  </div>
                )
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Latest Vitals</CardTitle></CardHeader>
            <CardContent>
              {vitals.length === 0 ? <p className="py-6 text-center text-sm text-muted-foreground">No vitals recorded.</p> : (
                <div className="grid grid-cols-2 gap-3">
                  {vitals.slice(0, 6).map(v => (
                    <div key={v.id} className="rounded-lg bg-muted/50 p-2.5 text-center">
                      <p className="text-xs text-muted-foreground capitalize">{v.type?.replace(/_/g, ' ')}</p>
                      <p className="text-lg font-semibold">{v.value}</p>
                      <p className="text-[10px] text-muted-foreground">{v.date}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}