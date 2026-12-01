import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { MessageSquare, Search, UserMinus, Users } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { getMyConnections, removeConnection } from '../../services/requestsService'
import type { Connection } from '../../types/database'
import { formatDate, getErrorMessage } from '../../utils/format'
import { Avatar } from '../../components/common/Avatar'
import { Badge, statusBadgeVariant } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { CardSkeleton, EmptyState, ErrorBanner } from '../../components/common/Feedback'

export function ConnectionsPage() {
  const { user } = useAuth()
  const toast = useToast()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [toRemove, setToRemove] = useState<Connection | null>(null)
  const [removing, setRemoving] = useState(false)

  const { data: connections = [], isLoading, error, refetch } = useQuery({
    queryKey: ['my-connections', user?.id],
    queryFn: () => getMyConnections(user!.id),
    enabled: Boolean(user?.id),
  })

  const filtered = connections.filter((conn) => {
    const q = search.trim().toLowerCase()
    if (!q) return true
    const name = conn.other_profile?.full_name.toLowerCase() ?? ''
    const skillTitle = conn.skill?.title.toLowerCase() ?? ''
    const uni = conn.other_profile?.university.toLowerCase() ?? ''
    return name.includes(q) || skillTitle.includes(q) || uni.includes(q)
  })

  async function handleConfirmRemove() {
    if (!toRemove) return
    setRemoving(true)
    try {
      await removeConnection(toRemove.id)
      queryClient.invalidateQueries({ queryKey: ['my-connections', user?.id] })
      queryClient.invalidateQueries({ queryKey: ['conversations', user?.id] })
      toast.info('Connection removed', 'Chat access for this connection has been closed.')
      setToRemove(null)
    } catch (err) {
      toast.error('Failed to remove connection', getErrorMessage(err))
    } finally {
      setRemoving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">My Connections</h1>
          <p className="mt-1 text-sm text-slate-500">
            Students connected with you through accepted learning requests.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search connections or skills..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      {error ? (
        <ErrorBanner message={getErrorMessage(error)} onRetry={() => refetch()} />
      ) : isLoading ? (
        <CardSkeleton count={3} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title={connections.length === 0 ? 'No connections yet' : 'No matching connections'}
          description="Send or accept a learning request to connect with fellow students and unlock private realtime chat."
          action={
            <Link to="/explore">
              <Button>Explore Skills</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((conn) => (
            <div
              key={conn.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <Avatar
                      src={conn.other_profile?.avatar_url}
                      name={conn.other_profile?.full_name || 'Student'}
                      size="md"
                    />
                    <div>
                      <Link
                        to={conn.other_profile?.id ? `/students/${conn.other_profile.id}` : '#'}
                        className="font-display text-base font-bold text-slate-900 hover:text-indigo-600"
                      >
                        {conn.other_profile?.full_name || 'Student'}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {conn.other_profile?.department} &middot; {conn.other_profile?.university}
                      </p>
                    </div>
                  </div>
                  <Badge variant={statusBadgeVariant(conn.status)}>{conn.status}</Badge>
                </div>

                <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs">
                  <p className="text-slate-500">Related Skill</p>
                  <p className="mt-0.5 font-semibold text-slate-900">
                    {conn.skill?.title || 'Skill Exchange'}
                  </p>
                  <p className="mt-1.5 text-[11px] text-slate-400">
                    Connected on {formatDate(conn.created_at)}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
                {conn.conversation_id ? (
                  <Link to={`/messages/${conn.conversation_id}`} className="flex-1">
                    <Button size="sm" className="w-full">
                      <MessageSquare className="h-4 w-4" />
                      Start Chat
                    </Button>
                  </Link>
                ) : (
                  <Link to="/messages" className="flex-1">
                    <Button size="sm" className="w-full">
                      Messages
                    </Button>
                  </Link>
                )}

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setToRemove(conn)}
                  title="Remove connection"
                  className="text-rose-600 hover:bg-rose-50"
                >
                  <UserMinus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(toRemove)}
        title="Remove Connection"
        description={`Removing your connection with ${toRemove?.other_profile?.full_name ?? 'this student'} will disable chat access for this skill exchange.`}
        confirmLabel="Remove Connection"
        loading={removing}
        onCancel={() => setToRemove(null)}
        onConfirm={handleConfirmRemove}
      />
    </div>
  )
}
