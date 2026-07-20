'use client'

import { useState, useEffect } from 'react'
import { API_BASE } from '@/lib/api-base'
import { Stethoscope, Star, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { AvatarInitials } from '@/components/ui/avatar-initials'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'

const statuses = ['Available', 'In Surgery', 'On Rounds', 'Off Duty']
const emptyF = { name: '', specialty: '', department: '', status: 'Available', rating: 5.0, patients: 0, experience: 10, shift: '08:00 – 16:00' }

export default function DoctorsPage() {
  const [docs, setDocs] = useState<any[]>([])
  const [showNew, setShow] = useState(false)
  const [form, setForm] = useState(emptyF)

  useEffect(() => { fetchDocs() }, [])
  const fetchDocs = async () => { const r = await fetch(API_BASE + '/api/doctors'); setDocs(await r.json()) }

  const handleSave = async () => {
    const body: any = { ...form }
    body.rating = parseFloat(String(body.rating))
    body.patients = parseInt(String(body.patients))
    body.experience = parseInt(String(body.experience))
    await fetch(API_BASE + '/api/doctors', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    setShow(false); setForm(emptyF); fetchDocs()
  }

  const updateField = async (id: string, field: string, value: any) => {
    await fetch(API_BASE + '/api/doctors', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, [field]: value }) })
    fetchDocs()
  }

  const handleDelete = async (id: string) => {
    await fetch(API_BASE + '/api/doctors', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) })
    fetchDocs()
  }

  const available = docs.filter((d) => d.status === 'Available').length

  return (
    <>
      <PageHeader title="Doctors" description="Physician directory, availability, and workload.">
        <Button size="sm" onClick={() => { setForm(emptyF); setShow(true) }}><Stethoscope className="size-4" /> Add Doctor</Button>
      </PageHeader>

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card><CardContent className="p-4"><p className="text-xs uppercase tracking-wide text-muted-foreground">Total</p><p className="text-2xl font-semibold">{docs.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs uppercase tracking-wide text-muted-foreground">Available</p><p className="text-2xl font-semibold text-success">{available}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs uppercase tracking-wide text-muted-foreground">In Surgery/On Rounds</p><p className="text-2xl font-semibold text-info">{docs.filter(d => d.status === 'In Surgery' || d.status === 'On Rounds').length}</p></CardContent></Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Physicians</CardTitle></CardHeader>
          <CardContent>
            <div className="flex flex-col gap-2">
              {docs.map((d: any) => (
                <div key={d.id} className="flex items-center gap-3 rounded-lg border border-border px-3 py-2 hover:bg-muted/30">
                  <AvatarInitials name={d.name} className="size-8" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{d.name}</p>
                    <p className="text-xs text-muted-foreground">{d.specialty} · {d.shift}</p>
                  </div>
                  <div className="flex items-center gap-1 text-sm tabular-nums"><Star className="size-3 fill-warning text-warning" />{d.rating}</div>
                  <Select
                    options={statuses.map(v => ({ value: v, label: v }))}
                    value={d.status}
                    onChange={(v) => updateField(d.id, 'status', v)}
                  />
                  <span className="text-xs text-muted-foreground w-16 text-right">{d.patients}</span>
                  <Button variant="ghost" size="icon-xs" onClick={() => handleDelete(d.id)}><Trash2 className="size-3.5" /></Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Workload</CardTitle></CardHeader>
          <CardContent className="flex flex-col gap-4">
            {docs.map((d: any) => {
              const load = Math.round((d.patients / 220) * 100)
              return (
                <div key={d.id}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium">{d.name.replace('Dr. ', '')}</span>
                    <span className="text-muted-foreground">{d.patients}</span>
                  </div>
                  <Progress value={load} indicatorClassName={load > 90 ? 'bg-destructive' : load > 75 ? 'bg-warning' : 'bg-primary'} />
                </div>
              )
            })}
          </CardContent>
        </Card>
      </div>

      <Dialog open={showNew} onClose={() => { setShow(false); setForm(emptyF) }} title="Add Doctor">
        <div className="flex flex-col gap-3">
          <Input placeholder="Full name" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} />
          <div className="grid grid-cols-2 gap-3">
            <Input placeholder="Specialty" value={form.specialty} onChange={(e) => setForm({...form, specialty: e.target.value})} />
            <Input placeholder="Department" value={form.department} onChange={(e) => setForm({...form, department: e.target.value})} />
          </div>
          <Select options={statuses.map(v => ({ value: v, label: v }))} value={form.status} onChange={(v) => setForm({...form, status: v})} />
          <div className="grid grid-cols-3 gap-3">
            <Input placeholder="Rating" type="number" step="0.1" value={form.rating} onChange={(e) => setForm({...form, rating: parseFloat(e.target.value)})} />
            <Input placeholder="Patients" type="number" value={form.patients} onChange={(e) => setForm({...form, patients: parseInt(e.target.value)})} />
            <Input placeholder="Experience" type="number" value={form.experience} onChange={(e) => setForm({...form, experience: parseInt(e.target.value)})} />
          </div>
          <Input placeholder="Shift (e.g. 08:00 – 16:00)" value={form.shift} onChange={(e) => setForm({...form, shift: e.target.value})} />
          <Button onClick={handleSave}>Add Doctor</Button>
        </div>
      </Dialog>
    </>
  )
}
