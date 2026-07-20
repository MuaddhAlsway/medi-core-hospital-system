'use client'

import { Area, AreaChart, ResponsiveContainer } from 'recharts'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { Card } from '@/components/ui/card'
import type { Kpi } from '@/lib/data'
import { cn } from '@/lib/utils'

const intentColor: Record<Kpi['intent'], string> = {
  primary: 'var(--color-chart-1)',
  info: 'var(--color-chart-2)',
  success: 'var(--color-chart-3)',
  warning: 'var(--color-chart-4)',
}

export function StatCard({ kpi }: { kpi: Kpi }) {
  const positive = kpi.trend === 'up'
  const good = kpi.intent === 'success' ? kpi.trend === 'down' : positive
  const color = intentColor[kpi.intent]
  const data = kpi.spark.map((v, i) => ({ i, v }))

  return (
    <Card className="relative overflow-hidden p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-muted-foreground">
            {kpi.label}
          </p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight">{kpi.value}</p>
          <div className="mt-2 flex items-center gap-1.5">
            <span
              className={cn(
                'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-medium',
                good
                  ? 'bg-success/12 text-success'
                  : 'bg-destructive/12 text-destructive',
              )}
            >
              {positive ? (
                <ArrowUpRight className="size-3" />
              ) : (
                <ArrowDownRight className="size-3" />
              )}
              {kpi.delta}%
            </span>
            <span className="text-xs text-muted-foreground">vs last month</span>
          </div>
        </div>
        <div className="h-12 w-24 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 4, bottom: 4, left: 0, right: 0 }}>
              <defs>
                <linearGradient id={`spark-${kpi.label}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.35} />
                  <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="v"
                stroke={color}
                strokeWidth={2}
                fill={`url(#spark-${kpi.label})`}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Card>
  )
}
