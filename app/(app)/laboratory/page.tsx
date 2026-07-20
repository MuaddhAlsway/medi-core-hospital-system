'use client'

import { useState, useEffect } from 'react'
import { API_BASE } from '@/lib/api-base'
import { FlaskConical, Plus, Trash2 } from 'lucide-react'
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

const empty = { patient: '', test: '', ordered: '', priority: 'Routine', status: 'Pending', sample: 'Blood' }

export default function LaboratoryPage() {
  const [tests, setTests] = useState<any[]>([])
  const [patients, setPatients] = useState<any[]>([])
  const [showNew, setShow] = useState(false)
  const [form, setForm] = useState(empty)

  useEffect(() => { fetchTests(); fetchRefs() }, [])
  const fetchTests = async () => { const r = await fetch(API_BASE + '/api/lab-tests'); setTests(await r.json()) }
  const fetchRefs = async () => { const r = await fetch(API_BASE + '/api/patients'); setPatients(await r.json()) }

  const handleSave = async () => {
    await fetch(API_BASE + '/api/lab-tests', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, ordered: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }) }) })
    setShow(false); setForm(empty); fetchTests()
  }

  const updateStatus = async (id: string, status: string) => {
    await fetch(API_BASE + '/api/lab-tests', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }) })
    fetchTests()
  }

  const handleDelete = async (id: string) => {
    await fetch(API_BASE + '/api/lab-tests', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) })
    fetchTests()
  }

  const statuses = ['Pending', 'Collected', 'Processing', 'Completed']

  return (
    <>
      <PageHeader title="Laboratory" description="Test orders, sample management, and results.">
        <Button size="sm" onClick={() => { setForm(empty); setShow(true) }}><Plus className="size-4" /> New Order</Button>
      </PageHeader>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Test Orders</CardTitle>
          <div className="flex gap-2">
            {statuses.map(s => <Badge key={s} variant="outline" className="cursor-pointer" onClick={() => updateStatus('', s)}>{s}</Badge>)}
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Test</TableHead>
                <TableHead className="hidden md:table-cell">Sample</TableHead>
                <TableHead className="hidden md:table-cell">Ordered</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-40">Action</TableHead>
                <TableHead className="w-10"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tests.map((t: any) => (
                <TableRow key={t.id}>
                  <TableCell className="text-xs text-muted-foreground">{t.id}</TableCell>
                  <TableCell><div className="flex items-center gap-2"><AvatarInitials name={t.patient} className="size-7" /><span className="text-sm">{t.patient}</span></div></TableCell>
                  <TableCell>{t.test}</TableCell>
                  <TableCell className="hidden md:table-cell"><Badge variant="outline">{t.sample}</Badge></TableCell>
                  <TableCell className="hidden md:table-cell text-muted-foreground">{t.ordered}</TableCell>
                  <TableCell><StatusBadge status={t.priority} /></TableCell>
                  <TableCell><StatusBadge status={t.status} /></TableCell>
                  <TableCell>
                    <Select options={statuses.map(s => ({ value: s, label: s }))} value={t.status} onChange={(v) => updateStatus(t.id, v)} />
                  </TableCell>
                  <TableCell className="w-10">
                    <Button variant="ghost" size="icon-xs" onClick={() => handleDelete(t.id)}><Trash2 className="size-3.5" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={showNew} onClose={() => { setShow(false); setForm(empty) }} title="New Lab Order">
        <div className="flex flex-col gap-3">
          <Select options={patients.map((p: any) => ({ value: p.name, label: p.name }))} value={form.patient} onChange={(v) => setForm({...form, patient: v})} placeholder="Patient" />
          <Input placeholder="Test name" value={form.test} onChange={(e) => setForm({...form, test: e.target.value})} />
          <Select options={['Blood','Urine','Stool','Swab','Other'].map(v => ({ value: v, label: v }))} value={form.sample} onChange={(v) => setForm({...form, sample: v})} />
          <Select options={['Routine','Urgent','STAT'].map(v => ({ value: v, label: v }))} value={form.priority} onChange={(v) => setForm({...form, priority: v})} />
          <Button onClick={handleSave}>Create Order</Button>
        </div>
      </Dialog>
    </>
  )
}
