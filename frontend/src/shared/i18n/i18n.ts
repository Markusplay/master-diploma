import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'
import de from '@/shared/i18n/messages/de.json'
import en from '@/shared/i18n/messages/en.json'
import es from '@/shared/i18n/messages/es.json'
import fr from '@/shared/i18n/messages/fr.json'
import uk from '@/shared/i18n/messages/uk.json'
import { defaultLocale, isLocaleCode, localeStorageKey } from '@/shared/i18n/config'

const resources = {
  en: { translation: en },
  uk: { translation: uk },
  de: { translation: de },
  fr: { translation: fr },
  es: { translation: es },
} as const

function syncDocumentLanguage(language: string | undefined) {
  if (typeof document === 'undefined') {
    return
  }

  document.documentElement.lang = isLocaleCode(language) ? language : defaultLocale
}

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: defaultLocale,
    supportedLngs: Object.keys(resources),
    load: 'languageOnly',
    cleanCode: true,
    defaultNS: 'translation',
    ns: ['translation'],
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
      lookupLocalStorage: localeStorageKey,
    },
    interpolation: {
      escapeValue: false,
      prefix: '{',
      suffix: '}',
    },
    returnEmptyString: false,
  })
  .then(() => syncDocumentLanguage(i18n.resolvedLanguage ?? i18n.language))

i18n.on('languageChanged', syncDocumentLanguage)

export { i18n }
