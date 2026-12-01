import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getAllRequestsAdmin } from '../../services/adminService'
import { formatDate, getErrorMessage } from '../../utils/format'
import { Badge, statusBadgeVariant } from '../../components/common/Badge'
import { ErrorBanner } from '../../components/common/Feedback'

export function ManageRequestsPage() {
  const [status, setStatus] = useState('')

  const { data: requests = [], isLoading, error, refetch } = useQuery({
    queryKey: ['admin-requests', status],
    queryFn: () => getAllRequestsAdmin(status),
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-slate-900">
            Learning Requests
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Audit peer learning requests and connection workflows across campus.
          </p>
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="rejected">Rejected</option>
          <option value="cancelled">Cancelled</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {error ? (
        <ErrorBanner message={getErrorMessage(error)} onRetry={() => refetch()} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-xs">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Skill</th>
                <th className="px-5 py-3.5">Learner</th>
                <th className="px-5 py-3.5">Teacher</th>
                <th className="px-5 py-3.5">Method</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-xs text-slate-400">
                    Loading requests...
                  </td>
                </tr>
              ) : requests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-xs text-slate-400">
                    No learning requests found.
                  </td>
                </tr>
              ) : (
                requests.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                      {r.skill?.title || 'Skill'}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-700">
                      {r.learner_profile?.full_name || 'Learner'}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-700">
                      {r.teacher_profile?.full_name || 'Teacher'}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">{r.preferred_method}</td>
                    <td className="px-5 py-3.5">
                      <Badge variant={statusBadgeVariant(r.status)}>{r.status}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {formatDate(r.created_at)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
