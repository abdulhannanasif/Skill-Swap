import { useState, type ReactNode } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Bell,
  BookOpen,
  Compass,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  PlusCircle,
  Settings,
  ShieldCheck,
  Sparkles,
  User,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { cn } from '../../lib/cn'
import { Avatar } from '../common/Avatar'
import { SupabaseConfigNotice } from '../common/Feedback'
import { Logo } from '../common/Logo'
import { NotificationBell } from '../notifications/NotificationBell'

const SIDEBAR_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/explore', label: 'Explore Skills', icon: Compass },
  { to: '/my-skills', label: 'My Teaching Skills', icon: Sparkles },
  { to: '/skills/add', label: 'Teach a Skill', icon: PlusCircle },
  { to: '/my-learning', label: 'My Learning', icon: BookOpen },
  { to: '/my-teaching', label: 'My Teaching', icon: GraduationCap },
  { to: '/requests', label: 'Requests', icon: Inbox },
  { to: '/connections', label: 'Connections', icon: Users },
  { to: '/messages', label: 'Messages', icon: MessageSquare },
  { to: '/community', label: 'Campus Community', icon: Users },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/profile', label: 'My Profile', icon: User, end: true },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function DashboardLayout({ children }: { children?: ReactNode }) {
  const { profile, user, isAdmin, signOut } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  async function handleLogout() {
    await signOut()
    navigate('/login')
  }

  const displayName = profile?.full_name || user?.email || 'Student'

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <Logo to="/" />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Student sidebar" className="space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            )
          })}

          {isAdmin && (
            <NavLink
              to="/admin"
              onClick={() => setSidebarOpen(false)}
              className="mt-3 flex items-center gap-3 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
            >
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>Admin Panel</span>
            </NavLink>
          )}
        </nav>
      </div>

      <div className="border-t border-slate-200 pt-4">
        <Link
          to="/profile"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-slate-100"
        >
          <Avatar src={profile?.avatar_url} name={displayName} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">{displayName}</p>
            <p className="truncate text-xs text-slate-500">
              {profile?.university || 'Complete your profile'}
            </p>
          </div>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-2 flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50">
      <SupabaseConfigNotice />
      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-slate-200/80 bg-white px-4 py-6 lg:block">
          <div className="sticky top-6 h-[calc(100vh-3rem)] overflow-y-auto scrollbar-thin">
            {sidebarContent}
          </div>
        </aside>

        {/* Mobile / Tablet Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="relative z-10 w-72 max-w-[85vw] bg-white px-4 py-6 shadow-2xl">
              {sidebarContent}
            </aside>
          </div>
        )}

        {/* Main Content */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open menu"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="lg:hidden">
                <Logo to="/dashboard" compact />
              </div>
              <span className="hidden text-sm font-medium text-slate-500 lg:inline">
                Student Workspace
              </span>
            </div>

            <div className="flex items-center gap-3">
              <Link
                to="/skills/add"
                className="hidden items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 sm:inline-flex"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                Teach a Skill
              </Link>
              <NotificationBell />
              <Link to="/profile" className="hidden sm:block">
                <Avatar src={profile?.avatar_url} name={displayName} size="sm" />
              </Link>
            </div>
          </header>

          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-20 sm:px-6 lg:px-8 lg:pb-8">
            {children ?? <Outlet />}
          </main>

          {/* Mobile Bottom Nav */}
          <nav
            aria-label="Mobile quick navigation"
            className="fixed right-0 bottom-0 left-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white px-2 py-2 lg:hidden"
          >
            {[
              { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
              { to: '/explore', label: 'Explore', icon: Compass },
              { to: '/requests', label: 'Requests', icon: Inbox },
              { to: '/messages', label: 'Chat', icon: MessageSquare },
              { to: '/community', label: 'Feed', icon: Users },
            ].map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[11px] font-medium',
                      isActive ? 'text-indigo-600' : 'text-slate-500'
                    )
                  }
                >
                  <Icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </nav>
        </div>
      </div>
    </div>
  )
}
