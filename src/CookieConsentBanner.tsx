import { type MouseEvent, useEffect, useState } from 'react'
import { Check, Shield, SlidersHorizontal, X } from 'lucide-react'
import {
  isConsentPreferencesOpen,
  readConsentRecord,
  saveConsentDecision,
  setConsentPreferencesOpen,
  subscribeConsent,
} from './consentManager'
import type { Locale } from './content'

type CookieConsentBannerProps = {
  locale: Locale
  onNavigate: (to: string) => void
}

const BANNER_UI: Record<
  Locale,
  {
    toastRegionAria: string
    toastBadge: string
    acceptToastBtn: string
    essentialBtn: string
    customizeBtn: string
    customizeAria: string
    modalTitle: string
    modalBadge: string
    closeAria: string
    necessaryTitle: string
    alwaysActiveLabel: string
    necessaryDesc: string
    analyticsTitle: string
    analyticsSwitchAria: string
    analyticsDesc: string
    saveBtn: string
    acceptAllBtn: string
  }
> = {
  ru: {
    toastRegionAria: 'Уведомление об использовании файлов cookie',
    toastBadge: 'Файлы cookie и аналитика',
    acceptToastBtn: 'Принять аналитику',
    essentialBtn: 'Только необходимые',
    customizeBtn: 'Настроить',
    customizeAria: 'Настроить категории cookie',
    modalTitle: 'Настройки файлов cookie и аналитики',
    modalBadge: 'Конфиденциальность · 152-ФЗ',
    closeAria: 'Закрыть',
    necessaryTitle: 'Технически необходимые (localStorage)',
    alwaysActiveLabel: 'Всегда активно',
    necessaryDesc:
      'Сохраняют выбранный язык интерфейса (RU / EN / DE / ZH), статус этого окна и локальный черновик вашего брифа в браузере без отправки на сервер.',
    analyticsTitle: 'Веб-аналитика посещаемости (Яндекс.Метрика)',
    analyticsSwitchAria: 'Переключить аналитику Яндекс.Метрики',
    analyticsDesc:
      'Позволяет оценивать скорость работы WebGL-сцен и удобство навигации с помощью сервиса «Яндекс.Метрика» (ООО «ЯНДЕКС», серверы в РФ). Зарубежные трекеры в контуре /ru отключены.',
    saveBtn: 'Сохранить выбор',
    acceptAllBtn: 'Принять все',
  },
  en: {
    toastRegionAria: 'Cookie & analytics notice',
    toastBadge: 'Cookies & Consent Mode v2',
    acceptToastBtn: 'Accept Analytics',
    essentialBtn: 'Essential Only',
    customizeBtn: 'Preferences',
    customizeAria: 'Customize cookie preferences',
    modalTitle: 'Cookie & Analytics Preferences',
    modalBadge: 'Google Consent Mode v2',
    closeAria: 'Close',
    necessaryTitle: 'Strictly Necessary Storage',
    alwaysActiveLabel: 'Always active',
    necessaryDesc:
      'Stores your selected interface language, your consent choice, and local-only Project Brief drafts inside your browser with zero server transmission.',
    analyticsTitle: 'Audience Measurement (Google Analytics 4)',
    analyticsSwitchAria: 'Toggle Google Analytics 4 measurement',
    analyticsDesc:
      'Enables anonymous session metrics via Google Analytics 4 (analytics_storage) with IP anonymization to help optimize WebGL frame pacing and page clarity. Ad storage & profiling remain permanently denied.',
    saveBtn: 'Save Preferences',
    acceptAllBtn: 'Accept All',
  },
  de: {
    toastRegionAria: 'Hinweis zu Cookies und Webanalyse',
    toastBadge: 'Cookies & Consent Mode v2',
    acceptToastBtn: 'Analyse akzeptieren',
    essentialBtn: 'Nur notwendige',
    customizeBtn: 'Einstellungen',
    customizeAria: 'Cookie-Einstellungen anpassen',
    modalTitle: 'Cookie- & Analyse-Einstellungen',
    modalBadge: 'DSGVO · TDDDG · Consent Mode v2',
    closeAria: 'Schließen',
    necessaryTitle: 'Technisch notwendiger Speicher (localStorage)',
    alwaysActiveLabel: 'Immer aktiv',
    necessaryDesc:
      'Speichert Ihre gewählte Sprache, Ihre Einwilligungsauswahl sowie lokale Projektbriefing-Entwürfe ausschließlich in Ihrem Browser – ohne Übertragung an einen Server.',
    analyticsTitle: 'Reichweitenmessung & Performance (Google Analytics 4)',
    analyticsSwitchAria: 'Google Analytics 4 Reichweitenmessung umschalten',
    analyticsDesc:
      'Aktiviert anonyme Sitzungs- und Performance-Metriken über Google Analytics 4 (analytics_storage) mit IP-Anonymisierung zur Optimierung von WebGL-Bildraten und Seitenstruktur. Werbe-Tracking und Profiling bleiben dauerhaft deaktiviert.',
    saveBtn: 'Auswahl speichern',
    acceptAllBtn: 'Alle akzeptieren',
  },
  zh: {
    toastRegionAria: 'Cookie 与访问统计提示',
    toastBadge: 'Cookie 与隐私授权',
    acceptToastBtn: '接受分析统计',
    essentialBtn: '仅必要项',
    customizeBtn: '偏好设置',
    customizeAria: '自定义 Cookie 偏好设置',
    modalTitle: 'Cookie 与分析统计偏好设置',
    modalBadge: '隐私保护 · Consent Mode v2',
    closeAria: '关闭',
    necessaryTitle: '严格必要的本地存储 (localStorage)',
    alwaysActiveLabel: '始终启用',
    necessaryDesc:
      '仅在您的浏览器本地保存所选界面语言、隐私授权状态及项目需求简报草稿，绝不向任何后端服务器传输。',
    analyticsTitle: '匿名访问与性能统计 (Google Analytics 4)',
    analyticsSwitchAria: '切换 Google Analytics 4 匿名访问统计',
    analyticsDesc:
      '通过 Google Analytics 4（analytics_storage）启用经 IP 匿名化处理的会话与帧率诊断指标，用于持续优化 WebGL 渲染表现与页面可读性。广告存储与跨站画像永久关闭。',
    saveBtn: '保存设置',
    acceptAllBtn: '全部接受',
  },
}

