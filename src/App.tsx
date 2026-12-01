import { lazy, Suspense, type ReactNode } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import { AdminLayout } from './components/layout/AdminLayout'
import { DashboardLayout } from './components/layout/DashboardLayout'
import { PublicLayout } from './components/layout/PublicLayout'
import { AdminRoute, ProtectedRoute } from './components/layout/RouteGuards'

// Public & Auth Pages
import { ForgotPasswordPage, ResetPasswordPage } from './pages/auth/ForgotPasswordPage'
import { LoginPage } from './pages/auth/LoginPage'
import { SignupPage } from './pages/auth/SignupPage'
import { AboutPage } from './pages/public/AboutPage'
import { ContactPage } from './pages/public/ContactPage'
import { NotFoundPage, UnauthorizedPage } from './pages/public/ErrorPages'
import { ExploreSkillsPage } from './pages/public/ExploreSkillsPage'
import { HomePage } from './pages/public/HomePage'
import { PrivacyPolicyPage, TermsPage } from './pages/public/LegalPages'
import { SkillDetailsPage } from './pages/public/SkillDetailsPage'
import { CommunityPage } from './pages/student/CommunityPage'
import { ProfilePage } from './pages/student/ProfilePage'

// Lazy-loaded Student & Admin Workspace Pages for lean initial bundle
const DashboardPage = lazy(() =>
  import('./pages/student/DashboardPage').then((m) => ({ default: m.DashboardPage }))
)
const EditProfilePage = lazy(() =>
  import('./pages/student/EditProfilePage').then((m) => ({ default: m.EditProfilePage }))
)
const MySkillsPage = lazy(() =>
  import('./pages/student/MySkillsPage').then((m) => ({ default: m.MySkillsPage }))
)
const SkillFormPage = lazy(() =>
  import('./pages/student/SkillFormPage').then((m) => ({ default: m.SkillFormPage }))
)
const MyLearningPage = lazy(() =>
  import('./pages/student/MyLearningPage').then((m) => ({ default: m.MyLearningPage }))
)
const MyTeachingPage = lazy(() =>
  import('./pages/student/MyTeachingPage').then((m) => ({ default: m.MyTeachingPage }))
)
const RequestsPage = lazy(() =>
  import('./pages/student/RequestsPage').then((m) => ({ default: m.RequestsPage }))
)
const ConnectionsPage = lazy(() =>
  import('./pages/student/ConnectionsPage').then((m) => ({ default: m.ConnectionsPage }))
)
const MessagesPage = lazy(() =>
  import('./pages/student/MessagesPage').then((m) => ({ default: m.MessagesPage }))
)
const NotificationsPage = lazy(() =>
  import('./pages/student/NotificationsPage').then((m) => ({ default: m.NotificationsPage }))
)
const SettingsPage = lazy(() =>
  import('./pages/student/SettingsPage').then((m) => ({ default: m.SettingsPage }))
)

const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
)
const ManageStudentsPage = lazy(() =>
  import('./pages/admin/ManageStudentsPage').then((m) => ({ default: m.ManageStudentsPage }))
)
const ManageSkillsPage = lazy(() =>
  import('./pages/admin/ManageSkillsPage').then((m) => ({ default: m.ManageSkillsPage }))
)
const ManageRequestsPage = lazy(() =>
  import('./pages/admin/ManageRequestsPage').then((m) => ({ default: m.ManageRequestsPage }))
)
const ManageCommunityPage = lazy(() =>
  import('./pages/admin/ManageCommunityPage').then((m) => ({ default: m.ManageCommunityPage }))
)
const ManageReportsPage = lazy(() =>
  import('./pages/admin/ManageReportsPage').then((m) => ({ default: m.ManageReportsPage }))
)
const ContactMessagesPage = lazy(() =>
  import('./pages/admin/ContactMessagesPage').then((m) => ({ default: m.ContactMessagesPage }))
)

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

function PageSuspenseFallback() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
    </div>
  )
}

function AdaptiveShell({ children }: { children: ReactNode }) {
  const { isAuthenticated, isSuspended } = useAuth()
  if (isAuthenticated && !isSuspended) {
    return <DashboardLayout>{children}</DashboardLayout>
  }
  return <PublicLayout>{children}</PublicLayout>
}

export function AppRoutes() {
  return (
    <Suspense fallback={<PageSuspenseFallback />}>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/explore" element={<ExploreSkillsPage />} />
          <Route path="/skills/:id" element={<SkillDetailsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPolicyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />
        </Route>

        {/* Adaptive Community & Public Profile Views */}
        <Route
          path="/community"
          element={
            <AdaptiveShell>
              <CommunityPage />
            </AdaptiveShell>
          }
        />
        <Route
          path="/students/:profileId"
          element={
            <AdaptiveShell>
              <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
                <ProfilePage />
              </div>
            </AdaptiveShell>
          }
        />

        {/* Protected Student Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/profile/edit" element={<EditProfilePage />} />
            <Route path="/my-skills" element={<MySkillsPage />} />
            <Route path="/skills/add" element={<SkillFormPage />} />
            <Route path="/skills/:id/edit" element={<SkillFormPage />} />
            <Route path="/my-learning" element={<MyLearningPage />} />
            <Route path="/my-teaching" element={<MyTeachingPage />} />
            <Route path="/requests" element={<RequestsPage />} />
            <Route path="/connections" element={<ConnectionsPage />} />
            <Route path="/messages" element={<MessagesPage />} />
            <Route path="/messages/:conversationId" element={<MessagesPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>

        {/* Protected Admin Routes */}
        <Route element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/students" element={<ManageStudentsPage />} />
            <Route path="/admin/skills" element={<ManageSkillsPage />} />
            <Route path="/admin/requests" element={<ManageRequestsPage />} />
            <Route path="/admin/community" element={<ManageCommunityPage />} />
            <Route path="/admin/reports" element={<ManageReportsPage />} />
            <Route path="/admin/messages" element={<ContactMessagesPage />} />
          </Route>
        </Route>

        {/* 404 Fallback */}
        <Route element={<PublicLayout />}>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
  )
}
