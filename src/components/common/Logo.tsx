import { Link } from 'react-router-dom'
import { cn } from '../../lib/cn'

interface LogoProps {
  to?: string
  compact?: boolean
  inverted?: boolean
  className?: string
}

export function Logo({ to = '/', compact = false, inverted = false, className }: LogoProps) {
  const content = (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 shadow-sm ring-1 ring-indigo-500/20">
        <svg
          viewBox="0 0 40 40"
          fill="none"
          className="h-5 w-5"
          aria-hidden="true"
        >
          <circle cx="14" cy="15" r="4.5" stroke="#FFFFFF" strokeWidth="2.4" />
          <circle cx="26" cy="25" r="4.5" stroke="#A5F3FC" strokeWidth="2.4" />
          <path
            d="M19.5 12.5H27a2.5 2.5 0 0 1 2.5 2.5v3M29.5 18l-2.5-2.2M29.5 18l2.2-2.2"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M20.5 27.5H13a2.5 2.5 0 0 1-2.5-2.5v-3M10.5 22l2.5 2.2M10.5 22l-2.2 2.2"
            stroke="#A5F3FC"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              'font-display text-base font-extrabold tracking-tight sm:text-lg',
              inverted ? 'text-white' : 'text-slate-900'
            )}
          >
            SkillSwap <span className={inverted ? 'text-cyan-300' : 'text-indigo-600'}>Campus</span>
          </span>
        </span>
      )}
    </span>
  )

  if (!to) return content
  return (
    <Link to={to} className="inline-flex items-center focus:outline-none">
      {content}
    </Link>
  )
}
