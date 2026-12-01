import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Ban, CheckCircle, ExternalLink, Search } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { useDebounce } from '../../hooks/useDebounce'
import { getAllStudentsAdmin, toggleUserSuspension } from '../../services/adminService'
import type { Profile } from '../../types/database'
import { formatDate, getErrorMessage } from '../../utils/format'
import { Avatar } from '../../components/common/Avatar'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { ErrorBanner } from '../../components/common/Feedback'

export function ManageStudentsPage() {
  const { user } = useAuth()
  const toast = useToast()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const debounced = useDebounce(search, 300)
  const [target, setTarget] = useState<Profile | null>(null)
  const [busy, setBusy] = useState(false)

  const { data: students = [], isLoading, error, refetch } = useQuery({
    queryKey: ['admin-students', debounced],
    queryFn: () => getAllStudentsAdmin(debounced),
  })

  async function handleConfirmToggle() {
    if (!target?.user_id) return
    setBusy(true)
    try {
      await toggleUserSuspension(target.user_id, !target.is_suspended)
      queryClient.invalidateQueries({ queryKey: ['admin-students'] })
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] })
      toast.success(
        target.is_suspended ? 'Student account reactivated' : 'Student account suspended'
      )
      setTarget(null)
    } catch (err) {
      toast.error('Operation failed', getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-slate-900">Manage Students</h2>
          <p className="mt-1 text-sm text-slate-500">
            Search registered students, inspect profiles, or suspend accounts violating policy.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, university..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm"
          />
        </div>
      </div>

      {error ? (
        <ErrorBanner message={getErrorMessage(error)} onRetry={() => refetch()} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-xs">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Student</th>
                <th className="px-5 py-3.5">University &amp; Dept</th>
                <th className="px-5 py-3.5">Joined</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-xs text-slate-400">
                    Loading students...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-xs text-slate-400">
                    No registered students found.
                  </td>
                </tr>
              ) : (
                students.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar src={s.avatar_url} name={s.full_name} size="sm" />
                        <div>
                          <p className="font-semibold text-slate-900">{s.full_name}</p>
                          <p className="text-xs text-slate-500">{s.email || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      <p className="font-medium text-slate-800">{s.university || '—'}</p>
                      <p>{s.department || '—'}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {formatDate(s.created_at)}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={s.is_suspended ? 'rose' : 'emerald'}>
                        {s.is_suspended ? 'Suspended' : 'Active'}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to={`/students/${s.id}`}
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50"
                        >
                          Profile
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                        {s.user_id && s.user_id !== user?.id && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setTarget(s)}
                            className={s.is_suspended ? 'text-emerald-600' : 'text-rose-600'}
                          >
                            {s.is_suspended ? (
                              <>
                                <CheckCircle className="h-3.5 w-3.5" />
                                Activate
                              </>
                            ) : (
                              <>
                                <Ban className="h-3.5 w-3.5" />
                                Suspend
                              </>
                            )}
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(target)}
        title={target?.is_suspended ? 'Reactivate Student Account' : 'Suspend Student Account'}
        description={
          target?.is_suspended
            ? `Restore full platform access for ${target?.full_name}?`
            : `Suspending ${target?.full_name} immediately hides their public listings and blocks sending requests or chat messages.`
        }
        confirmLabel={target?.is_suspended ? 'Reactivate' : 'Suspend'}
        danger={!target?.is_suspended}
        loading={busy}
        onCancel={() => setTarget(null)}
        onConfirm={handleConfirmToggle}
      />
    </div>
  )
}
