import type { LucideIcon } from 'lucide-react'
import {
  Activity,
  BarChart3,
  Blocks,
  DatabaseZap,
  FlaskConical,
  Gauge,
  GitFork,
  LayoutDashboard,
  LineChart,
  Plug,
  ReceiptText,
  Settings,
  Sparkles,
  Table2,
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
  | '/imports'
  | '/integrations'
  | '/settings'
  | '/admin/seed-variants'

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
  { label: 'Data imports', to: '/imports', icon: DatabaseZap },
  { label: 'Integrations', to: '/integrations', icon: Plug },
  { label: 'Settings', to: '/settings', icon: Settings },
  { label: 'Seed Data', to: '/admin/seed-variants', icon: DatabaseZap },
]
