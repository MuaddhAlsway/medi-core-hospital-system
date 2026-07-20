'use client'

import { useState, useEffect } from 'react'
import { API_BASE } from '@/lib/api-base'
import { Users, Plus, Search, Edit, Eye, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { AvatarInitials } from '@/components/ui/avatar-initials'
import { Badge } from '@/components/ui/badge'
import { Dialog } from '@/components/ui/dialog'
import { Select } from '@/components/ui/select'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table'

const empty = { name: '', age: '', gender: 'Male', department: '', physician: '', status: 'Outpatient', blood_type: 'A+', insurance: 'BlueCross', risk: 'Low' }

export default function PatientsPage() {
  const [patients, setPatients] = useState<any[]>([])
  const [showNew, setShowNew] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState({ ...empty })
  const [statusFilter, setStatusFilter] = useState('')

  useEffect(() => { fetchPatients() }, [])

  const fetchPatients = async () => {
    const r = await fetch(API_BASE + '/api/patients')
    setPatients(await r.json())
  }

  const handleSave = async () => {
    const body: any = { ...form }
    body.age = parseInt(body.age)
    if (editId) body.id = editId
    const res = await fetch(API_BASE + '/api/patients', { method: editId ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    if (res.ok) { setShowNew(false); setEditId(null); setForm({ ...empty }); fetchPatients() }
  }

  const openEdit = (p: any) => {
    setForm({ name: p.name, age: String(p.age), gender: p.gender, department: p.department, physician: p.physician, status: p.status, blood_type: p.blood_type, insurance: p.insurance, risk: p.risk })
    setEditId(p.id)
    setShowNew(true)
  }

  const handleDelete = async (id: string) => {
    await fetch(API_BASE + '/api/patients', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) })
    fetchPatients()
  }

  const filtered = statusFilter ? patients.filter((p) => p.status === statusFilter) : patients
  const statusCounts = patients.reduce((a: Record<string, number>, p) => { a[p.status] = (a[p.status] ?? 0) + 1; return a }, {})

  return (
    <>
      <PageHeader title="Patients" description="Manage patient records, admissions, and medical history.">
        <Button variant="outline" size="sm"><Search className="size-4" /> Search</Button>
        <Button size="sm" onClick={() => { setForm({ ...empty }); setEditId(null); setShowNew(true) }}><Plus className="size-4" /> New Patient</Button>
      </PageHeader>

      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[['', 'All'], ...Object.entries(statusCounts)].map(([key, count]) => (
          <button key={key} onClick={() => setStatusFilter(key)}>

            <Card className={key === statusFilter ? 'border-primary' : ''}>
              <CardContent className="flex items-center justify-between p-3">
                <div>
                  <p className="text-xs font-medium uppercase text-muted-foreground">{key || 'All'}</p>
                  <p className="text-xl font-semibold tabular-nums">{key === '' ? patients.length : count}</p>
                </div>
                <StatusBadge status={key || 'Outpatient'} />
              </CardContent>
            </Card>
          </button>
        ))}
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Patient Directory</CardTitle>
          <Badge variant="outline">{filtered.length} total</Badge>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead className="hidden md:table-cell">MRN</TableHead>
                <TableHead>Dept</TableHead>
                <TableHead className="hidden lg:table-cell">Physician</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden lg:table-cell">Risk</TableHead>
                <TableHead className="w-20 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((p: any) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <a href={`/patients/${p.id}`} className="flex items-center gap-3 hover:opacity-75">
                      <AvatarInitials name={p.name} className="size-8" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{p.name}</p>
                        <p className="text-xs text-muted-foreground">{p.age}y {p.gender} · {p.blood_type}</p>
                      </div>
                    </a>
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-xs text-muted-foreground">{p.mrn}</TableCell>
                  <TableCell>{p.department}</TableCell>
                  <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">{p.physician}</TableCell>
                  <TableCell><StatusBadge status={p.status} /></TableCell>
                  <TableCell className="hidden lg:table-cell"><StatusBadge status={p.risk} /></TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <a href={`/patients/${p.id}`}><Button variant="ghost" size="icon-xs"><Eye className="size-3.5" /></Button></a>
                      <Button variant="ghost" size="icon-xs" onClick={() => openEdit(p)}><Edit className="size-3.5" /></Button>
                      <Button variant="ghost" size="icon-xs" onClick={() => handleDelete(p.id)}><Trash2 className="size-3.5" /></Button>
                    </div>
        </TableCell>
        </TableRow>
        ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={showNew} onClose={() => { setShowNew(false); setEditId(null); setForm({ ...empty }) }} title={editId ? 'Edit Patient' : 'New Patient'}>
        <div className="flex flex-col gap-3">
          <Input placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input placeholder="Age" type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
            <Select options={['Male','Female'].map(v=>({value:v, label:v}))} value={form.gender} onChange={(v) => setForm({...form, gender: v})} />
          </div>
          <Input placeholder="Department" value={form.department} onChange={(e) => setForm({...form, department: e.target.value})} />
          <Input placeholder="Physician" value={form.physician} onChange={(e) => setForm({...form, physician: e.target.value})} />
          <div className="grid grid-cols-2 gap-3">
            <Select options={['Admitted','Outpatient','Discharged','Critical'].map(v=>({value:v, label:v}))} value={form.status} onChange={(v) => setForm({...form, status: v})} />
            <Select options={['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(v=>({value:v, label:v}))} value={form.blood_type} onChange={(v) => setForm({...form, blood_type: v})} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Select options={['BlueCross','Aetna','UnitedHealth','Cigna','Medicare'].map(v=>({value:v, label:v}))} value={form.insurance} onChange={(v) => setForm({...form, insurance: v})} />
            <Select options={['Low','Moderate','High'].map(v=>({value:v, label:v}))} value={form.risk} onChange={(v) => setForm({...form, risk: v})} />
          </div>
          <Button onClick={handleSave} className="mt-2">{editId ? 'Save Changes' : 'Create Patient'}</Button>
        </div>
      </Dialog>
    </>
  )
}
