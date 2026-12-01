import type { ReactNode } from 'react'
import { Outlet } from 'react-router-dom'
import { SupabaseConfigNotice } from '../common/Feedback'
import { Footer } from './Footer'
import { Navbar } from './Navbar'

export function PublicLayout({ children }: { children?: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <SupabaseConfigNotice />
      <Navbar />
      <main className="flex-1">{children ?? <Outlet />}</main>
      <Footer />
    </div>
  )
}
