import { Link } from 'react-router-dom'
import { Globe, Mail } from 'lucide-react'
import { Logo } from '../common/Logo'

const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo to="/" />
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
              Learn from Others, Teach What You Know. A peer-to-peer university skill exchange
              marketplace and collaborative student community.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                aria-label="SkillSwap Campus GitHub"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:border-indigo-200 hover:text-indigo-600"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                  <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.69-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11.03 11.03 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.07.78 2.15 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
                </svg>
              </a>
              <a
                href="mailto:hello@skillswapcampus.edu"
                aria-label="Email SkillSwap Campus"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:border-indigo-200 hover:text-indigo-600"
              >
                <Mail className="h-4 w-4" />
              </a>
              <Link
                to="/explore"
                aria-label="Explore Skills"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:border-indigo-200 hover:text-indigo-600"
              >
                <Globe className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Platform</h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to="/explore" className="hover:text-indigo-600">
                  Explore Skills
                </Link>
              </li>
              <li>
                <Link to="/community" className="hover:text-indigo-600">
                  Campus Community
                </Link>
              </li>
              <li>
                <Link to="/skills/add" className="hover:text-indigo-600">
                  Teach a Skill
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-indigo-600">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Support & Legal
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to="/contact" className="hover:text-indigo-600">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-indigo-600">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-indigo-600">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>&copy; {CURRENT_YEAR} SkillSwap Campus. All rights reserved.</p>
          <p>Built for peer-to-peer university learning and student entrepreneurship.</p>
        </div>
      </div>
    </footer>
  )
}
