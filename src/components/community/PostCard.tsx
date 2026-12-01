import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import {
  Edit3,
  Flag,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Share2,
  Trash2,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { deletePost, togglePostLike, updatePost } from '../../services/communityService'
import { POST_TYPES, type Post, type PostType } from '../../types/database'
import { cn } from '../../lib/cn'
import { formatRelativeTime, getErrorMessage } from '../../utils/format'
import { Avatar } from '../common/Avatar'
import { Badge } from '../common/Badge'
import { Button } from '../common/Button'
import { ConfirmDialog } from '../common/ConfirmDialog'
import { ReportModal } from '../common/ReportModal'
import { PostComments } from './PostComments'

export function PostCard({
  post,
  onMutated,
}: {
  post: Post
  onMutated: () => void
}) {
  const { user, isAuthenticated } = useAuth()
  const toast = useToast()
  const queryClient = useQueryClient()

  const [showComments, setShowComments] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editContent, setEditContent] = useState(post.content)
  const [editType, setEditType] = useState<PostType>(post.post_type)
  const [savingEdit, setSavingEdit] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [liking, setLiking] = useState(false)

  const isOwner = Boolean(user?.id && post.user_id === user.id)
  const authorName = post.profile?.full_name || 'Campus Student'

  async function handleLike() {
    if (!isAuthenticated || !user) {
      toast.info('Sign in to like posts', 'Create a free student account to interact.')
      return
    }
    if (liking) return
    setLiking(true)
    try {
      await togglePostLike(post.id, user.id, post.liked_by_me)
      onMutated()
    } catch (err) {
      toast.error('Could not update like', getErrorMessage(err))
    } finally {
      setLiking(false)
    }
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault()
    if (!editContent.trim()) return
    setSavingEdit(true)
    try {
      await updatePost(post.id, {
        content: editContent,
        post_type: editType,
        related_skill_id: post.related_skill_id,
      })
      setEditing(false)
      onMutated()
      toast.success('Post updated')
    } catch (err) {
      toast.error('Failed to update post', getErrorMessage(err))
    } finally {
      setSavingEdit(false)
    }
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      await deletePost(post.id)
      setConfirmDelete(false)
      onMutated()
      toast.info('Post deleted')
    } catch (err) {
      toast.error('Failed to delete post', getErrorMessage(err))
    } finally {
      setDeleting(false)
    }
  }

  async function handleShare() {
    const shareUrl = `${window.location.origin}/community?post=${post.id}`
    try {
      await navigator.clipboard.writeText(shareUrl)
      toast.success('Post link copied!')
    } catch {
      toast.info('Share link', shareUrl)
    }
  }

  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar src={post.profile?.avatar_url} name={authorName} size="md" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={post.profile?.id ? `/students/${post.profile.id}` : '#'}
                className="text-sm font-bold text-slate-900 hover:text-indigo-600"
              >
                {authorName}
              </Link>
              <Badge variant="indigo">{post.post_type}</Badge>
            </div>
            <p className="text-xs text-slate-500">
              {post.profile?.department ? `${post.profile.department} · ` : ''}
              {post.profile?.university || 'Campus'} &middot;{' '}
              {formatRelativeTime(post.created_at)}
            </p>
          </div>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((p) => !p)}
            aria-label="Post options"
            className="cursor-pointer rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <MoreHorizontal className="h-5 w-5" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 z-20 mt-1 w-40 rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg">
              {isOwner && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(true)
                      setMenuOpen(false)
                    }}
                    className="flex w-full cursor-pointer items-center gap-2 px-3.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit Post
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmDelete(true)
                      setMenuOpen(false)
                    }}
                    className="flex w-full cursor-pointer items-center gap-2 px-3.5 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete Post
                  </button>
                </>
              )}
              {isAuthenticated && !isOwner && (
                <button
                  type="button"
                  onClick={() => {
                    setReportOpen(true)
                    setMenuOpen(false)
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 px-3.5 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50"
                >
                  <Flag className="h-3.5 w-3.5" />
                  Report Post
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  handleShare()
                  setMenuOpen(false)
                }}
                className="flex w-full cursor-pointer items-center gap-2 px-3.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Share2 className="h-3.5 w-3.5" />
                Copy Link
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Body */}
      {editing ? (
        <form onSubmit={handleSaveEdit} className="mt-4 space-y-3">
          <select
            value={editType}
            onChange={(e) => setEditType(e.target.value as PostType)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium"
          >
            {POST_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <textarea
            rows={3}
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={savingEdit}>
              Save Changes
            </Button>
          </div>
        </form>
      ) : (
        <>
          <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-800">
            {post.content}
          </p>

          {post.related_skill && (
            <div className="mt-3">
              <Link
                to={`/skills/${post.related_skill.id}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
              >
                Related Skill: {post.related_skill.title}
              </Link>
            </div>
          )}

          {post.image_url && (
            <div className="mt-4 overflow-hidden rounded-2xl border border-slate-100">
              <img
                src={post.image_url}
                alt="Community post attachment"
                loading="lazy"
                className="max-h-96 w-full object-cover"
              />
            </div>
          )}
        </>
      )}

      {/* Action Bar */}
      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3">
        <div className="flex items-center gap-2 sm:gap-4">
          <button
            type="button"
            onClick={handleLike}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition',
              post.liked_by_me
                ? 'bg-rose-50 text-rose-600'
                : 'text-slate-600 hover:bg-slate-100'
            )}
          >
            <Heart className={cn('h-4 w-4', post.liked_by_me && 'fill-rose-500 text-rose-500')} />
            <span>{post.like_count}</span>
            <span className="hidden sm:inline">Like{post.like_count === 1 ? '' : 's'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowComments((p) => !p)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
          >
            <MessageCircle className="h-4 w-4 text-indigo-500" />
            <span>{post.comment_count}</span>
            <span className="hidden sm:inline">Comment{post.comment_count === 1 ? '' : 's'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
        >
          <Share2 className="h-4 w-4" />
          <span className="hidden sm:inline">Share</span>
        </button>
      </div>

      {showComments && (
        <PostComments
          postId={post.id}
          onCountChanged={() => {
            queryClient.invalidateQueries({ queryKey: ['community-posts'] })
          }}
        />
      )}

      <ConfirmDialog
        open={confirmDelete}
        title="Delete Post"
        description="Are you sure you want to delete this community post and its comments?"
        confirmLabel="Delete Post"
        loading={deleting}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
      />

      <ReportModal
        open={reportOpen}
        entityType="post"
        entityId={post.id}
        entityLabel={`Post by ${authorName}`}
        onClose={() => setReportOpen(false)}
      />
    </article>
  )
}
