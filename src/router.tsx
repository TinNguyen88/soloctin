import { lazy, Suspense } from 'react'
import { createRootRoute, createRoute, createRouter, Outlet } from '@tanstack/react-router'
import { HomePage } from '@/pages/HomePage'
import { RouteLoadingFallback } from '@/components/layout/RouteLoadingFallback'

// HomePage is the entry point and loads eagerly. Every other route is
// code-split so its JS (including camera/canvas logic for the scan
// features) is only downloaded when the user actually navigates there.
const LensScanPage = lazy(() =>
  import('@/pages/LensScanPage').then((m) => ({ default: m.LensScanPage }))
)
const InfraredPage = lazy(() =>
  import('@/pages/InfraredPage').then((m) => ({ default: m.InfraredPage }))
)
const ChecklistPage = lazy(() =>
  import('@/pages/ChecklistPage').then((m) => ({ default: m.ChecklistPage }))
)
const HistoryPage = lazy(() =>
  import('@/pages/HistoryPage').then((m) => ({ default: m.HistoryPage }))
)
const SettingsPage = lazy(() =>
  import('@/pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
)
const AboutPage = lazy(() => import('@/pages/AboutPage').then((m) => ({ default: m.AboutPage })))
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
)

const rootRoute = createRootRoute({
  component: () => (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Outlet />
    </Suspense>
  ),
  notFoundComponent: NotFoundPage,
})

const homeRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: HomePage })
const lensScanRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/lens-scan',
  component: LensScanPage,
})
const infraredRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/infrared',
  component: InfraredPage,
})
const checklistRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/checklist',
  component: ChecklistPage,
})
const historyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/history',
  component: HistoryPage,
})
const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/settings',
  component: SettingsPage,
})
const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/about',
  component: AboutPage,
})

const routeTree = rootRoute.addChildren([
  homeRoute,
  lensScanRoute,
  infraredRoute,
  checklistRoute,
  historyRoute,
  settingsRoute,
  aboutRoute,
])

export const router = createRouter({ routeTree, defaultNotFoundComponent: NotFoundPage })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