export default function CookieConsentBanner({ locale, onNavigate }: CookieConsentBannerProps) {
  const ui = BANNER_UI[locale] ?? BANNER_UI.en
  const [hasDecision, setHasDecision] = useState<boolean>(() => Boolean(readConsentRecord()))
  const [isModalOpen, setIsModalOpen] = useState<boolean>(() => isConsentPreferencesOpen())
  const [analyticsDraft, setAnalyticsDraft] = useState<boolean>(
    () => readConsentRecord()?.analytics ?? false,
  )
  const [readyToShowBanner, setReadyToShowBanner] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setReadyToShowBanner(true), 650)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    const sync = () => {
      const rec = readConsentRecord()
      setHasDecision(Boolean(rec))
      const modalNow = isConsentPreferencesOpen()
      setIsModalOpen(modalNow)
      if (modalNow) {
        setAnalyticsDraft(rec?.analytics ?? false)
      }
    }
    sync()
    return subscribeConsent(sync)
  }, [])

  useEffect(() => {
    if (!isModalOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setConsentPreferencesOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isModalOpen])

  const handleDocLink = (event: MouseEvent<HTMLAnchorElement>, to: string) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    setConsentPreferencesOpen(false)
    onNavigate(to)
  }

  const renderToastBody = () => {
    if (locale === 'ru') {
      return (
        <>
          Сайт использует техническое локальное хранилище (выбор языка и черновик брифа на вашем
          устройстве), а с вашего согласия — аналитические файлы cookie{' '}
          <strong>Яндекс.Метрики</strong> для оценки работоспособности разделов. Подробнее в{' '}
          <a href="/ru/cookies" onClick={(e) => handleDocLink(e, '/ru/cookies')}>
            Политике cookie
          </a>{' '}
          и{' '}
          <a href="/ru/privacy" onClick={(e) => handleDocLink(e, '/ru/privacy')}>
            Политике обработки ПД
          </a>
          .
        </>
      )
    }
    if (locale === 'de') {
      return (
        <>
          Diese Website nutzt technisch notwendigen lokalen Speicher (Sprachauswahl &amp; lokale
          Briefing-Entwürfe) sowie – nur mit Ihrer ausdrücklichen Einwilligung – IP-anonymisierte{' '}
          <strong>Google Analytics 4</strong> Messung unter Consent Mode v2. Details in der{' '}
          <a href="/de/cookies" onClick={(e) => handleDocLink(e, '/de/cookies')}>
            Cookie-Richtlinie
          </a>
          , der{' '}
          <a href="/de/privacy" onClick={(e) => handleDocLink(e, '/de/privacy')}>
            Datenschutzerklärung
          </a>{' '}
          und im{' '}
          <a href="/de/impressum" onClick={(e) => handleDocLink(e, '/de/impressum')}>
            Impressum
          </a>
          .
        </>
      )
    }
    if (locale === 'zh') {
      return (
        <>
          本站使用严格必要的浏览器本地存储（语言偏好与本地简报草稿），并在征得您明确授权后通过
          Consent Mode v2 启用经 IP 匿名化处理的 <strong>Google Analytics 4</strong> 访问统计。详见
          <a href="/zh/cookies" onClick={(e) => handleDocLink(e, '/zh/cookies')}>
            《Cookie 政策》
          </a>
          与
          <a href="/zh/privacy" onClick={(e) => handleDocLink(e, '/zh/privacy')}>
            《隐私政策》
          </a>
          。
        </>
      )
    }
    return (
      <>
        This site uses essential local storage (language &amp; local brief drafts) and, with
        your opt-in consent, IP-anonymized <strong>Google Analytics 4</strong> measurement
        under Consent Mode v2. Read the{' '}
        <a href="/en/cookies" onClick={(e) => handleDocLink(e, '/en/cookies')}>
          Cookie Policy
        </a>{' '}
        and{' '}
        <a href="/en/privacy" onClick={(e) => handleDocLink(e, '/en/privacy')}>
          Privacy Policy
        </a>
        .
      </>
    )
  }

  const renderModalLinks = () => {
    if (locale === 'ru') {
      return (
        <>
          Подробное описание в{' '}
          <a href="/ru/cookies" onClick={(e) => handleDocLink(e, '/ru/cookies')}>
            Политике cookie и аналитики
          </a>{' '}
          и{' '}
          <a href="/ru/privacy" onClick={(e) => handleDocLink(e, '/ru/privacy')}>
            Политике в отношении обработки ПД
          </a>
          .
        </>
      )
    }
    if (locale === 'de') {
      return (
        <>
          Vollständige technische Details finden Sie in der{' '}
          <a href="/de/cookies" onClick={(e) => handleDocLink(e, '/de/cookies')}>
            Cookie-Richtlinie
          </a>
          , der{' '}
          <a href="/de/privacy" onClick={(e) => handleDocLink(e, '/de/privacy')}>
            Datenschutzerklärung (DSGVO)
          </a>{' '}
          und im{' '}
          <a href="/de/impressum" onClick={(e) => handleDocLink(e, '/de/impressum')}>
            Impressum (§ 5 DDG)
          </a>
          .
        </>
      )
    }
    if (locale === 'zh') {
      return (
        <>
          完整技术细节与存储清单请参阅
          <a href="/zh/cookies" onClick={(e) => handleDocLink(e, '/zh/cookies')}>
            《Cookie 与本地存储政策》
          </a>
          及
          <a href="/zh/privacy" onClick={(e) => handleDocLink(e, '/zh/privacy')}>
            《隐私政策》
          </a>
          。
        </>
      )
    }
    return (
      <>
        Full technical details in the{' '}
        <a href="/en/cookies" onClick={(e) => handleDocLink(e, '/en/cookies')}>
          Cookie &amp; Analytics Policy
        </a>{' '}
        and{' '}
        <a href="/en/privacy" onClick={(e) => handleDocLink(e, '/en/privacy')}>
          Privacy Policy
        </a>
        .
      </>
    )
  }

  const showFloatingBanner = readyToShowBanner && !hasDecision && !isModalOpen

  if (!showFloatingBanner && !isModalOpen) return null

  return (
    <>
      {/* Non-intrusive Matte Obsidian Floating Consent Card */}
      {showFloatingBanner && (
        <aside
          className="cookie-consent-toast apple-glass-card"
          role="region"
          aria-label={ui.toastRegionAria}
        >
          <div className="cookie-toast-head">
            <span className="cookie-toast-badge">
              <Shield />
              <span>{ui.toastBadge}</span>
            </span>
          </div>

          <p className="cookie-toast-text">{renderToastBody()}</p>

          <div className="cookie-toast-actions">
            <button
              type="button"
              className="cookie-btn cookie-btn--primary"
              onClick={() => saveConsentDecision(true, locale)}
            >
              <Check />
              <span>{ui.acceptToastBtn}</span>
            </button>

            <button
              type="button"
              className="cookie-btn cookie-btn--secondary"
              onClick={() => saveConsentDecision(false, locale)}
            >
              <span>{ui.essentialBtn}</span>
            </button>

            <button
              type="button"
              className="cookie-btn cookie-btn--ghost"
              onClick={() => {
                setAnalyticsDraft(readConsentRecord()?.analytics ?? false)
                setConsentPreferencesOpen(true)
              }}
              aria-label={ui.customizeAria}
            >
              <SlidersHorizontal />
              <span>{ui.customizeBtn}</span>
            </button>
          </div>
        </aside>
      )}

      {/* Granular Preferences Modal */}
      {isModalOpen && (
        <div
          className="cookie-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={ui.modalTitle}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setConsentPreferencesOpen(false)
          }}
        >
          <div className="cookie-modal-sheet apple-glass-modal" data-lenis-prevent>
            <header className="cookie-modal-head">
              <div>
                <span className="cookie-toast-badge">
                  <Shield />
                  <span>{ui.modalBadge}</span>
                </span>
                <h3>{ui.modalTitle}</h3>
              </div>

              <button
                type="button"
                className="cookie-modal-close"
                onClick={() => setConsentPreferencesOpen(false)}
                aria-label={ui.closeAria}
              >
                <X />
              </button>
            </header>

            <div className="cookie-modal-body">
              {/* Category 1: Strictly Necessary */}
              <div className="cookie-category-row">
                <div className="cookie-category-info">
                  <div className="cookie-category-title-line">
                    <strong>{ui.necessaryTitle}</strong>
                    <code className="cookie-always-on">{ui.alwaysActiveLabel}</code>
                  </div>
                  <p>{ui.necessaryDesc}</p>
                </div>
              </div>

              {/* Category 2: Contour-Specific Analytics */}
              <div className="cookie-category-row">
                <div className="cookie-category-info">
                  <div className="cookie-category-title-line">
                    <strong>{ui.analyticsTitle}</strong>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={analyticsDraft}
                      aria-label={ui.analyticsSwitchAria}
                      className={`cookie-switch${analyticsDraft ? ' is-on' : ''}`}
                      onClick={() => setAnalyticsDraft((prev) => !prev)}
                    >
                      <span className="cookie-switch-thumb" />
                    </button>
                  </div>
                  <p>{ui.analyticsDesc}</p>
                </div>
              </div>

              <p className="cookie-modal-links">{renderModalLinks()}</p>
            </div>

            <footer className="cookie-modal-foot">
              <button
                type="button"
                className="cookie-btn cookie-btn--primary"
                onClick={() => saveConsentDecision(analyticsDraft, locale)}
              >
                <Check />
                <span>{ui.saveBtn}</span>
              </button>

              <button
                type="button"
                className="cookie-btn cookie-btn--secondary"
                onClick={() => saveConsentDecision(true, locale)}
              >
                <span>{ui.acceptAllBtn}</span>
              </button>

              <button
                type="button"
                className="cookie-btn cookie-btn--ghost"
                onClick={() => saveConsentDecision(false, locale)}
              >
                <span>{ui.essentialBtn}</span>
              </button>
            </footer>
          </div>
        </div>
      )}
    </>
  )
}
