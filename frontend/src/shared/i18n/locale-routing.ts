import { defaultLocale, isLocaleCode, localeStorageKey, type LocaleCode } from '@/shared/i18n/config'

export function localeFromPathname(pathname: string): LocaleCode | undefined {
  const segment = pathname.split('/').filter(Boolean)[0]

  return isLocaleCode(segment) ? segment : undefined
}

export function pathWithoutLocale(pathname: string) {
  const parts = pathname.split('/').filter(Boolean)

  if (isLocaleCode(parts[0])) {
    parts.shift()
  }

  return parts.length > 0 ? `/${parts.join('/')}` : '/'
}

export function pathWithLocale(pathname: string, locale: LocaleCode) {
  const path = pathWithoutLocale(pathname)

  return path === '/' ? `/${locale}` : `/${locale}${path}`
}

export function preferredLocale(): LocaleCode {
  const storedLocale = localStorage.getItem(localeStorageKey)

  if (isLocaleCode(storedLocale ?? undefined)) {
    return storedLocale as LocaleCode
  }

  return defaultLocale
}
