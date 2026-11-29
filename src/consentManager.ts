import { analyticsConfig } from './analyticsConfig'
import type { Locale } from './content'

export const CONSENT_STORAGE_KEY = 'ar-cookie-consent-v1'

export type ConsentRecord = {
  version: 1
  necessary: true
  analytics: boolean
  updatedAt: string
  locale: Locale
}

type ConsentListener = () => void

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
    ym?: ((counterId: number, action: string, ...args: unknown[]) => void) & {
      a?: unknown[]
      l?: number
    }
    __arConsentBootstrapped?: boolean
    __arGaLoadedFor?: string
    __arYmLoadedFor?: number
  }
}

const VALID_CONSENT_LOCALES: readonly Locale[] = ['ru', 'en', 'de', 'zh']

function isSupportedConsentLocale(val: unknown): val is Locale {
  return typeof val === 'string' && (VALID_CONSENT_LOCALES as readonly string[]).includes(val)
}

const listeners = new Set<ConsentListener>()
let preferencesModalOpen = false

function emitChange() {
  listeners.forEach((fn) => fn())
}

export function subscribeConsent(listener: ConsentListener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function isConsentPreferencesOpen(): boolean {
  return preferencesModalOpen
}

export function setConsentPreferencesOpen(next: boolean): void {
  if (preferencesModalOpen === next) return
  preferencesModalOpen = next
  emitChange()
}

export function openConsentPreferences(): void {
  setConsentPreferencesOpen(true)
}

export function readConsentRecord(): ConsentRecord | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<ConsentRecord>
    if (parsed && parsed.version === 1 && typeof parsed.analytics === 'boolean') {
      return {
        version: 1,
        necessary: true,
        analytics: parsed.analytics,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
        locale: isSupportedConsentLocale(parsed.locale) ? parsed.locale : 'en',
      }
    }
  } catch {
    // Ignore storage read errors in restricted browsing modes
  }
  return null
}

/**
 * Ensures Google Consent Mode v2 default state (`denied`) is registered
 * before any optional measurement tag could ever initialize.
 */
export function ensureConsentModeDefaults(): void {
  if (typeof window === 'undefined' || window.__arConsentBootstrapped) return
  window.__arConsentBootstrapped = true

  window.dataLayer = window.dataLayer || []
  if (!window.gtag) {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer!.push(args)
    }
  }

  window.gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    functionality_storage: 'granted',
    security_storage: 'granted',
    wait_for_update: 500,
  })
}

function clearAnalyticsCookies(): void {
  if (typeof document === 'undefined') return
  const prefixes = ['_ga', '_gid', '_gat', '_ym_uid', '_ym_d', '_ym_isad', '_ym_visorc']
  const hostParts = window.location.hostname.split('.')
  const rootDomain =
    hostParts.length >= 2 ? `.${hostParts.slice(-2).join('.')}` : window.location.hostname

  const cookies = document.cookie ? document.cookie.split(';') : []
  for (const entry of cookies) {
    const eqIdx = entry.indexOf('=')
    const rawName = (eqIdx > -1 ? entry.slice(0, eqIdx) : entry).trim()
    if (!rawName) continue
    if (prefixes.some((prefix) => rawName === prefix || rawName.startsWith(`${prefix}_`))) {
      document.cookie = `${rawName}=; path=/; max-age=0; SameSite=Lax`
      document.cookie = `${rawName}=; path=/; domain=${window.location.hostname}; max-age=0; SameSite=Lax`
      document.cookie = `${rawName}=; path=/; domain=${rootDomain}; max-age=0; SameSite=Lax`
    }
  }
}

function canLoadYandexMetrika(locale: Locale): boolean {
  if (!analyticsConfig.ymCounterId) return false
  if (locale === 'ru') return true
  return analyticsConfig.allowYmInEnContour
}

function canLoadGoogleAnalytics(locale: Locale): boolean {
  if (!analyticsConfig.gaMeasurementId) return false
  if (locale === 'ru') return analyticsConfig.allowGaInRuContour
  return true
}

