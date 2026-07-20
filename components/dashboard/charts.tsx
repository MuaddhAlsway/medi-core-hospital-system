'use client'

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const axisProps = {
  tick: { fill: 'var(--color-muted-foreground)', fontSize: 11 },
  tickLine: false,
  axisLine: false,
}

function TooltipBox({
  active,
  payload,
  label,
  suffix,
  prefix,
}: {
  active?: boolean
  payload?: any[]
  label?: string
  suffix?: string
  prefix?: string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-lg">
      {label && <p className="mb-1 font-medium text-foreground">{label}</p>}
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 text-muted-foreground">
          <span
            className="size-2 rounded-full"
            style={{ background: p.color ?? p.fill }}
          />
          <span className="capitalize">{p.name}:</span>
          <span className="font-medium text-foreground">
            {prefix}
            {p.value}
            {suffix}
          </span>
        </div>
      ))}
    </div>
  )
}

export function RevenueChart({ data }: { data?: { month: string; revenue: number; expenses: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data ?? []} margin={{ left: -18, right: 8, top: 8 }}>
        <defs>
          <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-chart-1)" stopOpacity={0.4} />
            <stop offset="100%" stopColor="var(--color-chart-1)" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="exp" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-chart-2)" stopOpacity={0.3} />
            <stop offset="100%" stopColor="var(--color-chart-2)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
        <XAxis dataKey="month" {...axisProps} />
        <YAxis {...axisProps} tickFormatter={(v) => `$${v}M`} />
        <Tooltip content={<TooltipBox prefix="$" suffix="M" />} />
        <Area
          type="monotone"
          dataKey="revenue"
          stroke="var(--color-chart-1)"
          strokeWidth={2.5}
          fill="url(#rev)"
        />
        <Area
          type="monotone"
          dataKey="expenses"
          stroke="var(--color-chart-2)"
          strokeWidth={2}
          fill="url(#exp)"
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function AdmissionsChart({ data }: { data?: { day: string; outpatient: number; inpatient: number; emergency: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data ?? []} margin={{ left: -20, right: 8, top: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
        <XAxis dataKey="day" {...axisProps} />
        <YAxis {...axisProps} />
        <Tooltip content={<TooltipBox />} cursor={{ fill: 'var(--color-muted)', opacity: 0.4 }} />
        <Bar dataKey="outpatient" stackId="a" fill="var(--color-chart-1)" radius={[0, 0, 0, 0]} />
        <Bar dataKey="inpatient" stackId="a" fill="var(--color-chart-2)" />
        <Bar dataKey="emergency" stackId="a" fill="var(--color-chart-4)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function DemographicsChart({ data }: { data?: { name: string; value: number; fill: string }[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Tooltip content={<TooltipBox suffix="%" />} />
        <Pie
          data={data ?? []}
          dataKey="value"
          nameKey="name"
          innerRadius={55}
          outerRadius={90}
          paddingAngle={3}
          strokeWidth={0}
        >
          {(data ?? []).map((d) => (
            <Cell key={d.name} fill={d.fill} />
          ))}
        </Pie>
      </PieChart>
    </ResponsiveContainer>
  )
}

export function ClaimsChart({ data }: { data?: { name: string; value: number; fill: string }[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Tooltip content={<TooltipBox />} />
        <Pie
          data={data ?? []}
          dataKey="value"
          nameKey="name"
          innerRadius={55}
          outerRadius={90}
          paddingAngle={3}
          strokeWidth={0}
        >
          {(data ?? []).map((d) => (
            <Cell key={d.name} fill={d.fill} />
          ))}
        </Pie>
      </PieChart>
    </ResponsiveContainer>
  )
}

export function UtilizationChart({ data }: { data?: { department: string; utilization: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <RadarChart data={data ?? []} outerRadius={95}>
        <PolarGrid stroke="var(--color-border)" />
        <PolarAngleAxis
          dataKey="department"
          tick={{ fill: 'var(--color-muted-foreground)', fontSize: 11 }}
        />
        <Radar
          dataKey="utilization"
          stroke="var(--color-chart-1)"
          fill="var(--color-chart-1)"
          fillOpacity={0.3}
          strokeWidth={2}
        />
        <Tooltip content={<TooltipBox suffix="%" />} />
      </RadarChart>
    </ResponsiveContainer>
  )
}
