'use client'

import { useState, useEffect } from 'react'
import { API_BASE } from '@/lib/api-base'
import { ScanLine, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { AvatarInitials } from '@/components/ui/avatar-initials'
import { Badge } from '@/components/ui/badge'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table'

const empty = { patient: '', modality: 'X-Ray', body_part: '', radiologist: '', date: new Date().toISOString().slice(0, 10), status: 'Scheduled' }

export default function RadiologyPage() {
  const [studies, setStudies] = useState<any[]>([])
  const [patients, setPatients] = useState<any[]>([])
  const [showNew, setShow] = useState(false)
  const [form, setForm] = useState(empty)

  useEffect(() => { fetchData(); fetchRefs() }, [])
  const fetchData = async () => { const r = await fetch(API_BASE + '/api/radiology'); setStudies(await r.json()) }
  const fetchRefs = async () => { const r = await fetch(API_BASE + '/api/patients'); setPatients(await r.json()) }

  const handleSave = async () => {
    await fetch(API_BASE + '/api/radiology', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    setShow(false); setForm(empty); fetchData()
  }

  const updateField = async (id: string, field: string, value: string) => {
    await fetch(API_BASE + '/api/radiology', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, [field]: value }) })
    fetchData()
  }

  const handleDelete = async (id: string) => {
    await fetch(API_BASE + '/api/radiology', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) })
    fetchData()
  }

  const modalities = ['X-Ray','CT','MRI','Ultrasound']
  const statuses = ['Scheduled','Acquired','Reported','Reviewed']

  return (
    <>
      <PageHeader title="Radiology" description="Imaging studies and reports.">
        <Button size="sm" onClick={() => { setForm(empty); setShow(true) }}><Plus className="size-4" /> New Study</Button>
      </PageHeader>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Imaging Studies</CardTitle>
          <Badge variant="outline">{studies.length} total</Badge>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Modality</TableHead>
                <TableHead>Body Part</TableHead>
                <TableHead className="hidden md:table-cell">Radiologist</TableHead>
                <TableHead className="hidden md:table-cell">Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-40">Action</TableHead>
                <TableHead className="w-10"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {studies.map((s: any) => (
                <TableRow key={s.id}>
                  <TableCell className="text-xs text-muted-foreground">{s.id}</TableCell>
                  <TableCell><div className="flex items-center gap-2"><AvatarInitials name={s.patient} className="size-7" /><span className="text-sm">{s.patient}</span></div></TableCell>
                  <TableCell><Badge variant="default">{s.modality}</Badge></TableCell>
                  <TableCell>{s.body_part}</TableCell>
                  <TableCell className="hidden md:table-cell text-muted-foreground">{s.radiologist}</TableCell>
                  <TableCell className="hidden md:table-cell text-muted-foreground tabular-nums">{s.date}</TableCell>
                  <TableCell><StatusBadge status={s.status} /></TableCell>
                  <TableCell>
                    <Select options={statuses.map(st => ({ value: st, label: st }))} value={s.status} onChange={(v) => updateField(s.id, 'status', v)} />
                  </TableCell>
                  <TableCell className="w-10">
                    <Button variant="ghost" size="icon-xs" onClick={() => handleDelete(s.id)}><Trash2 className="size-3.5" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={showNew} onClose={() => { setShow(false); setForm(empty) }} title="New Imaging Study">
        <div className="flex flex-col gap-3">
          <Select options={patients.map((p: any) => ({ value: p.name, label: p.name }))} value={form.patient} onChange={(v) => setForm({...form, patient: v})} placeholder="Patient" />
          <div className="grid grid-cols-2 gap-3">
            <Select options={modalities.map(v => ({ value: v, label: v }))} value={form.modality} onChange={(v) => setForm({...form, modality: v})} />
            <Input placeholder="Body part" value={form.body_part} onChange={(e) => setForm({...form, body_part: e.target.value})} />
          </div>
          <Input placeholder="Radiologist" value={form.radiologist} onChange={(e) => setForm({...form, radiologist: e.target.value})} />
          <Input placeholder="Date" type="date" value={form.date} onChange={(e) => setForm({...form, date: e.target.value})} />
          <Button onClick={handleSave}>Create Study</Button>
        </div>
      </Dialog>
    </>
  )
}
