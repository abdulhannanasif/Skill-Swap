import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { BookOpen, CheckCircle2, MessageSquare } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import {
  getMyConnections,
  getSentRequests,
  respondToLearningRequest,
} from '../../services/requestsService'
import type { EntityId, RequestStatus } from '../../types/database'
import { getErrorMessage, sameId } from '../../utils/format'
import { Avatar } from '../../components/common/Avatar'
import { Badge, statusBadgeVariant } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { CardSkeleton, EmptyState, ErrorBanner } from '../../components/common/Feedback'
import { SessionCoordinator } from '../../components/common/SessionCoordinator'

const FILTER_TABS: Array<{ label: string; value: RequestStatus | 'all' }> = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Accepted', value: 'accepted' },
  { label: 'Completed', value: 'completed' },
  { label: 'Rejected', value: 'rejected' },
]

export function MyLearningPage() {
  const { user } = useAuth()
  const toast = useToast()
  const queryClient = useQueryClient()
  const [filter, setFilter] = useState<RequestStatus | 'all'>('all')
  const [busyId, setBusyId] = useState<EntityId | null>(null)

  const { data: sent = [], isLoading, error, refetch } = useQuery({
    queryKey: ['sent-requests', user?.id],
    queryFn: () => getSentRequests(user!.id),
    enabled: Boolean(user?.id),
  })

  const { data: connections = [] } = useQuery({
    queryKey: ['my-connections', user?.id],
    queryFn: () => getMyConnections(user!.id),
    enabled: Boolean(user?.id),
  })

  const filtered = sent.filter((r) => (filter === 'all' ? true : r.status === filter))

  async function handleAction(requestId: EntityId, action: 'cancel' | 'complete') {
    setBusyId(requestId)
    try {
      await respondToLearningRequest(requestId, action)
      queryClient.invalidateQueries({ queryKey: ['sent-requests', user?.id] })
      queryClient.invalidateQueries({ queryKey: ['my-connections', user?.id] })
      toast.success(
        action === 'complete' ? 'Learning marked as completed!' : 'Pending request cancelled'
      )
    } catch (err) {
      toast.error('Failed to update request', getErrorMessage(err))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">My Learning</h1>
          <p className="mt-1 text-sm text-slate-500">
            Track your learning requests, connected teachers, and scheduled study sessions.
          </p>
        </div>
        <Link to="/explore">
          <Button>Discover More Skills</Button>
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTER_TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => setFilter(t.value)}
            className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              filter === t.value
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error ? (
        <ErrorBanner message={getErrorMessage(error)} onRetry={() => refetch()} />
      ) : isLoading ? (
        <CardSkeleton count={3} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-6 w-6" />}
          title="No learning requests in this view"
          description="Browse peer skills and send a learning request to start learning with fellow students."
          action={
            <Link to="/explore">
              <Button>Explore Skills</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((req) => {
            const matchingConn = connections.find((c) => sameId(c.request_id, req.id))
            return (
              <div
                key={req.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={statusBadgeVariant(req.status)}>{req.status}</Badge>
                    <Link
                      to={`/skills/${req.skill_id}`}
                      className="font-display text-base font-bold text-slate-900 hover:text-indigo-600"
                    >
                      {req.skill?.title || 'Skill'}
                    </Link>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Avatar
                      src={req.teacher_profile?.avatar_url}
                      name={req.teacher_profile?.full_name || 'Teacher'}
                      size="xs"
                    />
                    <span className="text-xs font-medium text-slate-600">
                      Teacher: {req.teacher_profile?.full_name || 'Student'} (
                      {req.teacher_profile?.university || 'Campus'})
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {req.status === 'pending' && (
                    <Button
                      size="sm"
                      variant="outline"
                      loading={sameId(busyId, req.id)}
                      onClick={() => handleAction(req.id, 'cancel')}
                    >
                      Cancel Request
                    </Button>
                  )}
                  {req.status === 'accepted' && (
                    <>
                      <Link
                        to={
                          matchingConn?.conversation_id
                            ? `/messages/${matchingConn.conversation_id}`
                            : '/messages'
                        }
                      >
                        <Button size="sm">
                          <MessageSquare className="h-4 w-4" />
                          Open Chat
                        </Button>
                      </Link>
                      <Button
                        size="sm"
                        variant="outline"
                        loading={sameId(busyId, req.id)}
                        onClick={() => handleAction(req.id, 'complete')}
                      >
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        Mark Completed
                      </Button>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <SessionCoordinator connections={connections} />
    </div>
  )
}
