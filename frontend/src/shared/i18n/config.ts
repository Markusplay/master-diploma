export type LocaleCode = 'en' | 'uk' | 'de' | 'fr' | 'es'

export interface LocaleOption {
  code: LocaleCode
  label: string
  nativeLabel: string
  intlLocale: string
}

export const defaultLocale: LocaleCode = 'en'
export const localeStorageKey = 'product-analytics-locale-code'

export const localeOptions: LocaleOption[] = [
  { code: 'en', label: 'English', nativeLabel: 'English', intlLocale: 'en-US' },
  { code: 'uk', label: 'Ukrainian', nativeLabel: 'Українська', intlLocale: 'uk-UA' },
  { code: 'de', label: 'German', nativeLabel: 'Deutsch', intlLocale: 'de-DE' },
  { code: 'fr', label: 'French', nativeLabel: 'Français', intlLocale: 'fr-FR' },
  { code: 'es', label: 'Spanish', nativeLabel: 'Español', intlLocale: 'es-ES' },
]

export function isLocaleCode(value: string | undefined): value is LocaleCode {
  return !!value && localeOptions.some((locale) => locale.code === value)
}

export function getIntlLocale(locale: string | undefined) {
  return localeOptions.find((option) => option.code === locale)?.intlLocale ?? 'en-US'
}
