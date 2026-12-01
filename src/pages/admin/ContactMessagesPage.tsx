import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { CheckCircle2, MailOpen, X } from 'lucide-react'
import { useToast } from '../../context/ToastContext'
import { getAllContactMessages, updateContactMessageStatus } from '../../services/adminService'
import type { ContactMessage, ContactStatus, EntityId } from '../../types/database'
import { formatDate, getErrorMessage, sameId } from '../../utils/format'
import { Badge, statusBadgeVariant } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { ErrorBanner } from '../../components/common/Feedback'

export function ContactMessagesPage() {
  const toast = useToast()
  const queryClient = useQueryClient()
  const [statusFilter, setStatusFilter] = useState('')
  const [selected, setSelected] = useState<ContactMessage | null>(null)

  const { data: messages = [], isLoading, error, refetch } = useQuery({
    queryKey: ['admin-contact-messages', statusFilter],
    queryFn: () => getAllContactMessages(statusFilter),
  })

  async function handleStatus(id: EntityId, status: ContactStatus) {
    try {
      await updateContactMessageStatus(id, status)
      queryClient.invalidateQueries({ queryKey: ['admin-contact-messages'] })
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] })
      if (sameId(selected?.id, id) && selected) {
        setSelected({ ...selected, status })
      }
      toast.success(`Message marked as ${status}`)
    } catch (err) {
      toast.error('Failed to update message', getErrorMessage(err))
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-slate-900">Contact Messages</h2>
          <p className="mt-1 text-sm text-slate-500">
            Inquiries submitted through the public Contact Us page.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold"
        >
          <option value="">All Messages</option>
          <option value="open">Open</option>
          <option value="in_review">In Review</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      {error ? (
        <ErrorBanner message={getErrorMessage(error)} onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-slate-200" />
      ) : messages.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No contact messages found.
        </p>
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={statusBadgeVariant(msg.status)}>{msg.status}</Badge>
                  <h3 className="text-sm font-bold text-slate-900">{msg.subject}</h3>
                  <span className="text-xs text-slate-400">{formatDate(msg.created_at)}</span>
                </div>
                <p className="text-xs font-medium text-slate-600">
                  From: {msg.name} ({msg.email})
                </p>
                <p className="line-clamp-2 text-xs text-slate-500">{msg.message}</p>
              </div>

              <div className="flex shrink-0 gap-2">
                <Button size="sm" variant="outline" onClick={() => setSelected(msg)}>
                  <MailOpen className="h-3.5 w-3.5" />
                  Open
                </Button>
                {msg.status !== 'resolved' && (
                  <Button size="sm" onClick={() => handleStatus(msg.id, 'resolved')}>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Resolve
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <Badge variant={statusBadgeVariant(selected.status)}>{selected.status}</Badge>
                <h3 className="mt-2 font-display text-lg font-bold text-slate-900">
                  {selected.subject}
                </h3>
                <p className="text-xs text-slate-500">
                  {selected.name} &lt;{selected.email}&gt; &middot; {formatDate(selected.created_at)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm whitespace-pre-line text-slate-700">
              {selected.message}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              {selected.status === 'open' && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleStatus(selected.id, 'in_review')}
                >
                  Mark In Review
                </Button>
              )}
              {selected.status !== 'resolved' && (
                <Button size="sm" onClick={() => handleStatus(selected.id, 'resolved')}>
                  Mark Resolved
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
