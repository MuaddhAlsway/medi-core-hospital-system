'use client'

import { useState, useEffect } from 'react'
import { API_BASE } from '@/lib/api-base'
import { Activity, CheckCircle2, XCircle, Timer, Database, Globe, BarChart3 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/dashboard/page-header'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'

export default function ObservabilityPage() {
  const [health, setHealth] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchHealth() }, [])

  const fetchHealth = async () => {
    setLoading(true)
    const r = await fetch(API_BASE + '/api/observability')
    setHealth(await r.json())
    setLoading(false)
  }

  if (loading) return <div className="flex items-center justify-center min-h-[60vh] text-muted-foreground">Checking system health…</div>

  const isHealthy = health?.status === 'healthy'

  return (
    <>
      <PageHeader title="Observability" description="System health, performance metrics, and service status.">
        <Button variant="outline" size="sm" onClick={fetchHealth}>
          <Activity className="size-4" /> Refresh
        </Button>
      </PageHeader>

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs text-muted-foreground uppercase">Status</p>
              {isHealthy ? <CheckCircle2 className="size-4 text-success" /> : <XCircle className="size-4 text-destructive" />}
            </div>
            <p className="text-lg font-semibold">{isHealthy ? 'Healthy' : 'Degraded'}</p>
            {health?.version && <p className="text-[11px] text-muted-foreground">v{health.version}</p>}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase flex items-center gap-1"><Timer className="size-3" /> Response</p>
            <p className="text-lg font-semibold">{health?.api?.latency}</p>
            <p className="text-[11px] text-muted-foreground">API response time</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase flex items-center gap-1"><Database className="size-3" /> Database</p>
            <div className="flex items-center gap-2">
              <p className="text-lg font-semibold">{health?.database?.latency}</p>
              <Badge variant={health?.database?.status === 'healthy' ? 'success' : 'destructive'} className="text-[10px]">{health?.database?.status}</Badge>
            </div>
            <p className="text-[11px] text-muted-foreground">{health?.database?.type}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase flex items-center gap-1"><Globe className="size-3" /> Uptime</p>
            <p className="text-lg font-semibold">{Math.round(health?.uptime ?? 0)}s</p>
            <p className="text-[11px] text-muted-foreground">Process uptime</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><BarChart3 className="size-4" /> Entity Counts</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: 'Patients', value: health?.counts?.patients ?? 0, max: 100 },
              { label: 'Doctors', value: health?.counts?.doctors ?? 0, max: 20 },
              { label: 'Appointments', value: health?.counts?.appointments ?? 0, max: 50 },
              { label: 'Documents', value: health?.counts?.documents ?? 0, max: 50 },
            ].map((e) => (
              <div key={e.label}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">{e.label}</span>
                  <span className="font-medium">{e.value}</span>
                </div>
                <Progress value={Math.min((e.value / e.max) * 100, 100)} indicatorClassName="bg-primary" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Activity className="size-4" /> API Routes</CardTitle></CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-1.5">
              {health?.api?.routes?.map((route: string) => (
                <Badge key={route} variant="outline" className="text-[10px] font-mono">{route}</Badge>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-3">{health?.api?.routes?.length} registered API routes</p>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
