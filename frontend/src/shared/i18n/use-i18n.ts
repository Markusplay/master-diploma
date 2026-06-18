import { Children, isValidElement, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { getIntlLocale, isLocaleCode, localeOptions, type LocaleCode } from '@/shared/i18n/config'

function translateNode(t: (key: string, values?: Record<string, string | number>) => string, node: ReactNode): ReactNode {
  return Children.map(node, (child) => {
    if (typeof child === 'string') {
      return t(child)
    }

    if (Array.isArray(child)) {
      return translateNode(t, child)
    }

    if (isValidElement(child)) {
      return child
    }

    return child
  })
}

export function useI18n() {
  const { i18n, t: translate } = useTranslation()
  const locale = isLocaleCode(i18n.resolvedLanguage) ? i18n.resolvedLanguage : 'en'
  const t = (key: string, values?: Record<string, string | number>) => translate(key, values)

  return {
    locale,
    intlLocale: getIntlLocale(locale),
    localeOptions,
    setLocale: (nextLocale: LocaleCode) => {
      void i18n.changeLanguage(nextLocale)
    },
    t,
    translateNode: (node: ReactNode) => translateNode(t, node),
  }
}
