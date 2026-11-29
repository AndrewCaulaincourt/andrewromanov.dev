import { type MouseEvent, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Shield, SlidersHorizontal } from 'lucide-react'
import {
  openConsentPreferences,
  readConsentRecord,
  saveConsentDecision,
  subscribeConsent,
  type ConsentRecord,
} from './consentManager'
import type { Locale } from './content'
import type { LegalDocumentPayload } from './legalContent'
import { smoothScrollTo } from './smoothMotion'
import { useSpatial3DCards } from './spatialCards3D'

type LegalPageProps = {
  doc: LegalDocumentPayload
  locale: Locale
  onNavigate: (to: string) => void
}

export default function LegalPageContent({ doc, locale, onNavigate }: LegalPageProps) {
  const isRu = locale === 'ru'
  const pageRef = useRef<HTMLElement | null>(null)
  const [activeId, setActiveId] = useState<string>(doc.sections[0]?.id ?? '')
  const [consent, setConsent] = useState<ConsentRecord | null>(() => readConsentRecord())

  useSpatial3DCards(pageRef)

  useEffect(() => {
    setActiveId(doc.sections[0]?.id ?? '')
  }, [doc.slug, doc.sections])

  useEffect(() => {
    const sync = () => setConsent(readConsentRecord())
    sync()
    return subscribeConsent(sync)
  }, [])

  useEffect(() => {
    const elements = doc.sections
      .map((s) => document.getElementById(`legal-sec-${s.id}`))
      .filter((el): el is HTMLElement => Boolean(el))
    if (!elements.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const rawId = entry.target.id.replace(/^legal-sec-/, '')
            setActiveId(rawId)
          }
        })
      },
      { rootMargin: '-22% 0px -62% 0px', threshold: 0 },
    )

    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [doc.sections, doc.slug])

  const handleLink = (event: MouseEvent<HTMLAnchorElement>, to: string) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    onNavigate(to)
  }

  const jumpToSection = (id: string) => {
    setActiveId(id)
    const target = document.getElementById(`legal-sec-${id}`)
    if (target) {
      smoothScrollTo(target)
    }
  }

  const statusLabel = !consent
    ? isRu
      ? 'Выбор ещё не сделан (счётчик заблокирован)'
      : 'Not set yet (analytics blocked by default)'
    : consent.analytics
      ? isRu
        ? 'Аналитика разрешена (Яндекс.Метрика)'
        : 'Analytics enabled (Google Analytics 4 · Consent Mode v2)'
      : isRu
        ? 'Только технически необходимые (аналитика отключена)'
        : 'Essential storage only (analytics disabled)'

  return (
    <main className="inner-page legal-page" ref={pageRef}>
      {/* Hero / Document Dossier Header */}
      <section className="legal-hero section-pad">
        <div className="legal-hero-inner">
          <div className="legal-topbar">
            <a
              href={`/${locale}`}
              className="legal-back-link"
              onClick={(e) => handleLink(e, `/${locale}`)}
            >
              <ArrowLeft />
              <span>{isRu ? 'На главную' : 'Back to home'}</span>
            </a>

            <div className="legal-meta-chips">
              <span className="bento-pill-badge bento-pill-badge--orange">{doc.badge}</span>
              <code className="legal-date-chip">
                {doc.effectiveLabel}: {doc.effectiveDate}
              </code>
            </div>
          </div>

          <div className="legal-title-block">
            <h1>{doc.title}</h1>
            <p>{doc.subtitle}</p>
          </div>

          {/* 4-Cell Summary Requisites Ledger */}
          <div className="legal-summary-grid">
            {doc.summaryFacts.map((fact, idx) => (
              <div className="legal-summary-cell apple-glass-card" key={fact.label}>
                <div className="legal-summary-head">
                  <span className="legal-summary-num">0{idx + 1}</span>
                  <small>{fact.label}</small>
                </div>
                <strong>{fact.value}</strong>
              </div>
            ))}
          </div>

          {/* Related Contour Legal Documents Switcher */}
          {doc.relatedDocs.length > 0 && (
            <div className="legal-related-strip">
              <span className="legal-related-label">
                {isRu ? 'Связанные документы:' : 'Related documents:'}
              </span>
              <div className="legal-related-links">
                {doc.relatedDocs.map((rel) => (
                  <a
                    key={rel.to}
                    href={rel.to}
                    className="legal-related-pill"
                    onClick={(e) => handleLink(e, rel.to)}
                  >
                    <span>{rel.label}</span>
                    <ArrowRight />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Main 2-Column Document Body: Sticky TOC Rail + Structured Clauses */}
      <section className="legal-body-section section-pad">
        <div className="legal-workspace">
          <aside className="legal-toc-rail">
            <div className="legal-toc-card apple-glass-card">
              <span className="legal-toc-heading">
                {isRu ? 'Оглавление документа' : 'Document sections'}
              </span>
              <nav aria-label={isRu ? 'Разделы документа' : 'Document sections'}>
                {doc.sections.map((sec) => {
                  const active = activeId === sec.id
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      className={`legal-toc-item${active ? ' is-active' : ''}`}
                      onClick={() => jumpToSection(sec.id)}
                    >
                      <code>{sec.num}</code>
                      <span>{sec.title}</span>
                    </button>
                  )
                })}
              </nav>
            </div>
          </aside>

          <div className="legal-clauses-column">
            {/* Live Interactive Cookie Control Panel on /ru/cookies and /en/cookies */}
            {doc.showCookieControls && (
              <div className="legal-consent-widget apple-glass-card">
                <div className="legal-consent-widget-head">
                  <div className="legal-consent-badge">
                    <Shield />
                    <span>
                      {isRu
                        ? 'Управление согласием в реальном времени'
                        : 'Live Consent Mode v2 Control'}
                    </span>
                  </div>
                  <code
                    className={`legal-consent-status${
                      consent?.analytics ? ' is-granted' : ' is-essential'
                    }`}
                  >
                    {statusLabel}
                  </code>
                </div>

                <p className="legal-consent-desc">
                  {isRu
                    ? 'Вы можете в любой момент включить или отключить аналитические файлы cookie Яндекс.Метрики для этого браузера. При отключении существующие аналитические cookie на домене Сайта удаляются автоматически.'
                    : 'Grant or withdraw optional Google Analytics 4 measurement consent at any time. Selecting "Essential Only" immediately updates Google Consent Mode v2 to denied and purges _ga cookies on this domain.'}
                </p>

                <div className="legal-consent-actions">
                  <button
                    type="button"
                    className={`cookie-btn ${consent?.analytics ? 'cookie-btn--primary' : 'cookie-btn--secondary'}`}
                    onClick={() => saveConsentDecision(true, locale)}
                  >
                    <Check />
                    <span>{isRu ? 'Разрешить аналитику' : 'Accept Analytics'}</span>
                  </button>

                  <button
                    type="button"
                    className={`cookie-btn ${consent && !consent.analytics ? 'cookie-btn--primary' : 'cookie-btn--secondary'}`}
                    onClick={() => saveConsentDecision(false, locale)}
                  >
                    <span>{isRu ? 'Только необходимые' : 'Essential Only'}</span>
                  </button>

                  <button
                    type="button"
                    className="cookie-btn cookie-btn--ghost"
                    onClick={() => openConsentPreferences()}
                  >
                    <SlidersHorizontal />
                    <span>{isRu ? 'Детальные настройки' : 'Open Preferences'}</span>
                  </button>
                </div>
              </div>
            )}

            {doc.sections.map((sec) => (
              <article
                key={sec.id}
                id={`legal-sec-${sec.id}`}
                className="legal-clause-card"
              >
                <header className="legal-clause-head">
                  <span className="dna-kinetic-num">{sec.num}</span>
                  <h2>{sec.title}</h2>
                </header>

                <div className="legal-clause-prose">
                  {sec.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}

                  {sec.bullets && sec.bullets.length > 0 && (
                    <ul className="legal-bullet-list">
                      {sec.bullets.map((item, idx) => (
                        <li key={idx}>
                          <span className="legal-bullet-dot" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {sec.table && (
                    <div className="legal-table-wrap">
                      <table className="legal-table">
                        <thead>
                          <tr>
                            {sec.table.headers.map((th) => (
                              <th key={th}>{th}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {sec.table.rows.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {row.map((cell, cIdx) => (
                                <td key={cIdx} data-label={sec.table?.headers[cIdx] ?? ''}>
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {sec.callout && (
                    <div className="legal-callout">
                      <Shield />
                      <p>{sec.callout}</p>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
