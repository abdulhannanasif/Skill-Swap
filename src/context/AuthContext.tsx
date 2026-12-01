import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { getMyProfile } from '../services/profileService'
import type { Profile, UserRole } from '../types/database'

interface AuthContextValue {
  session: Session | null
  user: User | null
  profile: Profile | null
  roles: UserRole[]
  isAdmin: boolean
  isAuthenticated: boolean
  isSuspended: boolean
  loading: boolean
  refreshProfile: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [roles, setRoles] = useState<UserRole[]>([])
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured)

  const loadUserContext = useCallback(async (userId: string) => {
    try {
      const [fetchedProfile, rolesRes] = await Promise.all([
        getMyProfile(userId),
        supabase.from('user_roles').select('role').eq('user_id', userId),
      ])

      setProfile(fetchedProfile)
      const parsedRoles = (rolesRes.data ?? []).map((r) => r.role as UserRole)
      setRoles(parsedRoles.length > 0 ? parsedRoles : ['student'])
    } catch {
      setProfile(null)
      setRoles(['student'])
    }
  }, [])

  const refreshProfile = useCallback(async () => {
    const uid = user?.id
    if (!uid || !isSupabaseConfigured) return
    await loadUserContext(uid)
  }, [user, loadUserContext])

  useEffect(() => {
    if (!isSupabaseConfigured) {
      return
    }

    let mounted = true

    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        if (!mounted) return
        setSession(data.session)
        setUser(data.session?.user ?? null)
        if (data.session?.user) {
          await loadUserContext(data.session.user.id)
        }
        if (mounted) setLoading(false)
      })
      .catch(() => {
        if (mounted) setLoading(false)
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return
      setSession(nextSession)
      setUser(nextSession?.user ?? null)
      if (nextSession?.user) {
        loadUserContext(nextSession.user.id).finally(() => {
          if (mounted) setLoading(false)
        })
      } else {
        setProfile(null)
        setRoles([])
        setLoading(false)
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [loadUserContext])

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
    setSession(null)
    setUser(null)
    setProfile(null)
    setRoles([])
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user,
      profile,
      roles,
      isAdmin: roles.includes('admin'),
      isAuthenticated: Boolean(session?.user),
      isSuspended: Boolean(profile?.is_suspended),
      loading,
      refreshProfile,
      signOut,
    }),
    [session, user, profile, roles, loading, refreshProfile, signOut]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
