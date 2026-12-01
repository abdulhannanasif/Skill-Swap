import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowRight,
  Award,
  BookOpen,
  Clock,
  Compass,
  Heart,
  MessageCircle,
  Network,
  Repeat,
  Share2,
  Sparkles,
  UserPlus,
  Users,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { isSupabaseConfigured } from '../../lib/supabase'
import { getRecentPosts } from '../../services/communityService'
import { getCategories, getFeaturedSkills } from '../../services/skillsService'
import { formatRelativeTime } from '../../utils/format'
import { Avatar } from '../../components/common/Avatar'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { CategoryIcon } from '../../components/common/CategoryIcon'
import { CardSkeleton, EmptyState } from '../../components/common/Feedback'
import { SkillCard } from '../../components/skills/SkillCard'

const BENEFITS = [
  {
    title: 'Learn from Fellow Students',
    description:
      'Get relatable explanations from peers who recently mastered the exact same courses and tools.',
    icon: BookOpen,
  },
  {
    title: 'Teach Your Skills',
    description:
      'Reinforce your own expertise, gain mentoring confidence, and build a verified campus portfolio.',
    icon: Award,
  },
  {
    title: 'Build Your Network',
    description:
      'Meet motivated students across engineering, design, business, and humanities departments.',
    icon: Network,
  },
  {
    title: 'Discover New Opportunities',
    description:
      'Find hackathon teammates, startup co-founders, and study partners through shared learning.',
    icon: Compass,
  },
  {
    title: 'Learn at Your Own Pace',
    description:
      'Coordinate flexible 1-on-1 or small group sessions online or on campus around class schedules.',
    icon: Clock,
  },
  {
    title: 'Share Knowledge',
    description:
      'Publish notes, projects, and reflections in the Campus Community to help hundreds of classmates.',
    icon: Share2,
  },
]

