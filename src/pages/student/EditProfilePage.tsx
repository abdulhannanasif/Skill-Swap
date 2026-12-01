import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft } from 'lucide-react'
import { z } from 'zod'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { updateMyProfile } from '../../services/profileService'
import { uploadImage } from '../../services/storageService'
import { AVAILABILITY_OPTIONS, TEACHING_METHODS } from '../../types/database'
import { getErrorMessage } from '../../utils/format'
import { profileEditSchema } from '../../utils/validators'
import { Button } from '../../components/common/Button'
import { ImageUploadField } from '../../components/common/ImageUploadField'

type ProfileEditValues = z.infer<typeof profileEditSchema>

export function EditProfilePage() {
  const { user, profile, refreshProfile } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [avatarFile, setAvatarFile] = useState<File | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileEditValues>({
    resolver: zodResolver(profileEditSchema),
    defaultValues: {
      full_name: profile?.full_name ?? '',
      university: profile?.university ?? '',
      department: profile?.department ?? '',
      semester: profile?.semester ?? '',
      student_id: profile?.student_id ?? '',
      bio: profile?.bio ?? '',
      preferred_language: profile?.preferred_language ?? 'English',
      availability: profile?.availability ?? 'Flexible',
      preferred_learning_method: profile?.preferred_learning_method ?? 'Both',
    },
  })

  useEffect(() => {
    if (profile) {
      reset({
        full_name: profile.full_name,
        university: profile.university,
        department: profile.department,
        semester: profile.semester,
        student_id: profile.student_id ?? '',
        bio: profile.bio ?? '',
        preferred_language: profile.preferred_language || 'English',
        availability: profile.availability || 'Flexible',
        preferred_learning_method: profile.preferred_learning_method || 'Both',
      })
    }
  }, [profile, reset])

  async function onSubmit(values: ProfileEditValues) {
    if (!user) return
    try {
      let avatarUrl = profile?.avatar_url ?? ''
      if (avatarFile) {
        avatarUrl = await uploadImage('profile-images', user.id, avatarFile)
      }

      await updateMyProfile(user.id, {
        ...values,
        student_id: values.student_id ?? '',
        bio: values.bio ?? '',
        avatar_url: avatarUrl,
      })
      await refreshProfile()
      toast.success('Profile updated!')
      navigate('/profile')
    } catch (err) {
      toast.error('Could not save profile', getErrorMessage(err))
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            to="/profile"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Profile
          </Link>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-slate-900">
            Edit Student Profile
          </h1>
        </div>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8"
      >
        <ImageUploadField
          label="Profile Picture"
          isAvatar
          currentUrl={profile?.avatar_url}
          onFileSelected={setAvatarFile}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Full Name *</label>
            <input
              type="text"
              {...register('full_name')}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            />
            {errors.full_name && (
              <p className="mt-1 text-xs text-rose-600">{errors.full_name.message}</p>
            )}
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">University *</label>
            <input
              type="text"
              {...register('university')}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            />
            {errors.university && (
              <p className="mt-1 text-xs text-rose-600">{errors.university.message}</p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Department *</label>
            <input
              type="text"
              {...register('department')}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            />
            {errors.department && (
              <p className="mt-1 text-xs text-rose-600">{errors.department.message}</p>
            )}
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Semester *</label>
            <input
              type="text"
              {...register('semester')}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            />
            {errors.semester && (
              <p className="mt-1 text-xs text-rose-600">{errors.semester.message}</p>
            )}
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Student ID (private)
            </label>
            <input
              type="text"
              {...register('student_id')}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">Student Bio</label>
          <textarea
            rows={4}
            {...register('bio')}
            placeholder="Tell fellow students what you study, build, and enjoy teaching or learning..."
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
          />
          {errors.bio && <p className="mt-1 text-xs text-rose-600">{errors.bio.message}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Preferred Language *
            </label>
            <input
              type="text"
              {...register('preferred_language')}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Availability *
            </label>
            <select
              {...register('availability')}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            >
              {AVAILABILITY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Preferred Method *
            </label>
            <select
              {...register('preferred_learning_method')}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            >
              {TEACHING_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
          <Link to="/profile">
            <Button variant="outline">Cancel</Button>
          </Link>
          <Button type="submit" loading={isSubmitting}>
            Save Profile Changes
          </Button>
        </div>
      </form>
    </div>
  )
}
