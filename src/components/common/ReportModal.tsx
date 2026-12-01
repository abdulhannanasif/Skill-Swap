import { useState } from 'react'
import { Flag, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { submitReport } from '../../services/contactAndReportsService'
import type { EntityId, ReportEntityType } from '../../types/database'
import { getErrorMessage } from '../../utils/format'
import { Button } from './Button'

interface ReportModalProps {
  open: boolean
  entityType: ReportEntityType
  entityId: EntityId
  entityLabel?: string
  onClose: () => void
}

const REASONS = [
  'Spam or misleading content',
  'Harassment or disrespectful behavior',
  'Inappropriate or unsafe listing',
  'Fake student profile / impersonation',
  'Other policy violation',
]

export function ReportModal({
  open,
  entityType,
  entityId,
  entityLabel,
  onClose,
}: ReportModalProps) {
  const { user } = useAuth()
  const toast = useToast()
  const [reason, setReason] = useState(REASONS[0])
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!open) return null

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!user) {
      toast.error('Please log in to submit a report')
      return
    }

    setSubmitting(true)
    try {
      await submitReport({
        reporterId: user.id,
        entityType,
        entityId,
        reason,
        description,
      })
      toast.success('Report submitted', 'Our campus moderation team will review it shortly.')
      setDescription('')
      onClose()
    } catch (err) {
      toast.error('Could not submit report', getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <Flag className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-base font-bold text-slate-900">Report {entityType}</h3>
              {entityLabel && <p className="text-xs text-slate-500">{entityLabel}</p>}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Reason
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            >
              {REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Additional details (optional)
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Share any context that helps moderators review this..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" loading={submitting}>
              Submit Report
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
