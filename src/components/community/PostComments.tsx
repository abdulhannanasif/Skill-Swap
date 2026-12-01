import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Edit3, Reply, Send, Trash2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import {
  addComment,
  deleteComment,
  getComments,
  updateComment,
} from '../../services/communityService'
import type { EntityId, PostComment } from '../../types/database'
import { formatRelativeTime, getErrorMessage, sameId } from '../../utils/format'
import { Avatar } from '../common/Avatar'
import { Button } from '../common/Button'

interface PostCommentsProps {
  postId: EntityId
  onCountChanged: () => void
}

export function PostComments({ postId, onCountChanged }: PostCommentsProps) {
  const { user, profile, isAuthenticated } = useAuth()
  const toast = useToast()
  const queryClient = useQueryClient()

  const [newComment, setNewComment] = useState('')
  const [replyTo, setReplyTo] = useState<PostComment | null>(null)
  const [editingId, setEditingId] = useState<EntityId | null>(null)
  const [editDraft, setEditDraft] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const { data: comments = [], isLoading } = useQuery({
    queryKey: ['post-comments', postId],
    queryFn: () => getComments(postId),
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!user || !profile || !newComment.trim()) return

    setSubmitting(true)
    try {
      await addComment({
        postId,
        userId: user.id,
        profileId: profile.id,
        content: newComment,
        parentCommentId: replyTo?.id ?? null,
      })
      setNewComment('')
      setReplyTo(null)
      queryClient.invalidateQueries({ queryKey: ['post-comments', postId] })
      onCountChanged()
    } catch (err) {
      toast.error('Could not post comment', getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleSaveEdit(commentId: EntityId) {
    if (!editDraft.trim()) return
    try {
      await updateComment(commentId, editDraft)
      setEditingId(null)
      queryClient.invalidateQueries({ queryKey: ['post-comments', postId] })
      toast.success('Comment updated')
    } catch (err) {
      toast.error('Failed to update comment', getErrorMessage(err))
    }
  }

  async function handleDelete(commentId: EntityId) {
    try {
      await deleteComment(commentId)
      queryClient.invalidateQueries({ queryKey: ['post-comments', postId] })
      onCountChanged()
      toast.info('Comment deleted')
    } catch (err) {
      toast.error('Failed to delete comment', getErrorMessage(err))
    }
  }

  const rootComments = comments.filter((c) => !c.parent_comment_id)
  const repliesByParent = new Map<string, PostComment[]>()
  for (const c of comments) {
    if (c.parent_comment_id != null) {
      const parentKey = String(c.parent_comment_id)
      const list = repliesByParent.get(parentKey) ?? []
      list.push(c)
      repliesByParent.set(parentKey, list)
    }
  }

  function renderComment(comment: PostComment, isReply = false) {
    const isOwner = user?.id === comment.user_id
    const authorName = comment.profile?.full_name || 'Student'

    return (
      <div key={comment.id} className={isReply ? 'ml-9 mt-2 border-l-2 border-slate-200 pl-3' : ''}>
        <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3">
          <Avatar src={comment.profile?.avatar_url} name={authorName} size="xs" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Link
                  to={comment.profile?.id ? `/students/${comment.profile.id}` : '#'}
                  className="text-xs font-bold text-slate-900 hover:text-indigo-600"
                >
                  {authorName}
                </Link>
                <span className="text-[11px] text-slate-400">
                  {formatRelativeTime(comment.created_at)}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {isAuthenticated && !isReply && (
                  <button
                    type="button"
                    onClick={() => setReplyTo(comment)}
                    className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-indigo-600"
                  >
                    <Reply className="h-3 w-3" />
                    Reply
                  </button>
                )}
                {isOwner && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(comment.id)
                        setEditDraft(comment.content)
                      }}
                      aria-label="Edit comment"
                      className="cursor-pointer p-0.5 text-slate-400 hover:text-indigo-600"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(comment.id)}
                      aria-label="Delete comment"
                      className="cursor-pointer p-0.5 text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {sameId(editingId, comment.id) ? (
              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  value={editDraft}
                  onChange={(e) => setEditDraft(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs"
                />
                <Button size="sm" onClick={() => handleSaveEdit(comment.id)}>
                  Save
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                  Cancel
                </Button>
              </div>
            ) : (
              <p className="mt-1 text-xs leading-relaxed text-slate-700">{comment.content}</p>
            )}
          </div>
        </div>

        {(repliesByParent.get(String(comment.id)) ?? []).map((reply) => renderComment(reply, true))}
      </div>
    )
  }

  return (
    <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
      {isLoading ? (
        <p className="text-xs text-slate-400">Loading comments...</p>
      ) : rootComments.length === 0 ? (
        <p className="text-xs text-slate-400">No comments yet. Start the discussion!</p>
      ) : (
        <div className="space-y-2.5">{rootComments.map((c) => renderComment(c))}</div>
      )}

      {isAuthenticated ? (
        <form onSubmit={handleSubmit} className="space-y-2 pt-1">
          {replyTo && (
            <div className="flex items-center justify-between rounded-lg bg-indigo-50 px-3 py-1 text-xs text-indigo-700">
              <span>Replying to {replyTo.profile?.full_name || 'comment'}</span>
              <button
                type="button"
                onClick={() => setReplyTo(null)}
                className="font-semibold hover:underline"
              >
                Cancel
              </button>
            </div>
          )}
          <div className="flex gap-2">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder={replyTo ? 'Write a reply...' : 'Write a comment...'}
              className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-none"
            />
            <Button type="submit" size="sm" disabled={!newComment.trim()} loading={submitting}>
              <Send className="h-3.5 w-3.5" />
            </Button>
          </div>
        </form>
      ) : (
        <p className="text-xs text-slate-500">
          <Link to="/login" className="font-semibold text-indigo-600 hover:underline">
            Log in
          </Link>{' '}
          to join the discussion.
        </p>
      )}
    </div>
  )
}
