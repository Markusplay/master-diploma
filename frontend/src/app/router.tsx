import { createRootRoute, createRoute, createRouter, Outlet, redirect } from '@tanstack/react-router'
import { AppShell } from '@/app/layouts/AppShell'
import { useAuthStore } from '@/features/auth/model/auth-store'
import { SeedVariantsPage } from '@/pages/admin/SeedVariantsPage'
import { AuthPage } from '@/pages/auth/AuthPage'
import { ImportsPage } from '@/pages/imports/ImportsPage'
import { CohortsPage } from '@/pages/cohorts/CohortsPage'
import { EventsPage } from '@/pages/events/EventsPage'
import { ExperimentsPage } from '@/pages/experiments/ExperimentsPage'
import { FeatureUsagePage } from '@/pages/features/FeatureUsagePage'
import { ForecastsPage } from '@/pages/forecasts/ForecastsPage'
import { FunnelsPage } from '@/pages/funnels/FunnelsPage'
import { OverviewPage } from '@/pages/overview/OverviewPage'
import { RecommendationsPage } from '@/pages/recommendations/RecommendationsPage'
import { ReportsPage } from '@/pages/reports/ReportsPage'
import { RetentionPage } from '@/pages/retention/RetentionPage'
import { RevenuePage } from '@/pages/revenue/RevenuePage'
import { SegmentsPage } from '@/pages/segments/SegmentsPage'
import { SettingsPage } from '@/pages/settings/SettingsPage'
import { isLocaleCode } from '@/shared/i18n/config'
import { pathWithLocale, preferredLocale } from '@/shared/i18n/locale-routing'
import { i18n } from '@/shared/i18n/i18n'

const rootRoute = createRootRoute({
  component: () => <Outlet />,
  beforeLoad: ({ location }) => {
    const locale = location.pathname.split('/').filter(Boolean)[0]

    if (!isLocaleCode(locale)) {
      throw redirect({ to: pathWithLocale(location.pathname, preferredLocale()) })
    }
  },
})

const localeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '$locale',
  beforeLoad: ({ params }) => {
    if (!isLocaleCode(params.locale)) {
      throw redirect({ to: pathWithLocale('/', preferredLocale()) })
    }

    if (i18n.resolvedLanguage !== params.locale) {
      void i18n.changeLanguage(params.locale)
    }
  },
  component: () => <Outlet />,
})

const authRoute = createRoute({
  getParentRoute: () => localeRoute,
  path: 'auth/$mode',
  component: AuthRouteComponent,
})

function AuthRouteComponent() {
  const { mode } = authRoute.useParams()
  const safeMode = mode === 'register' || mode === 'forgot' ? mode : 'login'

  return <AuthPage mode={safeMode} />
}

const protectedRoute = createRoute({
  getParentRoute: () => localeRoute,
  id: '_protected',
  beforeLoad: ({ params }) => {
    const token = useAuthStore.getState().token || localStorage.getItem('auth_token')

    if (!token) {
      throw redirect({
        to: '/$locale/auth/$mode',
        params: { locale: params.locale, mode: 'login' },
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

const settingsRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: 'settings',
  component: SettingsPage,
})

const importsRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: 'imports',
  component: ImportsPage,
})

const seedVariantsRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: 'admin/seed-variants',
  component: SeedVariantsPage,
})

const routeTree = rootRoute.addChildren([
  localeRoute.addChildren([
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
      settingsRoute,
      importsRoute,
      seedVariantsRoute,
    ]),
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
