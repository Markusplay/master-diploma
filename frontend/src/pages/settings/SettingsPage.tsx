import type { ColumnDef } from '@tanstack/react-table'
import { Bell, Building2, KeyRound, Palette, SlidersHorizontal, UserCog, Users } from 'lucide-react'
import { PageHeader } from '@/widgets/layout/PageHeader'
import { useThemeStore } from '@/features/theme/model/theme-store'
import { useSettingsQuery } from '@/shared/api/queries'
import { useI18n } from '@/shared/i18n/use-i18n'
import type { SettingsUser } from '@/shared/types/product-analytics'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'
import { DataTable } from '@/shared/ui/data-table'
import { ErrorState, PageLoader } from '@/shared/ui/page-state'

const settingsTabs = [
  { label: 'General', icon: Building2 },
  { label: 'Users', icon: Users },
  { label: 'Roles', icon: KeyRound },
  { label: 'Notifications', icon: Bell },
  { label: 'KPIs', icon: SlidersHorizontal },
  { label: 'Integrations', icon: UserCog },
  { label: 'Profile', icon: UserCog },
  { label: 'Theme', icon: Palette },
]

const generalLabels: Record<string, string> = {
  companyName: 'Company Name',
  workspaceName: 'Workspace Name',
  timezone: 'Timezone',
  currency: 'Currency',
}

const userColumns: ColumnDef<SettingsUser, unknown>[] = [
  { accessorKey: 'name', header: 'Users', cell: ({ row }) => <span className="font-medium">{row.original.name}</span> },
  { accessorKey: 'email', header: 'Email' },
  { accessorKey: 'role', header: 'Role', cell: ({ row }) => <Badge variant="outline">{row.original.role}</Badge> },
  { accessorKey: 'status', header: 'Status' },
]

export function SettingsPage() {
  const settingsQuery = useSettingsQuery()
  const { t } = useI18n()
  const theme = useThemeStore((state) => state.theme)
  const setTheme = useThemeStore((state) => state.setTheme)

  if (settingsQuery.isLoading) {
    return <PageLoader />
  }

  if (settingsQuery.isError || !settingsQuery.data) {
    return <ErrorState description="Settings could not be loaded." onAction={() => settingsQuery.refetch()} title="Settings unavailable" />
  }

  return (
    <div>
      <PageHeader
        description="Workspace configuration, access model, alerts, KPI targets, integrations, profile, and theme."
        title="Settings"
      />

      <div className="grid gap-5 xl:grid-cols-[260px_1fr]">
        <div className="rounded-lg border bg-card p-2">
          {settingsTabs.map((tab) => {
            const Icon = tab.icon

            return (
              <button
                className="flex h-10 w-full items-center gap-3 rounded-md px-3 text-left text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                key={tab.label}
                type="button"
              >
                <Icon className="size-4" />
                {t(tab.label)}
              </button>
            )
          })}
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>General</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              {Object.entries(settingsQuery.data.general).map(([key, value]) => (
                <label className="block space-y-1.5" key={key}>
                  <span className="text-sm font-medium capitalize">{t(generalLabels[key] ?? key)}</span>
                  <input className="h-10 w-full rounded-md border bg-background px-3 text-sm" readOnly value={value} />
                </label>
              ))}
            </CardContent>
          </Card>

          <DataTable columns={userColumns} data={settingsQuery.data.users} />

          <div className="grid gap-5 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Roles</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {settingsQuery.data.roles.map((role) => (
                  <div className="rounded-md border p-3" key={role.role}>
                    <p className="font-semibold">{t(role.role)}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {role.permissions.map((permission) => (
                        <Badge key={permission} variant="secondary">
                          {permission}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Notifications</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {settingsQuery.data.notificationRules.map((rule) => (
                  <label className="flex items-center justify-between rounded-md border p-3" key={rule.id}>
                    <span className="font-medium">{t(rule.name)}</span>
                    <input checked={rule.enabled} readOnly type="checkbox" />
                  </label>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>KPIs</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {settingsQuery.data.kpiTargets.map((target) => (
                  <div className="grid grid-cols-3 gap-3 rounded-md border p-3 text-sm" key={target.kpi}>
                    <span className="font-medium">{t(target.kpi)}</span>
                    <span>{target.target}</span>
                    <span className="text-muted-foreground">{t(target.owner)}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Theme</CardTitle>
              </CardHeader>
              <CardContent className="flex gap-2">
                <Button onClick={() => setTheme('light')} type="button" variant={theme === 'light' ? 'default' : 'outline'}>
                  Light
                </Button>
                <Button onClick={() => setTheme('dark')} type="button" variant={theme === 'dark' ? 'default' : 'outline'}>
                  Dark
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
