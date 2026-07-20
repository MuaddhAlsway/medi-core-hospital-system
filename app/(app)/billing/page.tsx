'use client'

import { useState, useEffect } from 'react'
import { API_BASE } from '@/lib/api-base'
import { Receipt, Plus, DollarSign, Trash2 } from 'lucide-react'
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

const empty = { patient: '', amount: 0, date: new Date().toISOString().slice(0, 10), status: 'Pending', method: 'Insurance' }

export default function BillingPage() {
  const [invoices, setInvoices] = useState<any[]>([])
  const [patients, setPatients] = useState<any[]>([])
  const [showNew, setShow] = useState(false)
  const [form, setForm] = useState(empty)

  useEffect(() => { fetchData(); fetchRefs() }, [])
  const fetchData = async () => { const r = await fetch(API_BASE + '/api/invoices'); setInvoices(await r.json()) }
  const fetchRefs = async () => { const r = await fetch(API_BASE + '/api/patients'); setPatients(await r.json()) }

  const handleSave = async () => {
    await fetch(API_BASE + '/api/invoices', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, amount: parseFloat(String(form.amount)) }) })
    setShow(false); setForm(empty); fetchData()
  }

  const updateStatus = async (id: string, status: string) => {
    await fetch(API_BASE + '/api/invoices', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }) })
    fetchData()
  }

  const handleDelete = async (id: string) => {
    await fetch(API_BASE + '/api/invoices', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) })
    fetchData()
  }

  const totalBilled = invoices.reduce((a: number, i: any) => a + i.amount, 0)
  const totalPaid = invoices.reduce((a: number, i: any) => a + i.paid, 0)

  return (
    <>
      <PageHeader title="Billing" description="Invoice management and payment tracking.">
        <Button size="sm" onClick={() => { setForm(empty); setShow(true) }}><Plus className="size-4" /> New Invoice</Button>
      </PageHeader>

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card><CardContent className="flex items-center gap-3 p-4"><span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><DollarSign className="size-5" /></span><div><p className="text-xs uppercase text-muted-foreground">Billed</p><p className="text-2xl font-semibold">${totalBilled.toLocaleString()}</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><span className="flex size-10 items-center justify-center rounded-xl bg-success/12 text-success"><DollarSign className="size-5" /></span><div><p className="text-xs uppercase text-muted-foreground">Collected</p><p className="text-2xl font-semibold text-success">${totalPaid.toLocaleString()}</p></div></CardContent></Card>
        <Card><CardContent className="flex items-center gap-3 p-4"><span className="flex size-10 items-center justify-center rounded-xl bg-warning/18 text-warning-foreground dark:text-warning"><DollarSign className="size-5" /></span><div><p className="text-xs uppercase text-muted-foreground">Outstanding</p><p className="text-2xl font-semibold text-warning">${(totalBilled - totalPaid).toLocaleString()}</p></div></CardContent></Card>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Invoices</CardTitle>
          <Badge variant="outline">{invoices.length} invoices</Badge>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead className="hidden md:table-cell">Date</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead className="hidden md:table-cell">Paid</TableHead>
                <TableHead className="hidden lg:table-cell">Method</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-36">Update</TableHead>
                <TableHead className="w-10"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((inv: any) => (
                <TableRow key={inv.id}>
                  <TableCell className="text-xs text-muted-foreground">{inv.id}</TableCell>
                  <TableCell><div className="flex items-center gap-2"><AvatarInitials name={inv.patient} className="size-7" /><span className="text-sm">{inv.patient}</span></div></TableCell>
                  <TableCell className="hidden md:table-cell text-muted-foreground">{inv.date}</TableCell>
                  <TableCell className="tabular-nums font-medium">${inv.amount.toLocaleString()}</TableCell>
                  <TableCell className="hidden md:table-cell text-muted-foreground">${inv.paid.toLocaleString()}</TableCell>
                  <TableCell className="hidden lg:table-cell"><Badge variant="outline">{inv.method}</Badge></TableCell>
                  <TableCell><StatusBadge status={inv.status} /></TableCell>
                  <TableCell>
                    <Select options={['Pending','Partial','Paid','Overdue'].map(s=>({value:s, label:s}))} value={inv.status} onChange={(v) => updateStatus(inv.id, v)} />
                  </TableCell>
                  <TableCell className="w-10">
                    <Button variant="ghost" size="icon-xs" onClick={() => handleDelete(inv.id)}><Trash2 className="size-3.5" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={showNew} onClose={() => { setShow(false); setForm(empty) }} title="New Invoice">
        <div className="flex flex-col gap-3">
          <Select options={patients.map((p: any) => ({ value: p.name, label: p.name }))} value={form.patient} onChange={(v) => setForm({...form, patient: v})} placeholder="Patient" />
          <div className="grid grid-cols-2 gap-3">
            <Input placeholder="Amount" type="number" value={form.amount} onChange={(e) => setForm({...form, amount: parseFloat(e.target.value)})} />
            <Input placeholder="Date" type="date" value={form.date} onChange={(e) => setForm({...form, date: e.target.value})} />
          </div>
          <Select options={['Insurance','Card','Cash','Medicare','Bank Transfer'].map(v=>({value:v, label:v}))} value={form.method} onChange={(v) => setForm({...form, method: v})} />
          <Select options={['Pending','Paid','Partial','Overdue'].map(v=>({value:v, label:v}))} value={form.status} onChange={(v) => setForm({...form, status: v})} />
          <Button onClick={handleSave}>Create Invoice</Button>
        </div>
      </Dialog>
    </>
  )
}
