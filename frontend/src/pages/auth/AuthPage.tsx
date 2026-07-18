import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate, useRouterState } from '@tanstack/react-router'
import { BarChart3, ChevronDown, Languages, Loader2, Lock, Mail, UserRound } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { useAuthStore } from '@/features/auth/model/auth-store'
import type { LocaleCode } from '@/shared/i18n/config'
import { localeFromPathname, pathWithLocale } from '@/shared/i18n/locale-routing'
import { useI18n } from '@/shared/i18n/use-i18n'
import type { UserRole } from '@/shared/types/product-analytics'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/shared/ui/card'

type AuthMode = 'login' | 'register' | 'forgot'

interface AuthPageProps {
  mode: AuthMode
}

const roles: UserRole[] = ['Admin', 'Product Manager', 'Analyst']

const authSchema = z
  .object({
    mode: z.enum(['login', 'register', 'forgot']),
    email: z.string().email('Enter a valid work email'),
    password: z.string().optional(),
    name: z.string().optional(),
    role: z.enum(['Admin', 'Product Manager', 'Analyst']).optional(),
  })
  .superRefine((value, context) => {
    if (value.mode !== 'forgot' && (!value.password || value.password.length < 6)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Password must contain at least 6 characters',
        path: ['password'],
      })
    }

    if (value.mode === 'register' && (!value.name || value.name.length < 2)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Name is required',
        path: ['name'],
      })
    }
  })

type AuthFormValues = z.infer<typeof authSchema>

const copyByMode: Record<AuthMode, { title: string; description: string; button: string }> = {
  login: {
    title: 'Sign in to ProductPulse',
    description: 'Use demo credentials such as admin@analytics.local with any 6 character password.',
    button: 'Sign in',
  },
  register: {
    title: 'Create analytics workspace',
    description: 'Create an account in the product analytics workspace.',
    button: 'Create account',
  },
  forgot: {
    title: 'Reset password',
    description: 'Receive password recovery instructions from the backend.',
    button: 'Send instructions',
  },
}

export function AuthPage({ mode }: AuthPageProps) {
  const navigate = useNavigate()
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const { locale, localeOptions, setLocale, t } = useI18n()
  const routeLocale = localeFromPathname(pathname) ?? locale
  const login = useAuthStore((state) => state.login)
  const registerUser = useAuthStore((state) => state.register)
  const forgotPassword = useAuthStore((state) => state.forgotPassword)
  const form = useForm<AuthFormValues>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      mode,
      email: mode === 'login' ? 'admin@analytics.local' : '',
      password: '',
      name: '',
      role: 'Analyst',
    },
  })

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    reset,
  } = form

  useEffect(() => {
    reset({
      mode,
      email: mode === 'login' ? 'admin@analytics.local' : '',
      password: '',
      name: '',
      role: 'Analyst',
    })
  }, [mode, reset])

  const onSubmit = async (values: AuthFormValues) => {
    try {
      if (mode === 'forgot') {
        await forgotPassword(values.email)
        toast.success(t('Password recovery instructions were sent', { email: values.email }))
        navigate({ to: '/$locale/auth/$mode', params: { locale: routeLocale, mode: 'login' } })
        return
      }

      if (mode === 'register') {
        await registerUser({
          email: values.email,
          password: values.password ?? '',
          name: values.name ?? '',
          role: values.role ?? 'Analyst',
        })
        toast.success(t('Account created'))
        navigate({ to: '/$locale', params: { locale: routeLocale } })
        return
      }

      await login({ email: values.email, password: values.password ?? '' })
      toast.success(t('Signed in'))
      navigate({ to: '/$locale', params: { locale: routeLocale } })
    } catch (error) {
      toast.error(error instanceof Error ? t(error.message) : t('Authentication failed'))
    }
  }

  const copy = copyByMode[mode]

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/40 px-4 py-10">
      <label className="absolute right-4 top-4">
        <Languages className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <span className="sr-only">{t('Language selector')}</span>
        <select
          className="h-9 min-w-36 appearance-none rounded-md border bg-card pl-9 pr-8 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
          onChange={(event) => {
            const nextLocale = event.target.value as LocaleCode

            setLocale(nextLocale)
            navigate({ to: pathWithLocale(pathname, nextLocale) })
          }}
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
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <BarChart3 className="size-6" />
          </div>
          <CardTitle className="pt-3 text-2xl">{copy.title}</CardTitle>
          <CardDescription>{copy.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <input type="hidden" value={mode} {...register('mode')} />

            {mode === 'register' ? (
              <label className="block space-y-1.5">
                <span className="text-sm font-medium">{t('Full name')}</span>
                <span className="relative block">
                  <UserRound className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
                    placeholder="Marta Kovalenko"
                    {...register('name')}
                  />
                </span>
                {errors.name ? <span className="text-xs text-destructive">{t(errors.name.message ?? '')}</span> : null}
              </label>
            ) : null}

            <label className="block space-y-1.5">
              <span className="text-sm font-medium">{t('Email')}</span>
              <span className="relative block">
                <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
                  placeholder="admin@analytics.local"
                  type="email"
                  {...register('email')}
                />
              </span>
              {errors.email ? <span className="text-xs text-destructive">{t(errors.email.message ?? '')}</span> : null}
            </label>

            {mode !== 'forgot' ? (
              <label className="block space-y-1.5">
                <span className="text-sm font-medium">{t('Password')}</span>
                <span className="relative block">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
                    placeholder="analytics123"
                    type="password"
                    {...register('password')}
                  />
                </span>
                {errors.password ? <span className="text-xs text-destructive">{t(errors.password.message ?? '')}</span> : null}
              </label>
            ) : null}

            {mode === 'register' ? (
              <label className="block space-y-1.5">
                <span className="text-sm font-medium">{t('Role')}</span>
                <select
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
                  {...register('role')}
                >
                  {roles.map((role) => (
                    <option key={role} value={role}>
                      {t(role)}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}

            <Button className="w-full" disabled={isSubmitting} type="submit">
              {isSubmitting ? <Loader2 className="animate-spin" /> : null}
              {copy.button}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-2 text-sm">
          {mode === 'login' ? (
            <>
              <Link className="text-primary hover:underline" params={{ locale: routeLocale, mode: 'forgot' }} to="/$locale/auth/$mode">
                {t('Forgot password?')}
              </Link>
              <span className="text-muted-foreground">
                {t('Need an account?')}{' '}
                <Link className="text-primary hover:underline" params={{ locale: routeLocale, mode: 'register' }} to="/$locale/auth/$mode">
                  {t('Register')}
                </Link>
              </span>
            </>
          ) : (
            <Link className="text-primary hover:underline" params={{ locale: routeLocale, mode: 'login' }} to="/$locale/auth/$mode">
              {t('Back to sign in')}
            </Link>
          )}
        </CardFooter>
      </Card>
    </main>
  )
}
