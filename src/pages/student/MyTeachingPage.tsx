import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, CheckCircle2, Edit3, MessageSquare, PlusCircle, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import {
  getMyConnections,
  getReceivedRequests,
  respondToLearningRequest,
} from '../../services/requestsService'
import { getMySkills } from '../../services/skillsService'
import type { EntityId } from '../../types/database'
import { getErrorMessage, sameId } from '../../utils/format'
import { Avatar } from '../../components/common/Avatar'
import { Badge, statusBadgeVariant } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { CardSkeleton, ErrorBanner } from '../../components/common/Feedback'
import { SessionCoordinator } from '../../components/common/SessionCoordinator'

export function MyTeachingPage() {
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [busyId, setBusyId] = useState<EntityId | null>(null)

  const { data: mySkills = [], isLoading: loadingSkills } = useQuery({
    queryKey: ['my-skills', user?.id],
    queryFn: () => getMySkills(user!.id),
    enabled: Boolean(user?.id),
  })

  const { data: received = [], isLoading: loadingReqs, error } = useQuery({
    queryKey: ['received-requests', user?.id],
    queryFn: () => getReceivedRequests(user!.id),
    enabled: Boolean(user?.id),
  })

  const { data: connections = [] } = useQuery({
    queryKey: ['my-connections', user?.id],
    queryFn: () => getMyConnections(user!.id),
    enabled: Boolean(user?.id),
  })

  async function handleAction(
    requestId: EntityId,
    action: 'accept' | 'reject' | 'complete'
  ) {
    setBusyId(requestId)
    try {
      const res = await respondToLearningRequest(requestId, action)
      queryClient.invalidateQueries({ queryKey: ['received-requests', user?.id] })
      queryClient.invalidateQueries({ queryKey: ['my-connections', user?.id] })
      queryClient.invalidateQueries({ queryKey: ['conversations', user?.id] })

      if (action === 'accept') {
        toast.success('Learner accepted!', 'Private chat is ready.')
        if (res.conversation_id) navigate(`/messages/${res.conversation_id}`)
      } else if (action === 'reject') {
        toast.info('Request declined')
      } else {
        toast.success('Teaching engagement marked completed!')
      }
    } catch (err) {
      toast.error('Action failed', getErrorMessage(err))
    } finally {
      setBusyId(null)
    }
  }

  const publishedSkills = mySkills.filter((s) => s.status === 'published')
  const unpublishedSkills = mySkills.filter((s) => s.status !== 'published')

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">My Teaching</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage published skills, incoming learner requests, and active mentoring sessions.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/my-skills">
            <Button variant="outline">Manage All Skills</Button>
          </Link>
          <Link to="/skills/add">
            <Button>
              <PlusCircle className="h-4 w-4" />
              Teach a Skill
            </Button>
          </Link>
        </div>
      </div>

      {/* Published & Unpublished Skills Overview */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <h2 className="font-display text-base font-bold text-slate-900">
            Published Skills ({publishedSkills.length})
          </h2>
          {loadingSkills ? (
            <div className="mt-3 h-20 animate-pulse rounded-xl bg-slate-100" />
          ) : publishedSkills.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500">No published skills right now.</p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {publishedSkills.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 p-3"
                >
                  <div className="min-w-0">
                    <Link
                      to={`/skills/${s.id}`}
                      className="truncate text-sm font-semibold text-slate-900 hover:text-indigo-600"
                    >
                      {s.title}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {s.skill_level} &middot; {s.teaching_method}
                    </p>
                  </div>
                  <Link to={`/skills/${s.id}/edit`}>
                    <Button size="sm" variant="ghost">
                      <Edit3 className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <h2 className="font-display text-base font-bold text-slate-900">
            Draft &amp; Unpublished Skills ({unpublishedSkills.length})
          </h2>
          {unpublishedSkills.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500">All your skills are currently published.</p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {unpublishedSkills.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{s.title}</p>
                    <Badge variant={statusBadgeVariant(s.status)}>{s.status}</Badge>
                  </div>
                  <Link to={`/skills/${s.id}/edit`}>
                    <Button size="sm" variant="outline">
                      Edit
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Incoming Learner Requests */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Learner Requests &amp; Connected Learners ({received.length})
        </h2>
        {error ? (
          <ErrorBanner message={getErrorMessage(error)} />
        ) : loadingReqs ? (
          <CardSkeleton count={2} />
        ) : received.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
            No incoming learner requests yet.
          </p>
        ) : (
          <div className="space-y-3">
            {received.map((req) => {
              const matchingConn = connections.find((c) => sameId(c.request_id, req.id))
              return (
                <div
                  key={req.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={statusBadgeVariant(req.status)}>{req.status}</Badge>
                      <span className="text-sm font-bold text-slate-900">
                        {req.skill?.title || 'Skill'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Avatar
                        src={req.learner_profile?.avatar_url}
                        name={req.learner_profile?.full_name || 'Learner'}
                        size="xs"
                      />
                      <span className="text-xs font-medium text-slate-700">
                        {req.learner_profile?.full_name || 'Learner'} &middot;{' '}
                        {req.learner_profile?.university || 'Campus'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">&ldquo;{req.message}&rdquo;</p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {req.status === 'pending' && (
                      <>
                        <Button
                          size="sm"
                          loading={sameId(busyId, req.id)}
                          onClick={() => handleAction(req.id, 'accept')}
                        >
                          <Check className="h-4 w-4" />
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleAction(req.id, 'reject')}
                          className="text-rose-600"
                        >
                          <X className="h-4 w-4" />
                          Reject
                        </Button>
                      </>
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
      </section>

      <SessionCoordinator connections={connections} />
    </div>
  )
}