export function HomePage() {
  const { user, isAuthenticated } = useAuth()

  const { data: categories = [], isLoading: categoriesLoading } = useQuery({
    queryKey: ['skill-categories'],
    queryFn: getCategories,
    enabled: isSupabaseConfigured,
  })

  const { data: featuredSkills = [], isLoading: skillsLoading } = useQuery({
    queryKey: ['featured-skills'],
    queryFn: () => getFeaturedSkills(6),
    enabled: isSupabaseConfigured,
  })

  const { data: recentPosts = [], isLoading: postsLoading } = useQuery({
    queryKey: ['recent-posts-preview', user?.id],
    queryFn: () => getRecentPosts(3, user?.id),
    enabled: isSupabaseConfigured,
  })

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-b from-indigo-50/70 via-white to-slate-50">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-cyan-500" />
              Peer-to-Peer University Learning Marketplace
            </div>

            <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
              Learn from Others.{' '}
              <span className="bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
                Teach What You Know.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Connect with fellow students, exchange skills, discover new interests, and grow
              together. Your next learning partner is just a connection away.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link to="/explore">
                <Button size="lg" className="gap-2">
                  Explore Skills
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to={isAuthenticated ? '/skills/add' : '/signup'}>
                <Button size="lg" variant="outline">
                  Teach a Skill
                </Button>
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-6 border-t border-slate-200/80 pt-6 text-sm text-slate-600">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
                  <Repeat className="h-4 w-4" />
                </span>
                <span>Free &amp; Skill-Exchange</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                  <MessageCircle className="h-4 w-4" />
                </span>
                <span>Realtime Peer Chat</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-100 text-cyan-600">
                  <Users className="h-4 w-4" />
                </span>
                <span>Campus Community</span>
              </div>
            </div>
          </div>

          {/* Visual Illustration / Interactive Preview Card */}
          <div className="relative lg:col-span-6">
            <div className="relative mx-auto max-w-lg rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xl shadow-indigo-950/5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="h-3 w-3 rounded-full bg-emerald-400" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Live Campus Skill Match
                  </span>
                </div>
                <Badge variant="indigo">1-on-1 &amp; Group</Badge>
              </div>

              <div className="mt-5 space-y-4">
                {/* Teacher card */}
                <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar src="/avatars/demo-1.svg" name="Ahmed Hassan" size="md" />
                      <div>
                        <p className="text-sm font-bold text-slate-900">Ahmed • CS Junior</p>
                        <p className="text-xs text-slate-500">Teaches Python Programming</p>
                      </div>
                    </div>
                    <Badge variant="emerald">Available</Badge>
                  </div>
                </div>

                {/* Exchange indicator */}
                <div className="flex items-center justify-center gap-2 text-xs font-semibold text-indigo-600">
                  <span className="h-px flex-1 bg-slate-200" />
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 ring-1 ring-indigo-200">
                    <Repeat className="h-3.5 w-3.5" />
                    Connected for Skill Exchange
                  </span>
                  <span className="h-px flex-1 bg-slate-200" />
                </div>

                {/* Learner card */}
                <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar src="/avatars/demo-2.svg" name="Sara Naveed" size="md" />
                      <div>
                        <p className="text-sm font-bold text-slate-900">Sara • Design Sophomore</p>
                        <p className="text-xs text-slate-500">Learning Python • Teaches Figma UI/UX</p>
                      </div>
                    </div>
                    <Badge variant="cyan">Session Scheduled</Badge>
                  </div>
                </div>

                {/* Mini chat snippet */}
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-3.5">
                  <p className="text-xs text-slate-500">Private Realtime Chat</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    &ldquo;Hey Sara! Let&rsquo;s meet Thursday at 4 PM in the CS Innovation Lab or
                    on Zoom to build your first Python script.&rdquo;
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="indigo">How It Works</Badge>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Start learning and teaching in three simple steps
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Every student can be both a teacher and a learner across any university department.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            {
              step: '01',
              title: 'Create Your Profile',
              description:
                'Join the campus community and showcase your skills and interests.',
              icon: UserPlus,
              color: 'bg-indigo-50 text-indigo-600',
            },
            {
              step: '02',
              title: 'Teach or Learn',
              description:
                'Share what you know or discover new skills from other students.',
              icon: Sparkles,
              color: 'bg-blue-50 text-blue-600',
            },
            {
              step: '03',
              title: 'Connect and Grow',
              description: 'Connect, chat, collaborate and learn together.',
              icon: Users,
              color: 'bg-cyan-50 text-cyan-600',
            },
          ].map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.step}
                className="relative rounded-2xl border border-slate-200/80 bg-white p-7 shadow-xs transition hover:border-indigo-200 hover:shadow-md"
              >
                <span className="absolute top-6 right-6 font-display text-3xl font-extrabold text-slate-100">
                  {item.step}
                </span>
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${item.color}`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 font-display text-xl font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Popular Skill Categories */}
      <section className="border-y border-slate-200/70 bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge variant="blue">Explore by Topic</Badge>
              <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-900">
                Popular Skill Categories
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Click any category to browse peer-led sessions and skill exchanges.
              </p>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View all skills
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {categoriesLoading ? (
            <div className="mt-10 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-100" />
              ))}
            </div>
          ) : categories.length > 0 ? (
            <div className="mt-10 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/explore?category=${cat.id}`}
                  className="group flex items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 transition hover:border-indigo-300 hover:bg-white hover:shadow-sm"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
                    <CategoryIcon name={cat.icon} className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-slate-900 group-hover:text-indigo-600">
                      {cat.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-500">{cat.description}</p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-8">
              <EmptyState
                icon={<Compass className="h-6 w-6" />}
                title="Categories load from Supabase"
                description="Run the SQL migrations and seed.sql to populate all 12 campus skill categories."
              />
            </div>
          )}
        </div>
      </section>

      {/* Featured Skills */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge variant="cyan">Live Marketplace</Badge>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-900">
              Featured Campus Skills
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Real published skills shared by university students across campuses.
            </p>
          </div>
          <Link to="/explore">
            <Button variant="outline" size="sm">
              Browse All Skills
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="mt-10">
          {skillsLoading ? (
            <CardSkeleton count={6} />
          ) : featuredSkills.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredSkills.map((skill) => (
                <SkillCard key={skill.id} skill={skill} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Sparkles className="h-6 w-6" />}
              title="No published skills yet"
              description="Once Supabase is connected and seeded, published student skills appear right here."
              action={
                <Link to={isAuthenticated ? '/skills/add' : '/signup'}>
                  <Button>Publish First Skill</Button>
                </Link>
              }
            />
          )}
        </div>
      </section>

      {/* Why SkillSwap Campus? */}
      <section className="border-y border-slate-200/70 bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="indigo">Why SkillSwap Campus?</Badge>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-900">
              Designed for modern student collaboration
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {BENEFITS.map((benefit) => {
              const Icon = benefit.icon
              return (
                <div
                  key={benefit.title}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-6 transition hover:bg-white hover:shadow-sm"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
                    {benefit.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {benefit.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Community Preview */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge variant="blue">Campus Community</Badge>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-900">
              Recent Stories &amp; Questions
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              See what students are building, asking, and learning together.
            </p>
          </div>
          <Link to="/community">
            <Button variant="outline" size="sm">
              View Community
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="mt-10">
          {postsLoading ? (
            <CardSkeleton count={3} />
          ) : recentPosts.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-3">
              {recentPosts.map((post) => (
                <article
                  key={post.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <Avatar
                          src={post.profile?.avatar_url}
                          name={post.profile?.full_name || 'Student'}
                          size="sm"
                        />
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            {post.profile?.full_name || 'Student'}
                          </p>
                          <p className="text-xs text-slate-500">
                            {post.profile?.university || 'Campus'}{' '}
                            &middot; {formatRelativeTime(post.created_at)}
                          </p>
                        </div>
                      </div>
                      <Badge variant="indigo">{post.post_type}</Badge>
                    </div>
                    <p className="mt-4 line-clamp-4 text-sm leading-relaxed text-slate-700">
                      {post.content}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs font-medium text-slate-500">
                    <div className="flex items-center gap-4">
                      <span className="inline-flex items-center gap-1.5">
                        <Heart className="h-4 w-4 text-rose-500" />
                        {post.like_count}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MessageCircle className="h-4 w-4 text-indigo-500" />
                        {post.comment_count}
                      </span>
                    </div>
                    <Link
                      to="/community"
                      className="font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      Open feed
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Users className="h-6 w-6" />}
              title="Community posts will appear here"
              description="Join Campus Community to share projects, questions, and peer learning milestones."
            />
          )}
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-blue-700 px-6 py-14 text-center text-white shadow-xl sm:px-12">
          <h2 className="mx-auto max-w-3xl font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Your Skills Can Help Someone. Someone Else&rsquo;s Skills Can Help You.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-indigo-100">
            Create your free student profile today, share what you know, and start collaborating
            with peers across campus.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3.5">
            <Link to={isAuthenticated ? '/dashboard' : '/signup'}>
              <Button
                size="lg"
                className="bg-white text-indigo-700 hover:bg-indigo-50"
              >
                {isAuthenticated ? 'Go to Dashboard' : 'Join SkillSwap'}
              </Button>
            </Link>
            <Link to="/explore">
              <Button
                size="lg"
                variant="outline"
                className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
              >
                Explore Skills
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
