import { cn } from '@/lib/utils'

const palette = [
  'bg-chart-1/15 text-chart-1',
  'bg-chart-2/15 text-chart-2',
  'bg-chart-3/15 text-chart-3',
  'bg-chart-4/20 text-warning-foreground dark:text-chart-4',
  'bg-chart-5/15 text-chart-5',
]

function initials(name: string) {
  return name
    .replace(/^(Dr\.|Nurse)\s+/i, '')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

function colorFor(name: string) {
  let sum = 0
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i)
  return palette[sum % palette.length]
}

export function AvatarInitials({
  name,
  className,
}: {
  name: string
  className?: string
}) {
  return (
    <span
      className={cn(
        'flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
        colorFor(name),
        className,
      )}
      aria-hidden
    >
      {initials(name)}
    </span>
  )
}
