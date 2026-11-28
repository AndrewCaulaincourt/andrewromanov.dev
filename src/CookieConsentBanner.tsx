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

export default function CookieConsentBanner({ locale, onNavigate }: CookieConsentBannerProps) {
  const isRu = locale === 'ru'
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

  const showFloatingBanner = readyToShowBanner && !hasDecision && !isModalOpen

  if (!showFloatingBanner && !isModalOpen) return null

  return (
    <>
      {/* Non-intrusive Matte Obsidian Floating Consent Card */}
      {showFloatingBanner && (
        <aside
          className="cookie-consent-toast apple-glass-card"
          role="region"
          aria-label={isRu ? 'Уведомление об использовании файлов cookie' : 'Cookie & analytics notice'}
        >
          <div className="cookie-toast-head">
            <span className="cookie-toast-badge">
              <Shield />
              <span>{isRu ? 'Файлы cookie и аналитика' : 'Cookies & Consent Mode v2'}</span>
            </span>
          </div>

          <p className="cookie-toast-text">
            {isRu ? (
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
            ) : (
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
            )}
          </p>

          <div className="cookie-toast-actions">
            <button
              type="button"
              className="cookie-btn cookie-btn--primary"
              onClick={() => saveConsentDecision(true, locale)}
            >
              <Check />
              <span>{isRu ? 'Принять аналитику' : 'Accept Analytics'}</span>
            </button>

            <button
              type="button"
              className="cookie-btn cookie-btn--secondary"
              onClick={() => saveConsentDecision(false, locale)}
            >
              <span>{isRu ? 'Только необходимые' : 'Essential Only'}</span>
            </button>

            <button
              type="button"
              className="cookie-btn cookie-btn--ghost"
              onClick={() => {
                setAnalyticsDraft(readConsentRecord()?.analytics ?? false)
                setConsentPreferencesOpen(true)
              }}
              aria-label={isRu ? 'Настроить категории cookie' : 'Customize cookie preferences'}
            >
              <SlidersHorizontal />
              <span>{isRu ? 'Настроить' : 'Preferences'}</span>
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
          aria-label={isRu ? 'Настройки файлов cookie и аналитики' : 'Cookie & Analytics Preferences'}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setConsentPreferencesOpen(false)
          }}
        >
          <div className="cookie-modal-sheet apple-glass-modal" data-lenis-prevent>
            <header className="cookie-modal-head">
              <div>
                <span className="cookie-toast-badge">
                  <Shield />
                  <span>{isRu ? 'Конфиденциальность · 152-ФЗ' : 'Google Consent Mode v2'}</span>
                </span>
                <h3>
                  {isRu ? 'Настройки файлов cookie и аналитики' : 'Cookie & Analytics Preferences'}
                </h3>
              </div>

              <button
                type="button"
                className="cookie-modal-close"
                onClick={() => setConsentPreferencesOpen(false)}
                aria-label={isRu ? 'Закрыть' : 'Close'}
              >
                <X />
              </button>
            </header>

            <div className="cookie-modal-body">
              {/* Category 1: Strictly Necessary */}
              <div className="cookie-category-row">
                <div className="cookie-category-info">
                  <div className="cookie-category-title-line">
                    <strong>
                      {isRu
                        ? 'Технически необходимые (localStorage)'
                        : 'Strictly Necessary Storage'}
                    </strong>
                    <code className="cookie-always-on">
                      {isRu ? 'Всегда активно' : 'Always active'}
                    </code>
                  </div>
                  <p>
                    {isRu
                      ? 'Сохраняют выбранный язык интерфейса (RU / EN), статус этого окна и локальный черновик вашего брифа в браузере без отправки на сервер.'
                      : 'Stores your selected interface language, your consent choice, and local-only Project Brief drafts inside your browser with zero server transmission.'}
                  </p>
                </div>
              </div>

              {/* Category 2: Contour-Specific Analytics */}
              <div className="cookie-category-row">
                <div className="cookie-category-info">
                  <div className="cookie-category-title-line">
                    <strong>
                      {isRu
                        ? 'Веб-аналитика посещаемости (Яндекс.Метрика)'
                        : 'Audience Measurement (Google Analytics 4)'}
                    </strong>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={analyticsDraft}
                      className={`cookie-switch${analyticsDraft ? ' is-on' : ''}`}
                      onClick={() => setAnalyticsDraft((prev) => !prev)}
                    >
                      <span className="cookie-switch-thumb" />
                    </button>
                  </div>
                  <p>
                    {isRu
                      ? 'Позволяет оценивать скорость работы WebGL-сцен и удобство навигации с помощью сервиса «Яндекс.Метрика» (ООО «ЯНДЕКС», серверы в РФ). Зарубежные трекеры в контуре /ru отключены.'
                      : 'Enables anonymous session metrics via Google Analytics 4 (analytics_storage) with IP anonymization to help optimize WebGL frame pacing and page clarity. Ad storage & profiling remain permanently denied.'}
                  </p>
                </div>
              </div>

              <p className="cookie-modal-links">
                {isRu ? (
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
                ) : (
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
                )}
              </p>
            </div>

            <footer className="cookie-modal-foot">
              <button
                type="button"
                className="cookie-btn cookie-btn--primary"
                onClick={() => saveConsentDecision(analyticsDraft, locale)}
              >
                <Check />
                <span>{isRu ? 'Сохранить выбор' : 'Save Preferences'}</span>
              </button>

              <button
                type="button"
                className="cookie-btn cookie-btn--secondary"
                onClick={() => saveConsentDecision(true, locale)}
              >
                <span>{isRu ? 'Принять все' : 'Accept All'}</span>
              </button>

              <button
                type="button"
                className="cookie-btn cookie-btn--ghost"
                onClick={() => saveConsentDecision(false, locale)}
              >
                <span>{isRu ? 'Только необходимые' : 'Essential Only'}</span>
              </button>
            </footer>
          </div>
        </div>
      )}
    </>
  )
}
