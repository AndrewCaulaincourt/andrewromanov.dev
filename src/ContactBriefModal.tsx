import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowUpRight, Check, Copy, Download, X } from 'lucide-react'
import type { Locale } from './content'
import {
  computeBriefReadiness,
  getBriefSchema,
  getSectionCompletionFlags,
  resolveBriefLocale,
  type FullBriefValues,
  type SupportedBriefLocale,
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
  onSubmitEmail?: () => void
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
  selectedLabel,
  defaultMultiHint,
  onToggle,
}: {
  label: string
  hint?: string
  options: string[]
  selected: string[]
  selectedLabel: string
  defaultMultiHint: string
  onToggle: (item: string) => void
}) {
  return (
    <div className="contact-chip-subgroup">
      <div className="contact-step-row">
        <span className="contact-sub-label">{label}</span>
        <small className="contact-step-hint">
          {selected.length > 0
            ? `${selectedLabel}: ${selected.length}`
            : hint ?? defaultMultiHint}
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

type ModalCopy = {
  topbarDocTitle: string
  sectionsStatus: (done: number, pct: number) => string
  navAriaLabel: string
  completionMeterLabel: string
  selectedLabel: string
  multiSelectHint: string

  // 01
  nameLabel: string
  namePlaceholder: string
  roleLabel: string
  rolePlaceholder: string
  companyLabel: string
  companyPlaceholder: string
  contactLabel: string
  contactPlaceholder: string
  emailLabel: string
  emailPlaceholder: string
  currentSiteLabel: string
  currentSitePlaceholder: string
  timezoneLabel: string
  timezonePlaceholder: string
  industryLabel: string
  channelLabel: string
  decisionLabel: string

  // 02
  driversLabel: string
  modelLabel: string
  goalsLabel: string
  goalsPlaceholder: string
  uspLabel: string
  uspPlaceholder: string
  competitorsLabel: string
  competitorsPlaceholder: string

  // 03
  audienceLabel: string
  audiencePlaceholder: string
  geographyLabel: string
  languagesLabel: string
  devicePriorityLabel: string
  conversionLabel: string
  rolesLabel: string
  scenariosLabel: string
  scenariosPlaceholder: string

  // 04
  trackLabel: string
  stageLabel: string
  assetsLabel: string
  scaleLabel: string
  modulesLabel: string
  sitemapLabel: string
  sitemapPlaceholder: string

  // 05
  brandStateLabel: string
  themeLabel: string
  motionLabel: string
  moodLabel: string
  referencesLabel: string
  referencesPlaceholder: string
  antiReferencesLabel: string
  antiReferencesPlaceholder: string

  // 06
  platformsLabel: string
  nativeLabel: string
  publishingLabel: string

  // 07
  backendLabel: string
  cmsLabel: string
  paymentsLabel: string
  integrationsLabel: string
  securityLabel: string
  apiNotesLabel: string
  apiNotesPlaceholder: string

  // 08
  contentLabel: string
  seoLabel: string
  analyticsLabel: string
  hostingLabel: string

  // 09
  timelineLabel: string
  targetDateLabel: string
  targetDatePlaceholder: string
  budgetLabel: string
  termsLabel: string

  // 10
  summaryLabel: string
  summaryPlaceholder: string
  linksLabel: string
  linksPlaceholder: string
  notesLabel: string
  notesPlaceholder: string

  // Footer compact mobile labels
  sendTelegramMobile: string
  sendEmailDesktop: string
  sendEmailMobile: string
  sendTelegramSecondary: string
  downloadPdfMobile: string
  copyTextMobile: string
}

const MODAL_COPY: Record<SupportedBriefLocale, ModalCopy> = {
  ru: {
    topbarDocTitle: 'Полный бриф на разработку',
    sectionsStatus: (done, pct) => `Разделы: ${done} / 10 (${pct}%)`,
    navAriaLabel: 'Разделы брифа',
    completionMeterLabel: 'ЗАПОЛНЕННОСТЬ',
    selectedLabel: 'Выбрано',
    multiSelectHint: 'Можно выбрать несколько',

    nameLabel: 'Как вас зовут *',
    namePlaceholder: 'Алексей Смирнов',
    roleLabel: 'Должность / роль в проекте',
    rolePlaceholder: 'Основатель, CEO, Product Owner, Маркетинг',
    companyLabel: 'Компания / бренд / название продукта',
    companyPlaceholder: 'Название компании или стартапа',
    contactLabel: 'Telegram / телефон для связи *',
    contactPlaceholder: '@username или +7 (999) 000-00-00',
    emailLabel: 'Рабочий Email (для КП, сметы и договора)',
    emailPlaceholder: 'name@company.com',
    currentSiteLabel: 'Текущий сайт или соцсети проекта',
    currentSitePlaceholder: 'https://... (если уже есть)',
    timezoneLabel: 'Город и часовой пояс команды',
    timezonePlaceholder: 'Например: Москва / Санкт-Петербург (UTC+3)',
    industryLabel: 'Сфера бизнеса / индустрия',
    channelLabel: 'Предпочтительный формат коммуникации',
    decisionLabel: 'Кто принимает финальное решение по проекту',

    driversLabel: 'Предпосылки и причины запуска проекта',
    modelLabel: 'Модель монетизации / бизнес-задача ресурса',
    goalsLabel: 'Главные бизнес-цели и измеримые KPI (какой результат будет считаться успехом через 3-6 мес.?)',
    goalsPlaceholder:
      'Например: увеличить конверсию в квалифицированную заявку до 4%, презентовать флагманскую линейку, сократить цикл сделки...',
    uspLabel: 'Ключевой продукт, услуга и ваше УТП',
    uspPlaceholder: 'Что именно продаём и почему клиенты выбирают вас вместо альтернатив?',
    competitorsLabel: 'Основные конкуренты (ссылки и комментарии)',
    competitorsPlaceholder: 'Укажите 2-4 конкурентов на рынке и чем важно от них отстроиться',

    audienceLabel: 'Сегменты целевой аудитории (кто платит, кто пользуется, уровень экспертизы)',
    audiencePlaceholder:
      'Например: собственники бизнеса, директора по закупкам, частные заказчики премиум-сегмента...',
    geographyLabel: 'География работы продукта',
    languagesLabel: 'Языковые версии интерфейса',
    devicePriorityLabel: 'Приоритет устройств пользователей',
    conversionLabel: 'Главные целевые действия пользователя',
    rolesLabel: 'Роли пользователей в системе',
    scenariosLabel: 'Ключевые пользовательские сценарии (путь клиента от входа до целевого действия)',
    scenariosPlaceholder:
      'Например: Гость изучает кейсы -> выбирает конфигурацию в калькуляторе -> получает расчёт и переходит в Telegram...',

    trackLabel: 'Тип разрабатываемого продукта',
    stageLabel: 'Текущая стадия проекта',
    assetsLabel: 'Какие материалы и наработки уже есть на руках',
    scaleLabel: 'Ориентировочный объём страниц / уникальных экранов',
    modulesLabel: 'Необходимые разделы и функциональные модули',
    sitemapLabel: 'Предварительная структура разделов / экранов и особенности бизнес-логики',
    sitemapPlaceholder:
      'Перечислите планируемые страницы или экраны (Главная, Услуги, Каталог, Кейс, О компании, Личный кабинет, Контакты) и нестандартную механику...',

    brandStateLabel: 'Состояние фирменного стиля и айдентики',
    themeLabel: 'Предпочтительная цветовая тема интерфейса',
    motionLabel: 'Уровень интерактивности, 3D WebGL и моушн-дизайна',
    moodLabel: 'Характер визуальной подачи и ощущение от бренда',
    referencesLabel: 'Визуальные референсы (сайты/приложения, которые нравятся, и почему)',
    referencesPlaceholder: 'Ссылки на 2-4 примера: подача, типографика, воздух, плавность анимаций...',
    antiReferencesLabel: 'Анти-референсы и ограничения (чего категорически избегать)',
    antiReferencesPlaceholder:
      'Например: стоковые фото, кислотные цвета, перегруженные таблицы, всплывающие поп-апы...',

    platformsLabel: 'Целевые мобильные и десктопные платформы',
    nativeLabel: 'Требуемые нативные функции смартфона и ОС',
    publishingLabel: 'Публикация в App Store и Google Play',

    backendLabel: 'Требования к серверной архитектуре (Backend)',
    cmsLabel: 'Управление контентом и администрирование (CMS)',
    paymentsLabel: 'Платёжные шлюзы, эквайринг и биллинг',
    integrationsLabel: 'Внешние интеграции (CRM, склад, карты, боты, API)',
    securityLabel: 'Безопасность, персональные данные и отказоустойчивость',
    apiNotesLabel: 'Технические уточнения по существующему API / БД / внутренним сервисам',
    apiNotesPlaceholder:
      'Если у вас уже есть свой бэкенд, 1С или нестандартный протокол обмена, опишите кратко...',

    contentLabel: 'Готовность текстов, фото, видео и 3D-материалов',
    seoLabel: 'Техническое SEO, скорость и индексация',
    analyticsLabel: 'Системы аналитики и отслеживание конверсий',
    hostingLabel: 'Домен, серверная инфраструктура и деплой',

    timelineLabel: 'Ориентир по срокам реализации',
    targetDateLabel: 'Привязка к конкретной дате запуска / выставке / маркетинговой кампании',
    targetDatePlaceholder: 'Например: желателен релиз первой версии к 15 числу следующего месяца',
    budgetLabel: 'Планируемый бюджетный коридор',
    termsLabel: 'Договор, порядок оплаты, NDA и права на код',

    summaryLabel: 'Общее резюме задачи своими словами *',
    summaryPlaceholder:
      'Опишите главную суть проекта, ключевые ожидания по результату и любые важные детали...',
    linksLabel: 'Ссылки на ТЗ, Figma, Google Docs, Notion или архив с материалами',
    linksPlaceholder: 'https://figma.com/... , https://docs.google.com/... , https://disk.yandex.ru/...',
    notesLabel: 'Дополнительные пожелания, ограничения или вопросы к разработчику',
    notesPlaceholder:
      'Любые организационные или технические вопросы, которые важно обсудить на старте...',

    sendTelegramMobile: 'Отправить в Telegram',
    sendEmailDesktop: 'Скопировать бриф и отправить Email',
    sendEmailMobile: 'Отправить Email',
    sendTelegramSecondary: 'Открыть Telegram',
    downloadPdfMobile: 'Скачать PDF',
    copyTextMobile: 'Копировать',
  },

  en: {
    topbarDocTitle: 'Full Engineering Brief',
    sectionsStatus: (done, pct) => `Sections: ${done} / 10 (${pct}%)`,
    navAriaLabel: 'Brief sections',
    completionMeterLabel: 'COMPLETION',
    selectedLabel: 'Selected',
    multiSelectHint: 'Multi-select',

    nameLabel: 'Your full name *',
    namePlaceholder: 'Alex Morgan',
    roleLabel: 'Role / title',
    rolePlaceholder: 'Founder, CEO, Product Lead',
    companyLabel: 'Company / brand / project',
    companyPlaceholder: 'Company or product name',
    contactLabel: 'Telegram or phone *',
    contactPlaceholder: '@username or +1 ...',
    emailLabel: 'Business Email',
    emailPlaceholder: 'name@company.com',
    currentSiteLabel: 'Current website or socials',
    currentSitePlaceholder: 'https://... (if live)',
    timezoneLabel: 'City & timezone',
    timezonePlaceholder: 'e.g. London (UTC+0) / New York (EST)',
    industryLabel: 'Industry / business vertical',
    channelLabel: 'Preferred communication format',
    decisionLabel: 'Decision-making structure',

    driversLabel: 'Project drivers & reasons for launch',
    modelLabel: 'Business & monetization model',
    goalsLabel: 'Core business goals & measurable KPIs (what defines success 3-6 months post-launch?)',
    goalsPlaceholder:
      'e.g. Increase qualified demo requests, launch direct checkout, establish category-leading brand perception...',
    uspLabel: 'Core offer & unique value proposition',
    uspPlaceholder: 'What do you offer and why do customers choose you over alternatives?',
    competitorsLabel: 'Key competitors (links & notes)',
    competitorsPlaceholder: 'List 2-4 direct/indirect competitors and how you want to stand apart',

    audienceLabel: 'Target audience segments (buyers, end-users, decision criteria)',
    audiencePlaceholder:
      'e.g. Enterprise CTOs, design-conscious consumers, B2B procurement teams...',
    geographyLabel: 'Target markets & geography',
    languagesLabel: 'Interface languages',
    devicePriorityLabel: 'Target device priority',
    conversionLabel: 'Primary user conversion actions',
    rolesLabel: 'User roles & permissions',
    scenariosLabel: 'Core user journeys (step-by-step path from entry to conversion)',
    scenariosPlaceholder:
      'e.g. Visitor explores interactive showcase -> filters catalog -> configures package -> books a call...',

    trackLabel: 'Product track / direction',
    stageLabel: 'Current project stage',
    assetsLabel: 'Existing project assets available',
    scaleLabel: 'Estimated page / screen scale',
    modulesLabel: 'Required functional modules & capabilities',
    sitemapLabel: 'Proposed sitemap, screen list & custom business logic',
    sitemapPlaceholder:
      'List planned pages/screens (Home, Product, Cases, Pricing, Dashboard, Contact) and any custom interactive mechanics...',

    brandStateLabel: 'Brand identity status',
    themeLabel: 'Visual theme preference',
    motionLabel: 'Motion choreography & 3D WebGL level',
    moodLabel: 'Aesthetic mood & tone',
    referencesLabel: 'Visual references (sites/apps you admire & why)',
    referencesPlaceholder: 'Share 2-4 links: typography, spacing, 3D transitions, product clarity...',
    antiReferencesLabel: 'Anti-references & design constraints (what to avoid)',
    antiReferencesPlaceholder:
      'e.g. Generic stock imagery, cluttered layouts, intrusive popups, specific colors...',

    platformsLabel: 'Target mobile & desktop platforms',
    nativeLabel: 'Required native device & OS capabilities',
    publishingLabel: 'App Store & Google Play publishing',

    backendLabel: 'Backend architecture requirements',
    cmsLabel: 'Content management & admin panel',
    paymentsLabel: 'Payment gateways & billing',
    integrationsLabel: 'Third-party integrations (CRM, ERP, Maps, Bots)',
    securityLabel: 'Security, compliance & high-load requirements',
    apiNotesLabel: 'Technical notes on existing APIs, databases, or internal services',
    apiNotesPlaceholder:
      'Describe any existing backend stack, legacy database, or custom webhook/API requirements...',

    contentLabel: 'Copywriting & media asset readiness',
    seoLabel: 'Technical SEO & Core Web Vitals',
    analyticsLabel: 'Analytics & conversion tracking',
    hostingLabel: 'Domain, cloud hosting & CI/CD deployment',

    timelineLabel: 'Target timeline orientation',
    targetDateLabel: 'Specific launch deadline or external event (if any)',
    targetDatePlaceholder: 'e.g. Target v1 launch ahead of Q2 conference',
    budgetLabel: 'Estimated budget range',
    termsLabel: 'Contract, milestone billing, NDA & IP ownership',

    summaryLabel: 'Executive project summary *',
    summaryPlaceholder:
      'Summarize the core product vision, key deliverables, and expected outcome...',
    linksLabel: 'Links to specs, Figma, Notion, Google Docs, or asset folders',
    linksPlaceholder: 'https://figma.com/... , https://docs.google.com/... , https://notion.so/...',
    notesLabel: 'Additional notes, constraints, or questions for the engineer',
    notesPlaceholder:
      'Any technical or workflow questions you would like addressed first...',

    sendTelegramMobile: 'Send on Telegram',
    sendEmailDesktop: 'Copy brief & send Email',
    sendEmailMobile: 'Send via Email',
    sendTelegramSecondary: 'Open Telegram',
    downloadPdfMobile: 'Download PDF',
    copyTextMobile: 'Copy text',
  },

  de: {
    topbarDocTitle: 'Vollständiges Projektbriefing',
    sectionsStatus: (done, pct) => `Abschnitte: ${done} / 10 (${pct}%)`,
    navAriaLabel: 'Briefing-Abschnitte',
    completionMeterLabel: 'FORTSCHRITT',
    selectedLabel: 'Ausgewählt',
    multiSelectHint: 'Mehrfachauswahl möglich',

    nameLabel: 'Ihr vollständiger Name *',
    namePlaceholder: 'Thomas Weber',
    roleLabel: 'Position / Rolle im Projekt',
    rolePlaceholder: 'Geschäftsführer, Gründer, Product Lead, CTO',
    companyLabel: 'Unternehmen / Marke / Projektname',
    companyPlaceholder: 'Name Ihres Unternehmens oder Produkts',
    contactLabel: 'Telegram oder Telefon *',
    contactPlaceholder: '@username oder +49 ...',
    emailLabel: 'Geschäftliche E-Mail (für Angebot & Vertrag)',
    emailPlaceholder: 'name@unternehmen.de',
    currentSiteLabel: 'Aktuelle Website oder Social-Media-Präsenz',
    currentSitePlaceholder: 'https://... (falls bereits vorhanden)',
    timezoneLabel: 'Stadt & Zeitzone Ihres Teams',
    timezonePlaceholder: 'z. B. München / Zürich / Wien (MEZ / UTC+1)',
    industryLabel: 'Branche / Geschäftsfeld',
    channelLabel: 'Bevorzugter Kommunikationskanal',
    decisionLabel: 'Entscheidungsstruktur im Projekt',

    driversLabel: 'Projektanlass & strategische Hintergründe',
    modelLabel: 'Geschäfts- & Monetarisierungsmodell',
    goalsLabel: 'Zentrale Geschäftsziele & messbare KPIs (was definiert den Erfolg 3–6 Monate nach Go-Live?)',
    goalsPlaceholder:
      'z. B. Qualifizierte B2B-Anfragen steigern, Direktvertrieb starten, technologische Marktführerschaft sichtbar machen...',
    uspLabel: 'Kernangebot & Alleinstellungsmerkmal (USP)',
    uspPlaceholder: 'Was bieten Sie an und warum entscheiden sich Kunden für Sie statt für Mitbewerber?',
    competitorsLabel: 'Wichtigste Wettbewerber (Links & Einordnung)',
    competitorsPlaceholder: 'Nennen Sie 2–4 direkte/indirekte Wettbewerber und wie Sie sich abheben möchten',

    audienceLabel: 'Zielgruppensegmente (Entscheider, Endnutzer, Kaufkriterien)',
    audiencePlaceholder:
      'z. B. B2B-Geschäftsführer, Einkaufsleiter im Mittelstand, designaffine Privatkunden...',
    geographyLabel: 'Zielmärkte & Regionen',
    languagesLabel: 'Sprachversionen der Oberfläche',
    devicePriorityLabel: 'Endgeräte-Priorität Ihrer Nutzer',
    conversionLabel: 'Primäre Zielaktionen (Conversions)',
    rolesLabel: 'Nutzerrollen & Berechtigungsebenen',
    scenariosLabel: 'Zentrale User Journeys (Weg vom Einstieg bis zur Zielaktion)',
    scenariosPlaceholder:
      'z. B. Besucher prüft Referenzen -> nutzt interaktiven Konfigurator -> sendet qualifizierte Anfrage...',

    trackLabel: 'Produkttyp / technische Ausrichtung',
    stageLabel: 'Aktuelle Projektphase',
    assetsLabel: 'Bereits vorhandene Unterlagen & Design-Assets',
    scaleLabel: 'Geschätzter Seiten- / Screen-Umfang',
    modulesLabel: 'Benötigte Funktionsmodule & Systemfähigkeiten',
    sitemapLabel: 'Geplante Seitenstruktur, Screens & individuelle Geschäftslogik',
    sitemapPlaceholder:
      'Listen Sie geplante Seiten/Screens (Startseite, Produkt, Referenzen, Preise, Kundenportal, Kontakt) sowie besondere Funktionen auf...',

    brandStateLabel: 'Status von Corporate Design & Markenidentität',
    themeLabel: 'Bevorzugtes Farbschema der Oberfläche',
    motionLabel: 'Grad an Interaktivität, 3D WebGL & Motion-Design',
    moodLabel: 'Visuelle Tonalität & Markenwirkung',
    referencesLabel: 'Visuelle Referenzen (Websites/Apps, die Ihnen gefallen & warum)',
    referencesPlaceholder: 'Teilen Sie 2–4 Beispiele: Typografie, Raumgefühl, 3D-Übergänge, Produktklarheit...',
    antiReferencesLabel: 'Anti-Referenzen & gestalterische Tabus (was vermieden werden soll)',
    antiReferencesPlaceholder:
      'z. B. Generische Stockfotos, überladene Tabellen, aufdringliche Pop-ups, bestimmte Farben...',

    platformsLabel: 'Zielplattformen (Mobile & Desktop)',
    nativeLabel: 'Benötigte native Geräte- & Betriebssystemfunktionen',
    publishingLabel: 'Veröffentlichung im App Store & Google Play',

    backendLabel: 'Anforderungen an die Backend-Architektur',
    cmsLabel: 'Content-Management & Administration (CMS)',
    paymentsLabel: 'Zahlungsanbieter, SEPA & Abrechnung',
    integrationsLabel: 'Drittanbieter-Integrationen (CRM, ERP, Karten, Bots)',
    securityLabel: 'Datenschutz (DSGVO), Sicherheit & Hochlast-Anforderungen',
    apiNotesLabel: 'Technische Hinweise zu bestehenden APIs, Datenbanken oder Systemen',
    apiNotesPlaceholder:
      'Beschreiben Sie kurz vorhandene Backend-Systeme, ERP-Schnittstellen oder individuelle Webhook-/API-Vorgaben...',

    contentLabel: 'Bereitschaft von Texten, Fotos, Videos & 3D-Material',
    seoLabel: 'Technisches SEO, Ladezeiten & Indexierung',
    analyticsLabel: 'Webanalyse & Conversion-Tracking',
    hostingLabel: 'Domain, Cloud-Infrastruktur & CI/CD-Deployment',

    timelineLabel: 'Gewünschter Zeitrahmen für die Umsetzung',
    targetDateLabel: 'Konkreter Go-Live-Termin / Messe / Kampagnenstart (falls vorhanden)',
    targetDatePlaceholder: 'z. B. Geplanter v1-Launch vor Branchenmesse im nächsten Quartal',
    budgetLabel: 'Geplanter Budgetrahmen',
    termsLabel: 'Vertragsmodell, Meilenstein-Abrechnung, NDA & Quellcode-Rechte',

    summaryLabel: 'Zusammenfassung Ihres Vorhabens in eigenen Worten *',
    summaryPlaceholder:
      'Fassen Sie die Produktvision, die wichtigsten Liefergegenstände und das gewünschte Ergebnis kurz zusammen...',
    linksLabel: 'Links zu Lastenheft, Figma, Notion, Google Docs oder Datenräumen',
    linksPlaceholder: 'https://figma.com/... , https://docs.google.com/... , https://notion.so/...',
    notesLabel: 'Ergänzende Hinweise, Rahmenbedingungen oder Fragen an den Entwickler',
    notesPlaceholder:
      'Alle technischen oder organisatorischen Fragen, die wir direkt zu Beginn klären sollten...',

    sendTelegramMobile: 'Via Telegram senden',
    sendEmailDesktop: 'Brief kopieren & E-Mail senden',
    sendEmailMobile: 'Per E-Mail senden',
    sendTelegramSecondary: 'Telegram öffnen',
    downloadPdfMobile: 'PDF herunterladen',
    copyTextMobile: 'Text kopieren',
  },

  zh: {
    topbarDocTitle: '完整技术需求简报',
    sectionsStatus: (done, pct) => `已完成模块：${done} / 10 (${pct}%)`,
    navAriaLabel: '需求简报章节导航',
    completionMeterLabel: '填写完成度',
    selectedLabel: '已选择',
    multiSelectHint: '支持多选',

    nameLabel: '您的称呼 / 姓名 *',
    namePlaceholder: '例如：林先生 / 陈总监',
    roleLabel: '您的职位 / 项目角色',
    rolePlaceholder: '创始人、CEO、产品负责人、技术总监、市场负责人',
    companyLabel: '公司 / 品牌 / 项目名称',
    companyPlaceholder: '企业、初创团队或产品名称',
    contactLabel: '联系邮箱 / 微信 / 电话或 Telegram *',
    contactPlaceholder: 'name@company.com / 微信号 / +86 ...',
    emailLabel: '商务电子邮箱（用于接收架构方案与正式报价）',
    emailPlaceholder: 'name@company.com',
    currentSiteLabel: '现有官网或品牌主页链接',
    currentSitePlaceholder: 'https://...（如已上线请填写）',
    timezoneLabel: '团队所在城市与时区',
    timezonePlaceholder: '例如：上海 / 深圳 / 香港 / 新加坡 (UTC+8)',
    industryLabel: '所属行业与业务领域',
    channelLabel: '偏好的项目沟通方式',
    decisionLabel: '项目最终决策机制',

    driversLabel: '项目启动背景与核心驱动力',
    modelLabel: '商业变现模式与核心业务属性',
    goalsLabel: '核心业务目标与可量化 KPI（上线 3–6 个月后怎样算成功？）',
    goalsPlaceholder:
      '例如：将高意向 B2B 询盘转化率提升至 4% 以上、打通跨境在线支付闭环、树立行业标杆级品牌视觉形象...',
    uspLabel: '核心产品/服务及差异化竞争优势 (USP)',
    uspPlaceholder: '贵方核心提供什么产品或服务？相比同类竞品，客户选择贵方的关键理由是什么？',
    competitorsLabel: '主要竞争对手参考（链接及优劣势说明）',
    competitorsPlaceholder: '请列举 2–4 个直接或间接竞品，并说明您希望重点拉开的差异化维度',

    audienceLabel: '目标受众群体画像（决策者、终端使用者及关注重点）',
    audiencePlaceholder:
      '例如：海外企业技术决策人、注重审美的年轻消费群体、B2B 大客户采购团队...',
    geographyLabel: '产品目标运营市场与区域',
    languagesLabel: '界面语言版本规划',
    devicePriorityLabel: '用户访问终端设备优先级',
    conversionLabel: '用户核心转化行为',
    rolesLabel: '系统用户角色与权限体系',
    scenariosLabel: '核心用户旅程（用户从首次访问到完成转化的关键路径）',
    scenariosPlaceholder:
      '例如：访客浏览 3D 交互标杆案例 -> 按条件筛选产品目录 -> 使用价格配置器测算 -> 提交咨询需求...',

    trackLabel: '拟研发的产品形态与技术方向',
    stageLabel: '当前项目所处阶段',
    assetsLabel: '目前已备妥的项目资料与设计资产',
    scaleLabel: '预估页面数量 / 独立屏幕规模',
    modulesLabel: '所需核心功能模块与系统能力',
    sitemapLabel: '初步页面拓扑规划 / 屏幕清单与特殊业务逻辑说明',
    sitemapPlaceholder:
      '请列举规划中的核心页面或屏幕（如：首页、产品中心、案例库、定制配置器、客户工作台、联系我们）及特殊交互逻辑...',

    brandStateLabel: '品牌视觉识别体系 (VI) 现状',
    themeLabel: '偏好的界面色彩主题',
    motionLabel: '交互动效、滚动叙事与 3D WebGL 视觉深度',
    moodLabel: '品牌整体视觉气质与调性',
    referencesLabel: '欣赏的视觉参考网站或应用（请附链接并简述原因）',
    referencesPlaceholder: '欢迎分享 2–4 个参考链接：例如喜欢其排版留白、3D 转场质感或清晰的信息层级...',
    antiReferencesLabel: '需明确规避的设计风格或禁忌项',
    antiReferencesPlaceholder:
      '例如：拒绝廉价图库素材、避免高饱和刺眼配色、拒绝拥挤杂乱的表格与频繁弹窗...',

    platformsLabel: '目标移动端与桌面端覆盖平台',
    nativeLabel: '所需的手机硬件与操作系统原生能力',
    publishingLabel: 'App Store 与 Google Play 应用商店上架需求',

    backendLabel: '服务端架构与性能要求 (Backend)',
    cmsLabel: '内容管理后台与日常运营方式 (CMS)',
    paymentsLabel: '在线支付网关、跨境收单与账单体系',
    integrationsLabel: '第三方系统集成（CRM、ERP、地图、企业通知、AI 接口）',
    securityLabel: '数据隐私合规、高并发承载与信息安全防护',
    apiNotesLabel: '现有接口、历史数据库或企业内部系统对接补充说明',
    apiNotesPlaceholder:
      '如贵方已有后端服务、ERP 系统或特定的 Webhook / 数据同步协议，请在此简要说明...',

    contentLabel: '文案、摄影、视频及 3D 素材准备情况',
    seoLabel: '底层技术 SEO、加载性能与搜索收录要求',
    analyticsLabel: '数据分析埋点与渠道转化归因',
    hostingLabel: '域名、云服务器基础设施与自动化 CI/CD 部署',

    timelineLabel: '期望的研发与上线时间周期',
    targetDateLabel: '是否绑定特定上线日期 / 展会发布 / 营销节点',
    targetDatePlaceholder: '例如：希望在下季度海外行业展会前完成一期正式上线',
    budgetLabel: '项目预估预算区间',
    termsLabel: '合同签署、里程碑分期付款、NDA 保密协议与源码归属',

    summaryLabel: '项目核心需求总结与预期交付成果 *',
    summaryPlaceholder:
      '请用简练的语言概括项目核心愿景、一期最关键的交付目标以及您最看重的工程品质...',
    linksLabel: '需求文档 (PRD)、Figma 设计稿、Notion / 飞书文档或参考资料链接',
    linksPlaceholder: 'https://figma.com/... , https://docs.google.com/... , 网盘或在线文档链接...',
    notesLabel: '其他补充说明、客观限制条件或希望向工程师咨询的问题',
    notesPlaceholder:
      '任何希望在首次技术评估中重点解答的架构、排期或协作流程问题...',

    sendTelegramMobile: 'Telegram（香港 / 新加坡 / 海外）',
    sendEmailDesktop: '复制简报并发送邮件',
    sendEmailMobile: '发送邮件简报',
    sendTelegramSecondary: 'Telegram（香港 / 新加坡 / 海外）',
    downloadPdfMobile: '下载 PDF',
    copyTextMobile: '复制文本',
  },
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
  onSubmitEmail,
}: ContactBriefModalProps) {
  const loc = resolveBriefLocale(locale)
  const isZh = loc === 'zh'
  const m = MODAL_COPY[loc]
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

  const privacyHref = `/${loc}/privacy`

  const renderConsentText = () => {
    if (loc === 'ru') {
      return (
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
      )
    }

    if (loc === 'de') {
      return (
        <>
          Ich habe die{' '}
          <a
            href={privacyHref}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
              e.preventDefault()
              onNavigateLegal(privacyHref)
            }}
          >
            Datenschutzerklärung
          </a>{' '}
          gelesen und stimme der Verarbeitung meiner Angaben zur Bearbeitung meiner Projektanfrage zu *
        </>
      )
    }

    if (loc === 'zh') {
      return (
        <>
          我已阅读并同意
          <a
            href={privacyHref}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
              e.preventDefault()
              onNavigateLegal(privacyHref)
            }}
          >
            《隐私政策》
          </a>
          ，授权处理上述项目咨询信息以用于需求评估与沟通 *
        </>
      )
    }

    return (
      <>
        I have read and agree to the{' '}
        <a
          href={privacyHref}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
            e.preventDefault()
            onNavigateLegal(privacyHref)
          }}
        >
          Privacy Policy
        </a>{' '}
        regarding the processing of my project inquiry details *
      </>
    )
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
            <span className="contact-composer-doc-title">{m.topbarDocTitle}</span>
            <span className="brief-modal-autosave">{schema.draftSavedBadge}</span>
          </div>

          <div className="brief-modal-topbar-right">
            <span className="contact-composer-status">
              <i aria-hidden="true" />
              {m.sectionsStatus(completedSections, readinessPct)}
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
            <nav className="brief-modal-nav" aria-label={m.navAriaLabel}>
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
                <code>{m.completionMeterLabel}</code>
                <strong>{completedSections}/10</strong>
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
                  <span>{m.nameLabel}</span>
                  <input
                    value={values.name}
                    onChange={(e) => onUpdateString('name', e.target.value)}
                    placeholder={m.namePlaceholder}
                  />
                </label>

                <label className="contact-field">
                  <span>{m.roleLabel}</span>
                  <input
                    value={values.role}
                    onChange={(e) => onUpdateString('role', e.target.value)}
                    placeholder={m.rolePlaceholder}
                  />
                </label>

                <label className="contact-field">
                  <span>{m.companyLabel}</span>
                  <input
                    value={values.company}
                    onChange={(e) => onUpdateString('company', e.target.value)}
                    placeholder={m.companyPlaceholder}
                  />
                </label>

                <label className="contact-field">
                  <span>{m.contactLabel}</span>
                  <input
                    value={values.contact}
                    onChange={(e) => onUpdateString('contact', e.target.value)}
                    placeholder={m.contactPlaceholder}
                  />
                </label>

                <label className="contact-field">
                  <span>{m.emailLabel}</span>
                  <input
                    type="email"
                    value={values.email}
                    onChange={(e) => onUpdateString('email', e.target.value)}
                    placeholder={m.emailPlaceholder}
                  />
                </label>

                <label className="contact-field">
                  <span>{m.currentSiteLabel}</span>
                  <input
                    value={values.currentSite}
                    onChange={(e) => onUpdateString('currentSite', e.target.value)}
                    placeholder={m.currentSitePlaceholder}
                  />
                </label>

                <label className="contact-field contact-field--wide">
                  <span>{m.timezoneLabel}</span>
                  <input
                    value={values.timezoneCity}
                    onChange={(e) => onUpdateString('timezoneCity', e.target.value)}
                    placeholder={m.timezonePlaceholder}
                  />
                </label>
              </div>

              <SingleChoicePills
                label={m.industryLabel}
                options={schema.industries}
                value={values.industry}
                onSelect={(v) => onUpdateString('industry', v)}
              />

              <SingleChoicePills
                label={m.channelLabel}
                options={schema.channels}
                value={values.preferredChannel}
                onSelect={(v) => onUpdateString('preferredChannel', v)}
              />

              <SingleChoicePills
                label={m.decisionLabel}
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
                label={m.driversLabel}
                options={schema.launchReasons}
                selected={values.launchReason}
                selectedLabel={m.selectedLabel}
                defaultMultiHint={m.multiSelectHint}
                onToggle={(item) => onToggleMulti('launchReason', item)}
              />

              <MultiChoicePills
                label={m.modelLabel}
                options={schema.monetizationModels}
                selected={values.monetizationModel}
                selectedLabel={m.selectedLabel}
                defaultMultiHint={m.multiSelectHint}
                onToggle={(item) => onToggleMulti('monetizationModel', item)}
              />

              <div className="contact-fields-grid">
                <label className="contact-field contact-field--wide">
                  <span>{m.goalsLabel}</span>
                  <textarea
                    rows={3}
                    value={values.businessGoals}
                    onChange={(e) => onUpdateString('businessGoals', e.target.value)}
                    placeholder={m.goalsPlaceholder}
                  />
                </label>

                <label className="contact-field">
                  <span>{m.uspLabel}</span>
                  <textarea
                    rows={3}
                    value={values.uspAndOffer}
                    onChange={(e) => onUpdateString('uspAndOffer', e.target.value)}
                    placeholder={m.uspPlaceholder}
                  />
                </label>

                <label className="contact-field">
                  <span>{m.competitorsLabel}</span>
                  <textarea
                    rows={3}
                    value={values.competitors}
                    onChange={(e) => onUpdateString('competitors', e.target.value)}
                    placeholder={m.competitorsPlaceholder}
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
                <span>{m.audienceLabel}</span>
                <textarea
                  rows={2}
                  value={values.audienceSegments}
                  onChange={(e) => onUpdateString('audienceSegments', e.target.value)}
                  placeholder={m.audiencePlaceholder}
                />
              </label>

              <div className="contact-spec-subgrid contact-spec-subgrid--two">
                <MultiChoicePills
                  label={m.geographyLabel}
                  options={schema.geographies}
                  selected={values.geography}
                  selectedLabel={m.selectedLabel}
                  defaultMultiHint={m.multiSelectHint}
                  onToggle={(item) => onToggleMulti('geography', item)}
                />

                <MultiChoicePills
                  label={m.languagesLabel}
                  options={schema.languageOptions}
                  selected={values.languages}
                  selectedLabel={m.selectedLabel}
                  defaultMultiHint={m.multiSelectHint}
                  onToggle={(item) => onToggleMulti('languages', item)}
                />
              </div>

              <SingleChoicePills
                label={m.devicePriorityLabel}
                options={schema.devicePriorities}
                value={values.devicePriority}
                onSelect={(v) => onUpdateString('devicePriority', v)}
              />

              <MultiChoicePills
                label={m.conversionLabel}
                options={schema.conversionActions}
                selected={values.primaryConversionAction}
                selectedLabel={m.selectedLabel}
                defaultMultiHint={m.multiSelectHint}
                onToggle={(item) => onToggleMulti('primaryConversionAction', item)}
              />

              <MultiChoicePills
                label={m.rolesLabel}
                options={schema.userRoleOptions}
                selected={values.userRoles}
                selectedLabel={m.selectedLabel}
                defaultMultiHint={m.multiSelectHint}
                onToggle={(item) => onToggleMulti('userRoles', item)}
              />

              <label className="contact-field contact-field--wide">
                <span>{m.scenariosLabel}</span>
                <textarea
                  rows={3}
                  value={values.keyUserScenarios}
                  onChange={(e) => onUpdateString('keyUserScenarios', e.target.value)}
                  placeholder={m.scenariosPlaceholder}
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
                label={m.trackLabel}
                options={schema.typePresets}
                value={values.type}
                onSelect={(v) => onUpdateString('type', v)}
              />

              <SingleChoicePills
                label={m.stageLabel}
                options={schema.stagePresets}
                value={values.stage}
                onSelect={(v) => onUpdateString('stage', v)}
              />

              <MultiChoicePills
                label={m.assetsLabel}
                options={schema.existingAssetsOptions}
                selected={values.ExistingAssets}
                selectedLabel={m.selectedLabel}
                defaultMultiHint={m.multiSelectHint}
                onToggle={(item) => onToggleMulti('ExistingAssets', item)}
              />

              <SingleChoicePills
                label={m.scaleLabel}
                options={schema.screenScales}
                value={values.screenScale}
                onSelect={(v) => onUpdateString('screenScale', v)}
              />

              <MultiChoicePills
                label={m.modulesLabel}
                options={schema.modulePresets}
                selected={values.modules}
                selectedLabel={m.selectedLabel}
                defaultMultiHint={m.multiSelectHint}
                onToggle={(item) => onToggleMulti('modules', item)}
              />

              <label className="contact-field contact-field--wide">
                <span>{m.sitemapLabel}</span>
                <textarea
                  rows={4}
                  value={values.sitemapDetails}
                  onChange={(e) => onUpdateString('sitemapDetails', e.target.value)}
                  placeholder={m.sitemapPlaceholder}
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
                label={m.brandStateLabel}
                options={schema.brandStates}
                value={values.brandIdentityState}
                onSelect={(v) => onUpdateString('brandIdentityState', v)}
              />

              <SingleChoicePills
                label={m.themeLabel}
                options={schema.visualThemes}
                value={values.visualTheme}
                onSelect={(v) => onUpdateString('visualTheme', v)}
              />

              <SingleChoicePills
                label={m.motionLabel}
                options={schema.motionLevels}
                value={values.motionAnd3dLevel}
                onSelect={(v) => onUpdateString('motionAnd3dLevel', v)}
              />

              <MultiChoicePills
                label={m.moodLabel}
                options={schema.designMoods}
                selected={values.designMood}
                selectedLabel={m.selectedLabel}
                defaultMultiHint={m.multiSelectHint}
                onToggle={(item) => onToggleMulti('designMood', item)}
              />

              <div className="contact-fields-grid">
                <label className="contact-field">
                  <span>{m.referencesLabel}</span>
                  <textarea
                    rows={3}
                    value={values.designReferences}
                    onChange={(e) => onUpdateString('designReferences', e.target.value)}
                    placeholder={m.referencesPlaceholder}
                  />
                </label>

                <label className="contact-field">
                  <span>{m.antiReferencesLabel}</span>
                  <textarea
                    rows={3}
                    value={values.designAntiReferences}
                    onChange={(e) => onUpdateString('designAntiReferences', e.target.value)}
                    placeholder={m.antiReferencesPlaceholder}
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
                label={m.platformsLabel}
                options={schema.mobilePlatformOptions}
                value={values.mobilePlatforms}
                onSelect={(v) => onUpdateString('mobilePlatforms', v)}
              />

              <MultiChoicePills
                label={m.nativeLabel}
                options={schema.nativeCapabilityOptions}
                selected={values.nativeCapabilities}
                selectedLabel={m.selectedLabel}
                defaultMultiHint={m.multiSelectHint}
                onToggle={(item) => onToggleMulti('nativeCapabilities', item)}
              />

              <SingleChoicePills
                label={m.publishingLabel}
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
                label={m.backendLabel}
                options={schema.backendOptions}
                value={values.backendArchitecture}
                onSelect={(v) => onUpdateString('backendArchitecture', v)}
              />

              <SingleChoicePills
                label={m.cmsLabel}
                options={schema.cmsOptions}
                value={values.cmsPreference}
                onSelect={(v) => onUpdateString('cmsPreference', v)}
              />

              <MultiChoicePills
                label={m.paymentsLabel}
                options={schema.paymentOptions}
                selected={values.paymentSystems}
                selectedLabel={m.selectedLabel}
                defaultMultiHint={m.multiSelectHint}
                onToggle={(item) => onToggleMulti('paymentSystems', item)}
              />

              <MultiChoicePills
                label={m.integrationsLabel}
                options={schema.integrationOptions}
                selected={values.externalIntegrations}
                selectedLabel={m.selectedLabel}
                defaultMultiHint={m.multiSelectHint}
                onToggle={(item) => onToggleMulti('externalIntegrations', item)}
              />

              <MultiChoicePills
                label={m.securityLabel}
                options={schema.securityOptions}
                selected={values.securityAndLoad}
                selectedLabel={m.selectedLabel}
                defaultMultiHint={m.multiSelectHint}
                onToggle={(item) => onToggleMulti('securityAndLoad', item)}
              />

              <label className="contact-field contact-field--wide">
                <span>{m.apiNotesLabel}</span>
                <textarea
                  rows={2}
                  value={values.integrationNotes}
                  onChange={(e) => onUpdateString('integrationNotes', e.target.value)}
                  placeholder={m.apiNotesPlaceholder}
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
                label={m.contentLabel}
                options={schema.contentOptions}
                selected={values.contentReadiness}
                selectedLabel={m.selectedLabel}
                defaultMultiHint={m.multiSelectHint}
                onToggle={(item) => onToggleMulti('contentReadiness', item)}
              />

              <MultiChoicePills
                label={m.seoLabel}
                options={schema.seoOptions}
                selected={values.seoAndMarketing}
                selectedLabel={m.selectedLabel}
                defaultMultiHint={m.multiSelectHint}
                onToggle={(item) => onToggleMulti('seoAndMarketing', item)}
              />

              <MultiChoicePills
                label={m.analyticsLabel}
                options={schema.analyticsOptions}
                selected={values.analyticsTools}
                selectedLabel={m.selectedLabel}
                defaultMultiHint={m.multiSelectHint}
                onToggle={(item) => onToggleMulti('analyticsTools', item)}
              />

              <SingleChoicePills
                label={m.hostingLabel}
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
                label={m.timelineLabel}
                options={schema.timelinePresets}
                value={values.timeline}
                onSelect={(v) => onUpdateString('timeline', v)}
              />

              <label className="contact-field contact-field--wide">
                <span>{m.targetDateLabel}</span>
                <input
                  value={values.targetLaunchDate}
                  onChange={(e) => onUpdateString('targetLaunchDate', e.target.value)}
                  placeholder={m.targetDatePlaceholder}
                />
              </label>

              <SingleChoicePills
                label={m.budgetLabel}
                options={schema.budgetPresets}
                value={values.budget}
                onSelect={(v) => onUpdateString('budget', v)}
              />

              <MultiChoicePills
                label={m.termsLabel}
                options={schema.termPresets}
                selected={values.terms}
                selectedLabel={m.selectedLabel}
                defaultMultiHint={m.multiSelectHint}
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
                  <span>{m.summaryLabel}</span>
                  <textarea
                    rows={4}
                    value={values.message}
                    onChange={(e) => onUpdateString('message', e.target.value)}
                    placeholder={m.summaryPlaceholder}
                  />
                </label>

                <label className="contact-field contact-field--wide">
                  <span>{m.linksLabel}</span>
                  <input
                    value={values.materialsLinks}
                    onChange={(e) => onUpdateString('materialsLinks', e.target.value)}
                    placeholder={m.linksPlaceholder}
                  />
                </label>

                <label className="contact-field contact-field--wide">
                  <span>{m.notesLabel}</span>
                  <textarea
                    rows={3}
                    value={values.additionalNotes}
                    onChange={(e) => onUpdateString('additionalNotes', e.target.value)}
                    placeholder={m.notesPlaceholder}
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
              <span className="contact-consent-text">{renderConsentText()}</span>
            </label>
          </div>

          <div className="brief-modal-footer-actions">
            {isZh ? (
              <>
                <button
                  type="button"
                  className="button button-accent"
                  onClick={onSubmitEmail ?? onSubmitTelegram}
                >
                  <span className="btn-label-desktop">{m.sendEmailDesktop}</span>
                  <span className="btn-label-mobile">{m.sendEmailMobile}</span>
                  <ArrowUpRight />
                </button>

                <button
                  type="button"
                  className="button button-light"
                  onClick={onSubmitTelegram}
                >
                  <span className="btn-label-desktop">{m.sendTelegramSecondary}</span>
                  <span className="btn-label-mobile">{m.sendTelegramSecondary}</span>
                  <ArrowUpRight />
                </button>

                <button
                  type="button"
                  className="button button-ghost"
                  onClick={onDownloadPdf}
                >
                  <span className="btn-label-desktop">{schema.downloadPdfBtn}</span>
                  <span className="btn-label-mobile">{m.downloadPdfMobile}</span>
                  <Download />
                </button>

                <button
                  type="button"
                  className="button button-ghost"
                  onClick={onCopyText}
                >
                  <span className="btn-label-desktop">{schema.copyTextBtn}</span>
                  <span className="btn-label-mobile">{m.copyTextMobile}</span>
                  {formState === 'copied' ? <Check /> : <Copy />}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="button button-accent"
                  onClick={onSubmitTelegram}
                >
                  <span className="btn-label-desktop">{schema.sendTelegramBtn}</span>
                  <span className="btn-label-mobile">{m.sendTelegramMobile}</span>
                  <ArrowUpRight />
                </button>

                <button
                  type="button"
                  className="button button-light"
                  onClick={onDownloadPdf}
                >
                  <span className="btn-label-desktop">{schema.downloadPdfBtn}</span>
                  <span className="btn-label-mobile">{m.downloadPdfMobile}</span>
                  <Download />
                </button>

                <button
                  type="button"
                  className="button button-ghost"
                  onClick={onCopyText}
                >
                  <span className="btn-label-desktop">{schema.copyTextBtn}</span>
                  <span className="btn-label-mobile">{m.copyTextMobile}</span>
                  {formState === 'copied' ? <Check /> : <Copy />}
                </button>
              </>
            )}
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
