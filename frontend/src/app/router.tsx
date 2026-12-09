import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom'
import { AuthPage } from '../features/auth/AuthPage'
import { SiteLayout } from '../features/public/SiteLayout'
import { TopicPage, type PublicTopic } from '../features/public/TopicPage'
import { hasAuthSession } from '../features/auth/authSession'
import { LegalPage } from '../features/public/LegalPage'
import { useProfileQuery } from '../services/authApi'

const HomePage = lazy(() => import('../features/public/HomePage').then((module) => ({ default: module.HomePage })))
const DashboardPage = lazy(() => import('../features/dashboard/DashboardPage').then((module) => ({ default: module.DashboardPage })))
const CardsPage = lazy(() => import('../features/dashboard/CardsPage').then((module) => ({ default: module.CardsPage })))
const CustomerWorkspacePage = lazy(() => import('../features/dashboard/WorkspacePages').then((module) => ({ default: module.CustomerWorkspacePage })))
const AdminConsolePage = lazy(() => import('../features/dashboard/AdminConsolePage').then((module) => ({ default: module.AdminConsolePage })))
const ResetPasswordPage = lazy(() => import('../features/auth/ResetPasswordPage').then((module) => ({ default: module.ResetPasswordPage })))
const ProfileCompletionPage = lazy(() => import('../features/auth/ProfileCompletionPage').then((module) => ({ default: module.ProfileCompletionPage })))

function RouteLoading({ label = 'Loading Veltro' }: { label?: string }) {
  return <div className="route-loading" role="status">{label}<span>…</span></div>
}

function ProfileGate() {
  const { data: profile, isLoading, isError, refetch } = useProfileQuery()
  if (!hasAuthSession()) return <Navigate to="/login" replace />
  if (isLoading) return <RouteLoading label="Securing your account" />
  if (isError || !profile) return <div className="route-loading" role="alert">We couldn’t verify your account profile. <button type="button" onClick={() => void refetch()}>Try again</button></div>
  if (!profile.profileComplete) return <Navigate to="/complete-profile" replace />
  return <Outlet />
}

function AppRoute() {
  return hasAuthSession()
    ? <Suspense fallback={<RouteLoading label="Loading your account" />}><DashboardPage /></Suspense>
    : <Navigate to="/login" replace state={{ from: '/app' }} />
}

function CardsRoute() {
  return hasAuthSession()
    ? <Suspense fallback={<RouteLoading label="Loading your cards" />}><CardsPage /></Suspense>
    : <Navigate to="/login" replace state={{ from: '/app/cards' }} />
}

function CustomerWorkspaceRoute() {
  return hasAuthSession()
    ? <Suspense fallback={<RouteLoading label="Loading account tools" />}><CustomerWorkspacePage /></Suspense>
    : <Navigate to="/login" replace state={{ from: '/app' }} />
}

function AdminRoute() {
  return hasAuthSession()
    ? <Suspense fallback={<RouteLoading label="Loading admin console" />}><AdminConsolePage /></Suspense>
    : <Navigate to="/login" replace state={{ from: '/admin' }} />
}

function AuthRoute({ mode }: { mode: 'login' | 'register' | 'forgot' }) {
  if (mode !== 'forgot' && hasAuthSession()) return <Navigate to="/app" replace />
  return <AuthPage mode={mode} />
}

function CompleteProfileRoute() {
  if (!hasAuthSession()) return <Navigate to="/login" replace />
  return <Suspense fallback={<RouteLoading label="Preparing account setup" />}><ProfileCompletionPage /></Suspense>
}

const topic = (name: PublicTopic) => <TopicPage topic={name} />

export const router = createBrowserRouter([
  {
    element: <SiteLayout />,
    children: [
      { path: '/', element: <Suspense fallback={<RouteLoading />}><HomePage /></Suspense> },
      { path: '/about', element: topic('about') },
      { path: '/banking', element: topic('banking') },
      { path: '/loans', element: topic('loans') },
      { path: '/savings', element: topic('savings') },
      { path: '/features', element: topic('features') },
      { path: '/faq', element: topic('faq') },
      { path: '/privacy', element: <LegalPage kind="privacy" /> },
      { path: '/terms', element: <LegalPage kind="terms" /> },
      { path: '/login', element: <AuthRoute mode="login" /> },
      { path: '/register', element: <AuthRoute mode="register" /> },
      { path: '/forgot-password', element: <AuthRoute mode="forgot" /> },
      { path: '/reset-password', element: <Suspense fallback={<RouteLoading />}><ResetPasswordPage /></Suspense> },
    ],
  },
  { path: '/complete-profile', element: <CompleteProfileRoute /> },
  { element: <ProfileGate />, children: [
    { path: '/app', element: <AppRoute /> },
    { path: '/app/cards', element: <CardsRoute /> },
    { path: '/app/:section', element: <CustomerWorkspaceRoute /> },
    { path: '/admin', element: <AdminRoute /> },
  ] },
  { path: '*', element: <Navigate to="/" replace /> },
])
