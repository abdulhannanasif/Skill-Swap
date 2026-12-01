import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircle2, Eye, EyeOff, Mail } from 'lucide-react'
import { z } from 'zod'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { isSupabaseConfigured, supabase } from '../../lib/supabase'
import { updateMyProfile } from '../../services/profileService'
import { uploadImage } from '../../services/storageService'
import { getErrorMessage } from '../../utils/format'
import { signupSchema } from '../../utils/validators'
import { Button } from '../../components/common/Button'
import { ImageUploadField } from '../../components/common/ImageUploadField'
import { Logo } from '../../components/common/Logo'

type SignupValues = z.infer<typeof signupSchema>

export function SignupPage() {
  const { isAuthenticated, loading, refreshProfile } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
  })

  if (!loading && isAuthenticated && !confirmationEmail) {
    return <Navigate to="/dashboard" replace />
  }

  async function onSubmit(values: SignupValues) {
    setAuthError(null)
    if (!isSupabaseConfigured) {
      setAuthError(
        'Supabase environment variables are missing. Please configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
      )
      return
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email: values.email.trim(),
        password: values.password,
        options: {
          emailRedirectTo: `${window.location.origin}/dashboard`,
          data: {
            full_name: values.fullName.trim(),
            university: values.university.trim(),
            department: values.department.trim(),
            semester: values.semester.trim(),
            student_id: values.studentId?.trim() ?? '',
          },
        },
      })

      if (error) {
        setAuthError(error.message)
        return
      }

      // Supabase returns empty identities array when an email already exists & confirmation is enabled
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        setAuthError('An account with this email already exists. Please log in instead.')
        return
      }

      if (data.session && data.user) {
        if (avatarFile) {
          try {
            const avatarUrl = await uploadImage('profile-images', data.user.id, avatarFile)
            await updateMyProfile(data.user.id, { avatar_url: avatarUrl })
          } catch {
            toast.warning(
              'Account created, but avatar upload failed',
              'You can upload your profile picture anytime from Edit Profile.'
            )
          }
        }
        await refreshProfile()
        toast.success('Welcome to SkillSwap Campus!', 'Your student profile is ready.')
        navigate('/dashboard', { replace: true })
      } else {
        setConfirmationEmail(values.email.trim())
        toast.success('Verification email sent', 'Check your inbox to activate your account.')
      }
    } catch (err) {
      setAuthError(getErrorMessage(err))
    }
  }

  if (confirmationEmail) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <Mail className="h-7 w-7" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-extrabold text-slate-900">
            Confirm Your Email
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            We sent a confirmation link to{' '}
            <span className="font-semibold text-slate-900">{confirmationEmail}</span>. Click the
            link in your inbox to verify your student account and log in.
          </p>
          <div className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>Your student profile details were saved automatically.</span>
          </div>
          <div className="mt-6">
            <Link to="/login">
              <Button className="w-full">Go to Login</Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl rounded-3xl border border-slate-200/80 bg-white p-7 shadow-sm sm:p-9">
        <div className="text-center">
          <div className="flex justify-center">
            <Logo to="/" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Join SkillSwap Campus
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Create one student account to both teach your strengths and learn new skills.
          </p>
        </div>

        {authError && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
          >
            {authError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-5">
          <ImageUploadField
            label="Profile Picture (optional)"
            isAvatar
            onFileSelected={setAvatarFile}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Full Name *
              </label>
              <input
                type="text"
                {...register('fullName')}
                placeholder="Ahmed Hassan"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
              {errors.fullName && (
                <p className="mt-1 text-xs text-rose-600">{errors.fullName.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Email Address *
              </label>
              <input
                type="email"
                autoComplete="email"
                {...register('email')}
                placeholder="ahmed@university.edu"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                University *
              </label>
              <input
                type="text"
                {...register('university')}
                placeholder="NUST / LUMS / FAST-NUCES"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
              {errors.university && (
                <p className="mt-1 text-xs text-rose-600">{errors.university.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Department *
              </label>
              <input
                type="text"
                {...register('department')}
                placeholder="Computer Science / BBA / Design"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
              {errors.department && (
                <p className="mt-1 text-xs text-rose-600">{errors.department.message}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Semester / Year *
              </label>
              <input
                type="text"
                {...register('semester')}
                placeholder="e.g., 5th Semester"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
              {errors.semester && (
                <p className="mt-1 text-xs text-rose-600">{errors.semester.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Student ID (optional)
              </label>
              <input
                type="text"
                {...register('studentId')}
                placeholder="e.g., 2024-CS-104"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Password *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  {...register('password')}
                  placeholder="Min 8 chars, letters & numbers"
                  className="w-full rounded-xl border border-slate-200 py-2.5 pr-10 pl-3.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-2.5 right-3 rounded-lg p-1 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Confirm Password *
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                {...register('confirmPassword')}
                placeholder="Repeat your password"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-rose-600">{errors.confirmPassword.message}</p>
              )}
            </div>
          </div>

          <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
            Create Student Account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">
            Log in
          </Link>
        </p>
      </div>
    </div>
  )
}
