import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowRight,
  Bell,
  BookOpen,
  Compass,
  Edit3,
  Inbox,
  MessageSquare,
  PlusCircle,
  Sparkles,
  Users,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useNotificationsList } from '../../hooks/useNotifications'
import { isSupabaseConfigured } from '../../lib/supabase'
import { getMyConversations } from '../../services/chatService'
import { getRecentPosts } from '../../services/communityService'
import { getLearningSkills } from '../../services/profileService'
import {
  getMyConnections,
  getReceivedRequests,
  getSentRequests,
} from '../../services/requestsService'
import { getFeaturedSkills, getMySkills } from '../../services/skillsService'
import { formatRelativeTime } from '../../utils/format'
import { Avatar } from '../../components/common/Avatar'
import { Badge, statusBadgeVariant } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'

export function DashboardPage() {
  const { user, profile } = useAuth()
  const userId = user?.id

  const { data: mySkills = [] } = useQuery({
    queryKey: ['my-skills', userId],
    queryFn: () => getMySkills(userId!),
    enabled: Boolean(userId) && isSupabaseConfigured,
  })

  const { data: learningInterests = [] } = useQuery({
    queryKey: ['learning-skills', userId],
    queryFn: () => getLearningSkills(userId!),
    enabled: Boolean(userId) && isSupabaseConfigured,
  })

  const { data: sentRequests = [] } = useQuery({
    queryKey: ['sent-requests', userId],
    queryFn: () => getSentRequests(userId!),
    enabled: Boolean(userId) && isSupabaseConfigured,
  })

  const { data: receivedRequests = [] } = useQuery({
    queryKey: ['received-requests', userId],
    queryFn: () => getReceivedRequests(userId!),
    enabled: Boolean(userId) && isSupabaseConfigured,
  })

  const { data: connections = [] } = useQuery({
    queryKey: ['my-connections', userId],
    queryFn: () => getMyConnections(userId!),
    enabled: Boolean(userId) && isSupabaseConfigured,
  })

  const { data: conversations = [] } = useQuery({
    queryKey: ['conversations', userId],
    queryFn: getMyConversations,
    enabled: Boolean(userId) && isSupabaseConfigured,
  })

  const { data: recommendedSkills = [] } = useQuery({
    queryKey: ['featured-skills'],
    queryFn: () => getFeaturedSkills(4),
    enabled: isSupabaseConfigured,
  })

  const { data: recentPosts = [] } = useQuery({
    queryKey: ['recent-posts-preview', userId],
    queryFn: () => getRecentPosts(3, userId),
    enabled: isSupabaseConfigured,
  })

  const { data: notifications = [] } = useNotificationsList(5)

  const pendingCount =
    receivedRequests.filter((r) => r.status === 'pending').length +
    sentRequests.filter((r) => r.status === 'pending').length
  const activeConnectionsCount = connections.filter((c) => c.status === 'active').length
  const unreadMessagesCount = conversations.reduce((sum, c) => sum + c.unread_count, 0)
  const skillsLearningCount =
    sentRequests.filter((r) => r.status === 'accepted' || r.status === 'completed').length +
    learningInterests.length

  const statCards = [
    {
      label: 'Skills Teaching',
      value: mySkills.length,
      icon: Sparkles,
      color: 'bg-indigo-50 text-indigo-600',
      to: '/my-skills',
    },
    {
      label: 'Skills Learning',
      value: skillsLearningCount,
      icon: BookOpen,
      color: 'bg-blue-50 text-blue-600',
      to: '/my-learning',
    },
    {
      label: 'Pending Requests',
      value: pendingCount,
      icon: Inbox,
      color: 'bg-amber-50 text-amber-600',
      to: '/requests',
    },
    {
      label: 'Active Connections',
      value: activeConnectionsCount,
      icon: Users,
      color: 'bg-emerald-50 text-emerald-600',
      to: '/connections',
    },
    {
      label: 'Unread Messages',
      value: unreadMessagesCount,
      icon: MessageSquare,
      color: 'bg-cyan-50 text-cyan-600',
      to: '/messages',
    },
  ]

  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'Student'

  return (
    <div className="space-y-8">
      {/* Welcome Banner + Quick Actions */}
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-blue-700 p-6 text-white shadow-md sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-cyan-200">
              {profile?.university || 'SkillSwap Campus'} &middot;{' '}
              {profile?.department || 'Student Hub'}
            </p>
            <h1 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
              Welcome back, {displayName}
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-indigo-100">
              Manage your teaching skills, track incoming requests, message connected peers, and
              share insights in the Campus Community.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link to="/skills/add">
              <Button size="sm" className="bg-white text-indigo-700 hover:bg-indigo-50">
                <PlusCircle className="h-4 w-4" />
                Add a Skill
              </Button>
            </Link>
            <Link to="/explore">
              <Button
                size="sm"
                variant="outline"
                className="border-white/35 bg-white/10 text-white hover:bg-white/20 hover:text-white"
              >
                <Compass className="h-4 w-4" />
                Explore Skills
              </Button>
            </Link>
            <Link to="/community">
              <Button
                size="sm"
                variant="outline"
                className="border-white/35 bg-white/10 text-white hover:bg-white/20 hover:text-white"
              >
                Create Post
              </Button>
            </Link>
            <Link to="/profile/edit">
              <Button
                size="sm"
                variant="outline"
                className="border-white/35 bg-white/10 text-white hover:bg-white/20 hover:text-white"
              >
                <Edit3 className="h-4 w-4" />
                Edit Profile
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 5 Statistics Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <Link
              key={card.label}
              to={card.to}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:border-indigo-200 hover:shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.color}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <ArrowRight className="h-4 w-4 text-slate-300" />
              </div>
              <p className="mt-4 font-display text-2xl font-extrabold text-slate-900">
                {card.value}
              </p>
              <p className="text-xs font-medium text-slate-500">{card.label}</p>
            </Link>
          )
        })}
      </section>

      {/* Main Dashboard Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {/* My Teaching Skills */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">My Teaching Skills</h2>
              <Link
                to="/my-skills"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Manage all
              </Link>
            </div>
            {mySkills.length === 0 ? (
              <div className="mt-4 rounded-xl bg-slate-50 p-4 text-xs text-slate-600">
                You haven&rsquo;t listed a teaching skill yet.{' '}
                <Link to="/skills/add" className="font-semibold text-indigo-600 underline">
                  Publish your first skill
                </Link>
                .
              </div>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {mySkills.slice(0, 4).map((skill) => (
                  <Link
                    key={skill.id}
                    to={`/skills/${skill.id}`}
                    className="rounded-xl border border-slate-200 p-4 transition hover:border-indigo-200"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant={statusBadgeVariant(skill.status)}>{skill.status}</Badge>
                      <span className="text-[11px] text-slate-400">{skill.exchange_type}</span>
                    </div>
                    <p className="mt-2 font-semibold text-slate-900">{skill.title}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {skill.skill_level} &middot; {skill.teaching_method}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* My Learning Requests */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Recent Learning Requests
              </h2>
              <Link
                to="/requests"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                View requests
              </Link>
            </div>
            {receivedRequests.length === 0 && sentRequests.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">
                No requests yet. Explore skills to request a mentor!
              </p>
            ) : (
              <div className="mt-4 space-y-2.5">
                {[...receivedRequests.slice(0, 2), ...sentRequests.slice(0, 2)].map((req) => {
                  const isIncoming = req.teacher_id === userId
                  const peer = isIncoming ? req.learner_profile : req.teacher_profile
                  return (
                    <Link
                      key={req.id}
                      to="/requests"
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 transition hover:bg-indigo-50/40"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <Avatar
                          src={peer?.avatar_url}
                          name={peer?.full_name || 'Student'}
                          size="xs"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-slate-900">
                            {isIncoming ? 'Incoming from ' : 'Sent to '}
                            {peer?.full_name || 'Student'}
                          </p>
                          <p className="truncate text-[11px] text-slate-500">
                            {req.skill?.title || 'Skill'}
                          </p>
                        </div>
                      </div>
                      <Badge variant={statusBadgeVariant(req.status)}>{req.status}</Badge>
                    </Link>
                  )
                })}
              </div>
            )}
          </section>

          {/* Recommended Skills */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">Recommended Skills</h2>
              <Link
                to="/explore"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Explore all
              </Link>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {recommendedSkills
                .filter((s) => s.user_id !== userId)
                .slice(0, 4)
                .map((skill) => (
                  <Link
                    key={skill.id}
                    to={`/skills/${skill.id}`}
                    className="rounded-xl border border-slate-200 p-4 transition hover:border-indigo-200"
                  >
                    <Badge variant="indigo">{skill.category?.name ?? 'Skill'}</Badge>
                    <p className="mt-2 font-semibold text-slate-900">{skill.title}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      by {skill.profile?.full_name} &middot; {skill.profile?.university}
                    </p>
                  </Link>
                ))}
            </div>
          </section>
        </div>

        {/* Right Column: Connections, Messages, Community, Notifications */}
        <div className="space-y-6 lg:col-span-4">
          {/* Recent Connections */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-slate-900">Recent Connections</h2>
              <Link to="/connections" className="text-xs font-semibold text-indigo-600">
                All
              </Link>
            </div>
            {connections.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">No active connections yet.</p>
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
                          {conn.skill?.title || 'Skill Exchange'}
                        </p>
                      </div>
                    </div>
                    {conn.conversation_id && (
                      <Link
                        to={`/messages/${conn.conversation_id}`}
                        className="text-xs font-semibold text-indigo-600"
                      >
                        Chat
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Recent Messages */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-slate-900">Recent Messages</h2>
              <Link to="/messages" className="text-xs font-semibold text-indigo-600">
                Open Chat
              </Link>
            </div>
            {conversations.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">No conversations yet.</p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {conversations.slice(0, 3).map((conv) => (
                  <Link
                    key={conv.id}
                    to={`/messages/${conv.id}`}
                    className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 p-2.5 hover:bg-indigo-50/40"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900">
                        {conv.other_full_name}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {conv.last_message_text || 'Start chatting...'}
                      </p>
                    </div>
                    {conv.unread_count > 0 && (
                      <Badge variant="indigo">{conv.unread_count}</Badge>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Recent Notifications */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 font-display text-base font-bold text-slate-900">
                <Bell className="h-4 w-4 text-indigo-600" />
                Notifications
              </h2>
              <Link to="/notifications" className="text-xs font-semibold text-indigo-600">
                View all
              </Link>
            </div>
            {notifications.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">No recent notifications.</p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {notifications.slice(0, 4).map((n) => (
                  <Link
                    key={n.id}
                    to={n.related_route || '/notifications'}
                    className="block rounded-xl bg-slate-50 p-2.5 text-xs hover:bg-indigo-50/40"
                  >
                    <p className="font-semibold text-slate-900">{n.title}</p>
                    <p className="line-clamp-1 text-slate-500">{n.message}</p>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Recent Community Posts */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-slate-900">
                Recent Community Posts
              </h2>
              <Link to="/community" className="text-xs font-semibold text-indigo-600">
                Feed
              </Link>
            </div>
            <div className="mt-3 space-y-2.5">
              {recentPosts.map((post) => (
                <Link
                  key={post.id}
                  to="/community"
                  className="block rounded-xl bg-slate-50 p-2.5 text-xs hover:bg-indigo-50/40"
                >
                  <p className="font-semibold text-slate-900">
                    {post.profile?.full_name} &middot;{' '}
                    <span className="font-normal text-slate-400">
                      {formatRelativeTime(post.created_at)}
                    </span>
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-slate-600">{post.content}</p>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
