import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Calendar, CheckCircle2, Clock, Plus, XCircle } from 'lucide-react'
import { z } from 'zod'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import {
  createSession,
  getMySessions,
  updateSessionStatus,
} from '../../services/sessionsService'
import type { Connection, EntityId, SessionStatus } from '../../types/database'
import { formatDate, getErrorMessage, sameId } from '../../utils/format'
import { sessionSchema } from '../../utils/validators'
import { Badge, statusBadgeVariant } from './Badge'
import { Button } from './Button'

type SessionValues = z.infer<typeof sessionSchema>

export function SessionCoordinator({
  connections,
}: {
  connections: Connection[]
}) {
  const { user } = useAuth()
  const toast = useToast()
  const queryClient = useQueryClient()
  const [showForm, setShowForm] = useState(false)

  const activeConnections = connections.filter((c) => c.status === 'active')

  const { data: sessions = [], isLoading } = useQuery({
    queryKey: ['my-sessions', user?.id],
    queryFn: getMySessions,
    enabled: Boolean(user?.id),
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SessionValues>({
    resolver: zodResolver(sessionSchema),
  })

  async function onSubmit(values: SessionValues) {
    if (!user) return
    const selectedConn = activeConnections.find((c) => sameId(c.id, values.connection_id))
    try {
      await createSession({
        connection_id: values.connection_id,
        skill_id: selectedConn?.skill_id ?? null,
        created_by: user.id,
        scheduled_date: values.scheduled_date,
        scheduled_time: values.scheduled_time,
        notes: values.notes,
      })
      reset()
      setShowForm(false)
      queryClient.invalidateQueries({ queryKey: ['my-sessions', user.id] })
      toast.success('Learning session scheduled!')
    } catch (err) {
      toast.error('Could not schedule session', getErrorMessage(err))
    }
  }

  async function handleStatusChange(sessionId: EntityId, status: SessionStatus) {
    try {
      await updateSessionStatus(sessionId, status)
      queryClient.invalidateQueries({ queryKey: ['my-sessions', user?.id] })
      toast.success(`Session marked ${status}`)
    } catch (err) {
      toast.error('Could not update session', getErrorMessage(err))
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
            <Calendar className="h-5 w-5 text-indigo-600" />
            Learning Sessions
          </h2>
          <p className="text-xs text-slate-500">
            Coordinate dates, times, and status for your active skill exchanges.
          </p>
        </div>

        {activeConnections.length > 0 && (
          <Button size="sm" variant="outline" onClick={() => setShowForm((p) => !p)}>
            <Plus className="h-4 w-4" />
            {showForm ? 'Close Form' : 'Schedule Session'}
          </Button>
        )}
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-4 grid gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4 sm:grid-cols-2"
        >
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Connection *
            </label>
            <select
              {...register('connection_id')}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
            >
              <option value="">Select a connected student...</option>
              {activeConnections.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.other_profile?.full_name || 'Student'} — {c.skill?.title || 'Skill Exchange'}
                </option>
              ))}
            </select>
            {errors.connection_id && (
              <p className="mt-1 text-xs text-rose-600">{errors.connection_id.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Date *</label>
            <input
              type="date"
              {...register('scheduled_date')}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
            />
            {errors.scheduled_date && (
              <p className="mt-1 text-xs text-rose-600">{errors.scheduled_date.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Time *</label>
            <input
              type="text"
              {...register('scheduled_time')}
              placeholder="e.g., 4:30 PM"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
            />
            {errors.scheduled_time && (
              <p className="mt-1 text-xs text-rose-600">{errors.scheduled_time.message}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Location / Meeting Notes
            </label>
            <input
              type="text"
              {...register('notes')}
              placeholder="e.g., Library Room 204 or Google Meet link"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end sm:col-span-2">
            <Button type="submit" size="sm" loading={isSubmitting}>
              Save Session
            </Button>
          </div>
        </form>
      )}

      <div className="mt-4 space-y-3">
        {isLoading ? (
          <div className="h-16 animate-pulse rounded-xl bg-slate-100" />
        ) : sessions.length === 0 ? (
          <p className="text-xs text-slate-500">
            No sessions scheduled yet. Schedule one above once you have an active connection.
          </p>
        ) : (
          sessions.map((session) => {
            const conn = connections.find((c) => sameId(c.id, session.connection_id))
            return (
              <div
                key={session.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={statusBadgeVariant(session.status)}>{session.status}</Badge>
                    <span className="text-sm font-bold text-slate-900">
                      {session.skill?.title || conn?.skill?.title || 'Learning Session'}
                    </span>
                    {conn?.other_profile && (
                      <span className="text-xs text-slate-500">
                        with {conn.other_profile.full_name}
                      </span>
                    )}
                  </div>
                  <p className="flex items-center gap-2 text-xs text-slate-600">
                    <Clock className="h-3.5 w-3.5 text-indigo-500" />
                    {formatDate(session.scheduled_date)} at {session.scheduled_time}
                    {session.notes ? ` · ${session.notes}` : ''}
                  </p>
                </div>

                {session.status === 'scheduled' && (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatusChange(session.id, 'completed')}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      Mark Completed
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleStatusChange(session.id, 'cancelled')}
                      className="text-rose-600 hover:bg-rose-50"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Cancel
                    </Button>
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>
    </section>
  )
}
