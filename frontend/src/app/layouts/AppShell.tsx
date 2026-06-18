import { Link, Outlet, useNavigate, useRouterState } from '@tanstack/react-router'
import {
  Bell,
  CalendarDays,
  ChevronDown,
  Languages,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  Search,
  Sun,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useAuthStore } from '@/features/auth/model/auth-store'
import { useThemeStore } from '@/features/theme/model/theme-store'
import { useWorkspaceStore } from '@/features/workspace/model/workspace-store'
import { dateRanges, navigationItems, notificationItems, products } from '@/shared/config/navigation'
import type { LocaleCode } from '@/shared/i18n/config'
import { useI18n } from '@/shared/i18n/use-i18n'
import { cn } from '@/shared/lib/cn'
import type { DateRangeOption } from '@/shared/types/product-analytics'
import { Button } from '@/shared/ui/button'

export function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const theme = useThemeStore((state) => state.theme)
  const toggleTheme = useThemeStore((state) => state.toggleTheme)
  const product = useWorkspaceStore((state) => state.product)
  const dateRange = useWorkspaceStore((state) => state.dateRange)
  const setProduct = useWorkspaceStore((state) => state.setProduct)
  const setDateRange = useWorkspaceStore((state) => state.setDateRange)
  const { locale, localeOptions, setLocale, t } = useI18n()

  const currentPage = useMemo(
    () => t(navigationItems.find((item) => item.to === pathname)?.label ?? 'Overview'),
    [pathname, t],
  )

  const handleLogout = () => {
    logout()
    navigate({ to: '/auth/$mode', params: { mode: 'login' } })
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-72 border-r bg-card transition-transform lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <aside className="flex h-full flex-col">
          <div className="flex h-16 items-center justify-between border-b px-4">
            <Link className="flex items-center gap-3" onClick={() => setSidebarOpen(false)} to="/">
              <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <PanelLeftClose className="size-5" />
              </div>
              <div className="leading-tight">
                <p className="text-sm font-semibold">ProductPulse</p>
                <p className="text-xs text-muted-foreground">{t('Analytics IS')}</p>
              </div>
            </Link>
            <Button
              aria-label="Close navigation"
              className="lg:hidden"
              onClick={() => setSidebarOpen(false)}
              size="icon"
              type="button"
              variant="ghost"
            >
              <X />
            </Button>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
            {navigationItems.map((item) => {
              const Icon = item.icon
              const active = item.to === '/' ? pathname === '/' : pathname.startsWith(item.to)

              return (
                <Link
                  className={cn(
                    'flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground',
                    active && 'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground',
                  )}
                  key={item.to}
                  onClick={() => setSidebarOpen(false)}
                  to={item.to}
                >
                  <Icon className="size-4" />
                  <span>{t(item.label)}</span>
                </Link>
              )
            })}
          </nav>

          <div className="border-t p-4">
            <div className="rounded-lg border bg-muted/30 p-3">
              <p className="text-xs font-semibold uppercase text-muted-foreground">{t('Mock mode')}</p>
              <p className="mt-1 text-sm font-medium">{t('Ready for NestJS GraphQL')}</p>
            </div>
          </div>
        </aside>
      </div>

      {sidebarOpen ? (
        <button
          aria-label="Close navigation overlay"
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
          type="button"
        />
      ) : null}

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
          <div className="flex min-h-16 flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center lg:justify-between lg:px-6">
            <div className="flex items-center gap-3">
              <Button
                aria-label="Open navigation"
                className="lg:hidden"
                onClick={() => setSidebarOpen(true)}
                size="icon"
                type="button"
                variant="outline"
              >
                <Menu />
              </Button>
              <div>
                <p className="text-xs font-semibold uppercase text-muted-foreground">{t('Product Analytics')}</p>
                <h1 className="text-xl font-semibold tracking-normal">{currentPage}</h1>
              </div>
            </div>

            <div className="flex flex-col gap-2 md:flex-row md:items-center">
              <label className="relative block md:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <span className="sr-only">{t('Global search')}</span>
                <input
                  className="h-9 w-full rounded-md border bg-card pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
                  placeholder={t('Search events, users, reports')}
                  type="search"
                />
              </label>

              <label className="relative">
                <span className="sr-only">{t('Product selector')}</span>
                <select
                  className="h-9 min-w-44 appearance-none rounded-md border bg-card px-3 pr-8 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
                  onChange={(event) => setProduct(event.target.value)}
                  value={product}
                >
                  {products.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              </label>

              <label className="relative">
                <CalendarDays className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <span className="sr-only">{t('Date range selector')}</span>
                <select
                  className="h-9 min-w-40 appearance-none rounded-md border bg-card pl-9 pr-8 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
                  onChange={(event) => setDateRange(event.target.value as DateRangeOption)}
                  value={dateRange}
                >
                  {dateRanges.map((range) => (
                    <option key={range.value} value={range.value}>
                      {t(range.label)}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              </label>

              <label className="relative">
                <Languages className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <span className="sr-only">{t('Language selector')}</span>
                <select
                  className="h-9 min-w-36 appearance-none rounded-md border bg-card pl-9 pr-8 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
                  onChange={(event) => setLocale(event.target.value as LocaleCode)}
                  value={locale}
                >
                  {localeOptions.map((option) => (
                    <option key={option.code} value={option.code}>
                      {option.nativeLabel}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              </label>

              <details className="group relative">
                <summary className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-md border bg-card transition-colors hover:bg-accent">
                  <Bell className="size-4" />
                  <span className="absolute right-1 top-1 size-2 rounded-full bg-rose-500" />
                </summary>
                <div className="absolute right-0 mt-2 w-80 rounded-lg border bg-popover p-2 text-popover-foreground shadow-lg">
                  {notificationItems.map((item) => {
                    const Icon = item.icon

                    return (
                      <div className="flex gap-3 rounded-md p-3 hover:bg-muted" key={item.label}>
                        <Icon className="mt-0.5 size-4 text-primary" />
                        <div>
                          <p className="text-sm font-medium">{t(item.label)}</p>
                          <p className="text-xs text-muted-foreground">{item.meta}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </details>

              <Button aria-label="Toggle theme" onClick={toggleTheme} size="icon" type="button" variant="outline">
                {theme === 'dark' ? <Sun /> : <Moon />}
              </Button>

              <div className="flex items-center gap-2 rounded-md border bg-card px-2 py-1">
                <div className="flex size-8 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">
                  {user?.avatarInitials ?? 'PA'}
                </div>
                <div className="hidden leading-tight md:block">
                  <p className="text-sm font-medium">{user?.name ?? t('Analytics User')}</p>
                  <p className="text-xs text-muted-foreground">{t(user?.role ?? 'Analyst')}</p>
                </div>
                <Button aria-label="Logout" onClick={handleLogout} size="icon" type="button" variant="ghost">
                  <LogOut />
                </Button>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1600px] px-4 py-5 lg:px-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
