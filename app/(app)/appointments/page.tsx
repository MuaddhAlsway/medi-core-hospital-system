'use client'

import { useState, useEffect } from 'react'
import { API_BASE } from '@/lib/api-base'
import { Plus, MoreHorizontal, Clock, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { AvatarInitials } from '@/components/ui/avatar-initials'
import { Badge } from '@/components/ui/badge'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'

const scheduleHours = ['08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00']
const statuses = ['Confirmed','Checked In','In Progress','Completed','Cancelled']

const empty = { patient: '', doctor: '', time: '09:00', duration: 30, type: 'Follow-up', status: 'Confirmed', room: 'TBD' }

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<any[]>([])
  const [patients, setPatients] = useState<any[]>([])
  const [docs, setDocs] = useState<any[]>([])
  const [form, setForm] = useState(empty)
  const [showNew, setShow] = useState(false)
  const [selected, setSelected] = useState<any>(null)
  const [statusSel, setStatusSel] = useState('')

  useEffect(() => { fetchAppts(); fetchRefs() }, [])

  const fetchAppts = async () => { const r = await fetch(API_BASE + '/api/appointments'); setAppointments(await r.json()) }
  const fetchRefs = async () => {
    const [p, d] = await Promise.all([fetch(API_BASE + '/api/patients'), fetch(API_BASE + '/api/doctors')])
    setPatients(await p.json()); setDocs(await d.json())
  }

  const openNew = () => { setForm(empty); setShow(true); setSelected(null) }

  const handleSave = async () => {
    const body = { ...form }
    await fetch(API_BASE + '/api/appointments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    setShow(false); setSelected(null); fetchAppts()
  }

  const updateStatus = async (id: string, status: string) => {
    await fetch(API_BASE + '/api/appointments', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }) })
    setSelected(null); fetchAppts()
  }

  const handleDelete = async (id: string) => {
    await fetch(API_BASE + '/api/appointments', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) })
    fetchAppts()
  }

  const filtered = statusSel ? appointments.filter(a => a.status === statusSel || (statusSel === 'in-progress' && ['In Progress','Checked In'].includes(a.status))) : appointments

  const confirmed = appointments.filter(a => a.status === 'Confirmed')
  const active = appointments.filter(a => ['In Progress','Checked In'].includes(a.status))

  return (
    <>
      <PageHeader title="Appointments" description="Schedule, view, and manage patient appointments.">
        <Button size="sm" onClick={openNew}><Plus className="size-4" /> New Appointment</Button>
      </PageHeader>

      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          ['All', ''],
          ['Active', 'in-progress'],
          ['Completed', 'Completed'],
          ['Cancelled', 'Cancelled'],
        ].map(([l, v]) => (
          <button key={v} onClick={() => setStatusSel(v)}>
            <Card className={statusSel === v ? 'border-primary' : ''}>
              <CardContent className="p-3 text-center">
                <p className="text-xs text-muted-foreground">{l}</p>
                <p className="text-xl font-semibold">{v === '' ? appointments.length : v === 'in-progress' ? active.length : appointments.filter(a => a.status === v).length}</p>
              </CardContent>
            </Card>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Today&apos;s Appointments</CardTitle></CardHeader>
          <CardContent className="flex flex-col gap-1">
            {filtered.map(a => (
              <div key={a.id} className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-muted/50">
                <button onClick={() => setSelected(a)} className="flex flex-1 items-center gap-3 text-left">
                  <span className="flex w-16 shrink-0 items-center gap-1.5 text-sm font-medium tabular-nums text-muted-foreground"><Clock className="size-3.5" />{a.time}</span>
                  <AvatarInitials name={a.patient} className="size-7" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{a.patient}</p>
                    <p className="truncate text-xs text-muted-foreground">{a.type} · {a.doctor}</p>
                  </div>
                  <StatusBadge status={a.status} />
                  <MoreHorizontal className="size-4 text-muted-foreground" />
                </button>
                <Button variant="ghost" size="icon-xs" onClick={() => handleDelete(a.id)}><Trash2 className="size-3.5" /></Button>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Schedule Overview</CardTitle></CardHeader>
          <CardContent className="flex flex-col gap-1">
            {scheduleHours.map(hour => {
              const h = hour.split(':')[0]
              const hApps = filtered.filter(a => a.time.startsWith(h))
              return (
                <div key={hour} className="flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-muted/50">
                  <span className="w-12 shrink-0 text-xs font-medium text-muted-foreground">{hour}</span>
                  <div className="flex-1">{hApps.length ? <div className="flex flex-wrap gap-1">{hApps.map(a => <Badge key={a.id} className="text-[10px]">{a.patient}</Badge>)}</div> : <span className="text-xs text-muted-foreground/50">—</span>}</div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      </div>

      {/* New appointment dialog */}
      <Dialog open={showNew && !selected} onClose={() => setShow(false)} title="New Appointment">
        <div className="flex flex-col gap-3">
          <Select options={patients.map((p: any) => ({ value: p.name, label: p.name }))} value={form.patient} onChange={(v) => setForm({...form, patient: v})} placeholder="Patient" />
          <Select options={docs.map((d: any) => ({ value: d.name, label: d.name }))} value={form.doctor} onChange={(v) => setForm({...form, doctor: v})} placeholder="Doctor" />
          <div className="grid grid-cols-2 gap-3">
            <Input placeholder="Time" value={form.time} onChange={(e) => setForm({...form, time: e.target.value})} />
            <Input placeholder="Duration (min)" type="number" value={form.duration} onChange={(e) => setForm({...form, duration: parseInt(e.target.value)})} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Select options={['Follow-up','Consultation','Prenatal','Vaccination','Post-op','Skin Check','Endoscopy'].map(v=>({value:v, label:v}))} value={form.type} onChange={(v) => setForm({...form, type: v})} />
            <Select options={statuses.map(v=>({value:v, label:v}))} value={form.status} onChange={(v) => setForm({...form, status: v})} />
          </div>
          <Input placeholder="Room" value={form.room} onChange={(e) => setForm({...form, room: e.target.value})} />
          <Button onClick={handleSave}>Create Appointment</Button>
        </div>
      </Dialog>

      {/* Status update dialog */}
      {selected && (
        <Dialog open={true} onClose={() => setSelected(null)} title={`${selected.patient} — Update Status`}>
          <div className="flex flex-col gap-2">
            <div className="mb-2 text-sm text-muted-foreground">Current: <StatusBadge status={selected.status} /></div>
            <div className="grid grid-cols-2 gap-2">
              {statuses.map(s => (
                <button key={s} onClick={() => updateStatus(selected.id, s)} className="rounded-xl border border-border p-3 text-sm font-medium transition-colors hover:bg-muted/60">
                  {s}
                </button>
        ))}
      </div>
            <Button variant="ghost" onClick={() => setSelected(null)}>Cancel</Button>
          </div>
        </Dialog>
      )}
    </>
  )
}
