import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Bell, CheckCheck } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useNotificationsList, useUnreadNotifications } from '../../hooks/useNotifications'
import { markAllNotificationsRead, markNotificationRead } from '../../services/notificationsService'
import { formatRelativeTime } from '../../utils/format'
import { cn } from '../../lib/cn'

export function NotificationBell() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)

  const { data: unreadCount = 0 } = useUnreadNotifications()
  const { data: notifications = [], isLoading } = useNotificationsList(8)

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    if (open) document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [open])

  async function handleSelect(item: (typeof notifications)[number]) {
    setOpen(false)
    if (!item.is_read && user) {
      await markNotificationRead(item.id)
      queryClient.invalidateQueries({ queryKey: ['unread-notifications-count', user.id] })
      queryClient.invalidateQueries({ queryKey: ['notifications-list', user.id] })
    }
    if (item.related_route) {
      navigate(item.related_route)
    } else {
      navigate('/notifications')
    }
  }

  async function handleMarkAll() {
    if (!user) return
    await markAllNotificationsRead(user.id)
    queryClient.invalidateQueries({ queryKey: ['unread-notifications-count', user.id] })
    queryClient.invalidateQueries({ queryKey: ['notifications-list', user.id] })
  }

  return (
    <div ref={panelRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open notifications"
        className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-indigo-600"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] font-bold text-white ring-2 ring-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-40 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:w-96">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <span className="text-sm font-bold text-slate-900">Notifications</span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAll}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto scrollbar-thin">
            {isLoading ? (
              <div className="p-4 text-center text-xs text-slate-500">Loading...</div>
            ) : notifications.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-slate-500">
                No notifications yet. Activity from learning requests, chat, and community will
                appear here.
              </div>
            ) : (
              notifications.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item)}
                  className={cn(
                    'flex w-full cursor-pointer flex-col gap-1 px-4 py-3 text-left transition hover:bg-slate-50',
                    !item.is_read && 'bg-indigo-50/40'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900">{item.title}</span>
                    <span className="shrink-0 text-[11px] text-slate-400">
                      {formatRelativeTime(item.created_at)}
                    </span>
                  </div>
                  <p className="line-clamp-2 text-xs text-slate-600">{item.message}</p>
                </button>
              ))
            )}
          </div>

          <div className="border-t border-slate-100 bg-slate-50/80 px-4 py-2.5 text-center">
            <Link
              to="/notifications"
              onClick={() => setOpen(false)}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View all notifications
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
