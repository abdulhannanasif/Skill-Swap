import { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import {
  getNotifications,
  getUnreadNotificationCount,
} from '../services/notificationsService'
import { useAuth } from '../context/AuthContext'

export function useUnreadNotifications() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: ['unread-notifications-count', user?.id],
    queryFn: () => getUnreadNotificationCount(user!.id),
    enabled: Boolean(user?.id) && isSupabaseConfigured,
  })

  useEffect(() => {
    if (!user?.id || !isSupabaseConfigured) return

    const channel = supabase
      .channel(`notifications-badge-${user.id}-${crypto.randomUUID().slice(0, 8)}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['unread-notifications-count', user.id] })
          queryClient.invalidateQueries({ queryKey: ['notifications-list', user.id] })
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [user?.id, queryClient])

  return query
}

export function useNotificationsList(limit = 40) {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['notifications-list', user?.id, limit],
    queryFn: () => getNotifications(user!.id, limit),
    enabled: Boolean(user?.id) && isSupabaseConfigured,
  })
}
