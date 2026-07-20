'use client'

import { useState, useEffect } from 'react'
import { API_BASE } from '@/lib/api-base'
import { ShieldCheck, Plus, Trash2 } from 'lucide-react'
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

const empty = { patient: '', payer: 'BlueCross', amount: 0, submitted: new Date().toISOString().slice(0, 10), status: 'Pending' }

export default function InsurancePage() {
  const [claims, setClaims] = useState<any[]>([])
  const [patients, setPatients] = useState<any[]>([])
  const [showNew, setShow] = useState(false)
  const [form, setForm] = useState(empty)

  useEffect(() => { fetchData(); fetchRefs() }, [])
  const fetchData = async () => { const r = await fetch(API_BASE + '/api/claims'); setClaims(await r.json()) }
  const fetchRefs = async () => { const r = await fetch(API_BASE + '/api/patients'); setPatients(await r.json()) }

  const handleSave = async () => {
    await fetch(API_BASE + '/api/claims', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, amount: parseFloat(String(form.amount)) }) })
    setShow(false); setForm(empty); fetchData()
  }

  const updateStatus = async (id: string, status: string) => {
    await fetch(API_BASE + '/api/claims', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }) })
    fetchData()
  }

  const handleDelete = async (id: string) => {
    await fetch(API_BASE + '/api/claims', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) })
    fetchData()
  }

  const total = claims.reduce((a: number, c: any) => a + c.amount, 0)
  const approved = claims.filter((c: any) => c.status === 'Approved').reduce((a: number, c: any) => a + c.amount, 0)
  const denied = claims.filter((c: any) => c.status === 'Denied').reduce((a: number, c: any) => a + c.amount, 0)

  return (
    <>
      <PageHeader title="Insurance" description="Claims and reimbursement tracking.">
        <Button size="sm" onClick={() => { setForm(empty); setShow(true) }}><Plus className="size-4" /> New Claim</Button>
      </PageHeader>

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card><CardContent className="p-4"><p className="text-xs uppercase text-muted-foreground">Total Claimed</p><p className="text-2xl font-semibold">${total.toLocaleString()}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs uppercase text-muted-foreground">Approved</p><p className="text-2xl font-semibold text-success">${approved.toLocaleString()}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs uppercase text-muted-foreground">Denied</p><p className="text-2xl font-semibold text-destructive">${denied.toLocaleString()}</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Claims</CardTitle>
          <Badge variant="outline">{claims.length} claims</Badge>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Claim ID</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Payer</TableHead>
                <TableHead className="hidden md:table-cell">Submitted</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-36">Update</TableHead>
                <TableHead className="w-10"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {claims.map((c: any) => (
                <TableRow key={c.id}>
                  <TableCell className="text-xs text-muted-foreground">{c.id}</TableCell>
                  <TableCell><div className="flex items-center gap-2"><AvatarInitials name={c.patient} className="size-7" /><span className="text-sm">{c.patient}</span></div></TableCell>
                  <TableCell><Badge variant="outline">{c.payer}</Badge></TableCell>
                  <TableCell className="hidden md:table-cell text-muted-foreground">{c.submitted}</TableCell>
                  <TableCell className="tabular-nums font-medium">${c.amount.toLocaleString()}</TableCell>
                  <TableCell><StatusBadge status={c.status} /></TableCell>
                  <TableCell>
                    <Select options={['Approved','Pending','Denied','In Review'].map(s=>({value:s, label:s}))} value={c.status} onChange={(v) => updateStatus(c.id, v)} />
                  </TableCell>
                  <TableCell className="w-10">
                    <Button variant="ghost" size="icon-xs" onClick={() => handleDelete(c.id)}><Trash2 className="size-3.5" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={showNew} onClose={() => { setShow(false); setForm(empty) }} title="New Claim">
        <div className="flex flex-col gap-3">
          <Select options={patients.map((p: any) => ({ value: p.name, label: p.name }))} value={form.patient} onChange={(v) => setForm({...form, patient: v})} placeholder="Patient" />
          <div className="grid grid-cols-2 gap-3">
            <Select options={['BlueCross','Aetna','UnitedHealth','Cigna','Medicare'].map(v=>({value:v, label:v}))} value={form.payer} onChange={(v) => setForm({...form, payer: v})} />
            <Input placeholder="Amount" type="number" value={form.amount} onChange={(e) => setForm({...form, amount: parseFloat(e.target.value)})} />
          </div>
          <Button onClick={handleSave}>Create Claim</Button>
        </div>
      </Dialog>
    </>
  )
}
