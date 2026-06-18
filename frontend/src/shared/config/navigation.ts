import type { LucideIcon } from 'lucide-react'
import {
  Activity,
  BarChart3,
  BellDot,
  Blocks,
  FlaskConical,
  Gauge,
  GitFork,
  LayoutDashboard,
  LineChart,
  Plug,
  ReceiptText,
  Rocket,
  Settings,
  Sparkles,
  Table2,
  Target,
  Users,
} from 'lucide-react'

export type AppRoutePath =
  | '/'
  | '/events'
  | '/funnels'
  | '/retention'
  | '/cohorts'
  | '/segments'
  | '/feature-usage'
  | '/experiments'
  | '/revenue'
  | '/forecasts'
  | '/recommendations'
  | '/reports'
  | '/integrations'
  | '/settings'

export interface NavigationItem {
  label: string
  to: AppRoutePath
  icon: LucideIcon
}

export const navigationItems: NavigationItem[] = [
  { label: 'Overview', to: '/', icon: LayoutDashboard },
  { label: 'Events', to: '/events', icon: Activity },
  { label: 'Funnels', to: '/funnels', icon: GitFork },
  { label: 'Retention', to: '/retention', icon: Gauge },
  { label: 'Cohorts', to: '/cohorts', icon: Table2 },
  { label: 'User Segments', to: '/segments', icon: Users },
  { label: 'Feature Usage', to: '/feature-usage', icon: Blocks },
  { label: 'Experiments', to: '/experiments', icon: FlaskConical },
  { label: 'Revenue', to: '/revenue', icon: ReceiptText },
  { label: 'Forecasts', to: '/forecasts', icon: LineChart },
  { label: 'Recommendations', to: '/recommendations', icon: Sparkles },
  { label: 'Reports', to: '/reports', icon: BarChart3 },
  { label: 'Integrations', to: '/integrations', icon: Plug },
  { label: 'Settings', to: '/settings', icon: Settings },
]

export const products = ['Analytics Cloud', 'Workspace Suite', 'Billing Platform']

export const dateRanges = [
  { value: '7d', label: 'Last 7 days' },
  { value: '14d', label: 'Last 14 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
  { value: '12m', label: 'Last 12 months' },
] as const

export const notificationItems = [
  { icon: BellDot, label: 'Activation anomaly detected', meta: '8 min ago' },
  { icon: Rocket, label: 'Revenue forecast updated', meta: '26 min ago' },
  { icon: Target, label: 'Experiment reached 95% confidence', meta: 'Today' },
]
