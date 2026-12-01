import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

export type BadgeVariant =
  | 'indigo'
  | 'blue'
  | 'cyan'
  | 'emerald'
  | 'amber'
  | 'rose'
  | 'slate'

const variantStyles: Record<BadgeVariant, string> = {
  indigo: 'bg-indigo-50 text-indigo-700 ring-indigo-200/80',
  blue: 'bg-blue-50 text-blue-700 ring-blue-200/80',
  cyan: 'bg-cyan-50 text-cyan-700 ring-cyan-200/80',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200/80',
  amber: 'bg-amber-50 text-amber-700 ring-amber-200/80',
  rose: 'bg-rose-50 text-rose-700 ring-rose-200/80',
  slate: 'bg-slate-100 text-slate-700 ring-slate-200/80',
}

export function Badge({
  children,
  variant = 'slate',
  className,
}: {
  children: ReactNode
  variant?: BadgeVariant
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset',
        variantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  )
}

export function statusBadgeVariant(status: string): BadgeVariant {
  switch (status) {
    case 'published':
    case 'accepted':
    case 'active':
    case 'completed':
    case 'resolved':
      return 'emerald'
    case 'pending':
    case 'scheduled':
    case 'in_review':
    case 'draft':
      return 'amber'
    case 'rejected':
    case 'cancelled':
    case 'removed':
    case 'dismissed':
      return 'rose'
    case 'unpublished':
    case 'open':
    default:
      return 'slate'
  }
}
