import { describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ToastProvider } from '../context/ToastContext'
import { AppRoutes } from '../App'
import * as AuthContextModule from '../context/AuthContext'

function renderAt(path: string) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={qc}>
      <ToastProvider>
        <MemoryRouter initialEntries={[path]}>
          <AppRoutes />
        </MemoryRouter>
      </ToastProvider>
    </QueryClientProvider>
  )
}

function mockAuthState(overrides: Partial<ReturnType<typeof AuthContextModule.useAuth>> = {}) {
  vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
    session: null,
    user: null,
    profile: null,
    roles: [],
    isAdmin: false,
    isAuthenticated: false,
    isSuspended: false,
    loading: false,
    refreshProfile: async () => {},
    signOut: async () => {},
    ...overrides,
  })
}

describe('Routing and Authentication Guards', () => {
  it('renders the SkillSwap Campus home page headline and primary CTA', () => {
    mockAuthState()
    renderAt('/')
    const h1 = screen.getByRole('heading', { level: 1 })
    expect(h1).toHaveTextContent(/Learn from Others\./i)
    expect(h1).toHaveTextContent(/Teach What You Know\./i)
    expect(screen.getAllByRole('link', { name: /Explore Skills/i }).length).toBeGreaterThan(0)
  })

  it('renders public pages and 404 fallback cleanly', async () => {
    mockAuthState()
    renderAt('/about')
    expect(
      await screen.findByText(/Empowering university students to learn and teach together/i)
    ).toBeInTheDocument()

    cleanup()
    renderAt('/non-existent-campus-page')
    expect(await screen.findByText(/Page not found/i)).toBeInTheDocument()
  })

  it('redirects unauthenticated users from /dashboard to /login', async () => {
    mockAuthState({ isAuthenticated: false })
    renderAt('/dashboard')
    expect(await screen.findByRole('button', { name: /Sign In/i })).toBeInTheDocument()
  })

  it('redirects unauthenticated users from /admin to /login', async () => {
    mockAuthState({ isAuthenticated: false })
    renderAt('/admin')
    expect(await screen.findByRole('button', { name: /Sign In/i })).toBeInTheDocument()
  })

  it('blocks authenticated non-admin students from /admin with /unauthorized', async () => {
    mockAuthState({
      isAuthenticated: true,
      isAdmin: false,
      roles: ['student'],
      user: { id: 'u-1', email: 'student@campus.edu' } as never,
      session: { user: { id: 'u-1' } } as never,
    })
    renderAt('/admin')
    expect(await screen.findByText(/403 Unauthorized/i)).toBeInTheDocument()
  })
})
