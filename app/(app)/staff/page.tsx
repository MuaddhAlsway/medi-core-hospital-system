'use client'

import { useState, useEffect } from 'react'
import { API_BASE } from '@/lib/api-base'
import { UserCog, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { AvatarInitials } from '@/components/ui/avatar-initials'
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

const empty = { name: '', role: '', department: '', status: 'Active', attendance: 100, salary: 50000 }

export default function StaffPage() {
  const [staff, setStaff] = useState<any[]>([])
  const [showNew, setShow] = useState(false)
  const [form, setForm] = useState(empty)

  useEffect(() => { fetchStaff() }, [])
  const fetchStaff = async () => { const r = await fetch(API_BASE + '/api/staff'); setStaff(await r.json()) }

  const handleSave = async () => {
    await fetch(API_BASE + '/api/staff', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, attendance: parseFloat(String(form.attendance)), salary: parseFloat(String(form.salary)) }) })
    setShow(false); setForm(empty); fetchStaff()
  }

  const updateField = async (id: string, field: string, value: any) => {
    await fetch(API_BASE + '/api/staff', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, [field]: value }) })
    fetchStaff()
  }

  const handleDelete = async (id: string) => {
    await fetch(API_BASE + '/api/staff', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) })
    fetchStaff()
  }

  const active = staff.filter((s) => s.status === 'Active').length

  return (
    <>
      <PageHeader title="Staff" description="Staff directory and attendance.">
        <Button size="sm" onClick={() => { setForm(empty); setShow(true) }}><Plus className="size-4" /> Add Staff</Button>
      </PageHeader>

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card><CardContent className="p-4"><p className="text-xs uppercase text-muted-foreground">Total</p><p className="text-2xl font-semibold">{staff.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs uppercase text-muted-foreground">Active</p><p className="text-2xl font-semibold text-success">{active}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs uppercase text-muted-foreground">On Leave</p><p className="text-2xl font-semibold text-warning">{staff.filter((s) => s.status === 'On Leave').length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs uppercase text-muted-foreground">Avg Att.</p><p className="text-2xl font-semibold">{staff.length ? Math.round(staff.reduce((a, s) => a + s.attendance, 0) / staff.length) : 0}%</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Staff Directory</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Staff</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="hidden md:table-cell">Dept</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden lg:table-cell">Att.</TableHead>
                <TableHead className="hidden lg:table-cell">Salary</TableHead>
                <TableHead className="w-28">Edit</TableHead>
                <TableHead className="w-10"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {staff.map((s: any) => (
                <TableRow key={s.id}>
                  <TableCell><div className="flex items-center gap-3"><AvatarInitials name={s.name} className="size-8" /><div><p className="text-sm font-medium">{s.name}</p><p className="text-xs text-muted-foreground">{s.id}</p></div></div></TableCell>
                  <TableCell>{s.role}</TableCell>
                  <TableCell className="hidden md:table-cell"><Badge variant="outline">{s.department}</Badge></TableCell>
                  <TableCell>
                    <Select options={['Active','On Leave','Break'].map(v=>({value:v, label:v}))} value={s.status} onChange={(v) => updateField(s.id, 'status', v)} />
                  </TableCell>
                  <TableCell className="hidden lg:table-cell tabular-nums">{s.attendance}%</TableCell>
                  <TableCell className="hidden lg:table-cell text-muted-foreground">${s.salary.toLocaleString()}</TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      className="h-7 text-xs"
                      value={s.salary}
                      onChange={(e) => updateField(s.id, 'salary', parseFloat(e.target.value))}
                    />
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

      <Dialog open={showNew} onClose={() => { setShow(false); setForm(empty) }} title="Add Staff">
        <div className="flex flex-col gap-3">
          <Input placeholder="Full name" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} />
          <div className="grid grid-cols-2 gap-3">
            <Input placeholder="Role" value={form.role} onChange={(e) => setForm({...form, role: e.target.value})} />
            <Input placeholder="Department" value={form.department} onChange={(e) => setForm({...form, department: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input placeholder="Salary" type="number" value={form.salary} onChange={(e) => setForm({...form, salary: parseFloat(e.target.value)})} />
            <Input placeholder="Attendance %" type="number" value={form.attendance} onChange={(e) => setForm({...form, attendance: parseFloat(e.target.value)})} />
          </div>
          <Select options={['Active','On Leave','Break'].map(v=>({value:v, label:v}))} value={form.status} onChange={(v) => setForm({...form, status: v})} />
          <Button onClick={handleSave}>Add Staff</Button>
        </div>
      </Dialog>
    </>
  )
}
