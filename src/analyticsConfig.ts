import { profile } from './content'

/**
 * Dual-contour legal & analytics configuration:
 * - RU contour (`/ru/*`): Russian Federation (152-FZ compliant, Individual Entrepreneur, Yandex Metrika only).
 * - EN contour (`/en/*`): International contour (GDPR / ePrivacy / Consent Mode v2, Independent Contractor, GA4 only).
 *
 * Counter IDs can be set either via `.env` (`VITE_YM_COUNTER_ID`, `VITE_GA_MEASUREMENT_ID`)
 * or directly in the fallback strings below.
 */
export const analyticsConfig = {
  /** Yandex Metrika counter ID ('114756654'). Loaded strictly in `/ru` contour after explicit consent. */
  ymCounterId: (import.meta.env.VITE_YM_COUNTER_ID as string | undefined)?.trim() || '114756654',

  /** Yandex Metrika initialization flags (privacy-safe defaults, Webvisor OFF). */
  ymOptions: {
    clickmap: true,
    trackLinks: true,
    accurateTrackBounce: true,
    webvisor: false,
    ecommerce: false,
  },

  /** Google Analytics 4 Measurement ID ('G-ZCCVS8TZRF'). Loaded strictly in `/en` contour after explicit consent. */
  gaMeasurementId:
    (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined)?.trim() || 'G-ZCCVS8TZRF',

  /**
   * 152-FZ Art. 18 Part 5 localization guard:
   * Blocks Google Analytics in the `/ru` contour so Russian visitors' cookies/IPs
   * are never recorded to foreign servers.
   */
  allowGaInRuContour: false,

  /** Isolates Yandex Metrika to the `/ru` contour so international `/en` visitors only interact with GA4. */
  allowYmInEnContour: false,
} as const

export const legalRequisites = {
  ru: {
    operatorFull: 'Индивидуальный предприниматель Зубанов Андрей Алексеевич',
    operatorShort: 'ИП Зубанов Андрей Алексеевич',
    brandAlias: 'Андрей Романов (andrewromanov.dev)',
    inn: '780454748502',
    ogrnip: '325784700193932',
    countryAndCity: 'Российская Федерация, г. Санкт-Петербург',
    email: profile.email,
    siteUrl: `${profile.siteUrl}/ru`,
    effectiveDate: '29\u00A0ноября 2026\u00A0г.',
  },
  en: {
    controllerFull: 'Andrey Zubanov (operating professionally as Andrew Romanov)',
    controllerStatus: 'Independent Software Engineer & Contractor',
    contractingJurisdiction:
      'Republic of Kazakhstan (tax identification & Freedom Bank settlement details provided in commercial agreements and invoices)',
    email: profile.email,
    siteUrl: `${profile.siteUrl}/en`,
    effectiveDate: 'November 29, 2026',
  },
} as const
