import { createRootRoute, createRoute, createRouter, Outlet, redirect } from '@tanstack/react-router'
import { AppShell } from '@/app/layouts/AppShell'
import { useAuthStore } from '@/features/auth/model/auth-store'
import { AuthPage } from '@/pages/auth/AuthPage'
import { CohortsPage } from '@/pages/cohorts/CohortsPage'
import { EventsPage } from '@/pages/events/EventsPage'
import { ExperimentsPage } from '@/pages/experiments/ExperimentsPage'
import { FeatureUsagePage } from '@/pages/features/FeatureUsagePage'
import { ForecastsPage } from '@/pages/forecasts/ForecastsPage'
import { FunnelsPage } from '@/pages/funnels/FunnelsPage'
import { IntegrationsPage } from '@/pages/integrations/IntegrationsPage'
import { OverviewPage } from '@/pages/overview/OverviewPage'
import { RecommendationsPage } from '@/pages/recommendations/RecommendationsPage'
import { ReportsPage } from '@/pages/reports/ReportsPage'
import { RetentionPage } from '@/pages/retention/RetentionPage'
import { RevenuePage } from '@/pages/revenue/RevenuePage'
import { SegmentsPage } from '@/pages/segments/SegmentsPage'
import { SettingsPage } from '@/pages/settings/SettingsPage'

const rootRoute = createRootRoute({
  component: () => <Outlet />,
})

const authRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'auth/$mode',
  component: AuthRouteComponent,
})

function AuthRouteComponent() {
  const { mode } = authRoute.useParams()
  const safeMode = mode === 'register' || mode === 'forgot' ? mode : 'login'

  return <AuthPage mode={safeMode} />
}

const protectedRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: '_protected',
  beforeLoad: () => {
    const token = useAuthStore.getState().token || localStorage.getItem('auth_token')

    if (!token) {
      throw redirect({
        to: '/auth/$mode',
        params: { mode: 'login' },
      })
    }
  },
  component: AppShell,
})

const overviewRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: '/',
  component: OverviewPage,
})

const eventsRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: 'events',
  component: EventsPage,
})

const funnelsRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: 'funnels',
  component: FunnelsPage,
})

const retentionRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: 'retention',
  component: RetentionPage,
})

const cohortsRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: 'cohorts',
  component: CohortsPage,
})

const segmentsRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: 'segments',
  component: SegmentsPage,
})

const featureUsageRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: 'feature-usage',
  component: FeatureUsagePage,
})

const experimentsRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: 'experiments',
  component: ExperimentsPage,
})

const revenueRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: 'revenue',
  component: RevenuePage,
})

const forecastsRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: 'forecasts',
  component: ForecastsPage,
})

const recommendationsRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: 'recommendations',
  component: RecommendationsPage,
})

const reportsRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: 'reports',
  component: ReportsPage,
})

const integrationsRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: 'integrations',
  component: IntegrationsPage,
})

const settingsRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: 'settings',
  component: SettingsPage,
})

const routeTree = rootRoute.addChildren([
  authRoute,
  protectedRoute.addChildren([
    overviewRoute,
    eventsRoute,
    funnelsRoute,
    retentionRoute,
    cohortsRoute,
    segmentsRoute,
    featureUsageRoute,
    experimentsRoute,
    revenueRoute,
    forecastsRoute,
    recommendationsRoute,
    reportsRoute,
    integrationsRoute,
    settingsRoute,
  ]),
])

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
