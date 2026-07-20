'use client'

import { useState, useEffect, useRef } from 'react'
import { API_BASE } from '@/lib/api-base'
import { Sparkles, Send, AlertTriangle, Info, Lightbulb, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { PageHeader } from '@/components/dashboard/page-header'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const severityIcon = {
  high: AlertTriangle,
  medium: Info,
  low: Lightbulb,
}

const severityColor = {
  high: 'bg-destructive/12 text-destructive',
  medium: 'bg-warning/18 text-warning-foreground dark:text-warning',
  low: 'bg-info/12 text-info',
}

export default function AiAssistantPage() {
  const [messages, setMessages] = useState<Array<{ role: string; content: string }>>([
    { role: 'assistant', content: "Hello! I'm MediCore AI. I can help you analyze patient data, review clinical records, and provide insights. What would you like to know?" },
  ])
  const [input, setInput] = useState('')
  const [insights, setInsights] = useState<any[]>([])
  const [stats, setStats] = useState<any>({})
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => { fetchInsights() }, [])

  const fetchInsights = async () => {
    const [pR, aR, mR, iR] = await Promise.all([
      fetch(API_BASE + '/api/patients'),
      fetch(API_BASE + '/api/appointments'),
      fetch(API_BASE + '/api/medicines'),
      fetch(API_BASE + '/api/invoices'),
    ])
    const patients = await pR.json()
    const appointments = await aR.json()
    const medicines = await mR.json()
    const invoices = await iR.json()

    const critical = patients.filter((p: any) => p.status === 'Critical').length
    const overdue = invoices.filter((i: any) => i.status === 'Overdue').length
    const lowStock = medicines.filter((m: any) => m.status === 'Low Stock' || m.status === 'Out of Stock').length
    const completedAppts = appointments.filter((a: any) => a.status === 'Completed').length
    const todayAppts = appointments.length

    setStats({ patients: patients.length, appointments: todayAppts, medicines: medicines.length, invoices: invoices.length })

    setInsights([
      { title: 'Critical Patients', detail: `${critical} patients in critical condition requiring immediate attention.`, severity: critical > 0 ? 'high' : 'low', confidence: 95 },
      { title: 'Overdue Invoices', detail: `${overdue} outstanding invoices need collection. Total overdue revenue needs review.`, severity: overdue > 2 ? 'high' : overdue > 0 ? 'medium' : 'low', confidence: 90 },
      { title: 'Low Stock Alert', detail: `${lowStock} medications are running low or out of stock. Reorder needed.`, severity: lowStock > 3 ? 'high' : lowStock > 0 ? 'medium' : 'low', confidence: 88 },
      { title: 'Appointment Volume', detail: `${completedAppts} of ${todayAppts} appointments completed today.`, severity: completedAppts / todayAppts < 0.5 && todayAppts > 0 ? 'medium' : 'low', confidence: 85 },
    ])
  }

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || loading) return
    const userMsg = input
    setInput('')
    setMessages((prev) => [...prev, { role: 'user', content: userMsg }])
    setLoading(true)

    const q = userMsg.toLowerCase()
    let answer = ''

    try {
      if (q.includes('critical') || (q.includes('patient') && (q.includes('status') || q.includes('admitted') || q.includes('discharged') || q.includes('how many')))) {
        const pR = await fetch(API_BASE + '/api/patients')
        const patients: any[] = await pR.json()
        const statuses = patients.reduce((acc: Record<string, number>, p: any) => { acc[p.status] = (acc[p.status] || 0) + 1; return acc }, {} as Record<string, number>)
        const statusSummary = Object.entries(statuses).map(([k, v]) => `${v} ${k}`).join(', ')
        answer = `There are ${patients.length} patients in total: ${statusSummary}.`
      } else if (q.includes('patient') && q.includes('name')) {
        const pR = await fetch(API_BASE + '/api/patients')
        const patients: any[] = await pR.json()
        const names = patients.map(p => p.name).join(', ')
        answer = `The patients currently registered are: ${names}.`
      } else if (q.includes('patient') && (q.includes('find') || q.includes('search') || q.includes('looking for') || q.includes('where is'))) {
        const name = q.replace(/.*(?:find|search|looking for|where is|who is)\s+/i, '').trim()
        const pR = await fetch(API_BASE + '/api/patients')
        const patients: any[] = await pR.json()
        const found = patients.filter(p => p.name.toLowerCase().includes(name))
        if (found.length > 0) {
          const info = found.map(p => `${p.name} (${p.age}y, ${p.gender}, ${p.department}, ${p.status}, ${p.risk} risk)`).join('; ')
          answer = `I found ${found.length} match(es): ${info}.`
        } else {
          answer = `I couldn't find any patient matching "${name}".`
        }
      } else if (q.includes('medication') || q.includes('medicine') || q.includes('pharmacy') || q.includes('stock') || q.includes('inventory')) {
        const mR = await fetch(API_BASE + '/api/medicines')
        const meds: any[] = await mR.json()
        const lowStock = meds.filter(m => m.stock < m.reorder)
        const outOfStock = meds.filter(m => m.stock === 0)
        if (outOfStock.length > 0) {
          answer = `There are ${outOfStock.length} out of stock: ${outOfStock.map(m => m.name).join(', ')}. Low stock items: ${lowStock.filter(m => m.stock > 0).map(m => `${m.name} (${m.stock} left)`).join(', ')}.`
        } else if (lowStock.length > 0) {
          answer = `There are ${lowStock.length} low stock items: ${lowStock.map(m => `${m.name} (${m.stock} left)`).join(', ')}.`
        } else {
          answer = `All ${meds.length} medications are well stocked. The total inventory is ${meds.reduce((a, m) => a + m.stock, 0)} units.`
        }
      } else if (q.includes('appointment') || q.includes('schedule') || q.includes('today')) {
        const aR = await fetch(API_BASE + '/api/appointments')
        const appointments: any[] = await aR.json()
        const statuses = appointments.reduce((acc: Record<string, number>, a: any) => { acc[a.status] = (acc[a.status] || 0) + 1; return acc }, {} as Record<string, number>)
        const summary = Object.entries(statuses).map(([k, v]) => `${v} ${k}`).join(', ')
        answer = `There are ${appointments.length} appointments today: ${summary}.`
      } else if (q.includes('invoice') || q.includes('billing') || q.includes('payment') || q.includes('overdue')) {
        const iR = await fetch(API_BASE + '/api/invoices')
        const invoices: any[] = await iR.json()
        const total = invoices.reduce((s, i) => s + i.amount, 0)
        const paid = invoices.reduce((s, i) => s + i.paid, 0)
        const overdueCount = invoices.filter(i => i.status === 'Overdue').length
        answer = `Total billed: $${total.toLocaleString()}, collected: $${paid.toLocaleString()}, outstanding: $${(total - paid).toLocaleString()}. `
        if (overdueCount > 0) answer += `Overdue invoices: ${overdueCount}.`
      } else if (q.includes('doctor') || q.includes('physician')) {
        const dR = await fetch(API_BASE + '/api/doctors')
        const docs: any[] = await dR.json()
        const available = docs.filter(d => d.status === 'Available')
        const specialities = docs.map(d => d.specialty).filter((v, i, a) => a.indexOf(v) === i)
        answer = `There are ${docs.length} doctors, with ${available.length} available now. Specialities: ${specialities.join(', ')}.`
      } else if (q.includes('radiology') || q.includes('x-ray') || q.includes('ct') || q.includes('mri') || q.includes('ultrasound')) {
        const rR = await fetch(API_BASE + '/api/radiology')
        const studies: any[] = await rR.json()
        const reported = studies.filter(s => s.status === 'Reported' || s.status === 'Reviewed').length
        const pending = studies.filter(s => s.status === 'Scheduled').length
        const modalities = studies.map(s => s.modality).filter((v, i, a) => a.indexOf(v) === i)
        answer = `There are ${studies.length} imaging studies: ${pending} pending, ${reported} completed. Modalities: ${modalities.join(', ')}.`
      } else if (q.includes('lab') || q.includes('test') || q.includes('sample')) {
        const lR = await fetch(API_BASE + '/api/lab-tests')
        const tests: any[] = await lR.json()
        const completed = tests.filter(t => t.status === 'Completed').length
        const pending = tests.filter(t => t.status === 'Pending').length
        const urgent = tests.filter(t => t.priority === 'Urgent' || t.priority === 'STAT').length
        answer = `There are ${tests.length} lab tests: ${pending} pending, ${completed} completed. Urgent/STAT: ${urgent}.`
      } else if (q.includes('bed') || q.includes('ward') || q.includes('occupancy') || q.includes('icu')) {
        const [wR, bR] = await Promise.all([fetch(API_BASE + '/api/wards'), fetch(API_BASE + '/api/icu-beds')])
        const wards: any[] = await wR.json()
        const beds: any[] = await bR.json()
        const totalBeds = wards.reduce((s, w) => s + w.total, 0)
        const occupied = wards.reduce((s, w) => s + w.occupied, 0)
        const available = totalBeds - occupied
        const criticalBeds = beds.filter(b => b.status === 'critical').length
        answer = `Total beds: ${totalBeds}, occupied: ${occupied}, available: ${available}. ICU: ${beds.length} beds, ${criticalBeds} critical.`
      } else if (q.includes('staff') || q.includes('employee') || q.includes('nurse')) {
        const sR = await fetch(API_BASE + '/api/staff')
        const staff: any[] = await sR.json()
        const active = staff.filter(s => s.status === 'Active').length
        const roles = staff.map(s => s.role).filter((v, i, a) => a.indexOf(v) === i)
        answer = `There are ${staff.length} staff members, ${active} active. Roles include: ${roles.join(', ')}.`
      } else if (q.includes('hello') || q.includes('hi') || q.includes('hey')) {
        answer = `Hello! I'm MediCore AI. I can answer questions about patients, doctors, appointments, medications, bills, lab tests, radiology, beds, staff, and more. What would you like to know?`
      } else if (q.includes('what') && (q.includes('you') || q.includes('can'))) {
        answer = `I can provide real-time answers about: patients (count, status, search), doctors (availability, specialties), appointments (today's schedule), pharmacy (stock levels, low inventory), billing (totals, overdue), lab tests (pending, completed), radiology studies, bed occupancy, and staff. Try asking me anything!`
      } else {
        const pR = await fetch(API_BASE + '/api/patients')
        const patients: any[] = await pR.json()
        const admitted = patients.filter(p => p.status === 'Admitted' || p.status === 'Critical').length
        const discharged = patients.filter(p => p.status === 'Discharged').length
        answer = `Currently there are ${patients.length} patients (${admitted} admitted, ${discharged} discharged). ${stats.appointments || 0} appointments today, ${stats.medicines || 0} medications tracked, ${stats.invoices || 0} invoices. What else would you like to know?`
      }
    } catch {
      answer = `I'm having trouble fetching the data. Please make sure the server is running and try again.`
    }

    setMessages((prev) => [...prev, { role: 'assistant', content: answer }])
    setLoading(false)
  }

  return (
    <>
      <PageHeader title="AI Assistant" description="AI-powered clinical insights, alerts, and conversational analysis.">
        <Badge variant="default" className="gap-1.5">
          <Sparkles className="size-3" /> AI-Powered
        </Badge>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Chat</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-96 flex-col gap-3 overflow-y-auto rounded-xl border border-border bg-muted/30 p-4">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={cn(
                    'max-w-[80%] rounded-xl px-4 py-2.5 text-sm whitespace-pre-wrap',
                    m.role === 'user'
                      ? 'ml-auto bg-primary text-primary-foreground'
                      : 'bg-card border border-border',
                  )}
                >
                  {m.content}
                </div>
              ))}
              {loading && (
                <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm text-muted-foreground">
                  <Loader2 className="size-3.5 animate-spin" /> Thinking...
                </div>
              )}
              <div ref={bottomRef} />
            </div>
            <div className="mt-3 flex gap-2">
              <Input
                placeholder="Ask about patient data, clinical insights..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                className="flex-1"
              />
              <Button onClick={handleSend}>
                <Send className="size-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>AI Insights</CardTitle>
            <p className="text-sm text-muted-foreground">Live from hospital data</p>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {insights.map((insight, i) => {
              const Icon = severityIcon[insight.severity as keyof typeof severityIcon]
              return (
                <div
                  key={i}
                  className="flex gap-3 rounded-lg border border-border p-3"
                >
                  <span
                    className={cn(
                      'flex size-8 shrink-0 items-center justify-center rounded-lg',
                      severityColor[insight.severity as keyof typeof severityColor],
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium">{insight.title}</p>
                      <Badge
                        variant={
                          insight.severity === 'high'
                            ? 'destructive'
                            : insight.severity === 'medium'
                              ? 'warning'
                              : 'info'
                        }
                        className="text-[10px]"
                      >
                        {insight.confidence}%
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {insight.detail}
                    </p>
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      </div>
    </>
  )
}
