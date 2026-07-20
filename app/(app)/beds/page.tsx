'use client'

import { useState, useEffect, useCallback } from 'react'
import { API_BASE } from '@/lib/api-base'
import { BedDouble, Plus, Trash2 } from 'lucide-react'
import { useSSE } from '@/hooks/use-sse'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/dashboard/page-header'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export default function BedsPage() {
  const [wards, setWards] = useState<any[]>([])
  const [beds, setBeds] = useState<any[]>([])
  const [showNew, setShowNew] = useState(false)
  const [form, setForm] = useState({ name: '', total: 20, type: 'General' })

  useEffect(() => { fetchData() }, [])
  
  useSSE('beds', {
    bed_updated: useCallback((data: any) => {
      setBeds((prev) => {
        const idx = prev.findIndex((b: any) => b.bed === data.bed)
        if (idx >= 0) {
          const next = [...prev]
          next[idx] = { ...next[idx], ...data }
          return next
        }
        return [...prev, data]
      })
    }, []),
  })

  const fetchData = async () => {
    const [w, b] = await Promise.all([fetch(API_BASE + '/api/wards'), fetch(API_BASE + '/api/icu-beds')])
    setWards(await w.json()); setBeds(await b.json())
  }

  const handleSave = async () => {
    await fetch(API_BASE + '/api/wards', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    setShowNew(false); setForm({ name: '', total: 20, type: 'General' }); fetchData()
  }

  const updateBed = async (bed: string, status: string, patient_name: string | null = null) => {
    await fetch(API_BASE + '/api/icu-beds', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ bed, status, patient_name }) })
    fetchData()
  }

  const updateWard = async (id: string, occupied: number) => {
    await fetch(API_BASE + '/api/wards', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, occupied: Math.max(0, Math.min(wards.find(w => w.id === id)?.total ?? 99, occupied)) }) })
    fetchData()
  }

  const handleDeleteWard = async (id: string) => {
    await fetch(API_BASE + '/api/wards', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) })
    fetchData()
  }

  const handleDeleteBed = async (bed: string) => {
    await fetch(API_BASE + '/api/icu-beds', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ bed }) })
    fetchData()
  }

  const totalBeds = wards.reduce((a: number, w: any) => a + w.total, 0)
  const totalOccupied = wards.reduce((a: number, w: any) => a + w.occupied, 0)

  return (
    <>
      <PageHeader title="Beds & Wards" description="Bed occupancy and ward management.">
        <Button size="sm" onClick={() => setShowNew(true)}><Plus className="size-4" /> Add Ward</Button>
      </PageHeader>

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground uppercase">Total</p><p className="text-2xl font-semibold">{totalBeds}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground uppercase">Occupied</p><p className="text-2xl font-semibold text-info">{totalOccupied}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground uppercase">Available</p><p className="text-2xl font-semibold text-success">{totalBeds - totalOccupied}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground uppercase">Occupancy</p><p className="text-2xl font-semibold text-warning">{Math.round((totalOccupied / totalBeds) * 100)}%</p></CardContent></Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Ward Overview</CardTitle></CardHeader>
          <CardContent className="flex flex-col gap-4">
            {wards.map((w: any) => {
              const pct = Math.round((w.occupied / w.total) * 100)
              return (
                <div key={w.id}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{w.name}</span>
                      <Badge variant="outline" className="text-[10px]">{w.type}</Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="xs" onClick={() => updateWard(w.id, w.occupied - 1)}>-</Button>
                      <span className="text-xs tabular-nums text-muted-foreground">{w.occupied}/{w.total}</span>
                      <Button variant="ghost" size="xs" onClick={() => updateWard(w.id, w.occupied + 1)}>+</Button>
                      <Button variant="ghost" size="icon-xs" onClick={() => handleDeleteWard(w.id)}><Trash2 className="size-3.5" /></Button>
                    </div>
                  </div>
                  <Progress value={pct} indicatorClassName={pct > 90 ? 'bg-destructive' : pct > 75 ? 'bg-warning' : 'bg-success'} />
                </div>
              )
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>ICU Floor Plan</CardTitle>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-success" />Avail</span>
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-info" />Occ</span>
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-destructive" />Crit</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-4 gap-2">
              {beds.map((b: any) => (
                <div key={b.bed} className="relative">
                <button onClick={() => {
                  const next = b.status === 'available' ? 'occupied' : b.status === 'occupied' ? 'critical' : 'available'
                  updateBed(b.bed, next)
                }} className={cn('flex w-full flex-col items-center justify-center rounded-xl border p-3 text-center transition-colors',
                  b.status === 'available' ? 'border-success/30 bg-success/[0.06]' : b.status === 'critical' ? 'border-destructive/30 bg-destructive/[0.06]' : 'border-info/30 bg-info/[0.06]'
                )}>
                  <BedDouble className={cn('mb-1 size-5', b.status === 'available' ? 'text-success' : b.status === 'critical' ? 'text-destructive' : 'text-info')} />
                  <span className="text-[10px] font-medium">{b.bed}</span>
                  {b.patient_name && <span className="text-[10px] text-muted-foreground">{b.patient_name.split(' ').pop()}</span>}
                </button>
                <Button variant="ghost" size="icon-xs" className="absolute -right-1 -top-1 size-5 rounded-full" onClick={() => handleDeleteBed(b.bed)}><Trash2 className="size-2.5" /></Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={showNew} onClose={() => setShowNew(false)} title="Add Ward">
        <div className="flex flex-col gap-3">
          <Input placeholder="Ward name" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} />
          <div className="grid grid-cols-2 gap-3">
            <Input placeholder="Total beds" type="number" value={form.total} onChange={(e) => setForm({...form, total: parseInt(e.target.value)})} />
            <Select options={['General','ICU','Emergency','Maternity','Pediatric'].map(v=>({value:v, label:v}))} value={form.type} onChange={(v) => setForm({...form, type: v})} />
          </div>
          <Button onClick={handleSave}>Create Ward</Button>
        </div>
      </Dialog>
    </>
  )
}
