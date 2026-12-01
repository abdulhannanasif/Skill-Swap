import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, X } from 'lucide-react'
import { useToast } from '../../context/ToastContext'
import { getAllReports, updateReportStatus } from '../../services/adminService'
import type { EntityId, ReportStatus } from '../../types/database'
import { formatDate, getErrorMessage } from '../../utils/format'
import { Badge, statusBadgeVariant } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { ErrorBanner } from '../../components/common/Feedback'

export function ManageReportsPage() {
  const toast = useToast()
  const queryClient = useQueryClient()
  const [statusFilter, setStatusFilter] = useState('')

  const { data: reports = [], isLoading, error, refetch } = useQuery({
    queryKey: ['admin-reports', statusFilter],
    queryFn: () => getAllReports(statusFilter),
  })

  async function handleStatus(id: EntityId, status: ReportStatus) {
    try {
      await updateReportStatus(id, status)
      queryClient.invalidateQueries({ queryKey: ['admin-reports'] })
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] })
      toast.success(`Report marked as ${status}`)
    } catch (err) {
      toast.error('Failed to update report', getErrorMessage(err))
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-slate-900">User Reports</h2>
          <p className="mt-1 text-sm text-slate-500">
            Review flagged posts, comments, skills, and profiles submitted by students.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold"
        >
          <option value="">All Reports</option>
          <option value="pending">Pending</option>
          <option value="reviewed">Reviewed</option>
          <option value="resolved">Resolved</option>
          <option value="dismissed">Dismissed</option>
        </select>
      </div>

      {error ? (
        <ErrorBanner message={getErrorMessage(error)} onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-slate-200" />
      ) : reports.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No reports matching this status.
        </p>
      ) : (
        <div className="space-y-3">
          {reports.map((rep) => (
            <div
              key={rep.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={statusBadgeVariant(rep.status)}>{rep.status}</Badge>
                  <Badge variant="indigo">{rep.entity_type}</Badge>
                  <span className="text-sm font-bold text-slate-900">{rep.reason}</span>
                  <span className="text-xs text-slate-400">{formatDate(rep.created_at)}</span>
                </div>
                {rep.description && <p className="text-xs text-slate-600">{rep.description}</p>}
                <p className="font-mono text-[11px] text-slate-400">Entity ID: {rep.entity_id}</p>
              </div>

              <div className="flex shrink-0 flex-wrap gap-2">
                {rep.status !== 'resolved' && (
                  <Button
                    size="sm"
                    onClick={() => handleStatus(rep.id, 'resolved')}
                  >
                    <Check className="h-3.5 w-3.5" />
                    Resolve
                  </Button>
                )}
                {rep.status === 'pending' && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleStatus(rep.id, 'dismissed')}
                  >
                    <X className="h-3.5 w-3.5" />
                    Dismiss
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
