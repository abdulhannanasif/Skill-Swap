import { Link } from 'react-router-dom'
import { Compass, ShieldAlert } from 'lucide-react'
import { Button } from '../../components/common/Button'

export function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
        <Compass className="h-8 w-8" />
      </div>
      <p className="mt-5 text-xs font-bold uppercase tracking-widest text-indigo-600">404 Error</p>
      <h1 className="mt-2 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        The campus page you are looking for might have been moved, deleted, or does not exist.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link to="/">
          <Button>Back to Home</Button>
        </Link>
        <Link to="/explore">
          <Button variant="outline">Explore Skills</Button>
        </Link>
      </div>
    </div>
  )
}

export function UnauthorizedPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
        <ShieldAlert className="h-8 w-8" />
      </div>
      <p className="mt-5 text-xs font-bold uppercase tracking-widest text-rose-600">
        403 Unauthorized
      </p>
      <h1 className="mt-2 font-display text-3xl font-extrabold text-slate-900">
        Access Restricted
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        You do not have permission to view this page. Administrator privileges are verified on the
        server and cannot be self-assigned.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link to="/dashboard">
          <Button>Go to Dashboard</Button>
        </Link>
        <Link to="/">
          <Button variant="outline">Home</Button>
        </Link>
      </div>
    </div>
  )
}
