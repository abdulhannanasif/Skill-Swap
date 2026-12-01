import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Trash2 } from 'lucide-react'
import { useToast } from '../../context/ToastContext'
import {
  adminDeleteComment,
  adminDeletePost,
  getAllCommentsAdmin,
  getAllPostsAdmin,
} from '../../services/adminService'
import type { EntityId } from '../../types/database'
import { formatRelativeTime, getErrorMessage } from '../../utils/format'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { ErrorBanner } from '../../components/common/Feedback'

export function ManageCommunityPage() {
  const toast = useToast()
  const queryClient = useQueryClient()
  const [tab, setTab] = useState<'posts' | 'comments'>('posts')
  const [deleteTarget, setDeleteTarget] = useState<{
    type: 'post' | 'comment'
    id: EntityId
    preview: string
  } | null>(null)
  const [busy, setBusy] = useState(false)

  const { data: posts = [], isLoading: loadingPosts, error: errPosts } = useQuery({
    queryKey: ['admin-posts'],
    queryFn: getAllPostsAdmin,
  })

  const { data: comments = [], isLoading: loadingComments, error: errComments } = useQuery({
    queryKey: ['admin-comments'],
    queryFn: getAllCommentsAdmin,
  })

  async function handleConfirmDelete() {
    if (!deleteTarget) return
    setBusy(true)
    try {
      if (deleteTarget.type === 'post') {
        await adminDeletePost(deleteTarget.id)
        queryClient.invalidateQueries({ queryKey: ['admin-posts'] })
      } else {
        await adminDeleteComment(deleteTarget.id)
        queryClient.invalidateQueries({ queryKey: ['admin-comments'] })
      }
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] })
      toast.info(`${deleteTarget.type === 'post' ? 'Post' : 'Comment'} removed`)
      setDeleteTarget(null)
    } catch (err) {
      toast.error('Deletion failed', getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-slate-900">
          Community Moderation
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Review and remove inappropriate Campus Community posts and comments.
        </p>
      </div>

      <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1">
        <button
          type="button"
          onClick={() => setTab('posts')}
          className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold ${
            tab === 'posts' ? 'bg-indigo-600 text-white' : 'text-slate-600'
          }`}
        >
          Posts ({posts.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('comments')}
          className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold ${
            tab === 'comments' ? 'bg-indigo-600 text-white' : 'text-slate-600'
          }`}
        >
          Comments ({comments.length})
        </button>
      </div>

      {tab === 'posts' ? (
        errPosts ? (
          <ErrorBanner message={getErrorMessage(errPosts)} />
        ) : (
          <div className="space-y-3">
            {loadingPosts ? (
              <div className="h-24 animate-pulse rounded-2xl bg-slate-200" />
            ) : (
              posts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {p.profile?.full_name || 'Student'}
                      </span>
                      <Badge variant="indigo">{p.post_type}</Badge>
                      <span className="text-xs text-slate-400">
                        {formatRelativeTime(p.created_at)}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-700">{p.content}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setDeleteTarget({ type: 'post', id: p.id, preview: p.content.slice(0, 60) })
                    }
                    className="shrink-0 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </Button>
                </div>
              ))
            )}
          </div>
        )
      ) : errComments ? (
        <ErrorBanner message={getErrorMessage(errComments)} />
      ) : (
        <div className="space-y-3">
          {loadingComments ? (
            <div className="h-24 animate-pulse rounded-2xl bg-slate-200" />
          ) : (
            comments.map((c) => (
              <div
                key={c.id}
                className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900">
                      {c.profile?.full_name || 'Student'}
                    </span>
                    <span className="text-xs text-slate-400">
                      {formatRelativeTime(c.created_at)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-slate-700">{c.content}</p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setDeleteTarget({ type: 'comment', id: c.id, preview: c.content.slice(0, 60) })
                  }
                  className="shrink-0 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </Button>
              </div>
            ))
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Remove ${deleteTarget?.type ?? 'content'}`}
        description={`Are you sure you want to remove "${deleteTarget?.preview ?? ''}..."?`}
        confirmLabel="Remove Content"
        loading={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
