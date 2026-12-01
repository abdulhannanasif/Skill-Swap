import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Flag,
  Globe,
  Languages,
  MapPin,
  Repeat,
  Send,
  Sparkles,
  Users,
} from 'lucide-react'
import { z } from 'zod'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import {
  createLearningRequest,
  getActiveRequestForSkill,
} from '../../services/requestsService'
import { getSkillById } from '../../services/skillsService'
import { TEACHING_METHODS } from '../../types/database'
import { getErrorMessage } from '../../utils/format'
import { learningRequestSchema } from '../../utils/validators'
import { Avatar } from '../../components/common/Avatar'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { EmptyState, ErrorBanner } from '../../components/common/Feedback'
import { ReportModal } from '../../components/common/ReportModal'

type RequestValues = z.infer<typeof learningRequestSchema>

export function SkillDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const { user, isAuthenticated } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [reportOpen, setReportOpen] = useState(false)

  const { data: skill, isLoading, error, refetch } = useQuery({
    queryKey: ['skill-details', id],
    queryFn: () => getSkillById(id!),
    enabled: Boolean(id),
  })

  const { data: existingRequest } = useQuery({
    queryKey: ['active-request-for-skill', user?.id, id],
    queryFn: () => getActiveRequestForSkill(user!.id, id!),
    enabled: Boolean(user?.id && id),
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RequestValues>({
    resolver: zodResolver(learningRequestSchema),
    defaultValues: {
      preferred_method: 'Both',
    },
  })

  async function onSendRequest(values: RequestValues) {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/skills/${id}` } })
      return
    }
    if (!skill) return

    try {
      await createLearningRequest({
        skillId: skill.id,
        message: values.message,
        preferredMethod: values.preferred_method,
        preferredDatetime: values.preferred_datetime,
        additionalDetails: values.additional_details,
      })
      reset()
      queryClient.invalidateQueries({ queryKey: ['active-request-for-skill', user?.id, id] })
      queryClient.invalidateQueries({ queryKey: ['sent-requests', user?.id] })
      toast.success(
        'Learning request sent!',
        'The teacher has been notified and can accept your request.'
      )
    } catch (err) {
      toast.error('Could not send request', getErrorMessage(err))
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <ErrorBanner message={getErrorMessage(error)} onRetry={() => refetch()} />
      </div>
    )
  }

  if (!skill) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          icon={<Sparkles className="h-6 w-6" />}
          title="Skill not found"
          description="This skill listing may have been unpublished or removed."
          action={
            <Link to="/explore">
              <Button>Back to Explore Skills</Button>
            </Link>
          }
        />
      </div>
    )
  }

  const isOwnSkill = Boolean(user?.id && skill.user_id === user.id)
  const isDemoShowcase = !skill.user_id
  const teacher = skill.profile

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/explore"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Explore Skills
      </Link>

      <div className="mt-5 grid gap-8 lg:grid-cols-3">
        {/* Left: Complete Skill Details */}
        <div className="space-y-6 lg:col-span-2">
          <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs">
            {skill.image_url && (
              <img
                src={skill.image_url}
                alt={skill.title}
                className="h-64 w-full object-cover"
              />
            )}

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="indigo">{skill.category?.name ?? 'Skill'}</Badge>
                  <Badge variant="blue">{skill.skill_level}</Badge>
                  <Badge variant={skill.exchange_type === 'Free' ? 'emerald' : 'cyan'}>
                    {skill.exchange_type === 'Skill Exchange' && <Repeat className="h-3 w-3" />}
                    {skill.exchange_type}
                  </Badge>
                </div>

                {user && !isOwnSkill && (
                  <button
                    type="button"
                    onClick={() => setReportOpen(true)}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-slate-400 hover:text-rose-600"
                  >
                    <Flag className="h-3.5 w-3.5" />
                    Report
                  </button>
                )}
              </div>

              <h1 className="mt-4 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
                {skill.title}
              </h1>

              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
                {skill.description}
              </p>

              <div className="mt-7 grid gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-5 sm:grid-cols-2">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-xs">
                    {skill.teaching_method === 'Online' ? (
                      <Globe className="h-4 w-4" />
                    ) : (
                      <MapPin className="h-4 w-4" />
                    )}
                  </span>
                  <div>
                    <p className="text-xs text-slate-500">Teaching Method</p>
                    <p className="text-sm font-semibold text-slate-900">{skill.teaching_method}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-blue-600 shadow-xs">
                    <Calendar className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs text-slate-500">Availability</p>
                    <p className="text-sm font-semibold text-slate-900">{skill.availability}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-cyan-600 shadow-xs">
                    <Languages className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs text-slate-500">Preferred Language</p>
                    <p className="text-sm font-semibold text-slate-900">
                      {skill.preferred_language}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-xs">
                    <Clock className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs text-slate-500">Session Duration</p>
                    <p className="text-sm font-semibold text-slate-900">{skill.session_duration}</p>
                  </div>
                </div>

                {skill.max_learners && (
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-xs">
                      <Users className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs text-slate-500">Max Learners</p>
                      <p className="text-sm font-semibold text-slate-900">
                        Up to {skill.max_learners} students
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {skill.additional_info && (
                <div className="mt-6 rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                    Additional Details
                  </h2>
                  <p className="mt-1 text-sm text-slate-700">{skill.additional_info}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Teacher Card & Learning Request Form */}
        <div className="space-y-6">
          {/* Teacher Profile Card */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Taught By</p>
            <div className="mt-4 flex items-center gap-3.5">
              <Avatar
                src={teacher?.avatar_url}
                name={teacher?.full_name || 'Student'}
                size="lg"
              />
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {teacher?.full_name || 'Campus Student'}
                </h2>
                <p className="text-xs font-medium text-slate-600">
                  {teacher?.department} &middot; {teacher?.university}
                </p>
                {teacher?.semester && (
                  <p className="text-xs text-slate-400">{teacher.semester}</p>
                )}
              </div>
            </div>

            {teacher?.bio && (
              <p className="mt-4 text-xs leading-relaxed text-slate-600">{teacher.bio}</p>
            )}

            {teacher?.id && (
              <Link to={`/students/${teacher.id}`} className="mt-5 block">
                <Button variant="outline" className="w-full" size="sm">
                  View Teacher Profile
                </Button>
              </Link>
            )}
          </div>

          {/* Learning Request Box */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Send Learning Request
            </h2>

            {isOwnSkill ? (
              <div className="mt-3 rounded-xl bg-slate-50 p-4 text-xs text-slate-600">
                This is your own teaching skill. You can manage it or view received requests from{' '}
                <Link to="/my-skills" className="font-semibold text-indigo-600 underline">
                  My Teaching Skills
                </Link>
                .
              </div>
            ) : isDemoShowcase ? (
              <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
                <p className="font-semibold">Pre-seeded Showcase Listing</p>
                <p className="mt-1">
                  This listing showcases campus catalog variety. To send live learning requests and
                  chat in realtime, open a skill published by a registered student account (or run{' '}
                  <code className="font-mono">scripts/seed-demo-accounts.mjs</code>).
                </p>
              </div>
            ) : existingRequest ? (
              <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Request {existingRequest.status}
                </div>
                <p className="mt-1 text-xs text-emerald-800">
                  {existingRequest.status === 'accepted'
                    ? 'You are connected with this teacher! Open Messages to coordinate your session.'
                    : 'Your learning request is currently pending teacher review.'}
                </p>
                <div className="mt-3 flex gap-2">
                  <Link to={existingRequest.status === 'accepted' ? '/messages' : '/requests'}>
                    <Button size="sm">
                      {existingRequest.status === 'accepted' ? 'Open Chat' : 'View Requests'}
                    </Button>
                  </Link>
                </div>
              </div>
            ) : !isAuthenticated ? (
              <div className="mt-3 space-y-3">
                <p className="text-xs leading-relaxed text-slate-600">
                  Sign in with your student account to send a learning request and connect with{' '}
                  {teacher?.full_name || 'this mentor'}.
                </p>
                <Link to="/login" state={{ from: `/skills/${skill.id}` }} className="block">
                  <Button className="w-full">Log in to Request Skill</Button>
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSendRequest)} className="mt-4 space-y-3.5">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Message to Teacher *
                  </label>
                  <textarea
                    rows={3}
                    {...register('message')}
                    placeholder="Introduce yourself and share what you'd like to learn..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs text-rose-600">{errors.message.message}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Preferred Learning Method
                  </label>
                  <select
                    {...register('preferred_method')}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    {TEACHING_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Preferred Date/Time (optional)
                  </label>
                  <input
                    type="text"
                    {...register('preferred_datetime')}
                    placeholder="e.g., Saturday 3:00 PM"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Additional Details (optional)
                  </label>
                  <input
                    type="text"
                    {...register('additional_details')}
                    placeholder="e.g., Happy to swap UI/UX design feedback!"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <Button type="submit" className="w-full" loading={isSubmitting}>
                  <Send className="h-4 w-4" />
                  Send Learning Request
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>

      <ReportModal
        open={reportOpen}
        entityType="skill"
        entityId={skill.id}
        entityLabel={skill.title}
        onClose={() => setReportOpen(false)}
      />
    </div>
  )
}
