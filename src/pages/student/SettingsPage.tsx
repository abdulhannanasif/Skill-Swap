import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { KeyRound, ShieldCheck, User } from 'lucide-react'
import { z } from 'zod'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { supabase } from '../../lib/supabase'
import { getErrorMessage } from '../../utils/format'
import { resetPasswordSchema } from '../../utils/validators'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'

type PasswordValues = z.infer<typeof resetPasswordSchema>

export function SettingsPage() {
  const { user, roles, isAdmin } = useAuth()
  const toast = useToast()
  const [updating, setUpdating] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
  })

  async function onChangePassword(values: PasswordValues) {
    setUpdating(true)
    try {
      const { error } = await supabase.auth.updateUser({
        password: values.password,
      })
      if (error) throw new Error(error.message)
      reset()
      toast.success('Password updated successfully!')
    } catch (err) {
      toast.error('Could not update password', getErrorMessage(err))
    } finally {
      setUpdating(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900">Account Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your security settings, campus account details, and profile shortcuts.
        </p>
      </div>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
          <User className="h-5 w-5 text-indigo-600" />
          Account Overview
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs text-slate-500">Registered Email</p>
            <p className="mt-0.5 text-sm font-semibold text-slate-900">{user?.email}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Assigned Roles</p>
            <div className="mt-1 flex gap-2">
              {roles.map((r) => (
                <Badge key={r} variant={r === 'admin' ? 'indigo' : 'emerald'}>
                  {r}
                </Badge>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-100 pt-4">
          <Link to="/profile/edit">
            <Button variant="outline" size="sm">
              Edit Profile Details
            </Button>
          </Link>
          {isAdmin && (
            <Link to="/admin">
              <Button size="sm">
                <ShieldCheck className="h-4 w-4" />
                Open Admin Panel
              </Button>
            </Link>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
          <KeyRound className="h-5 w-5 text-blue-600" />
          Update Password
        </h2>
        <form onSubmit={handleSubmit(onChangePassword)} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                New Password
              </label>
              <input
                type="password"
                {...register('password')}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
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
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-rose-600">{errors.confirmPassword.message}</p>
              )}
            </div>
          </div>
          <Button type="submit" loading={updating}>
            Update Password
          </Button>
        </form>
      </section>
    </div>
  )
}
