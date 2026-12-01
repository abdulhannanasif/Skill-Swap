import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ExternalLink, Eye, EyeOff, Search, Trash2 } from 'lucide-react'
import { useToast } from '../../context/ToastContext'
import { useDebounce } from '../../hooks/useDebounce'
import {
  adminDeleteSkill,
  adminUpdateSkillStatus,
  getAllSkillsAdmin,
} from '../../services/adminService'
import type { EntityId, Skill, SkillStatus } from '../../types/database'
import { getErrorMessage } from '../../utils/format'
import { Badge, statusBadgeVariant } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { ErrorBanner } from '../../components/common/Feedback'

export function ManageSkillsPage() {
  const toast = useToast()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const debounced = useDebounce(search, 300)
  const [toDelete, setToDelete] = useState<Skill | null>(null)
  const [busy, setBusy] = useState(false)

  const { data: skills = [], isLoading, error, refetch } = useQuery({
    queryKey: ['admin-skills', debounced, statusFilter],
    queryFn: () => getAllSkillsAdmin(debounced, statusFilter),
  })

  async function handleStatusChange(skillId: EntityId, status: SkillStatus) {
    try {
      await adminUpdateSkillStatus(skillId, status)
      queryClient.invalidateQueries({ queryKey: ['admin-skills'] })
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] })
      toast.success(`Skill marked ${status}`)
    } catch (err) {
      toast.error('Failed to update skill', getErrorMessage(err))
    }
  }

  async function handleDelete() {
    if (!toDelete) return
    setBusy(true)
    try {
      await adminDeleteSkill(toDelete.id)
      queryClient.invalidateQueries({ queryKey: ['admin-skills'] })
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] })
      toast.info('Skill permanently removed')
      setToDelete(null)
    } catch (err) {
      toast.error('Failed to delete skill', getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-slate-900">Manage Skills</h2>
          <p className="mt-1 text-sm text-slate-500">
            Review skill listings, unpublish inappropriate entries, or delete listings.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search skills..."
              className="rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
          >
            <option value="">All Statuses</option>
            <option value="published">Published</option>
            <option value="unpublished">Unpublished</option>
            <option value="draft">Draft</option>
            <option value="removed">Removed</option>
          </select>
        </div>
      </div>

      {error ? (
        <ErrorBanner message={getErrorMessage(error)} onRetry={() => refetch()} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-xs">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Skill</th>
                <th className="px-5 py-3.5">Teacher</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-xs text-slate-400">
                    Loading skills...
                  </td>
                </tr>
              ) : skills.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-xs text-slate-400">
                    No skills match your filter.
                  </td>
                </tr>
              ) : (
                skills.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{s.title}</p>
                      <p className="text-xs text-slate-500">
                        {s.skill_level} &middot; {s.teaching_method}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-700">
                      {s.profile?.full_name || 'Student'}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      {s.category?.name || '—'}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={statusBadgeVariant(s.status)}>{s.status}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to={`/skills/${s.id}`}
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-indigo-600 hover:bg-indigo-50"
                        >
                          View
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                        {s.status === 'published' ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleStatusChange(s.id, 'unpublished')}
                          >
                            <EyeOff className="h-3.5 w-3.5" />
                            Unpublish
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleStatusChange(s.id, 'published')}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Publish
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setToDelete(s)}
                          className="text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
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
        open={Boolean(toDelete)}
        title="Remove Skill Listing"
        description={`Permanently delete "${toDelete?.title ?? ''}" from the database?`}
        confirmLabel="Delete Listing"
        loading={busy}
        onCancel={() => setToDelete(null)}
        onConfirm={handleDelete}
      />
    </div>
  )
}
