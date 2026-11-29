import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowUpRight, Check, Copy, Download, X } from 'lucide-react'
import type { Locale } from './content'
import {
  computeBriefReadiness,
  getBriefSchema,
  getSectionCompletionFlags,
  type FullBriefValues,
} from './briefSchema'

type ContactBriefModalProps = {
  open: boolean
  locale: Locale
  values: FullBriefValues
  formState: 'idle' | 'error' | 'consent-error' | 'copied' | 'sent' | 'pdf'
  privacyConsent: boolean
  consentError: boolean
  requiredErrorText: string
  consentErrorText: string
  sentText: string
  copiedText: string
  pdfDownloadedText: string
  onClose: () => void
  onTogglePrivacyConsent: () => void
  onNavigateLegal: (to: string) => void
  onUpdateString: <K extends keyof FullBriefValues>(key: K, val: FullBriefValues[K]) => void
  onToggleMulti: (
    key: {
      [K in keyof FullBriefValues]: FullBriefValues[K] extends string[] ? K : never
    }[keyof FullBriefValues],
    item: string,
  ) => void
  onResetDraft: () => void
  onDownloadPdf: () => void
  onCopyText: () => void
  onSubmitTelegram: () => void
}

function SingleChoicePills({
  label,
  options,
  value,
  onSelect,
}: {
  label: string
  options: string[]
  value: string
  onSelect: (next: string) => void
}) {
  return (
    <div className="contact-chip-subgroup">
      <span className="contact-sub-label">{label}</span>
      <div className="contact-preset-pills">
        {options.map((opt) => {
          const active = value === opt
          return (
            <button
              key={opt}
              type="button"
              className={`contact-preset-pill${active ? ' is-selected' : ''}`}
              onClick={() => onSelect(active ? '' : opt)}
            >
              {opt}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function MultiChoicePills({
  label,
  hint,
  options,
  selected,
  isRu,
  onToggle,
}: {
  label: string
  hint?: string
  options: string[]
  selected: string[]
  isRu: boolean
  onToggle: (item: string) => void
}) {
  return (
    <div className="contact-chip-subgroup">
      <div className="contact-step-row">
        <span className="contact-sub-label">{label}</span>
        <small className="contact-step-hint">
          {selected.length > 0
            ? `${isRu ? 'Выбрано' : 'Selected'}: ${selected.length}`
            : hint ?? (isRu ? 'Можно выбрать несколько' : 'Multi-select')}
        </small>
      </div>
      <div className="contact-preset-pills">
        {options.map((opt) => {
          const active = selected.includes(opt)
          return (
            <button
              key={opt}
              type="button"
              className={`contact-preset-pill contact-preset-pill--check${
                active ? ' is-selected' : ''
              }`}
              onClick={() => onToggle(opt)}
            >
              <i aria-hidden="true" />
              <span>{opt}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default function ContactBriefModal({
  open,
  locale,
  values,
  formState,
  privacyConsent,
  consentError,
  requiredErrorText,
  consentErrorText,
  sentText,
  copiedText,
  pdfDownloadedText,
  onClose,
  onTogglePrivacyConsent,
  onNavigateLegal,
  onUpdateString,
  onToggleMulti,
  onResetDraft,
  onDownloadPdf,
  onCopyText,
  onSubmitTelegram,
}: ContactBriefModalProps) {
  const isRu = locale === 'ru'
  const schema = getBriefSchema(locale)
  const flags = getSectionCompletionFlags(values)
  const { completedSections, fullPercent } = computeBriefReadiness(values)
  const readinessPct = fullPercent

  const [activeSec, setActiveSec] = useState(0)
  const scrollContainerRef = useRef<HTMLDivElement | null>(null)
  const sectionRefs = useRef<Array<HTMLElement | null>>([])

  // Lock page scroll & bind Escape key while modal is open
  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  // Track active section inside scrollable modal canvas
  useEffect(() => {
    if (!open) return
    const root = scrollContainerRef.current
    if (!root) return

    const onScroll = () => {
      const rootRect = root.getBoundingClientRect()
      const triggerY = rootRect.top + 140
      let current = 0
      for (let i = 0; i < sectionRefs.current.length; i += 1) {
        const el = sectionRefs.current[i]
        if (!el) continue
        if (el.getBoundingClientRect().top <= triggerY) {
          current = i
        }
      }
      setActiveSec(current)
    }

    root.addEventListener('scroll', onScroll, { passive: true })
    return () => root.removeEventListener('scroll', onScroll)
  }, [open])

  if (!open || typeof document === 'undefined') return null

  const jumpToSection = (idx: number) => {
    setActiveSec(idx)
    const target = sectionRefs.current[idx]
    const container = scrollContainerRef.current
    if (target && container) {
      const top =
        target.getBoundingClientRect().top -
        container.getBoundingClientRect().top +
        container.scrollTop -
        20
      container.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
    }
  }

  return createPortal(
    <div
      className="brief-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={schema.modalTitle}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="brief-modal-window apple-glass-modal" data-lenis-prevent>
        <span className="ios-sheet-grabber" aria-hidden="true" />
        {/* Top Frosted Glass Sheet Bar */}
        <header className="brief-modal-topbar">
          <div className="brief-modal-topbar-left">
            <span className="contact-composer-doc-title">
              {isRu ? 'Полный бриф на разработку' : 'Full Engineering Brief'}
            </span>
            <span className="brief-modal-autosave">{schema.draftSavedBadge}</span>
          </div>

          <div className="brief-modal-topbar-right">
            <span className="contact-composer-status">
              <i aria-hidden="true" />
              {isRu
                ? `Разделы: ${completedSections} / 10 (${readinessPct}%)`
                : `Sections: ${completedSections} / 10 (${readinessPct}%)`}
            </span>

            <button
              type="button"
              className="contact-doc-action-btn"
              onClick={onResetDraft}
            >
              <span>{schema.resetBtn}</span>
            </button>

            <button
              type="button"
              className="contact-doc-action-btn contact-doc-action-btn--accent brief-modal-top-pdf"
              onClick={onDownloadPdf}
            >
              <Download />
              <span>PDF</span>
            </button>

            <button
              type="button"
              className="brief-modal-close-btn"
              onClick={onClose}
              aria-label={schema.closeBtn}
            >
              <X />
              <span>{schema.closeBtn}</span>
            </button>
          </div>
        </header>

        {/* Main 2-Column Workspace: Left Chapter Rail + Right 10-Section Form */}
        <div className="brief-modal-workspace">
          <aside className="brief-modal-rail">
            <nav className="brief-modal-nav" aria-label={isRu ? 'Разделы брифа' : 'Brief sections'}>
              {schema.sectionsNav.map((sec, idx) => {
                const isCurrent = activeSec === idx
                const isDone = flags[idx]
                return (
                  <button
                    key={sec.num}
                    type="button"
                    className={`brief-modal-nav-item${isCurrent ? ' is-active' : ''}${
                      isDone ? ' is-done' : ''
                    }`}
                    onClick={() => jumpToSection(idx)}
                  >
                    <span className="brief-modal-nav-num">{sec.num}</span>
                    <span className="brief-modal-nav-label">{sec.short}</span>
                    <span className="brief-modal-nav-dot" aria-hidden="true">
                      {isDone ? <Check /> : null}
                    </span>
                  </button>
                )
              })}
            </nav>

            <div className="brief-modal-rail-foot">
              <div className="contact-signal-meter-head">
                <code>{isRu ? 'ЗАПОЛНЕННОСТЬ' : 'COMPLETION'}</code>
                <strong>
                  {completedSections}/10
                </strong>
              </div>
              <div className="contact-signal-bar" aria-hidden="true">
                <span style={{ transform: `scaleX(${Math.max(0.06, completedSections / 10)})` }} />
              </div>
              <small>{schema.downloadBlankHint}</small>
            </div>
          </aside>

          <div className="brief-modal-canvas" ref={scrollContainerRef}>
            <div className="brief-modal-intro">
              <h2>{schema.modalTitle}</h2>
              <p>{schema.modalSubtitle}</p>
            </div>

            {/* ================= 01 // CONTACTS & STAKEHOLDERS ================= */}
            <section
              className="brief-modal-section"
              ref={(el) => {
                sectionRefs.current[0] = el
              }}
            >
              <div className="brief-modal-sec-head">
                <span className="dna-kinetic-num">01</span>
                <h3>{schema.sectionsNav[0].title}</h3>
              </div>

              <div className="contact-fields-grid">
                <label className="contact-field">
                  <span>{isRu ? 'Как вас зовут *' : 'Your full name *'}</span>
                  <input
                    value={values.name}
                    onChange={(e) => onUpdateString('name', e.target.value)}
                    placeholder={isRu ? 'Алексей Смирнов' : 'Alex Morgan'}
                  />
                </label>

                <label className="contact-field">
                  <span>{isRu ? 'Должность / роль в проекте' : 'Role / title'}</span>
                  <input
                    value={values.role}
                    onChange={(e) => onUpdateString('role', e.target.value)}
                    placeholder={
                      isRu ? 'Основатель, CEO, Product Owner, Маркетинг' : 'Founder, CEO, Product Lead'
                    }
                  />
                </label>

                <label className="contact-field">
                  <span>{isRu ? 'Компания / бренд / название продукта' : 'Company / brand / project'}</span>
                  <input
                    value={values.company}
                    onChange={(e) => onUpdateString('company', e.target.value)}
                    placeholder={isRu ? 'Название компании или стартапа' : 'Company or product name'}
                  />
                </label>

                <label className="contact-field">
                  <span>{isRu ? 'Telegram / телефон для связи *' : 'Telegram or phone *'}</span>
                  <input
                    value={values.contact}
                    onChange={(e) => onUpdateString('contact', e.target.value)}
                    placeholder={isRu ? '@username или +7 (999) 000-00-00' : '@username or +1 ...'}
                  />
                </label>

                <label className="contact-field">
                  <span>{isRu ? 'Рабочий Email (для КП, сметы и договора)' : 'Business Email'}</span>
                  <input
                    type="email"
                    value={values.email}
                    onChange={(e) => onUpdateString('email', e.target.value)}
                    placeholder="name@company.com"
                  />
                </label>

                <label className="contact-field">
                  <span>{isRu ? 'Текущий сайт или соцсети проекта' : 'Current website or socials'}</span>
                  <input
                    value={values.currentSite}
                    onChange={(e) => onUpdateString('currentSite', e.target.value)}
                    placeholder={isRu ? 'https://... (если уже есть)' : 'https://... (if live)'}
                  />
                </label>

                <label className="contact-field contact-field--wide">
                  <span>{isRu ? 'Город и часовой пояс команды' : 'City & timezone'}</span>
                  <input
                    value={values.timezoneCity}
                    onChange={(e) => onUpdateString('timezoneCity', e.target.value)}
                    placeholder={
                      isRu ? 'Например: Москва / Санкт-Петербург (UTC+3)' : 'e.g. London (UTC+0) / New York (EST)'
                    }
                  />
                </label>
              </div>

              <SingleChoicePills
                label={isRu ? 'Сфера бизнеса / индустрия' : 'Industry / business vertical'}
                options={schema.industries}
                value={values.industry}
                onSelect={(v) => onUpdateString('industry', v)}
              />

              <SingleChoicePills
                label={isRu ? 'Предпочтительный формат коммуникации' : 'Preferred communication format'}
                options={schema.channels}
                value={values.preferredChannel}
                onSelect={(v) => onUpdateString('preferredChannel', v)}
              />

              <SingleChoicePills
                label={isRu ? 'Кто принимает финальное решение по проекту' : 'Decision-making structure'}
                options={schema.decisionMakers}
                value={values.decisionMaker}
                onSelect={(v) => onUpdateString('decisionMaker', v)}
              />
            </section>

            {/* ================= 02 // BUSINESS CONTEXT & KPIs ================= */}
            <section
              className="brief-modal-section"
              ref={(el) => {
                sectionRefs.current[1] = el
              }}
            >
              <div className="brief-modal-sec-head">
                <span className="dna-kinetic-num">02</span>
                <h3>{schema.sectionsNav[1].title}</h3>
              </div>

              <MultiChoicePills
                label={isRu ? 'Предпосылки и причины запуска проекта' : 'Project drivers & reasons for launch'}
                options={schema.launchReasons}
                selected={values.launchReason}
                isRu={isRu}
                onToggle={(item) => onToggleMulti('launchReason', item)}
              />

              <MultiChoicePills
                label={isRu ? 'Модель монетизации / бизнес-задача ресурса' : 'Business & monetization model'}
                options={schema.monetizationModels}
                selected={values.monetizationModel}
                isRu={isRu}
                onToggle={(item) => onToggleMulti('monetizationModel', item)}
              />

              <div className="contact-fields-grid">
                <label className="contact-field contact-field--wide">
                  <span>
                    {isRu
                      ? 'Главные бизнес-цели и измеримые KPI (какой результат будет считаться успехом через 3-6 мес.?)'
                      : 'Core business goals & measurable KPIs (what defines success 3-6 months post-launch?)'}
                  </span>
                  <textarea
                    rows={3}
                    value={values.businessGoals}
                    onChange={(e) => onUpdateString('businessGoals', e.target.value)}
                    placeholder={
                      isRu
                        ? 'Например: увеличить конверсию в квалифицированную заявку до 4%, презентовать флагманскую линейку, сократить цикл сделки...'
                        : 'e.g. Increase qualified demo requests, launch direct checkout, establish category-leading brand perception...'
                    }
                  />
                </label>

                <label className="contact-field">
                  <span>{isRu ? 'Ключевой продукт, услуга и ваше УТП' : 'Core offer & unique value proposition'}</span>
                  <textarea
                    rows={3}
                    value={values.uspAndOffer}
                    onChange={(e) => onUpdateString('uspAndOffer', e.target.value)}
                    placeholder={
                      isRu
                        ? 'Что именно продаём и почему клиенты выбирают вас вместо альтернатив?'
                        : 'What do you offer and why do customers choose you over alternatives?'
                    }
                  />
                </label>

                <label className="contact-field">
                  <span>{isRu ? 'Основные конкуренты (ссылки и комментарии)' : 'Key competitors (links & notes)'}</span>
                  <textarea
                    rows={3}
                    value={values.competitors}
                    onChange={(e) => onUpdateString('competitors', e.target.value)}
                    placeholder={
                      isRu
                        ? 'Укажите 2-4 конкурентов на рынке и чем важно от них отстроиться'
                        : 'List 2-4 direct/indirect competitors and how you want to stand apart'
                    }
                  />
                </label>
              </div>
            </section>

            {/* ================= 03 // AUDIENCE & USER JOURNEYS ================= */}
            <section
              className="brief-modal-section"
              ref={(el) => {
                sectionRefs.current[2] = el
              }}
            >
              <div className="brief-modal-sec-head">
                <span className="dna-kinetic-num">03</span>
                <h3>{schema.sectionsNav[2].title}</h3>
              </div>

              <label className="contact-field contact-field--wide">
                <span>
                  {isRu
                    ? 'Сегменты целевой аудитории (кто платит, кто пользуется, уровень экспертизы)'
                    : 'Target audience segments (buyers, end-users, decision criteria)'}
                </span>
                <textarea
                  rows={2}
                  value={values.audienceSegments}
                  onChange={(e) => onUpdateString('audienceSegments', e.target.value)}
                  placeholder={
                    isRu
                      ? 'Например: собственники бизнеса, директора по закупкам, частные заказчики премиум-сегмента...'
                      : 'e.g. Enterprise CTOs, design-conscious consumers, B2B procurement teams...'
                  }
                />
              </label>

              <div className="contact-spec-subgrid contact-spec-subgrid--two">
                <MultiChoicePills
                  label={isRu ? 'География работы продукта' : 'Target markets & geography'}
                  options={schema.geographies}
                  selected={values.geography}
                  isRu={isRu}
                  onToggle={(item) => onToggleMulti('geography', item)}
                />

                <MultiChoicePills
                  label={isRu ? 'Языковые версии интерфейса' : 'Interface languages'}
                  options={schema.languageOptions}
                  selected={values.languages}
                  isRu={isRu}
                  onToggle={(item) => onToggleMulti('languages', item)}
                />
              </div>

              <SingleChoicePills
                label={isRu ? 'Приоритет устройств пользователей' : 'Target device priority'}
                options={schema.devicePriorities}
                value={values.devicePriority}
                onSelect={(v) => onUpdateString('devicePriority', v)}
              />

              <MultiChoicePills
                label={isRu ? 'Главные целевые действия пользователя' : 'Primary user conversion actions'}
                options={schema.conversionActions}
                selected={values.primaryConversionAction}
                isRu={isRu}
                onToggle={(item) => onToggleMulti('primaryConversionAction', item)}
              />

              <MultiChoicePills
                label={isRu ? 'Роли пользователей в системе' : 'User roles & permissions'}
                options={schema.userRoleOptions}
                selected={values.userRoles}
                isRu={isRu}
                onToggle={(item) => onToggleMulti('userRoles', item)}
              />

              <label className="contact-field contact-field--wide">
                <span>
                  {isRu
                    ? 'Ключевые пользовательские сценарии (путь клиента от входа до целевого действия)'
                    : 'Core user journeys (step-by-step path from entry to conversion)'}
                </span>
                <textarea
                  rows={3}
                  value={values.keyUserScenarios}
                  onChange={(e) => onUpdateString('keyUserScenarios', e.target.value)}
                  placeholder={
                    isRu
                      ? 'Например: Гость изучает кейсы -> выбирает конфигурацию в калькуляторе -> получает расчёт и переходит в Telegram...'
                      : 'e.g. Visitor explores interactive showcase -> filters catalog -> configures package -> books a call...'
                  }
                />
              </label>
            </section>

            {/* ================= 04 // PRODUCT SCOPE, SITEMAP & MODULES ================= */}
            <section
              className="brief-modal-section"
              ref={(el) => {
                sectionRefs.current[3] = el
              }}
            >
              <div className="brief-modal-sec-head">
                <span className="dna-kinetic-num">04</span>
                <h3>{schema.sectionsNav[3].title}</h3>
              </div>

              <SingleChoicePills
                label={isRu ? 'Тип разрабатываемого продукта' : 'Product track / direction'}
                options={schema.typePresets}
                value={values.type}
                onSelect={(v) => onUpdateString('type', v)}
              />

              <SingleChoicePills
                label={isRu ? 'Текущая стадия проекта' : 'Current project stage'}
                options={schema.stagePresets}
                value={values.stage}
                onSelect={(v) => onUpdateString('stage', v)}
              />

              <MultiChoicePills
                label={isRu ? 'Какие материалы и наработки уже есть на руках' : 'Existing project assets available'}
                options={schema.existingAssetsOptions}
                selected={values.ExistingAssets}
                isRu={isRu}
                onToggle={(item) => onToggleMulti('ExistingAssets', item)}
              />

              <SingleChoicePills
                label={isRu ? 'Ориентировочный объём страниц / уникальных экранов' : 'Estimated page / screen scale'}
                options={schema.screenScales}
                value={values.screenScale}
                onSelect={(v) => onUpdateString('screenScale', v)}
              />

              <MultiChoicePills
                label={isRu ? 'Необходимые разделы и функциональные модули' : 'Required functional modules & capabilities'}
                options={schema.modulePresets}
                selected={values.modules}
                isRu={isRu}
                onToggle={(item) => onToggleMulti('modules', item)}
              />

              <label className="contact-field contact-field--wide">
                <span>
                  {isRu
                    ? 'Предварительная структура разделов / экранов и особенности бизнес-логики'
                    : 'Proposed sitemap, screen list & custom business logic'}
                </span>
                <textarea
                  rows={4}
                  value={values.sitemapDetails}
                  onChange={(e) => onUpdateString('sitemapDetails', e.target.value)}
                  placeholder={
                    isRu
                      ? 'Перечислите планируемые страницы или экраны (Главная, Услуги, Каталог, Кейс, О компании, Личный кабинет, Контакты) и нестандартную механику...'
                      : 'List planned pages/screens (Home, Product, Cases, Pricing, Dashboard, Contact) and any custom interactive mechanics...'
                  }
                />
              </label>
            </section>

            {/* ================= 05 // DESIGN, UX/UI, 3D & MOTION ================= */}
            <section
              className="brief-modal-section"
              ref={(el) => {
                sectionRefs.current[4] = el
              }}
            >
              <div className="brief-modal-sec-head">
                <span className="dna-kinetic-num">05</span>
                <h3>{schema.sectionsNav[4].title}</h3>
              </div>

              <SingleChoicePills
                label={isRu ? 'Состояние фирменного стиля и айдентики' : 'Brand identity status'}
                options={schema.brandStates}
                value={values.brandIdentityState}
                onSelect={(v) => onUpdateString('brandIdentityState', v)}
              />

              <SingleChoicePills
                label={isRu ? 'Предпочтительная цветовая тема интерфейса' : 'Visual theme preference'}
                options={schema.visualThemes}
                value={values.visualTheme}
                onSelect={(v) => onUpdateString('visualTheme', v)}
              />

              <SingleChoicePills
                label={isRu ? 'Уровень интерактивности, 3D WebGL и моушн-дизайна' : 'Motion choreography & 3D WebGL level'}
                options={schema.motionLevels}
                value={values.motionAnd3dLevel}
                onSelect={(v) => onUpdateString('motionAnd3dLevel', v)}
              />

              <MultiChoicePills
                label={isRu ? 'Характер визуальной подачи и ощущение от бренда' : 'Aesthetic mood & tone'}
                options={schema.designMoods}
                selected={values.designMood}
                isRu={isRu}
                onToggle={(item) => onToggleMulti('designMood', item)}
              />

              <div className="contact-fields-grid">
                <label className="contact-field">
                  <span>
                    {isRu
                      ? 'Визуальные референсы (сайты/приложения, которые нравятся, и почему)'
                      : 'Visual references (sites/apps you admire & why)'}
                  </span>
                  <textarea
                    rows={3}
                    value={values.designReferences}
                    onChange={(e) => onUpdateString('designReferences', e.target.value)}
                    placeholder={
                      isRu
                        ? 'Ссылки на 2-4 примера: подача, типографика, воздух, плавность анимаций...'
                        : 'Share 2-4 links: typography, spacing, 3D transitions, product clarity...'
                    }
                  />
                </label>

                <label className="contact-field">
                  <span>
                    {isRu
                      ? 'Анти-референсы и ограничения (чего категорически избегать)'
                      : 'Anti-references & design constraints (what to avoid)'}
                  </span>
                  <textarea
                    rows={3}
                    value={values.designAntiReferences}
                    onChange={(e) => onUpdateString('designAntiReferences', e.target.value)}
                    placeholder={
                      isRu
                        ? 'Например: стоковые фото, кислотные цвета, перегруженные таблицы, всплывающие поп-апы...'
                        : 'e.g. Generic stock imagery, cluttered layouts, intrusive popups, specific colors...'
                    }
                  />
                </label>
              </div>
            </section>

            {/* ================= 06 // MOBILE & CROSS-PLATFORM ================= */}
            <section
              className="brief-modal-section"
              ref={(el) => {
                sectionRefs.current[5] = el
              }}
            >
              <div className="brief-modal-sec-head">
                <span className="dna-kinetic-num">06</span>
                <h3>{schema.sectionsNav[5].title}</h3>
              </div>

              <SingleChoicePills
                label={isRu ? 'Целевые мобильные и десктопные платформы' : 'Target mobile & desktop platforms'}
                options={schema.mobilePlatformOptions}
                value={values.mobilePlatforms}
                onSelect={(v) => onUpdateString('mobilePlatforms', v)}
              />

              <MultiChoicePills
                label={isRu ? 'Требуемые нативные функции смартфона и ОС' : 'Required native device & OS capabilities'}
                options={schema.nativeCapabilityOptions}
                selected={values.nativeCapabilities}
                isRu={isRu}
                onToggle={(item) => onToggleMulti('nativeCapabilities', item)}
              />

              <SingleChoicePills
                label={isRu ? 'Публикация в App Store и Google Play' : 'App Store & Google Play publishing'}
                options={schema.storePublishingOptions}
                value={values.storePublishing}
                onSelect={(v) => onUpdateString('storePublishing', v)}
              />
            </section>

            {/* ================= 07 // BACKEND, PAYMENTS & INTEGRATIONS ================= */}
            <section
              className="brief-modal-section"
              ref={(el) => {
                sectionRefs.current[6] = el
              }}
            >
              <div className="brief-modal-sec-head">
                <span className="dna-kinetic-num">07</span>
                <h3>{schema.sectionsNav[6].title}</h3>
              </div>

              <SingleChoicePills
                label={isRu ? 'Требования к серверной архитектуре (Backend)' : 'Backend architecture requirements'}
                options={schema.backendOptions}
                value={values.backendArchitecture}
                onSelect={(v) => onUpdateString('backendArchitecture', v)}
              />

              <SingleChoicePills
                label={isRu ? 'Управление контентом и администрирование (CMS)' : 'Content management & admin panel'}
                options={schema.cmsOptions}
                value={values.cmsPreference}
                onSelect={(v) => onUpdateString('cmsPreference', v)}
              />

              <MultiChoicePills
                label={isRu ? 'Платёжные шлюзы, эквайринг и биллинг' : 'Payment gateways & billing'}
                options={schema.paymentOptions}
                selected={values.paymentSystems}
                isRu={isRu}
                onToggle={(item) => onToggleMulti('paymentSystems', item)}
              />

              <MultiChoicePills
                label={isRu ? 'Внешние интеграции (CRM, склад, карты, боты, API)' : 'Third-party integrations (CRM, ERP, Maps, Bots)'}
                options={schema.integrationOptions}
                selected={values.externalIntegrations}
                isRu={isRu}
                onToggle={(item) => onToggleMulti('externalIntegrations', item)}
              />

              <MultiChoicePills
                label={isRu ? 'Безопасность, персональные данные и отказоустойчивость' : 'Security, compliance & high-load requirements'}
                options={schema.securityOptions}
                selected={values.securityAndLoad}
                isRu={isRu}
                onToggle={(item) => onToggleMulti('securityAndLoad', item)}
              />

              <label className="contact-field contact-field--wide">
                <span>
                  {isRu
                    ? 'Технические уточнения по существующему API / БД / внутренним сервисам'
                    : 'Technical notes on existing APIs, databases, or internal services'}
                </span>
                <textarea
                  rows={2}
                  value={values.integrationNotes}
                  onChange={(e) => onUpdateString('integrationNotes', e.target.value)}
                  placeholder={
                    isRu
                      ? 'Если у вас уже есть свой бэкенд, 1С или нестандартный протокол обмена, опишите кратко...'
                      : 'Describe any existing backend stack, legacy database, or custom webhook/API requirements...'
                  }
                />
              </label>
            </section>

            {/* ================= 08 // CONTENT, SEO, ANALYTICS & INFRA ================= */}
            <section
              className="brief-modal-section"
              ref={(el) => {
                sectionRefs.current[7] = el
              }}
            >
              <div className="brief-modal-sec-head">
                <span className="dna-kinetic-num">08</span>
                <h3>{schema.sectionsNav[7].title}</h3>
              </div>

              <MultiChoicePills
                label={isRu ? 'Готовность текстов, фото, видео и 3D-материалов' : 'Copywriting & media asset readiness'}
                options={schema.contentOptions}
                selected={values.contentReadiness}
                isRu={isRu}
                onToggle={(item) => onToggleMulti('contentReadiness', item)}
              />

              <MultiChoicePills
                label={isRu ? 'Техническое SEO, скорость и индексация' : 'Technical SEO & Core Web Vitals'}
                options={schema.seoOptions}
                selected={values.seoAndMarketing}
                isRu={isRu}
                onToggle={(item) => onToggleMulti('seoAndMarketing', item)}
              />

              <MultiChoicePills
                label={isRu ? 'Системы аналитики и отслеживание конверсий' : 'Analytics & conversion tracking'}
                options={schema.analyticsOptions}
                selected={values.analyticsTools}
                isRu={isRu}
                onToggle={(item) => onToggleMulti('analyticsTools', item)}
              />

              <SingleChoicePills
                label={isRu ? 'Домен, серверная инфраструктура и деплой' : 'Domain, cloud hosting & CI/CD deployment'}
                options={schema.hostingOptions}
                value={values.hostingAndDeployment}
                onSelect={(v) => onUpdateString('hostingAndDeployment', v)}
              />
            </section>

            {/* ================= 09 // TIMELINE, BUDGET & LEGAL ================= */}
            <section
              className="brief-modal-section"
              ref={(el) => {
                sectionRefs.current[8] = el
              }}
            >
              <div className="brief-modal-sec-head">
                <span className="dna-kinetic-num">09</span>
                <h3>{schema.sectionsNav[8].title}</h3>
              </div>

              <SingleChoicePills
                label={isRu ? 'Ориентир по срокам реализации' : 'Target timeline orientation'}
                options={schema.timelinePresets}
                value={values.timeline}
                onSelect={(v) => onUpdateString('timeline', v)}
              />

              <label className="contact-field contact-field--wide">
                <span>
                  {isRu
                    ? 'Привязка к конкретной дате запуска / выставке / маркетинговой кампании'
                    : 'Specific launch deadline or external event (if any)'}
                </span>
                <input
                  value={values.targetLaunchDate}
                  onChange={(e) => onUpdateString('targetLaunchDate', e.target.value)}
                  placeholder={
                    isRu
                      ? 'Например: желателен релиз первой версии к 15 числу следующего месяца'
                      : 'e.g. Target v1 launch ahead of Q2 conference'
                  }
                />
              </label>

              <SingleChoicePills
                label={isRu ? 'Планируемый бюджетный коридор' : 'Estimated budget range'}
                options={schema.budgetPresets}
                value={values.budget}
                onSelect={(v) => onUpdateString('budget', v)}
              />

              <MultiChoicePills
                label={isRu ? 'Договор, порядок оплаты, NDA и права на код' : 'Contract, milestone billing, NDA & IP ownership'}
                options={schema.termPresets}
                selected={values.terms}
                isRu={isRu}
                onToggle={(item) => onToggleMulti('terms', item)}
              />
            </section>

            {/* ================= 10 // SUMMARY, MATERIALS & NOTES ================= */}
            <section
              className="brief-modal-section"
              ref={(el) => {
                sectionRefs.current[9] = el
              }}
            >
              <div className="brief-modal-sec-head">
                <span className="dna-kinetic-num">10</span>
                <h3>{schema.sectionsNav[9].title}</h3>
              </div>

              <div className="contact-fields-grid">
                <label className="contact-field contact-field--wide">
                  <span>{isRu ? 'Общее резюме задачи своими словами *' : 'Executive project summary *'}</span>
                  <textarea
                    rows={4}
                    value={values.message}
                    onChange={(e) => onUpdateString('message', e.target.value)}
                    placeholder={
                      isRu
                        ? 'Опишите главную суть проекта, ключевые ожидания по результату и любые важные детали...'
                        : 'Summarize the core product vision, key deliverables, and expected outcome...'
                    }
                  />
                </label>

                <label className="contact-field contact-field--wide">
                  <span>
                    {isRu
                      ? 'Ссылки на ТЗ, Figma, Google Docs, Notion или архив с материалами'
                      : 'Links to specs, Figma, Notion, Google Docs, or asset folders'}
                  </span>
                  <input
                    value={values.materialsLinks}
                    onChange={(e) => onUpdateString('materialsLinks', e.target.value)}
                    placeholder="https://figma.com/... , https://docs.google.com/... , https://disk.yandex.ru/..."
                  />
                </label>

                <label className="contact-field contact-field--wide">
                  <span>
                    {isRu
                      ? 'Дополнительные пожелания, ограничения или вопросы к разработчику'
                      : 'Additional notes, constraints, or questions for the engineer'}
                  </span>
                  <textarea
                    rows={3}
                    value={values.additionalNotes}
                    onChange={(e) => onUpdateString('additionalNotes', e.target.value)}
                    placeholder={
                      isRu
                        ? 'Любые организационные или технические вопросы, которые важно обсудить на старте...'
                        : 'Any technical or workflow questions you would like addressed first...'
                    }
                  />
                </label>
              </div>
            </section>
          </div>
        </div>

        {/* Sticky Modal Footer Bar */}
        <footer className="brief-modal-footer">
          <div className={`contact-consent-row${consentError ? ' is-error' : ''}`}>
            <label className="contact-consent-label">
              <input
                type="checkbox"
                className="contact-consent-input"
                checked={privacyConsent}
                onChange={onTogglePrivacyConsent}
              />
              <span className="contact-consent-box" aria-hidden="true">
                <Check />
              </span>
              <span className="contact-consent-text">
                {isRu ? (
                  <>
                    Даю{' '}
                    <a
                      href="/ru/personal-data"
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                        e.preventDefault()
                        onNavigateLegal('/ru/personal-data')
                      }}
                    >
                      согласие на обработку персональных данных
                    </a>{' '}
                    (ИП Зубанов А. А.) и подтверждаю ознакомление с{' '}
                    <a
                      href="/ru/privacy"
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                        e.preventDefault()
                        onNavigateLegal('/ru/privacy')
                      }}
                    >
                      Политикой в отношении обработки ПД
                    </a>{' '}
                    *
                  </>
                ) : (
                  <>
                    I have read and agree to the{' '}
                    <a
                      href="/en/privacy"
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                        e.preventDefault()
                        onNavigateLegal('/en/privacy')
                      }}
                    >
                      Privacy Policy
                    </a>{' '}
                    regarding the processing of my project inquiry details *
                  </>
                )}
              </span>
            </label>
          </div>

          <div className="brief-modal-footer-actions">
            <button
              type="button"
              className="button button-accent"
              onClick={onSubmitTelegram}
            >
              <span className="btn-label-desktop">{schema.sendTelegramBtn}</span>
              <span className="btn-label-mobile">
                {isRu ? 'Отправить в Telegram' : 'Send on Telegram'}
              </span>
              <ArrowUpRight />
            </button>

            <button
              type="button"
              className="button button-light"
              onClick={onDownloadPdf}
            >
              <span className="btn-label-desktop">{schema.downloadPdfBtn}</span>
              <span className="btn-label-mobile">
                {isRu ? 'Скачать PDF' : 'Download PDF'}
              </span>
              <Download />
            </button>

            <button
              type="button"
              className="button button-ghost"
              onClick={onCopyText}
            >
              <span className="btn-label-desktop">{schema.copyTextBtn}</span>
              <span className="btn-label-mobile">
                {isRu ? 'Копировать' : 'Copy text'}
              </span>
              {formState === 'copied' ? <Check /> : <Copy />}
            </button>
          </div>

          {formState !== 'idle' && (
            <div
              className={`contact-form-banner is-${formState === 'consent-error' ? 'error' : formState} brief-modal-banner`}
              role="status"
            >
              {formState === 'error' && <span>{requiredErrorText}</span>}
              {formState === 'consent-error' && <span>{consentErrorText}</span>}
              {formState === 'sent' && (
                <>
                  <Check />
                  <span>{sentText}</span>
                </>
              )}
              {formState === 'copied' && (
                <>
                  <Check />
                  <span>{copiedText}</span>
                </>
              )}
              {formState === 'pdf' && (
                <>
                  <Check />
                  <span>{pdfDownloadedText}</span>
                </>
              )}
            </div>
          )}
        </footer>
      </div>
    </div>,
    document.body,
  )
}
