import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Search, Send, Sparkles, TrendingUp, Users } from 'lucide-react'
import { z } from 'zod'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { useDebounce } from '../../hooks/useDebounce'
import { isSupabaseConfigured } from '../../lib/supabase'
import {
  createPost,
  getCommunityOverviewStats,
  getPosts,
} from '../../services/communityService'
import { getSuggestedStudents } from '../../services/profileService'
import { getFeaturedSkills } from '../../services/skillsService'
import { uploadImage } from '../../services/storageService'
import { POST_TYPES, type PostType } from '../../types/database'
import { getErrorMessage } from '../../utils/format'
import { postSchema } from '../../utils/validators'
import { Avatar } from '../../components/common/Avatar'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { CardSkeleton, EmptyState, ErrorBanner } from '../../components/common/Feedback'
import { ImageUploadField } from '../../components/common/ImageUploadField'
import { PostCard } from '../../components/community/PostCard'

type PostValues = z.infer<typeof postSchema>
const PAGE_SIZE = 10

export function CommunityPage() {
  const { user, profile, isAuthenticated } = useAuth()
  const toast = useToast()
  const queryClient = useQueryClient()

  const [searchInput, setSearchInput] = useState('')
  const [selectedType, setSelectedType] = useState<PostType | ''>('')
  const [page, setPage] = useState(1)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [formKey, setFormKey] = useState(0)

  const debouncedSearch = useDebounce(searchInput, 350)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PostValues>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      post_type: 'General',
      related_skill_id: '',
    },
  })

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['community-posts', debouncedSearch, selectedType, page, user?.id],
    queryFn: () =>
      getPosts({
        search: debouncedSearch,
        postType: selectedType,
        page,
        pageSize: PAGE_SIZE,
        currentUserId: user?.id,
      }),
    enabled: isSupabaseConfigured,
  })

  const { data: trendingSkills = [] } = useQuery({
    queryKey: ['featured-skills'],
    queryFn: () => getFeaturedSkills(6),
    enabled: isSupabaseConfigured,
  })

  const { data: suggestedStudents = [] } = useQuery({
    queryKey: ['suggested-students', user?.id],
    queryFn: () => getSuggestedStudents(user?.id, 4),
    enabled: isSupabaseConfigured,
  })

  const { data: stats } = useQuery({
    queryKey: ['community-stats'],
    queryFn: getCommunityOverviewStats,
    enabled: isSupabaseConfigured,
  })

  async function onCreatePost(values: PostValues) {
    if (!user || !profile) return

    try {
      let imageUrl = ''
      if (imageFile) {
        imageUrl = await uploadImage('community-images', user.id, imageFile)
      }

      await createPost({
        userId: user.id,
        profileId: profile.id,
        content: values.content,
        postType: values.post_type,
        imageUrl,
        relatedSkillId: values.related_skill_id || null,
      })

      reset({ content: '', post_type: 'General', related_skill_id: '' })
      setImageFile(null)
      setFormKey((k) => k + 1)
      setPage(1)
      queryClient.invalidateQueries({ queryKey: ['community-posts'] })
      queryClient.invalidateQueries({ queryKey: ['community-stats'] })
      toast.success('Post published to Campus Community!')
    } catch (err) {
      toast.error('Could not publish post', getErrorMessage(err))
    }
  }

  const posts = data?.posts ?? []
  const totalCount = data?.totalCount ?? 0
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Badge variant="indigo">Campus Community</Badge>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900">
          Student Knowledge &amp; Social Feed
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Share learning experiences, ask questions, showcase projects, and find study partners.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Main Feed */}
        <div className="space-y-6 lg:col-span-8">
          {/* Create Post Card (Authenticated) or Sign-in CTA (Public) */}
          {isAuthenticated ? (
            <form
              key={formKey}
              onSubmit={handleSubmit(onCreatePost)}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6"
            >
              <div className="flex items-start gap-3">
                <Avatar
                  src={profile?.avatar_url}
                  name={profile?.full_name || 'Student'}
                  size="md"
                />
                <div className="min-w-0 flex-1 space-y-3">
                  <textarea
                    rows={3}
                    {...register('content')}
                    placeholder="Share a skill insight, project update, question, or study partner request..."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                  />
                  {errors.content && (
                    <p className="text-xs text-rose-600">{errors.content.message}</p>
                  )}

                  <div className="grid gap-3 sm:grid-cols-2">
                    <select
                      aria-label="Post category"
                      {...register('post_type')}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
                    >
                      {POST_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>

                    <select
                      aria-label="Related skill"
                      {...register('related_skill_id')}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
                    >
                      <option value="">Link a related skill (optional)</option>
                      {trendingSkills.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <ImageUploadField
                    label="Attach Image (optional)"
                    onFileSelected={setImageFile}
                  />

                  <div className="flex justify-end pt-1">
                    <Button type="submit" loading={isSubmitting}>
                      <Send className="h-4 w-4" />
                      Publish Post
                    </Button>
                  </div>
                </div>
              </div>
            </form>
          ) : (
            <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Join the Campus Conversation
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  Log in or sign up to publish posts, like stories, and comment with fellow students.
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Link to="/login">
                  <Button size="sm" variant="outline">
                    Login
                  </Button>
                </Link>
                <Link to="/signup">
                  <Button size="sm">Join Campus</Button>
                </Link>
              </div>
            </div>
          )}

          {/* Feed Search & Category Filter */}
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value)
                  setPage(1)
                }}
                placeholder="Search community posts..."
                className="w-full rounded-xl border border-slate-200 py-2 pr-3.5 pl-10 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter posts by category"
              value={selectedType}
              onChange={(e) => {
                setSelectedType(e.target.value as PostType | '')
                setPage(1)
              }}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700"
            >
              <option value="">All Post Types</option>
              {POST_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* Posts Feed */}
          {error ? (
            <ErrorBanner message={getErrorMessage(error)} onRetry={() => refetch()} />
          ) : isLoading ? (
            <CardSkeleton count={3} />
          ) : posts.length === 0 ? (
            <EmptyState
              icon={<Users className="h-6 w-6" />}
              title="No community posts match your filter"
              description="Be the first to share a question, project, or learning experience!"
            />
          ) : (
            <div className="space-y-5">
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onMutated={() => queryClient.invalidateQueries({ queryKey: ['community-posts'] })}
                />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <span className="px-3 text-xs font-semibold text-slate-600">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          )}
        </div>

        {/* Optional Community Sidebar */}
        <aside className="space-y-6 lg:col-span-4">
          {stats && (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
                <Sparkles className="h-4 w-4 text-indigo-600" />
                Community Pulse
              </h2>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-indigo-50/60 p-3">
                  <p className="font-display text-lg font-extrabold text-indigo-700">
                    {stats.totalStudents}
                  </p>
                  <p className="text-[11px] text-slate-600">Students</p>
                </div>
                <div className="rounded-xl bg-blue-50/60 p-3">
                  <p className="font-display text-lg font-extrabold text-blue-700">
                    {stats.totalPosts}
                  </p>
                  <p className="text-[11px] text-slate-600">Posts</p>
                </div>
                <div className="rounded-xl bg-cyan-50/60 p-3">
                  <p className="font-display text-lg font-extrabold text-cyan-700">
                    {stats.totalComments}
                  </p>
                  <p className="text-[11px] text-slate-600">Replies</p>
                </div>
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
              <TrendingUp className="h-4 w-4 text-blue-600" />
              Trending Skills
            </h2>
            <div className="mt-3 space-y-2.5">
              {trendingSkills.slice(0, 5).map((skill) => (
                <Link
                  key={skill.id}
                  to={`/skills/${skill.id}`}
                  className="block rounded-xl border border-slate-100 p-3 transition hover:border-indigo-200 hover:bg-indigo-50/30"
                >
                  <p className="text-xs font-bold text-slate-900">{skill.title}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {skill.profile?.full_name} &middot; {skill.category?.name}
                  </p>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
              <Users className="h-4 w-4 text-emerald-600" />
              Suggested Students
            </h2>
            <div className="mt-3 space-y-3">
              {suggestedStudents.map((student) => (
                <Link
                  key={student.id}
                  to={`/students/${student.id}`}
                  className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-slate-50"
                >
                  <Avatar src={student.avatar_url} name={student.full_name} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-900">{student.full_name}</p>
                    <p className="truncate text-[11px] text-slate-500">
                      {student.department} &middot; {student.university}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