function loadYandexMetrika(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  const counterNum = Number.parseInt(analyticsConfig.ymCounterId, 10)
  if (!Number.isFinite(counterNum) || counterNum <= 0) return
  if (window.__arYmLoadedFor === counterNum) return

  window.__arYmLoadedFor = counterNum

  if (!window.ym) {
    const ymFn = function (...args: unknown[]) {
      ;(ymFn.a = ymFn.a || []).push(args)
    } as NonNullable<Window['ym']>
    ymFn.l = Date.now()
    window.ym = ymFn
  }

  const existingScript = document.querySelector<HTMLScriptElement>(
    'script[data-ar-analytics="yandex-metrika"]',
  )
  if (!existingScript) {
    const script = document.createElement('script')
    script.async = true
    script.src = 'https://mc.yandex.ru/metrika/tag.js'
    script.dataset.arAnalytics = 'yandex-metrika'
    script.onerror = () => {
      // Fail gracefully with zero unhandled error if blocked by network/content blockers
      window.__arYmLoadedFor = undefined
    }
    document.head.appendChild(script)
  }

  window.ym(counterNum, 'init', {
    ...analyticsConfig.ymOptions,
    defer: true,
  })
  window.ym(counterNum, 'hit', window.location.href, {
    title: document.title,
  })
}

function loadGoogleAnalytics(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  const measurementId = analyticsConfig.gaMeasurementId
  if (!measurementId) return

  ensureConsentModeDefaults()
  window.gtag?.('consent', 'update', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  })

  if (window.__arGaLoadedFor === measurementId) return
  window.__arGaLoadedFor = measurementId

  const existingScript = document.querySelector<HTMLScriptElement>(
    'script[data-ar-analytics="ga4"]',
  )
  if (!existingScript) {
    const script = document.createElement('script')
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
    script.dataset.arAnalytics = 'ga4'
    script.onerror = () => {
      // Fail silently with zero unhandled error if googletagmanager.com is unreachable (e.g. Mainland China) or blocked
      window.__arGaLoadedFor = undefined
    }
    document.head.appendChild(script)
  }

  window.gtag?.('js', new Date())
  window.gtag?.('config', measurementId, {
    anonymize_ip: true,
    send_page_view: true,
  })
}

export function applyConsentRuntime(locale: Locale): void {
  if (typeof window === 'undefined') return
  ensureConsentModeDefaults()

  const record = readConsentRecord()
  if (!record || !record.analytics) {
    window.gtag?.('consent', 'update', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    })
    return
  }

  if (canLoadYandexMetrika(locale)) {
    loadYandexMetrika()
  }

  if (canLoadGoogleAnalytics(locale)) {
    loadGoogleAnalytics()
  } else {
    // Enforce Consent Mode denied whenever GA4 is disallowed in the active contour (e.g. /ru under 152-FZ)
    window.gtag?.('consent', 'update', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    })
  }
}

export function saveConsentDecision(analytics: boolean, locale: Locale): ConsentRecord {
  const nextRecord: ConsentRecord = {
    version: 1,
    necessary: true,
    analytics,
    updatedAt: new Date().toISOString(),
    locale,
  }

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(nextRecord))
    } catch {
      // Ignore storage write errors in private mode
    }

    if (!analytics) {
      clearAnalyticsCookies()
    }
    applyConsentRuntime(locale)
  }

  preferencesModalOpen = false
  emitChange()
  return nextRecord
}

export function resetConsentDecision(): void {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(CONSENT_STORAGE_KEY)
    } catch {
      // Ignore
    }
    clearAnalyticsCookies()
    window.gtag?.('consent', 'update', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    })
  }
  emitChange()
}

export function trackSpaPageView(urlPath: string, locale: Locale): void {
  if (typeof window === 'undefined') return
  const record = readConsentRecord()
  if (!record?.analytics) return

  const fullUrl = `${window.location.origin}${urlPath}`

  if (canLoadYandexMetrika(locale) && window.__arYmLoadedFor && window.ym) {
    window.ym(window.__arYmLoadedFor, 'hit', fullUrl, {
      title: document.title,
    })
  }

  if (canLoadGoogleAnalytics(locale) && window.__arGaLoadedFor && window.gtag) {
    window.gtag('event', 'page_view', {
      page_location: fullUrl,
      page_path: urlPath,
      page_title: document.title,
    })
  }
}
