import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Bell, CheckCheck } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { useNotificationsList } from '../../hooks/useNotifications'
import {
  markAllNotificationsRead,
  markNotificationRead,
} from '../../services/notificationsService'
import { cn } from '../../lib/cn'
import { formatRelativeTime, getErrorMessage } from '../../utils/format'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { EmptyState, ErrorBanner } from '../../components/common/Feedback'

export function NotificationsPage() {
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data: notifications = [], isLoading, error, refetch } = useNotificationsList(60)
  const unreadCount = notifications.filter((n) => !n.is_read).length

  async function handleOpen(item: (typeof notifications)[number]) {
    if (!item.is_read && user) {
      await markNotificationRead(item.id)
      queryClient.invalidateQueries({ queryKey: ['unread-notifications-count', user.id] })
      queryClient.invalidateQueries({ queryKey: ['notifications-list', user.id] })
    }
    if (item.related_route) {
      navigate(item.related_route)
    }
  }

  async function handleMarkAll() {
    if (!user) return
    try {
      await markAllNotificationsRead(user.id)
      queryClient.invalidateQueries({ queryKey: ['unread-notifications-count', user.id] })
      queryClient.invalidateQueries({ queryKey: ['notifications-list', user.id] })
      toast.success('All notifications marked as read')
    } catch (err) {
      toast.error('Failed to update notifications', getErrorMessage(err))
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">Notifications</h1>
          <p className="mt-1 text-sm text-slate-500">
            Stay updated on learning requests, acceptances, messages, likes, and comments.
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={handleMarkAll}>
            <CheckCheck className="h-4 w-4" />
            Mark All Read ({unreadCount})
          </Button>
        )}
      </div>

      {error ? (
        <ErrorBanner message={getErrorMessage(error)} onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title="You're all caught up"
          description="Notifications for learning requests, peer messages, and community engagement will appear here."
        />
      ) : (
        <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
          {notifications.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleOpen(item)}
              className={cn(
                'flex w-full cursor-pointer items-start justify-between gap-4 p-5 text-left transition hover:bg-slate-50',
                !item.is_read && 'bg-indigo-50/40'
              )}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {!item.is_read && <span className="h-2 w-2 rounded-full bg-indigo-600" />}
                  <p className="text-sm font-bold text-slate-900">{item.title}</p>
                  <Badge variant="slate" className="text-[10px]">
                    {item.type.replace('_', ' ')}
                  </Badge>
                </div>
                <p className="text-sm text-slate-600">{item.message}</p>
              </div>
              <span className="shrink-0 text-xs text-slate-400">
                {formatRelativeTime(item.created_at)}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
