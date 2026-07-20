'use client'

import { useState, useEffect } from 'react'
import { API_BASE } from '@/lib/api-base'
import { Pill, Plus, AlertTriangle, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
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

const empty = { name: '', category: 'Antibiotic', stock: 100, reorder: 50, unit: 'tablets', expiry: '2027-12', price: 0, status: 'In Stock' }

export default function PharmacyPage() {
  const [meds, setMeds] = useState<any[]>([])
  const [showNew, setShow] = useState(false)
  const [form, setForm] = useState(empty)

  useEffect(() => { fetchMeds() }, [])
  const fetchMeds = async () => { const r = await fetch(API_BASE + '/api/medicines'); setMeds(await r.json()) }

  const handleSave = async () => {
    await fetch(API_BASE + '/api/medicines', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    setShow(false); setForm(empty); fetchMeds()
  }

  const updateField = async (id: string, field: string, value: any) => {
    await fetch(API_BASE + '/api/medicines', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, [field]: value }) })
    fetchMeds()
  }

  const handleDelete = async (id: string) => {
    await fetch(API_BASE + '/api/medicines', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) })
    fetchMeds()
  }

  const lowStock = meds.filter((m) => m.status === 'Low Stock' || m.status === 'Out of Stock')

  return (
    <>
      <PageHeader title="Pharmacy" description="Medication inventory and stock management.">
        <Button size="sm" onClick={() => { setForm(empty); setShow(true) }}><Plus className="size-4" /> Add Medication</Button>
      </PageHeader>

      {lowStock.length > 0 && (
        <Card className="mb-4 border-warning/30 bg-warning/[0.04]">
          <CardHeader className="flex-row items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-warning/18 text-warning-foreground dark:text-warning"><AlertTriangle className="size-4" /></span>
            <div><CardTitle>Stock Alerts</CardTitle><p className="text-sm text-muted-foreground">{lowStock.length} items need attention</p></div>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {lowStock.map((m) => (
              <Badge key={m.id} variant={m.status === 'Out of Stock' ? 'destructive' : 'warning'}>{m.name} — {m.stock} {m.unit}</Badge>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Inventory</CardTitle>
          <Badge variant="outline">{meds.length} items</Badge>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Medication</TableHead>
                <TableHead className="hidden md:table-cell">Category</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead className="hidden lg:table-cell">Level</TableHead>
                <TableHead>Expiry</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-28">Update Stock</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {meds.map((m: any) => {
                const stockPct = m.reorder > 0 ? Math.round((m.stock / (m.reorder * 3)) * 100) : 0
                return (
                  <TableRow key={m.id}>
                    <TableCell><div><p className="text-sm font-medium">{m.name}</p><p className="text-xs text-muted-foreground">${m.price.toFixed(2)} / {m.unit}</p></div></TableCell>
                    <TableCell className="hidden md:table-cell"><Badge variant="outline">{m.category}</Badge></TableCell>
                    <TableCell className="tabular-nums">{m.stock}</TableCell>
                    <TableCell className="hidden lg:table-cell"><Progress value={stockPct} className="w-20" indicatorClassName={stockPct === 0 ? 'bg-destructive' : stockPct < 25 ? 'bg-warning' : 'bg-success'} /></TableCell>
                    <TableCell className="tabular-nums text-muted-foreground">{m.expiry}</TableCell>
                    <TableCell><StatusBadge status={m.status} /></TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="xs" onClick={() => updateField(m.id, 'stock', Math.max(0, m.stock - 10))}>-10</Button>
                        <Button variant="ghost" size="xs" onClick={() => updateField(m.id, 'stock', m.stock + 10)}>+10</Button>
                        <Button variant="ghost" size="icon-xs" onClick={() => handleDelete(m.id)}><Trash2 className="size-3.5" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={showNew} onClose={() => { setShow(false); setForm(empty) }} title="Add Medication">
        <div className="flex flex-col gap-3">
          <Input placeholder="Medication name" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} />
          <div className="grid grid-cols-2 gap-3">
            <Select options={['Antibiotic','Statin','Antidiabetic','Bronchodilator','PPI','ACE Inhibitor','Analgesic'].map(v=>({value:v, label:v}))} value={form.category} onChange={(v) => setForm({...form, category: v})} />
            <Select options={['tablets','capsules','units','vials','ampoules','inhaler'].map(v=>({value:v, label:v}))} value={form.unit} onChange={(v) => setForm({...form, unit: v})} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input placeholder="Stock" type="number" value={form.stock} onChange={(e) => setForm({...form, stock: parseInt(e.target.value)})} />
            <Input placeholder="Reorder level" type="number" value={form.reorder} onChange={(e) => setForm({...form, reorder: parseInt(e.target.value)})} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input placeholder="Expiry date" value={form.expiry} onChange={(e) => setForm({...form, expiry: e.target.value})} />
            <Input placeholder="Price" type="number" step="0.01" value={form.price} onChange={(e) => setForm({...form, price: parseFloat(e.target.value)})} />
          </div>
          <Select options={['In Stock','Low Stock','Out of Stock','Expiring Soon'].map(v=>({value:v, label:v}))} value={form.status} onChange={(v) => setForm({...form, status: v})} />
          <Button onClick={handleSave}>Add Medication</Button>
        </div>
      </Dialog>
    </>
  )
}
