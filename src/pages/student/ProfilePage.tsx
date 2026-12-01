import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  BookOpen,
  Calendar,
  Edit3,
  Flag,
  Globe,
  GraduationCap,
  Languages,
  MessageSquare,
  Plus,
  Send,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { getPostsByUserId } from '../../services/communityService'
import {
  addLearningSkill,
  deleteLearningSkill,
  getLearningSkills,
  getPublicProfileById,
} from '../../services/profileService'
import { getConnectionBetween, getMyConnections } from '../../services/requestsService'
import { getCategories, getSkillsByProfileId } from '../../services/skillsService'
import { SKILL_LEVELS, type SkillLevel } from '../../types/database'
import { calculateProfileCompletion, formatDate, getErrorMessage } from '../../utils/format'
import { Avatar } from '../../components/common/Avatar'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { EmptyState, ErrorBanner } from '../../components/common/Feedback'
import { ReportModal } from '../../components/common/ReportModal'

export function ProfilePage() {
  const { profileId } = useParams<{ profileId?: string }>()
  const { user, profile: myProfile } = useAuth()
  const toast = useToast()
  const queryClient = useQueryClient()

  const isViewingOwn = !profileId || profileId === myProfile?.id

  const [newInterestName, setNewInterestName] = useState('')
  const [newInterestCategory, setNewInterestCategory] = useState('')
  const [newInterestTarget, setNewInterestTarget] = useState<SkillLevel>('Beginner')
  const [addingInterest, setAddingInterest] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)

  const {
    data: viewedPublicProfile,
    isLoading: profileLoading,
    error: profileError,
  } = useQuery({
    queryKey: ['public-profile', profileId ?? myProfile?.id],
    queryFn: () => getPublicProfileById(profileId ?? myProfile!.id),
    enabled: Boolean(profileId || myProfile?.id),
  })

  const activeProfile = isViewingOwn ? (myProfile ?? viewedPublicProfile) : viewedPublicProfile
  const targetProfileId = activeProfile?.id
  const targetUserId = activeProfile?.user_id

  const { data: teachingSkills = [] } = useQuery({
    queryKey: ['profile-teaching-skills', targetProfileId],
    queryFn: () => getSkillsByProfileId(targetProfileId!),
    enabled: Boolean(targetProfileId),
  })

  const { data: learningInterests = [] } = useQuery({
    queryKey: ['learning-skills', targetUserId],
    queryFn: () => getLearningSkills(targetUserId!),
    enabled: Boolean(targetUserId),
  })

  const { data: recentActivity = [] } = useQuery({
    queryKey: ['profile-activity', targetUserId],
    queryFn: () => getPostsByUserId(targetUserId!, user?.id),
    enabled: Boolean(targetUserId),
  })

  const { data: connections = [] } = useQuery({
    queryKey: ['my-connections', user?.id],
    queryFn: () => getMyConnections(user!.id),
    enabled: Boolean(user?.id) && isViewingOwn,
  })

  const { data: peerConnection } = useQuery({
    queryKey: ['connection-between', user?.id, targetUserId],
    queryFn: () => getConnectionBetween(user!.id, targetUserId!),
    enabled: Boolean(user?.id && targetUserId && !isViewingOwn),
  })

  const { data: categories = [] } = useQuery({
    queryKey: ['skill-categories'],
    queryFn: getCategories,
    enabled: isViewingOwn,
  })

  async function handleAddInterest(e: React.FormEvent) {
    e.preventDefault()
    if (!user || !newInterestName.trim()) return
    setAddingInterest(true)
    try {
      await addLearningSkill({
        user_id: user.id,
        category_id: newInterestCategory || null,
        skill_name: newInterestName.trim(),
        proficiency_target: newInterestTarget,
      })
      setNewInterestName('')
      queryClient.invalidateQueries({ queryKey: ['learning-skills', user.id] })
      toast.success('Learning interest added')
    } catch (err) {
      toast.error('Could not add learning interest', getErrorMessage(err))
    } finally {
      setAddingInterest(false)
    }
  }

  async function handleRemoveInterest(id: string) {
    try {
      await deleteLearningSkill(id)
      queryClient.invalidateQueries({ queryKey: ['learning-skills', user?.id] })
      toast.info('Removed learning interest')
    } catch (err) {
      toast.error('Failed to remove', getErrorMessage(err))
    }
  }

  if (profileLoading && !activeProfile) {
    return (
      <div className="space-y-4">
        <div className="h-44 animate-pulse rounded-2xl bg-slate-200" />
        <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    )
  }

  if (profileError) {
    return <ErrorBanner message={getErrorMessage(profileError)} />
  }

  if (!activeProfile) {
    return (
      <EmptyState
        icon={<Users className="h-6 w-6" />}
        title="Student profile not found"
        description="This profile may not exist or is currently unavailable."
        action={
          <Link to="/explore">
            <Button>Explore Skills</Button>
          </Link>
        }
      />
    )
  }

  const completion = calculateProfileCompletion(activeProfile)

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Profile Header */}
      <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs">
        <div className="h-28 bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500" />
        <div className="px-6 pb-6 sm:px-8">
          <div className="-mt-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <Avatar
                src={activeProfile.avatar_url}
                name={activeProfile.full_name}
                size="xl"
                className="ring-4 ring-white"
              />
              <div className="pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-2xl font-extrabold text-slate-900">
                    {activeProfile.full_name}
                  </h1>
                  {activeProfile.is_demo && <Badge variant="slate">Showcase Profile</Badge>}
                </div>
                <p className="mt-0.5 text-sm font-medium text-slate-600">
                  {activeProfile.department || 'Student'} &middot;{' '}
                  {activeProfile.university || 'University Campus'}
                  {activeProfile.semester ? ` (${activeProfile.semester})` : ''}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {isViewingOwn ? (
                <>
                  <Link to="/profile/edit">
                    <Button variant="outline" size="sm">
                      <Edit3 className="h-4 w-4" />
                      Edit Profile
                    </Button>
                  </Link>
                  <Link to="/skills/add">
                    <Button size="sm">
                      <Plus className="h-4 w-4" />
                      Teach a Skill
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  {peerConnection?.conversationId ? (
                    <Link to={`/messages/${peerConnection.conversationId}`}>
                      <Button size="sm">
                        <MessageSquare className="h-4 w-4" />
                        Message
                      </Button>
                    </Link>
                  ) : (
                    teachingSkills.length > 0 && (
                      <Link to={`/skills/${teachingSkills[0].id}`}>
                        <Button size="sm">
                          <Send className="h-4 w-4" />
                          Send Learning Request
                        </Button>
                      </Link>
                    )
                  )}
                  {user && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setReportOpen(true)}
                      title="Report profile"
                    >
                      <Flag className="h-4 w-4 text-rose-500" />
                      Report
                    </Button>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-4">
            <div className="flex items-center gap-2.5 text-xs text-slate-600">
              <Calendar className="h-4 w-4 text-indigo-600" />
              <div>
                <p className="font-semibold text-slate-900">Availability</p>
                <p>{activeProfile.availability || 'Flexible'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-600">
              <Globe className="h-4 w-4 text-blue-600" />
              <div>
                <p className="font-semibold text-slate-900">Preferred Method</p>
                <p>{activeProfile.preferred_learning_method || 'Both'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-600">
              <Languages className="h-4 w-4 text-cyan-600" />
              <div>
                <p className="font-semibold text-slate-900">Language</p>
                <p>{activeProfile.preferred_language || 'English'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-600">
              <GraduationCap className="h-4 w-4 text-emerald-600" />
              <div>
                <p className="font-semibold text-slate-900">Joined Campus</p>
                <p>{formatDate(activeProfile.created_at)}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Profile Completion Bar (Own Profile) */}
      {isViewingOwn && (
        <section className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Profile Completion: {completion}%
              </h2>
              <p className="text-xs text-slate-600">
                Complete profiles receive more learning requests and peer connections.
              </p>
            </div>
            {completion < 100 && (
              <Link to="/profile/edit">
                <Button size="sm" variant="outline">
                  Complete Profile
                </Button>
              </Link>
            )}
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-indigo-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 transition-all"
              style={{ width: `${completion}%` }}
            />
          </div>
        </section>
      )}

      {/* Bio + Connections summary */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-slate-900">About</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {activeProfile.bio?.trim()
                ? activeProfile.bio
                : 'No bio added yet. Share your academic interests and what you love building or learning!'}
            </p>
          </section>

          {/* Skills They Can Teach */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                <Sparkles className="h-5 w-5 text-indigo-600" />
                Skills They Can Teach ({teachingSkills.length})
              </h2>
              {isViewingOwn && (
                <Link
                  to="/skills/add"
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  + Add Skill
                </Link>
              )}
            </div>

            {teachingSkills.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">No published teaching skills yet.</p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {teachingSkills.map((skill) => (
                  <Link
                    key={skill.id}
                    to={`/skills/${skill.id}`}
                    className="rounded-xl border border-slate-200 p-4 transition hover:border-indigo-300 hover:bg-indigo-50/30"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="indigo">{skill.category?.name ?? 'Skill'}</Badge>
                      <Badge variant="emerald">{skill.exchange_type}</Badge>
                    </div>
                    <h3 className="mt-2 font-semibold text-slate-900">{skill.title}</h3>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-500">{skill.description}</p>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Skills They Want to Learn */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
              <BookOpen className="h-5 w-5 text-blue-600" />
              Skills Wanted to Learn
            </h2>

            {isViewingOwn && (
              <form onSubmit={handleAddInterest} className="mt-4 flex flex-wrap gap-2">
                <input
                  type="text"
                  value={newInterestName}
                  onChange={(e) => setNewInterestName(e.target.value)}
                  placeholder="e.g., Public Speaking or Figma"
                  className="min-w-44 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
                <select
                  value={newInterestCategory}
                  onChange={(e) => setNewInterestCategory(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  <option value="">Any Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <select
                  value={newInterestTarget}
                  onChange={(e) => setNewInterestTarget(e.target.value as SkillLevel)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  {SKILL_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      Target: {lvl}
                    </option>
                  ))}
                </select>
                <Button type="submit" size="sm" loading={addingInterest}>
                  Add
                </Button>
              </form>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              {learningInterests.length === 0 ? (
                <p className="text-sm text-slate-500">No learning interests listed yet.</p>
              ) : (
                learningInterests.map((item) => (
                  <span
                    key={item.id}
                    className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-semibold text-blue-800"
                  >
                    <span>
                      {item.skill_name} ({item.proficiency_target})
                    </span>
                    {isViewingOwn && (
                      <button
                        type="button"
                        onClick={() => handleRemoveInterest(item.id)}
                        aria-label={`Remove ${item.skill_name}`}
                        className="text-blue-500 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </span>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Right Sidebar: Connections & Recent Activity */}
        <div className="space-y-6">
          {isViewingOwn && (
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-slate-900">
                  Connections ({connections.length})
                </h2>
                <Link
                  to="/connections"
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  View all
                </Link>
              </div>
              {connections.length === 0 ? (
                <p className="mt-3 text-xs text-slate-500">
                  Accept or send a learning request to build your first peer connection.
                </p>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {connections.slice(0, 4).map((conn) => (
                    <div key={conn.id} className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Avatar
                          src={conn.other_profile?.avatar_url}
                          name={conn.other_profile?.full_name || 'Student'}
                          size="xs"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-900">
                            {conn.other_profile?.full_name || 'Student'}
                          </p>
                          <p className="truncate text-[11px] text-slate-500">
                            {conn.skill?.title || 'Skill Swap'}
                          </p>
                        </div>
                      </div>
                      {conn.conversation_id && (
                        <Link
                          to={`/messages/${conn.conversation_id}`}
                          className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                        >
                          Chat
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <h2 className="font-display text-base font-bold text-slate-900">
              Recent Campus Activity
            </h2>
            {recentActivity.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">No community posts yet.</p>
            ) : (
              <div className="mt-3 space-y-3">
                {recentActivity.slice(0, 4).map((post) => (
                  <Link
                    key={post.id}
                    to="/community"
                    className="block rounded-xl bg-slate-50 p-3 transition hover:bg-indigo-50/40"
                  >
                    <Badge variant="indigo" className="text-[10px]">
                      {post.post_type}
                    </Badge>
                    <p className="mt-1.5 line-clamp-2 text-xs text-slate-700">{post.content}</p>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {activeProfile && (
        <ReportModal
          open={reportOpen}
          entityType="profile"
          entityId={activeProfile.id}
          entityLabel={activeProfile.full_name}
          onClose={() => setReportOpen(false)}
        />
      )}
    </div>
  )
}
