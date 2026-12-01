import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Edit3, Eye, EyeOff, PlusCircle, Sparkles, Trash2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { deleteSkill, getMySkills, updateSkill } from '../../services/skillsService'
import type { Skill } from '../../types/database'
import { getErrorMessage } from '../../utils/format'
import { Badge, statusBadgeVariant } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { CardSkeleton, EmptyState, ErrorBanner } from '../../components/common/Feedback'

export function MySkillsPage() {
  const { user } = useAuth()
  const toast = useToast()
  const queryClient = useQueryClient()
  const [skillToDelete, setSkillToDelete] = useState<Skill | null>(null)
  const [deleting, setDeleting] = useState(false)

  const { data: skills = [], isLoading, error, refetch } = useQuery({
    queryKey: ['my-skills', user?.id],
    queryFn: () => getMySkills(user!.id),
    enabled: Boolean(user?.id),
  })

  async function handleTogglePublish(skill: Skill) {
    const nextStatus = skill.status === 'published' ? 'unpublished' : 'published'
    try {
      await updateSkill(skill.id, { status: nextStatus })
      queryClient.invalidateQueries({ queryKey: ['my-skills', user?.id] })
      queryClient.invalidateQueries({ queryKey: ['explore-skills'] })
      queryClient.invalidateQueries({ queryKey: ['featured-skills'] })
      toast.success(
        nextStatus === 'published' ? 'Skill published!' : 'Skill unpublished',
        nextStatus === 'published'
          ? 'Your skill is now visible on Explore Skills.'
          : 'Hidden from public Explore Skills.'
      )
    } catch (err) {
      toast.error('Failed to update status', getErrorMessage(err))
    }
  }

  async function handleConfirmDelete() {
    if (!skillToDelete) return
    setDeleting(true)
    try {
      await deleteSkill(skillToDelete.id)
      queryClient.invalidateQueries({ queryKey: ['my-skills', user?.id] })
      queryClient.invalidateQueries({ queryKey: ['explore-skills'] })
      toast.success('Skill deleted')
      setSkillToDelete(null)
    } catch (err) {
      toast.error('Could not delete skill', getErrorMessage(err))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            My Teaching Skills
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create, edit, publish, or unpublish the skills you offer to fellow students.
          </p>
        </div>
        <Link to="/skills/add">
          <Button>
            <PlusCircle className="h-4 w-4" />
            Add New Skill
          </Button>
        </Link>
      </div>

      {error ? (
        <ErrorBanner message={getErrorMessage(error)} onRetry={() => refetch()} />
      ) : isLoading ? (
        <CardSkeleton count={3} />
      ) : skills.length === 0 ? (
        <EmptyState
          icon={<Sparkles className="h-6 w-6" />}
          title="You haven't published any skills yet"
          description="Share what you know—whether it's Python, Figma, Excel, Photography, or Presentation skills."
          action={
            <Link to="/skills/add">
              <Button>Teach Your First Skill</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {skills.map((skill) => (
            <div
              key={skill.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="indigo">{skill.category?.name ?? 'Skill'}</Badge>
                  <Badge variant={statusBadgeVariant(skill.status)}>{skill.status}</Badge>
                </div>

                <h2 className="mt-3 font-display text-lg font-bold text-slate-900">
                  <Link to={`/skills/${skill.id}`} className="hover:text-indigo-600">
                    {skill.title}
                  </Link>
                </h2>
                <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">{skill.description}</p>

                <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-500">
                  <span>{skill.skill_level}</span>
                  <span>&middot;</span>
                  <span>{skill.teaching_method}</span>
                  <span>&middot;</span>
                  <span>{skill.availability}</span>
                  <span>&middot;</span>
                  <span>{skill.exchange_type}</span>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                <div className="flex flex-wrap gap-2">
                  <Link to={`/skills/${skill.id}/edit`}>
                    <Button variant="outline" size="sm">
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleTogglePublish(skill)}
                  >
                    {skill.status === 'published' ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        Unpublish
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" />
                        Publish
                      </>
                    )}
                  </Button>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSkillToDelete(skill)}
                  className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(skillToDelete)}
        title="Delete Teaching Skill"
        description={`Are you sure you want to permanently delete "${skillToDelete?.title ?? ''}"? Any pending requests on this listing will also be removed.`}
        confirmLabel="Delete Skill"
        loading={deleting}
        onCancel={() => setSkillToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
