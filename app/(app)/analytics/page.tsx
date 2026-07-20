'use client'

import { useState, useEffect } from 'react'
import { API_BASE } from '@/lib/api-base'
import { TrendingUp, AlertTriangle, DollarSign, CalendarDays, FlaskConical, BarChart3 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/dashboard/page-header'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Pie, PieChart, Cell } from 'recharts'

const COLORS = ['hsl(var(--destructive))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))']

export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(API_BASE + '/api/analytics')
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex items-center justify-center min-h-[60vh] text-muted-foreground">Loading analytics…</div>
  if (!data) return <p className="text-center py-12 text-muted-foreground">Failed to load analytics.</p>

  const { readmissionRisk, departmentRiskAverages, financialForecast, appointmentAnalytics, labUrgency } = data

  return (
    <>
      <PageHeader title="Predictive Analytics" description="AI-driven risk scores, forecasting, and operational intelligence." />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 mb-4">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="flex items-center gap-2"><AlertTriangle className="size-4" /> Patient Readmission Risk</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 mb-4">
              {[
                { label: 'High Risk', value: readmissionRisk.highRisk, color: 'bg-destructive' },
                { label: 'Medium Risk', value: readmissionRisk.mediumRisk, color: 'bg-warning' },
                { label: 'Low Risk', value: readmissionRisk.lowRisk, color: 'bg-success' },
              ].map((r) => (
                <div key={r.label} className="flex-1 text-center">
                  <p className="text-2xl font-semibold">{r.value}</p>
                  <p className="text-xs text-muted-foreground">{r.label}</p>
                  <Progress value={100} indicatorClassName={r.color} className="mt-1" />
                </div>
              ))}
            </div>
            <div className="space-y-2">
              {readmissionRisk.topRiskyPatients?.map((p: any, i: number) => (
                <div key={i} className="flex items-center justify-between rounded-lg border border-border p-2.5">
                  <div>
                    <span className="text-sm font-medium">{p.patient}</span>
                    <span className="text-xs text-muted-foreground ml-2">{p.department}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Progress value={p.score} className="w-24" indicatorClassName={p.level === 'High' ? 'bg-destructive' : 'bg-warning'} />
                    <Badge variant={p.level === 'High' ? 'destructive' : 'warning'}>{p.score}%</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><DollarSign className="size-4" /> Financial Forecast</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: 'Total Billed', value: `$${(financialForecast.totalBilled / 1000).toFixed(0)}k`, color: 'text-primary' },
              { label: 'Collected', value: `$${(financialForecast.totalPaid / 1000).toFixed(0)}k`, color: 'text-success' },
              { label: 'Outstanding', value: `$${(financialForecast.outstanding / 1000).toFixed(0)}k`, color: 'text-destructive' },
              { label: 'Collection Rate', value: `${financialForecast.collectionRate}%`, color: 'text-info' },
              { label: 'Projected Revenue', value: `$${(financialForecast.projectedRevenue / 1000).toFixed(0)}k`, color: 'text-amber-500' },
            ].map((f) => (
              <div key={f.label} className="flex justify-between text-sm">
                <span className="text-muted-foreground">{f.label}</span>
                <span className={`font-semibold tabular-nums ${f.color}`}>{f.value}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><BarChart3 className="size-4" /> Department Risk Averages</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {departmentRiskAverages?.map((d: any) => (
                <div key={d.department}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">{d.department}</span>
                    <span className="font-medium">{d.avgRiskScore}%</span>
                  </div>
                  <Progress value={d.avgRiskScore} indicatorClassName={d.avgRiskScore > 60 ? 'bg-destructive' : d.avgRiskScore > 35 ? 'bg-warning' : 'bg-success'} />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {(() => {
          const pieData = [
            { name: 'STAT', value: labUrgency.stat, fill: 'hsl(var(--destructive))' },
            { name: 'Urgent', value: labUrgency.urgent, fill: 'hsl(var(--chart-2))' },
            { name: 'Routine', value: labUrgency.routine, fill: 'hsl(var(--chart-3))' },
          ]
          return (
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><FlaskConical className="size-4" /> Lab Urgency Distribution</CardTitle></CardHeader>
              <CardContent>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={60} innerRadius={30}>
                        {pieData.map((e, i) => (<Cell key={i} fill={e.fill} />))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-center gap-4 text-xs text-muted-foreground">
                  {pieData.map((e) => (
                    <span key={e.name} className="flex items-center gap-1.5">
                      <span className="size-2.5 rounded-full" style={{ backgroundColor: e.fill }} />
                      {e.name} ({e.value})
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          )
        })()}

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><CalendarDays className="size-4" /> Appointment Analytics</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: 'Total', value: appointmentAnalytics.total, color: 'text-primary' },
              { label: 'Completed', value: appointmentAnalytics.completed, color: 'text-success' },
              { label: 'Cancelled', value: appointmentAnalytics.cancelled, color: 'text-destructive' },
              { label: 'Completion Rate', value: `${appointmentAnalytics.completionRate}%`, color: 'text-info' },
              { label: 'No-Show Rate', value: `${appointmentAnalytics.noShowRate}%`, color: appointmentAnalytics.noShowRate > 15 ? 'text-destructive' : 'text-muted-foreground' },
            ].map((a) => (
              <div key={a.label} className="flex justify-between text-sm">
                <span className="text-muted-foreground">{a.label}</span>
                <span className={`font-semibold tabular-nums ${a.color}`}>{a.value}</span>
              </div>
            ))}
            <div className="pt-2">
              <p className="text-xs text-muted-foreground mb-1">Completion Rate</p>
              <Progress value={appointmentAnalytics.completionRate} indicatorClassName={appointmentAnalytics.completionRate > 70 ? 'bg-success' : 'bg-warning'} />
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
