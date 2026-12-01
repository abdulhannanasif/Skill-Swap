import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, Inbox, MessageSquare, Send, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import {
  getReceivedRequests,
  getSentRequests,
  respondToLearningRequest,
} from '../../services/requestsService'
import type { EntityId } from '../../types/database'
import { formatRelativeTime, getErrorMessage, sameId } from '../../utils/format'
import { Avatar } from '../../components/common/Avatar'
import { Badge, statusBadgeVariant } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { CardSkeleton, EmptyState, ErrorBanner } from '../../components/common/Feedback'

export function RequestsPage() {
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [tab, setTab] = useState<'received' | 'sent'>('received')
  const [busyId, setBusyId] = useState<EntityId | null>(null)

  const {
    data: received = [],
    isLoading: loadingReceived,
    error: errReceived,
  } = useQuery({
    queryKey: ['received-requests', user?.id],
    queryFn: () => getReceivedRequests(user!.id),
    enabled: Boolean(user?.id),
  })

  const {
    data: sent = [],
    isLoading: loadingSent,
    error: errSent,
  } = useQuery({
    queryKey: ['sent-requests', user?.id],
    queryFn: () => getSentRequests(user!.id),
    enabled: Boolean(user?.id),
  })

  async function handleAction(
    requestId: EntityId,
    action: 'accept' | 'reject' | 'cancel' | 'complete'
  ) {
    setBusyId(requestId)
    try {
      const result = await respondToLearningRequest(requestId, action)
      queryClient.invalidateQueries({ queryKey: ['received-requests', user?.id] })
      queryClient.invalidateQueries({ queryKey: ['sent-requests', user?.id] })
      queryClient.invalidateQueries({ queryKey: ['my-connections', user?.id] })
      queryClient.invalidateQueries({ queryKey: ['conversations', user?.id] })

      if (action === 'accept') {
        toast.success(
          'Request accepted!',
          'Connection and private chat have been created automatically.'
        )
        if (result.conversation_id) {
          navigate(`/messages/${result.conversation_id}`)
        }
      } else if (action === 'reject') {
        toast.info('Request declined')
      } else if (action === 'cancel') {
        toast.info('Request cancelled')
      } else if (action === 'complete') {
        toast.success('Marked as completed!')
      }
    } catch (err) {
      toast.error('Action failed', getErrorMessage(err))
    } finally {
      setBusyId(null)
    }
  }

  const pendingReceivedCount = received.filter((r) => r.status === 'pending').length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900">Learning Requests</h1>
        <p className="mt-1 text-sm text-slate-500">
          Review incoming students wanting to learn from you and track requests you&rsquo;ve sent.
        </p>
      </div>

      <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1">
        <button
          type="button"
          onClick={() => setTab('received')}
          className={`flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            tab === 'received'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Inbox className="h-4 w-4" />
          Received ({received.length})
          {pendingReceivedCount > 0 && (
            <span className="rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold text-slate-900">
              {pendingReceivedCount}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setTab('sent')}
          className={`flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            tab === 'sent' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Send className="h-4 w-4" />
          Sent ({sent.length})
        </button>
      </div>

      {tab === 'received' ? (
        errReceived ? (
          <ErrorBanner message={getErrorMessage(errReceived)} />
        ) : loadingReceived ? (
          <CardSkeleton count={3} />
        ) : received.length === 0 ? (
          <EmptyState
            icon={<Inbox className="h-6 w-6" />}
            title="No learning requests received yet"
            description="When students request one of your published skills, their requests appear here."
            action={
              <Link to="/skills/add">
                <Button>Publish a Skill</Button>
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {received.map((req) => (
              <div
                key={req.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={statusBadgeVariant(req.status)}>{req.status}</Badge>
                    <span className="text-xs font-semibold text-indigo-600">
                      {req.skill?.title || 'Skill'}
                    </span>
                    <span className="text-xs text-slate-400">
                      &middot; {formatRelativeTime(req.created_at)}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <Avatar
                      src={req.learner_profile?.avatar_url}
                      name={req.learner_profile?.full_name || 'Student'}
                      size="sm"
                    />
                    <div>
                      <Link
                        to={
                          req.learner_profile?.id
                            ? `/students/${req.learner_profile.id}`
                            : '#'
                        }
                        className="text-sm font-bold text-slate-900 hover:text-indigo-600"
                      >
                        {req.learner_profile?.full_name || 'Student'}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {req.learner_profile?.department} &middot;{' '}
                        {req.learner_profile?.university}
                      </p>
                    </div>
                  </div>

                  <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                    &ldquo;{req.message}&rdquo;
                  </p>
                  <div className="flex flex-wrap gap-3 text-xs text-slate-500">
                    <span>Method: {req.preferred_method}</span>
                    {req.preferred_datetime && <span>Preferred: {req.preferred_datetime}</span>}
                    {req.additional_details && <span>Notes: {req.additional_details}</span>}
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  {req.status === 'pending' && (
                    <>
                      <Button
                        size="sm"
                        loading={sameId(busyId, req.id)}
                        onClick={() => handleAction(req.id, 'accept')}
                      >
                        <Check className="h-4 w-4" />
                        Accept &amp; Connect
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={sameId(busyId, req.id)}
                        onClick={() => handleAction(req.id, 'reject')}
                        className="text-rose-600 hover:bg-rose-50"
                      >
                        <X className="h-4 w-4" />
                        Reject
                      </Button>
                    </>
                  )}
                  {req.status === 'accepted' && (
                    <Link to="/messages">
                      <Button size="sm" variant="outline">
                        <MessageSquare className="h-4 w-4" />
                        Open Chat
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      ) : errSent ? (
        <ErrorBanner message={getErrorMessage(errSent)} />
      ) : loadingSent ? (
        <CardSkeleton count={3} />
      ) : sent.length === 0 ? (
        <EmptyState
          icon={<Send className="h-6 w-6" />}
          title="No sent learning requests"
          description="Explore skills offered by fellow students and send your first learning request."
          action={
            <Link to="/explore">
              <Button>Explore Skills</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {sent.map((req) => (
            <div
              key={req.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={statusBadgeVariant(req.status)}>{req.status}</Badge>
                  <Link
                    to={`/skills/${req.skill_id}`}
                    className="text-sm font-bold text-indigo-600 hover:underline"
                  >
                    {req.skill?.title || 'Skill'}
                  </Link>
                  <span className="text-xs text-slate-400">
                    &middot; {formatRelativeTime(req.created_at)}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <Avatar
                    src={req.teacher_profile?.avatar_url}
                    name={req.teacher_profile?.full_name || 'Mentor'}
                    size="sm"
                  />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Teacher: {req.teacher_profile?.full_name || 'Student'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {req.teacher_profile?.university} &middot; Preferred: {req.preferred_method}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-600">&ldquo;{req.message}&rdquo;</p>
              </div>

              <div className="flex shrink-0 flex-wrap gap-2">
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
                  <Link to="/messages">
                    <Button size="sm">
                      <MessageSquare className="h-4 w-4" />
                      Chat with Teacher
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
