import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft } from 'lucide-react'
import { z } from 'zod'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import {
  createSkill,
  getCategories,
  getSkillById,
  updateSkill,
} from '../../services/skillsService'
import { uploadImage } from '../../services/storageService'
import {
  AVAILABILITY_OPTIONS,
  EXCHANGE_TYPES,
  SKILL_LEVELS,
  TEACHING_METHODS,
} from '../../types/database'
import { getErrorMessage } from '../../utils/format'
import { skillFormSchema } from '../../utils/validators'
import { Button } from '../../components/common/Button'
import { ImageUploadField } from '../../components/common/ImageUploadField'

type SkillFormValues = z.infer<typeof skillFormSchema>

export function SkillFormPage() {
  const { id } = useParams<{ id?: string }>()
  const isEditing = Boolean(id)
  const { user, profile } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [imageFile, setImageFile] = useState<File | null>(null)

  const { data: categories = [] } = useQuery({
    queryKey: ['skill-categories'],
    queryFn: getCategories,
  })

  const { data: existingSkill, isLoading: loadingSkill } = useQuery({
    queryKey: ['skill-details', id],
    queryFn: () => getSkillById(id!),
    enabled: isEditing,
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SkillFormValues>({
    resolver: zodResolver(skillFormSchema),
    defaultValues: {
      skill_level: 'Beginner',
      teaching_method: 'Both',
      availability: 'Flexible',
      preferred_language: 'English',
      session_duration: '60 mins',
      exchange_type: 'Free',
      status: 'published',
    },
  })

  useEffect(() => {
    if (existingSkill) {
      reset({
        title: existingSkill.title,
        category_id: String(existingSkill.category_id),
        description: existingSkill.description,
        skill_level: existingSkill.skill_level,
        teaching_method: existingSkill.teaching_method,
        availability: existingSkill.availability,
        preferred_language: existingSkill.preferred_language,
        session_duration: existingSkill.session_duration,
        exchange_type: existingSkill.exchange_type,
        max_learners: existingSkill.max_learners ?? undefined,
        additional_info: existingSkill.additional_info ?? '',
        status:
          existingSkill.status === 'removed' ? 'unpublished' : existingSkill.status,
      })
    }
  }, [existingSkill, reset])

  async function onSubmit(values: SkillFormValues) {
    if (!user || !profile) {
      toast.error('Please ensure your student profile is loaded')
      return
    }

    try {
      let imageUrl = existingSkill?.image_url ?? ''
      if (imageFile) {
        imageUrl = await uploadImage('skill-images', user.id, imageFile)
      }

      const maxLearners =
        typeof values.max_learners === 'number' && !Number.isNaN(values.max_learners)
          ? values.max_learners
          : null

      const payload = {
        title: values.title,
        category_id: values.category_id,
        description: values.description,
        skill_level: values.skill_level,
        teaching_method: values.teaching_method,
        availability: values.availability,
        preferred_language: values.preferred_language,
        session_duration: values.session_duration,
        exchange_type: values.exchange_type,
        max_learners: maxLearners,
        additional_info: values.additional_info ?? '',
        image_url: imageUrl,
        status: values.status,
      }

      if (isEditing && id) {
        await updateSkill(id, payload)
        toast.success('Skill updated!')
      } else {
        await createSkill(user.id, profile.id, payload)
        toast.success(
          values.status === 'published' ? 'Skill published!' : 'Skill saved!',
          values.status === 'published'
            ? 'Students can now discover your skill on Explore Skills.'
            : 'Saved privately to My Skills.'
        )
      }

      queryClient.invalidateQueries({ queryKey: ['my-skills', user.id] })
      queryClient.invalidateQueries({ queryKey: ['explore-skills'] })
      queryClient.invalidateQueries({ queryKey: ['featured-skills'] })
      navigate('/my-skills')
    } catch (err) {
      toast.error('Could not save skill', getErrorMessage(err))
    }
  }

  if (isEditing && loadingSkill) {
    return <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          to="/my-skills"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to My Skills
        </Link>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-slate-900">
          {isEditing ? 'Edit Teaching Skill' : 'Teach a Skill'}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Share your expertise with fellow students through free mentoring or skill exchange.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Skill Title *
            </label>
            <input
              type="text"
              {...register('title')}
              placeholder="e.g., Python Programming for Beginners"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
            {errors.title && (
              <p className="mt-1 text-xs text-rose-600">{errors.title.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Category *
            </label>
            <select
              {...register('category_id')}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="">Select a category...</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.category_id && (
              <p className="mt-1 text-xs text-rose-600">{errors.category_id.message}</p>
            )}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Description *
          </label>
          <textarea
            rows={4}
            {...register('description')}
            placeholder="Describe what learners will gain, topics covered, and your teaching style..."
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
          />
          {errors.description && (
            <p className="mt-1 text-xs text-rose-600">{errors.description.message}</p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Skill Level</label>
            <select
              {...register('skill_level')}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
            >
              {SKILL_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Teaching Method
            </label>
            <select
              {...register('teaching_method')}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
            >
              {TEACHING_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Availability</label>
            <select
              {...register('availability')}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
            >
              {AVAILABILITY_OPTIONS.map((av) => (
                <option key={av} value={av}>
                  {av}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Preferred Language
            </label>
            <input
              type="text"
              {...register('preferred_language')}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Session Duration
            </label>
            <input
              type="text"
              {...register('session_duration')}
              placeholder="e.g., 60 mins"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Free or Skill Exchange
            </label>
            <select
              {...register('exchange_type')}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
            >
              {EXCHANGE_TYPES.map((ex) => (
                <option key={ex} value={ex}>
                  {ex}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Maximum Learners (optional)
            </label>
            <input
              type="number"
              min={1}
              max={100}
              {...register('max_learners', { valueAsNumber: true })}
              placeholder="e.g., 5"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Visibility Status
            </label>
            <select
              {...register('status')}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
            >
              <option value="published">Published (visible on Explore Skills)</option>
              <option value="draft">Draft (private)</option>
              <option value="unpublished">Unpublished (hidden)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Additional Information (optional)
          </label>
          <textarea
            rows={2}
            {...register('additional_info')}
            placeholder="Prerequisites, tools to install, or swap preferences..."
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          />
        </div>

        <ImageUploadField
          label="Skill Cover Image (optional)"
          currentUrl={existingSkill?.image_url}
          onFileSelected={setImageFile}
        />

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
          <Link to="/my-skills">
            <Button variant="outline">Cancel</Button>
          </Link>
          <Button type="submit" loading={isSubmitting}>
            {isEditing ? 'Save Changes' : 'Save Skill'}
          </Button>
        </div>
      </form>
    </div>
  )
}
