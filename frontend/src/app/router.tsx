import { createRootRoute, createRoute, createRouter, defaultParseSearch, Outlet, redirect } from '@tanstack/react-router'
import { AppShell } from '@/app/layouts/AppShell'
import { useAuthStore } from '@/features/auth/model/auth-store'
import { SeedVariantsPage } from '@/pages/admin/SeedVariantsPage'
import { AuthPage } from '@/pages/auth/AuthPage'
import { ImportsPage } from '@/pages/imports/ImportsPage'
import { IntegrationsPage } from '@/pages/integrations/IntegrationsPage'
import { ga4PropertyIdPattern } from '@/shared/api/google-integrations'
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

const integrationsRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: 'integrations',
  validateSearch: (search): { propertyId?: string; from?: string; to?: string } => {
    const propertyId = search.propertyId == null ? '' : String(search.propertyId)
    const day = (value: unknown): value is string =>
      typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value) &&
      Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value)
    return {
      propertyId: ga4PropertyIdPattern.test(propertyId) ? propertyId : undefined,
      ...(day(search.from) && day(search.to) && search.from <= search.to && { from: search.from, to: search.to }),
    }
  },
  component: GoogleIntegrationsRoute,
})

function GoogleIntegrationsRoute() {
  const search = integrationsRoute.useSearch()
  return <IntegrationsPage key={JSON.stringify(search)} search={search} />
}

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
      integrationsRoute,
      seedVariantsRoute,
    ]),
  ]),
])

export const router = createRouter({
  routeTree,
  parseSearch: (search) => {
    const parsed = defaultParseSearch(search)
    // Keep identifiers in emailed links exact, including values above Number.MAX_SAFE_INTEGER.
    const propertyId = new URLSearchParams(search).get('propertyId')
    if (propertyId && ga4PropertyIdPattern.test(propertyId)) return { ...parsed, propertyId }
    return parsed
  },
  defaultPreload: 'intent',
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
