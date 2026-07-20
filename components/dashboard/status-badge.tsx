import { Badge } from '@/components/ui/badge'

type Variant = 'default' | 'secondary' | 'success' | 'warning' | 'destructive' | 'info'

const map: Record<string, Variant> = {
  // positive / done
  paid: 'success',
  approved: 'success',
  completed: 'success',
  available: 'success',
  active: 'success',
  'in stock': 'success',
  reviewed: 'success',
  reported: 'success',
  low: 'success',
  discharged: 'secondary',
  confirmed: 'info',
  // in progress
  'in progress': 'info',
  'checked in': 'info',
  processing: 'info',
  'in review': 'info',
  'in surgery': 'info',
  'on rounds': 'info',
  acquired: 'info',
  outpatient: 'info',
  admitted: 'info',
  collected: 'info',
  scheduled: 'info',
  // warnings
  pending: 'warning',
  partial: 'warning',
  'low stock': 'warning',
  'expiring soon': 'warning',
  urgent: 'warning',
  moderate: 'warning',
  'on leave': 'warning',
  break: 'warning',
  routine: 'secondary',
  // negative
  critical: 'destructive',
  denied: 'destructive',
  overdue: 'destructive',
  cancelled: 'destructive',
  'out of stock': 'destructive',
  high: 'destructive',
  stat: 'destructive',
  'off duty': 'secondary',
}

export function StatusBadge({ status }: { status: string }) {
  const variant = map[status.toLowerCase()] ?? 'secondary'
  return (
    <Badge variant={variant} className="gap-1.5">
      <span className="size-1.5 rounded-full bg-current opacity-80" />
      {status}
    </Badge>
  )
}
