import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  CheckCircle2,
  Flag,
  Inbox,
  Mail,
  MessageSquareText,
  Sparkles,
  Users,
  UserCheck,
} from 'lucide-react'
import { getAdminStats } from '../../services/adminService'
import { getErrorMessage } from '../../utils/format'
import { ErrorBanner } from '../../components/common/Feedback'

export function AdminDashboardPage() {
  const { data: stats, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: getAdminStats,
  })

  if (error) {
    return <ErrorBanner message={getErrorMessage(error)} onRetry={() => refetch()} />
  }

  const cards = [
    {
      label: 'Total Students',
      value: stats?.total_students ?? 0,
      icon: Users,
      color: 'bg-indigo-50 text-indigo-600',
      to: '/admin/students',
    },
    {
      label: 'Total Skills',
      value: stats?.total_skills ?? 0,
      icon: Sparkles,
      color: 'bg-blue-50 text-blue-600',
      to: '/admin/skills',
    },
    {
      label: 'Active Skills',
      value: stats?.active_skills ?? 0,
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-emerald-600',
      to: '/admin/skills',
    },
    {
      label: 'Learning Requests',
      value: stats?.learning_requests ?? 0,
      icon: Inbox,
      color: 'bg-amber-50 text-amber-600',
      to: '/admin/requests',
    },
    {
      label: 'Connections',
      value: stats?.connections ?? 0,
      icon: UserCheck,
      color: 'bg-cyan-50 text-cyan-600',
      to: '/admin/requests',
    },
    {
      label: 'Community Posts',
      value: stats?.community_posts ?? 0,
      icon: MessageSquareText,
      color: 'bg-violet-50 text-violet-600',
      to: '/admin/community',
    },
    {
      label: 'Contact Messages',
      value: stats?.contact_messages ?? 0,
      icon: Mail,
      color: 'bg-slate-100 text-slate-700',
      to: '/admin/messages',
    },
    {
      label: 'Pending Reports',
      value: stats?.open_reports ?? 0,
      icon: Flag,
      color: 'bg-rose-50 text-rose-600',
      to: '/admin/reports',
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-slate-900">Admin Overview</h2>
        <p className="mt-1 text-sm text-slate-500">
          Live platform metrics, moderation queues, and campus support inquiries.
        </p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => {
            const Icon = c.icon
            return (
              <Link
                key={c.label}
                to={c.to}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:border-indigo-200 hover:shadow-sm"
              >
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${c.color}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <p className="mt-4 font-display text-3xl font-extrabold text-slate-900">
                  {c.value}
                </p>
                <p className="mt-0.5 text-xs font-medium text-slate-500">{c.label}</p>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
