import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react'
import { z } from 'zod'
import { useToast } from '../../context/ToastContext'
import { isSupabaseConfigured, supabase } from '../../lib/supabase'
import { getErrorMessage } from '../../utils/format'
import { forgotPasswordSchema, resetPasswordSchema } from '../../utils/validators'
import { Button } from '../../components/common/Button'
import { Logo } from '../../components/common/Logo'

type ForgotValues = z.infer<typeof forgotPasswordSchema>
type ResetValues = z.infer<typeof resetPasswordSchema>

export function ForgotPasswordPage() {
  const toast = useToast()
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [errMsg, setErrMsg] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotValues>({
    resolver: zodResolver(forgotPasswordSchema),
  })

  async function onSubmit(values: ForgotValues) {
    setErrMsg(null)
    if (!isSupabaseConfigured) {
      setErrMsg('Supabase configuration is missing.')
      return
    }
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(values.email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      if (error) {
        setErrMsg(error.message)
        return
      }
      setSentTo(values.email.trim())
      toast.success('Reset link sent', 'Check your inbox for password recovery instructions.')
    } catch (err) {
      setErrMsg(getErrorMessage(err))
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="text-center">
          <div className="flex justify-center">
            <Logo to="/" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-extrabold text-slate-900">
            Reset Password
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Enter your email and we&rsquo;ll send a secure reset link.
          </p>
        </div>

        {sentTo ? (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center">
            <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-600" />
            <p className="mt-2 text-sm font-semibold text-emerald-900">Check your email</p>
            <p className="mt-1 text-xs text-emerald-700">
              If an account exists for <strong>{sentTo}</strong>, a password reset email is on its
              way.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            {errMsg && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
                {errMsg}
              </div>
            )}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  {...register('email')}
                  placeholder="you@university.edu"
                  className="w-full rounded-xl border border-slate-200 py-2.5 pr-3.5 pl-10 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
              )}
            </div>

            <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
              Send Reset Link
            </Button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  )
}

export function ResetPasswordPage() {
  const toast = useToast()
  const [done, setDone] = useState(false)
  const [errMsg, setErrMsg] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetValues>({
    resolver: zodResolver(resetPasswordSchema),
  })

  async function onSubmit(values: ResetValues) {
    setErrMsg(null)
    try {
      const { error } = await supabase.auth.updateUser({ password: values.password })
      if (error) {
        setErrMsg(error.message)
        return
      }
      setDone(true)
      toast.success('Password updated!', 'You can now continue to your dashboard.')
    } catch (err) {
      setErrMsg(getErrorMessage(err))
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="text-center">
          <div className="flex justify-center">
            <Logo to="/" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-extrabold text-slate-900">
            Choose a New Password
          </h1>
        </div>

        {done ? (
          <div className="mt-6 text-center">
            <p className="text-sm text-emerald-700">Your password has been updated successfully.</p>
            <Link to="/dashboard" className="mt-5 inline-block w-full">
              <Button className="w-full">Go to Dashboard</Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            {errMsg && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
                {errMsg}
              </div>
            )}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                New Password
              </label>
              <input
                type="password"
                {...register('password')}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
              {errors.password && (
                <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>
              )}
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Confirm New Password
              </label>
              <input
                type="password"
                {...register('confirmPassword')}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none"
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-rose-600">{errors.confirmPassword.message}</p>
              )}
            </div>
            <Button type="submit" className="w-full" loading={isSubmitting}>
              Update Password
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}
