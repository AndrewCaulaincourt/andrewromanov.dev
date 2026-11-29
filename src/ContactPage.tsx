import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type MouseEvent, type ReactNode } from 'react'
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Check, Copy, Download, Maximize2 } from 'lucide-react'
import ContactBriefModal from './ContactBriefModal'
import { downloadProjectBriefPdf } from './briefPdfGenerator'
import {
  buildBriefMailtoHref,
  composeFullBriefText,
  computeBriefReadiness,
  createEmptyBriefValues,
  getBriefSchema,
  loadSavedBriefValues,
  resolveBriefLocale,
  saveBriefValues,
  translateBriefPresetsToLocale,
  type BriefSchema,
  type FullBriefValues,
  type SupportedBriefLocale,
} from './briefSchema'
import { dictionary, profile, type Locale } from './content'
import ContactHorizonShader from './ContactHorizonShader'
import ContactProtocolDeck from './ContactProtocolDeck'
import ContactSignalStageShader from './ContactSignalStageShader'
import { PhoneCopyPill } from './PhoneCopyPill'
import { smoothScrollTo } from './smoothMotion'
import { useSpatial3DCards } from './spatialCards3D'

type ContactPageProps = {
  locale: Locale
  onNavigate: (to: string) => void
}

function SmartLink({
  to,
  onNavigate,
  className,
  ariaLabel,
  children,
}: {
  to: string
  onNavigate: (to: string) => void
  className?: string
  ariaLabel?: string
  children: ReactNode
}) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    onNavigate(to)
  }

  return (
    <a href={to} className={className} aria-label={ariaLabel} onClick={handleClick}>
      {children}
    </a>
  )
}

function ContactSectionLabel({ number, children }: { number: string; children: ReactNode }) {
  return (
    <div className="section-label">
      <span>{number}</span>
      <p>{children}</p>
    </div>
  )
}

function formatStudioTime(locale: Locale) {
  const loc = resolveBriefLocale(locale)
  const intlLocMap: Record<SupportedBriefLocale, string> = {
    ru: 'ru-RU',
    en: 'en-GB',
    de: 'de-DE',
    zh: 'zh-CN',
  }
  try {
    return new Intl.DateTimeFormat(intlLocMap[loc], {
      timeZone: 'Europe/Moscow',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date())
  } catch {
    return '12:00'
  }
}

type ContactPageCopy = {
  heroKicker: string
  heroLines: string[]
  heroText: string
  heroPrimary: string
  heroSecondary: string
  heroTelegramSecondary?: string
  heroScroll: string
  availableFallback: string
  phoneCopiedFallback: string
  locationFallback: string

  s1Label: string
  s1Link: string
  s1Title: string
  s1Intro: string

  telemetryItems: Array<{
    num: string
    title: string
    sub: string
    code: string
  }>

  asideBadge: string
  asideTitle: string
  asideText: string
  asideFacts: string[]
  meterLabel: string
  meterReady: string
  meterIdle: string

  expressBriefDocTitle: string
  fullBriefShortBtn: string
  fullBriefBannerTitle: string
  fullBriefBannerSynced: (done: number) => string
  fullBriefBannerIdle: string
  openFullBriefDesktop: string
  openFullBriefMobile: string

  sec01DirectionLabel: string
  sec02BudgetTimelineLabel: string
  sec03ContactsSummaryLabel: string

  formStatusReady: string
  formStatusDraft: string
  downloadPdfShort: string
  pdfDownloadedMsg: string

  timelineSubLabel: string
  budgetSubLabel: string

  nameLabel: string
  namePlaceholder: string
  companyLabel: string
  companyPlaceholder: string
  contactLabel: string
  contactPlaceholder: string
  linksFieldLabel: string

  messageLabel: string
  messagePlaceholder: string

  submitPrimaryDesktop: string
  submitPrimaryMobile: string
  submitSecondaryTelegram?: string

  copyOnlyBtn: string
  copiedOnlyMsg: string
  requiredErrorMsg: string
  consentErrorMsg: string
  sentTelegramMsg: string
  sentEmailMsg: string

  s2Label: string
  s2Link: string
  s2Title: string
  s2Intro: string
  protocolItems: Array<{
    num: string
    title: string
    text: string
    chips: string[]
  }>

  s3Label: string
  s3Link: string
  s3Title: string
  s3Intro: string
  selectFormatBtn: string
  selectedInBriefTag: string
  formats: Array<{
    num: string
    code: string
    preset: string
    title: string
    text: string
    pills: string[]
  }>

  horizonKicker: string
  horizonLines: string[]
  horizonLead: string
  horizonPrimary: string
  horizonSecondary: string
  horizonTelegramSecondary?: string
}

function buildContactPageCopy(
  loc: SupportedBriefLocale,
  schema: BriefSchema,
  signalPercent: number,
  copiedEmail: boolean,
  studioTime: string,
): ContactPageCopy {
  if (loc === 'ru') {
    return {
      heroKicker: 'Прямая связь с разработчиком, ответ в течение дня',
      heroLines: ['ОБСУДИМ ВАШУ ЗАДАЧУ', 'И АРХИТЕКТУРУ ПРОЕКТА'],
      heroText:
        'Напишите напрямую в Telegram в свободной форме или соберите структурированный бриф ниже: разберу вводные, предложу техническое решение и оценю сроки без менеджеров.',
      heroPrimary: 'Написать в Telegram',
      heroSecondary: 'Собрать бриф',
      heroScroll: 'К каналам и брифу',
      availableFallback: 'Открыт к новым проектам',
      phoneCopiedFallback: 'Номер скопирован',
      locationFallback: 'Работаю удалённо по всему миру',

      s1Label: 'Каналы связи и бриф',
      s1Link: 'Смотреть живые работы',
      s1Title: 'НАПРЯМУЮ, БЕЗ ПОСРЕДНИКОВ',
      s1Intro:
        'Вы общаетесь сразу с инженером, который проектирует структуру, дизайн-систему и пишет production-код.',

      telemetryItems: [
        {
          num: '01',
          title: 'ОСНОВНОЙ КАНАЛ TELEGRAM',
          sub: 'Прямой личный чат без посредников',
          code: 'Online',
        },
        {
          num: '02',
          title: 'РАБОЧАЯ ПОЧТА (EMAIL)',
          sub: profile.email,
          code: copiedEmail ? 'Скопировано' : 'Копировать',
        },
        {
          num: '03',
          title: 'ЧАСОВОЙ ПОЯС И ЯЗЫКИ',
          sub: 'Ответ в течение 1 дня · RU / EN / DE / ZH',
          code: `СПб ${studioTime}, UTC+3`,
        },
      ],

      asideBadge: 'Условия старта и работы',
      asideTitle: 'Понятная оценка и прозрачные условия ещё до старта кода',
      asideText:
        'После короткого сообщения или брифа фиксируем объём первой версии, контрольные точки и бюджет без скрытых доплат.',
      asideFacts: [
        'Первичный ответ, разбор вводных и ориентир по срокам — в течение 1 рабочего дня',
        'Поэтапная оплата за принятый результат на живом staging-стенде',
        'Фиксация объёма работ, сроков и NDA при необходимости до старта разработки',
      ],
      meterLabel: 'Готовность сигнала брифа',
      meterReady: 'Бриф готов к отправке',
      meterIdle: 'Заполните ключевые поля брифа',

      expressBriefDocTitle: 'Краткий бриф проекта',
      fullBriefShortBtn: 'Полный бриф',
      fullBriefBannerTitle: 'Нужно детально описать структуру, UX/UI, интеграции, SEO и этапы?',
      fullBriefBannerSynced: (done) =>
        `Краткая версия ниже синхронизирована с полным брифом (заполнено разделов: ${done} из 10).`,
      fullBriefBannerIdle:
        'Ниже расположена краткая форма. Для серьёзной проработки проекта откройте расширенный бриф из 10 разделов.',
      openFullBriefDesktop: 'Открыть полный бриф (10 разделов)',
      openFullBriefMobile: 'Открыть полный бриф',

      sec01DirectionLabel: 'Направление проекта',
      sec02BudgetTimelineLabel: 'Ориентир по бюджету и срокам',
      sec03ContactsSummaryLabel: 'Контакты и краткое описание',

      formStatusReady:
        signalPercent >= 100 ? 'Сигнал 100%, готов' : `Готов к отправке · ${signalPercent}%`,
      formStatusDraft: 'Сборка спецификации',
      downloadPdfShort: 'Скачать PDF',
      pdfDownloadedMsg:
        'PDF-файл брифа скачан. Вы можете отправить его напрямую в Telegram или согласовать внутри команды.',

      timelineSubLabel: 'Желаемые сроки релиза',
      budgetSubLabel: 'Ориентир по бюджету',

      nameLabel: 'Как вас зовут',
      namePlaceholder: 'Алексей Смирнов',
      companyLabel: 'Компания или название проекта',
      companyPlaceholder: 'Бренд, стартап или продукт',
      contactLabel: 'Telegram или телефон',
      contactPlaceholder: '@username или +7 (999) ...',
      linksFieldLabel: 'Ссылка на сайт / Figma (если есть)',

      messageLabel: 'Ключевая задача, сценарии и ожидаемый результат',
      messagePlaceholder:
        'Опишите суть продукта, какие задачи он должен решать, ключевые разделы/экраны и интеграции на первом этапе...',

      submitPrimaryDesktop: 'Скопировать бриф и открыть Telegram',
      submitPrimaryMobile: 'Отправить в Telegram',

      copyOnlyBtn: 'Скопировать текст',
      copiedOnlyMsg: 'Текст брифа скопирован в буфер обмена, его можно отправить в любой удобный момент.',
      requiredErrorMsg: 'Пожалуйста, укажите имя, контакт и описание задачи.',
      consentErrorMsg:
        'Пожалуйста, отметьте согласие на обработку персональных данных перед отправкой брифа.',
      sentTelegramMsg: 'Бриф скопирован, вставьте его в сообщение в открывшемся чате Telegram.',
      sentEmailMsg: 'Бриф скопирован в буфер обмена и открыт в почтовом клиенте.',

      s2Label: 'Протокол работы',
      s2Link: 'Обо мне и пути',
      s2Title: 'От первого сообщения до релиза продукта',
      s2Intro:
        'Прозрачный инженерный процесс из четырёх этапов: вы всегда понимаете текущий статус и видите живой результат.',
      protocolItems: [
        {
          num: '01',
          title: 'Первичный разбор задачи и сценариев',
          text: 'Изучаю ваши вводные, ссылки или идею, задаю точечные вопросы в Telegram и предлагаю оптимальное решение без навязывания лишних технологий.',
          chips: ['Ответ в тот же день', 'Разбор без ТЗ', 'Прямой контакт', 'RU / EN / DE / ZH'],
        },
        {
          num: '02',
          title: 'Архитектура, сроки и поэтапная смета',
          text: 'Фиксируем структуру страниц или экранов, выбираем стек, определяем контрольные точки и разбиваем бюджет на прозрачные этапы.',
          chips: ['Карта структуры', 'Точный стек', 'Поэтапная оплата', 'Чёткие сроки'],
        },
        {
          num: '03',
          title: 'Дизайн-система, код и живой стенд',
          text: 'Собираю визуальную подачу, интерфейс, шейдеры и адаптивную вёрстку. На каждом этапе вы открываете рабочую staging-ссылку на своих устройствах.',
          chips: ['Staging-превью', '60 FPS движение', 'Mobile-first QA', 'В одних руках'],
        },
        {
          num: '04',
          title: 'Запуск, SEO и передача 100% кода',
          text: 'Разворачиваю проект на боевом домене, настраиваю SEO, формы и аналитику, передаю весь исходный код и остаюсь на связи для развития.',
          chips: ['100% права на код', 'Техническое SEO', 'Аналитика и формы', 'Поддержка'],
        },
      ],

      s3Label: 'Форматы сотрудничества',
      s3Link: 'Все работы в портфолио',
      s3Title: 'ФОРМАТЫ ЗАДАЧ И ОРИЕНТИРЫ',
      s3Intro:
        'Выберите подходящий контур задачи, и он автоматически подставится в конструктор брифа выше.',
      selectFormatBtn: 'Выбрать для брифа',
      selectedInBriefTag: 'Выбрано в брифе',
      formats: [
        {
          num: '01',
          code: '2-3 НЕДЕЛИ / WEB',
          preset: schema.typePresets[0],
          title: 'Выразительный лендинг или промо-сайт',
          text: 'Фокусный одностраничный сайт для продукта, услуги или личного бренда: сильный арт-дирекшн, выверенная типографика, плавная анимация и путь до заявки.',
          pills: ['Арт-дирекшн', 'Адаптив 320px-4K', 'Высокая конверсия', 'SEO-база'],
        },
        {
          num: '02',
          code: '4-6 НЕДЕЛЬ / PLATFORM',
          preset: schema.typePresets[1],
          title: 'Многостраничная веб-платформа под ключ',
          text: 'Цельная digital-система с несколькими разделами, каталогом, видео/аудио-медиа, кастомными WebGL-сценами, мультиязычной локализацией и интеграцией онлайн-записи.',
          pills: ['React / TypeScript', 'WebGL и шейдеры', 'Мультиязычность', 'Интеграции'],
        },
        {
          num: '03',
          code: 'ИНДИВИДУАЛЬНО / FLUTTER',
          preset: schema.typePresets[2],
          title: 'Мобильное и кроссплатформенное приложение',
          text: 'Проектирование и разработка приложений на Flutter и Dart для iOS, Android и Desktop с нативными модулями на Swift/Kotlin, аудио, камерой и 60 FPS UI.',
          pills: ['Flutter / Dart', 'iOS и Android', 'Swift / Kotlin', '60 FPS UI'],
        },
        {
          num: '04',
          code: 'FULL-CYCLE / GO & API',
          preset: schema.typePresets[3],
          title: 'Комплексный цифровой продукт с backend-контуром',
          text: 'Единая система от продуктовой логики и дизайна до клиентских приложений, серверной части на Go, PostgreSQL, WebSocket и инфраструктуры релиза.',
          pills: ['Product & UX/UI', 'Go / PostgreSQL', 'WebSocket Realtime', 'Полный цикл'],
        },
      ],

      horizonKicker: 'Свободный формат без формальностей',
      horizonLines: ['УДОБНЕЕ НАПИСАТЬ', 'В СВОБОДНОЙ ФОРМЕ?'],
      horizonLead:
        'Не обязательно заполнять все поля брифа: отправьте пару предложений, голосовое сообщение или ссылку на проект напрямую в Telegram.',
      horizonPrimary: 'Открыть диалог в Telegram',
      horizonSecondary: 'Смотреть портфолио',
    }
  }

  if (loc === 'de') {
    return {
      heroKicker: 'Direkter Entwicklerkontakt · Antwort am selben Werktag',
      heroLines: ['BESPRECHEN WIR IHR', 'PRODUKT & DIE ARCHITEKTUR'],
      heroText:
        'Schreiben Sie mir formlos auf Telegram oder stellen Sie unten ein strukturiertes Projektbriefing zusammen: Ich prüfe Ihre Ziele, skizziere die technische Architektur und kalkuliere den Zeitrahmen direkt ohne Agentur-Zwischenstufen.',
      heroPrimary: 'Auf Telegram schreiben',
      heroSecondary: 'Briefing erstellen',
      heroScroll: 'Kanäle & Briefing-Konfigurator',
      availableFallback: 'Verfügbar für neue Projekte',
      phoneCopiedFallback: 'Nummer kopiert',
      locationFallback: 'Remote-Zusammenarbeit weltweit',

      s1Label: 'Direktkanäle & Projektbriefing',
      s1Link: 'Live-Projekte ansehen',
      s1Title: 'DIREKTER DRAHT, NULL ZWISCHENHÄNDLER',
      s1Intro:
        'Sie sprechen unmittelbar mit dem Ingenieur, der Systemarchitektur, Design-System und produktiven Code aus einer Hand verantwortet.',

      telemetryItems: [
        {
          num: '01',
          title: 'PRIMÄRER TELEGRAM-KANAL',
          sub: 'Persönlicher Direktchat ohne Projektmanager-Stille-Post',
          code: 'Online',
        },
        {
          num: '02',
          title: 'GESCHÄFTLICHE E-MAIL',
          sub: profile.email,
          code: copiedEmail ? 'Kopiert' : 'E-Mail kopieren',
        },
        {
          num: '03',
          title: 'ZEITZONE & SPRACHEN',
          sub: 'Antwort innerhalb 1 Werktags · DE / EN / RU / ZH',
          code: `UTC+3 (${studioTime})`,
        },
      ],

      asideBadge: 'Rahmenbedingungen & Projektstart',
      asideTitle: 'Klare Kalkulation und transparente Konditionen vor der ersten Zeile Code',
      asideText:
        'Nach einer kurzen Nachricht oder Ihrem Briefing fixieren wir den Umfang von Version 1, konkrete Meilensteine und das Budget ohne versteckte Zusatzkosten.',
      asideFacts: [
        'Erste Rückmeldung, technische Einordnung und Zeitrahmen innerhalb von 1 Werktag',
        'Meilensteinbasierte Abrechnung nach Abnahme auf einer geschützten Live-Staging-URL',
        'Verbindlicher Leistungsumfang, Zeitplan und gegenseitiges NDA vor Entwicklungsbeginn',
      ],
      meterLabel: 'Briefing-Vollständigkeit',
      meterReady: 'Briefing versandbereit',
      meterIdle: 'Bitte Pflichtfelder ausfüllen',

      expressBriefDocTitle: 'Express-Projektbriefing',
      fullBriefShortBtn: 'Vollständiges Briefing',
      fullBriefBannerTitle:
        'Möchten Sie Architektur, UX/UI, Schnittstellen, SEO & Meilensteine detailliert spezifizieren?',
      fullBriefBannerSynced: (done) =>
        `Synchronisiert mit dem vollständigen Briefing (${done} von 10 Abschnitten ausgefüllt).`,
      fullBriefBannerIdle:
        'Nutzen Sie das kompakte Kurz-Briefing unten oder öffnen Sie die vollständige 10-teilige Anforderungsspezifikation.',
      openFullBriefDesktop: 'Vollständiges Briefing öffnen (10 Abschnitte)',
      openFullBriefMobile: 'Vollständiges Briefing öffnen',

      sec01DirectionLabel: 'Projektrichtung',
      sec02BudgetTimelineLabel: 'Budget- & Zeitrahmen',
      sec03ContactsSummaryLabel: 'Kontaktdaten & Kurzbeschreibung',

      formStatusReady:
        signalPercent >= 100 ? 'Signal 100 %, bereit' : `Versandbereit · ${signalPercent} %`,
      formStatusDraft: 'Spezifikation im Aufbau',
      downloadPdfShort: 'PDF herunterladen',
      pdfDownloadedMsg:
        'Das Projektbriefing wurde als PDF heruntergeladen – bereit zum Teilen per Telegram, E-Mail oder im Team.',

      timelineSubLabel: 'Gewünschter Launch-Zeitraum',
      budgetSubLabel: 'Geplanter Budgetrahmen',

      nameLabel: 'Ihr vollständiger Name',
      namePlaceholder: 'Thomas Weber',
      companyLabel: 'Unternehmen oder Projektname',
      companyPlaceholder: 'Marke, Mittelstand oder Startup',
      contactLabel: 'Telegram oder Telefon',
      contactPlaceholder: '@username oder +49 ...',
      linksFieldLabel: 'Website- / Figma-URL (optional)',

      messageLabel: 'Kernziele, Nutzerflüsse & gewünschtes Projektergebnis',
      messagePlaceholder:
        'Beschreiben Sie kurz das Vorhaben, Ihre Zielgruppe, die wichtigsten Seiten/Screens sowie geplante Schnittstellen für Version 1...',

      submitPrimaryDesktop: 'Brief kopieren & Telegram öffnen',
      submitPrimaryMobile: 'Via Telegram senden',

      copyOnlyBtn: 'Text kopieren',
      copiedOnlyMsg:
        'Das Briefing wurde in die Zwischenablage kopiert und kann jederzeit eingefügt werden.',
      requiredErrorMsg:
        'Bitte geben Sie Ihren Namen, eine Kontaktmöglichkeit und eine kurze Projektbeschreibung an.',
      consentErrorMsg:
        'Bitte bestätigen Sie die Datenschutzerklärung vor dem Absenden des Projektbriefings.',
      sentTelegramMsg:
        'Briefing kopiert – fügen Sie es einfach in den geöffneten Telegram-Chat ein.',
      sentEmailMsg:
        'Briefing kopiert und E-Mail-Client geöffnet.',

      s2Label: 'Projektablauf',
      s2Link: 'Über mich & Werdegang',
      s2Title: 'Vom Erstkontakt bis zum produktiven Go-Live',
      s2Intro:
        'Ein transparenter vierstufiger Engineering-Prozess, bei dem Sie jeden Meilenstein live auf Ihren eigenen Geräten prüfen.',
      protocolItems: [
        {
          num: '01',
          title: 'Kontextanalyse & Lösungsarchitektur',
          text: 'Ich prüfe Ihr Briefing, Ihre Referenzen oder Ihre Produktidee, kläre gezielte Rückfragen direkt auf Telegram und empfehle den optimalen technischen Ansatz.',
          chips: ['Antwort am selben Tag', 'Ohne Lastenheft startklar', 'Direktdialog', 'DE / EN'],
        },
        {
          num: '02',
          title: 'Systemarchitektur, Zeitplan & Meilensteine',
          text: 'Wir definieren die Seiten- oder Screen-Topologie, legen den passenden Tech-Stack fest und gliedern das Budget transparent in abnehmbare Projektphasen.',
          chips: ['Strukturplan', 'Passender Stack', 'Meilenstein-Abrechnung', 'Feste Termine'],
        },
        {
          num: '03',
          title: 'Design-System, Code & Live-Staging',
          text: 'Ich entwickle Gestaltung, UI, eigene WebGL-Shader und responsiven Code aus einer Hand. Über eine geschützte Staging-URL testen Sie jeden Fortschritt live.',
          chips: ['Live-Staging-URL', '60 FPS Motion', 'Echtgeräte-QA', 'Aus einer Hand'],
        },
        {
          num: '04',
          title: 'Go-Live, Technisches SEO & 100 % Quellcode',
          text: 'Ich übernehme das Deployment auf Ihrer Domain, richte SEO, Formulare und Analytics ein, übergebe 100 % des Quellcodes und begleite Ihr Wachstum weiter.',
          chips: ['100 % IP & Code', 'Technisches SEO', 'Analytics & Formulare', 'Langfrist-Support'],
        },
      ],

      s3Label: 'Projektformate',
      s3Link: 'Alle Projekte entdecken',
      s3Title: 'PROJEKTUMFÄNGE & ZUSAMMENARBEIT',
      s3Intro:
        'Wählen Sie ein passendes Projektformat aus, um es direkt in das Briefing-Formular oben zu übernehmen.',
      selectFormatBtn: 'Für Briefing auswählen',
      selectedInBriefTag: 'Im Briefing ausgewählt',
      formats: [
        {
          num: '01',
          code: '2–3 WOCHEN / WEB',
          preset: schema.typePresets[0],
          title: 'Ausdrucksstarke Landingpage oder Marken-Website',
          text: 'Ein fokussierter Webauftritt für Produkte, Dienstleistungen oder Marken: eigenständige Art Direction, präzise Typografie, flüssige Animationen und klare Conversion-Führung.',
          pills: ['Art Direction', '320px–4K Responsiv', 'Conversion-Fokus', 'Technisches SEO'],
        },
        {
          num: '02',
          code: '4–6 WOCHEN / PLATFORM',
          preset: schema.typePresets[1],
          title: 'Mehrseitige Web-Plattform nach Maß',
          text: 'Ein durchgängiges digitales Ökosystem mit mehreren Bereichen, Video-/Audio-Medien, individuellen WebGL-Szenen, mehrsprachigem Routing und Buchungs-/CRM-Anbindung.',
          pills: ['React / TypeScript', 'WebGL & Shader', 'Mehrsprachige URLs', 'API-Integrationen'],
        },
        {
          num: '03',
          code: 'INDIVIDUELL / FLUTTER',
          preset: schema.typePresets[2],
          title: 'Cross-Platform Mobile- & Desktop-Applikation',
          text: 'End-to-End-Entwicklung mit Flutter und Dart für iOS, Android und Desktop inklusive nativer Swift-/Kotlin-Module, Audio-Engines und stabiler 60-FPS-Oberfläche.',
          pills: ['Flutter / Dart', 'iOS & Android', 'Swift / Kotlin', '60 FPS UI'],
        },
        {
          num: '04',
          code: 'FULL-CYCLE / GO & API',
          preset: schema.typePresets[3],
          title: 'Full-Stack-Produkt & Echtzeit-Backend',
          text: 'Ein geschlossenes Gesamtsystem von Produktkonzept und UX/UI über Client-Apps bis zu Go-Services, PostgreSQL, WebSocket-Echtzeitkommunikation und Cloud-Betrieb.',
          pills: ['Produkt & UX/UI', 'Go / PostgreSQL', 'WebSocket Realtime', 'End-to-End'],
        },
      ],

      horizonKicker: 'Unkomplizierter Austausch ohne Bürokratie',
      horizonLines: ['LIEBER EINE KURZE', 'DIREKTNACHRICHT?'],
      horizonLead:
        'Sie müssen nicht jedes Feld ausfüllen: Senden Sie mir einfach ein paar Sätze, eine Sprachnachricht oder den Link zu Ihrer aktuellen Website direkt auf Telegram.',
      horizonPrimary: 'Dialog auf Telegram starten',
      horizonSecondary: 'Live-Projekte ansehen',
    }
  }

  if (loc === 'zh') {
    return {
      heroKicker: '工程师本人直连 · 1 个工作日内响应',
      heroLines: ['探讨您的产品构想', '与系统技术架构'],
      heroText:
        '无需经过商务销售层层转达：您可直接发送商务邮件，或在下方在线生成结构化项目需求简报。我将亲自审阅业务场景、规划技术架构并给出清晰的里程碑排期。',
      heroPrimary: '发送邮件咨询',
      heroSecondary: '在线构建需求简报',
      heroTelegramSecondary: 'Telegram（香港 / 新加坡 / 海外）',
      heroScroll: '直连渠道与简报生成器',
      availableFallback: '当前可承接新项目研发',
      phoneCopiedFallback: '号码已复制',
      locationFallback: '支持全球远程高质量协作',

      s1Label: '直连沟通渠道与需求简报',
      s1Link: '浏览上线作品',
      s1Title: '工程师直连 · 零中间商损耗',
      s1Intro:
        '您将直接与负责信息架构、视觉设计系统及生产级代码研发的工程师本人沟通对接。',

      telemetryItems: [
        {
          num: '01',
          title: '商务邮箱直连（中国大陆无障碍首选）',
          sub: `${profile.email} · 点击直接唤起邮件并自动复制`,
          code: copiedEmail ? '已复制邮箱' : '首选直连',
        },
        {
          num: '02',
          title: 'Telegram（香港 / 新加坡 / 海外）',
          sub: '@Andrew_Romanov_SPB · 适合海外及港澳台团队即时沟通',
          code: 'Online',
        },
        {
          num: '03',
          title: '响应时效与工作语言',
          sub: '1 个工作日内详细回复 · 支持中文 / EN 沟通',
          code: `UTC+3 (${studioTime})`,
        },
      ],

      asideBadge: '项目启动与协作保障',
      asideTitle: '在编写第一行代码前，明确交付边界、里程碑与透明报价',
      asideText:
        '收到您的邮件或需求简报后，我们将在立项前锁定一期（v1）功能范围、验收节点与固定阶段预算，绝无隐性增项收费。',
      asideFacts: [
        '1 个工作日内完成需求初审、架构方向建议与排期区间反馈',
        '按里程碑分阶段付款：每个阶段均提供专属在线 Staging 测试站供真机验收',
        '启动前可签署正式开发合同与双向保密协议（NDA），结项后 100% 移交完整源码',
      ],
      meterLabel: '需求简报完整度信号',
      meterReady: '需求简报已就绪，可随时发送',
      meterIdle: '请补充核心必填信息以生成简报',

      expressBriefDocTitle: '快速项目需求简报',
      fullBriefShortBtn: '完整简报',
      fullBriefBannerTitle: '需要详细定义系统架构、UX/UI、支付集成、SEO 与交付阶段？',
      fullBriefBannerSynced: (done) =>
        `下方快速表单已与完整需求简报实时同步（已填写 ${done} / 10 个模块）。`,
      fullBriefBannerIdle:
        '下方为精简版快速表单；如需深度立项评估，可展开包含 10 个工程模块的完整需求规格表。',
      openFullBriefDesktop: '展开完整需求简报（10 大模块）',
      openFullBriefMobile: '展开完整需求简报',

      sec01DirectionLabel: '产品形态与方向',
      sec02BudgetTimelineLabel: '预算区间与期望周期',
      sec03ContactsSummaryLabel: '联系方式与核心需求概述',

      formStatusReady:
        signalPercent >= 100 ? '信息完整度 100%，可发送' : `已就绪 · ${signalPercent}%`,
      formStatusDraft: '正在构建规格简报',
      downloadPdfShort: '下载 PDF',
      pdfDownloadedMsg:
        '项目需求简报 PDF 已生成下载，您可直接作为邮件附件发送至 andrewhaskov@gmail.com 或在团队内部审阅。',

      timelineSubLabel: '期望上线周期',
      budgetSubLabel: '预估预算区间',

      nameLabel: '您的称呼 / 姓名',
      namePlaceholder: '例如：林先生 / 陈总监',
      companyLabel: '公司或项目名称',
      companyPlaceholder: '品牌、企业或初创产品名称',
      contactLabel: '联系邮箱 / 微信 / 电话或 Telegram',
      contactPlaceholder: 'name@company.com / 微信号 / +86 ...',
      linksFieldLabel: '参考网站 / Figma 链接（选填）',

      messageLabel: '核心业务目标、关键使用场景与一期预期成果',
      messagePlaceholder:
        '请简述产品的核心定位、目标受众、一期关键页面/屏幕模块，以及需要对接的支付或第三方系统...',

      submitPrimaryDesktop: '复制简报并发送邮件',
      submitPrimaryMobile: '发送邮件简报',
      submitSecondaryTelegram: 'Telegram（香港 / 新加坡 / 海外）',

      copyOnlyBtn: '复制文本',
      copiedOnlyMsg: '需求简报文本已复制到剪贴板，您可随时粘贴至邮件或任意沟通工具发送。',
      requiredErrorMsg: '请填写您的称呼、联系方式以及简要的项目需求描述。',
      consentErrorMsg: '提交项目简报前，请先勾选同意《隐私政策》。',
      sentTelegramMsg: '需求简报已复制到剪贴板，请在打开的 Telegram 对话框中直接粘贴发送。',
      sentEmailMsg:
        '需求简报已自动复制到剪贴板，并已唤起邮件客户端（andrewhaskov@gmail.com）；若未自动弹出邮件窗口，请直接粘贴至您的邮箱发送。',

      s2Label: '工程协作流程',
      s2Link: '关于我与技术履历',
      s2Title: '从首次需求沟通到生产环境正式上线',
      s2Intro:
        '透明可控的四阶段全栈研发流程：每个里程碑均在真实在线预览环境中直观验证。',
      protocolItems: [
        {
          num: '01',
          title: '需求背景梳理与技术可行性评估',
          text: '审阅您的需求简报、参考链接或初步构想，通过邮件或即时沟通确认关键细节，给出务实高效的技术实现方案。',
          chips: ['1 个工作日响应', '无需现成 PRD', '工程师直连', '中文 / EN 支持'],
        },
        {
          num: '02',
          title: '系统架构设计、排期与分阶段预算',
          text: '明确页面或客户端屏幕拓扑，选定最优技术栈，划定清晰的验收里程碑，并将预算透明拆解至各交付阶段。',
          chips: ['信息架构图', '精准技术选型', '里程碑分期付款', '明确交付节点'],
        },
        {
          num: '03',
          title: '视觉设计系统、核心编码与在线测试站',
          text: '由同一位工程师闭环完成视觉交互、定制着色器与前后端代码开发；您可随时通过专属 Staging 链接在真机上体验进度。',
          chips: ['专属测试链接', '60 FPS 流畅交互', '多终端真机质检', '零交接损耗'],
        },
        {
          num: '04',
          title: '生产部署、技术 SEO 与 100% 源码移交',
          text: '协助部署至正式域名与服务器，配置技术 SEO、数据统计与表单推送，完整移交 100% 源代码仓库并提供后续迭代支持。',
          chips: ['100% 源码归属', '底层技术 SEO', '数据埋点与表单', '长期演进支持'],
        },
      ],

      s3Label: '项目合作形态',
      s3Link: '查看全部实战案例',
      s3Title: '典型项目范畴与研发周期参考',
      s3Intro:
        '选择下方任意契合的项目类型，即可一键预填至上方的需求简报生成器中。',
      selectFormatBtn: '选入需求简报',
      selectedInBriefTag: '已选入简报',
      formats: [
        {
          num: '01',
          code: '2–3 周 / WEB',
          preset: schema.typePresets[0],
          title: '高表现力品牌官网或旗舰产品落地页',
          text: '面向新产品发布、专业服务或先锋品牌的定制级单页/轻量网站：独具辨识度的艺术指导、精细排版、丝滑动效与清晰获客转化链路。',
          pills: ['定制艺术指导', '320px–4K 全适配', '高转化路径', '底层 SEO 规范'],
        },
        {
          num: '02',
          code: '4–6 周 / PLATFORM',
          preset: schema.typePresets[1],
          title: '多页面全功能定制 Web 数字平台',
          text: '完整的商业数字平台体系：涵盖多业务板块、音视频流媒体、定制 WebGL 3D 交互场景、多语言国际化路由及预约/CRM 系统对接。',
          pills: ['React / TypeScript', 'WebGL 与着色器', '多语言国际化', '第三方接口集成'],
        },
        {
          num: '03',
          code: '按功能评估 / FLUTTER',
          preset: schema.typePresets[2],
          title: 'Flutter 跨平台移动端与桌面端应用',
          text: '基于 Flutter 与 Dart 打造高性能 iOS、Android 及桌面端应用，支持 Swift/Kotlin 原生插件桥接、低延迟音频处理与稳定 60 FPS 体验。',
          pills: ['Flutter / Dart', 'iOS 与 Android', 'Swift / Kotlin', '60 FPS 原生质感'],
        },
        {
          num: '04',
          code: '全栈闭环 / GO & API',
          preset: schema.typePresets[3],
          title: '全栈数字产品与高并发实时后端系统',
          text: '从产品逻辑梳理、UX/UI 设计系统到客户端应用、Go 语言后端微服务、PostgreSQL 数据库、WebSocket 实时通信及云端自动化部署的一体化交付。',
          pills: ['产品与 UX/UI', 'Go / PostgreSQL', 'WebSocket 实时通信', '端到端全栈交付'],
        },
      ],

      horizonKicker: '轻松开启对话 · 无需繁琐流程',
      horizonLines: ['更倾向于直接发送', '一封简短邮件？'],
      horizonLead:
        '您完全不必填写所有表单项：只需发送几句话描述您的想法或附上参考链接至商务邮箱 andrewhaskov@gmail.com（海外团队亦可通过 Telegram 直连）。',
      horizonPrimary: '发送商务邮件咨询',
      horizonSecondary: '浏览实战作品',
      horizonTelegramSecondary: 'Telegram（香港 / 新加坡 / 海外）',
    }
  }

  return {
    heroKicker: 'Direct engineer connection, same-day response',
    heroLines: ['LET’S DISCUSS YOUR', 'PRODUCT & ARCHITECTURE'],
    heroText:
      'Send a quick direct message on Telegram or assemble a structured project brief below. I’ll review your goals, outline the technical approach, and estimate timelines with zero middlemen.',
    heroPrimary: 'Message on Telegram',
    heroSecondary: 'Build a brief',
    heroScroll: 'Channels & brief builder',
    availableFallback: 'Available for new projects',
    phoneCopiedFallback: 'Number copied',
    locationFallback: 'Remote collaboration worldwide',

    s1Label: 'Direct channels & brief',
    s1Link: 'Explore live work',
    s1Title: 'DIRECT LINE, ZERO MIDDLEMEN',
    s1Intro:
      'You collaborate directly with the engineer designing the architecture, visual system, and production code.',

    telemetryItems: [
      {
        num: '01',
        title: 'PRIMARY TELEGRAM LINE',
        sub: 'Direct personal chat, zero middlemen',
        code: 'Online',
      },
      {
        num: '02',
        title: 'DIRECT WORK EMAIL',
        sub: profile.email,
        code: copiedEmail ? 'Copied' : 'Copy email',
      },
      {
        num: '03',
        title: 'TIMEZONE & LANGUAGES',
        sub: '1-day reply · EN / DE / ZH / RU worldwide',
        code: `SPB ${studioTime}, UTC+3`,
      },
    ],

    asideBadge: 'Engagement & kickoff terms',
    asideTitle: 'Clear scoping and transparent terms before a line of code is written',
    asideText:
      'After a quick message or brief, I lock the v1 scope, concrete milestones, and budget with zero hidden extras.',
    asideFacts: [
      'Initial reply, context review, and timeline estimate within 1 business day',
      'Milestone-based payment tied to verified deliverables on a live staging link',
      'Written scope, schedule, and NDA when needed before engineering starts',
    ],
    meterLabel: 'Brief signal readiness',
    meterReady: 'Brief ready for handoff',
    meterIdle: 'Complete the core brief fields',

    expressBriefDocTitle: 'Express Project Brief',
    fullBriefShortBtn: 'Full brief',
    fullBriefBannerTitle: 'Need to specify architecture, UX/UI, APIs, SEO & milestones in detail?',
    fullBriefBannerSynced: (done) => `Synced with Full Brief (${done} of 10 sections active).`,
    fullBriefBannerIdle:
      'Use the quick express form below, or open the complete 10-section engineering specification.',
    openFullBriefDesktop: 'Open full brief (10 sections)',
    openFullBriefMobile: 'Open full brief',

    sec01DirectionLabel: 'Project direction',
    sec02BudgetTimelineLabel: 'Budget & timeline',
    sec03ContactsSummaryLabel: 'Contacts & brief summary',

    formStatusReady:
      signalPercent >= 100 ? 'Signal 100%, ready' : `Ready to send · ${signalPercent}%`,
    formStatusDraft: 'Assembling spec',
    downloadPdfShort: 'Download PDF',
    pdfDownloadedMsg:
      'Project brief PDF downloaded, ready to share directly on Telegram or circulate internally.',

    timelineSubLabel: 'Target launch window',
    budgetSubLabel: 'Estimated budget range',

    nameLabel: 'Your full name',
    namePlaceholder: 'Alex Morgan',
    companyLabel: 'Company or project name',
    companyPlaceholder: 'Brand, startup, or product name',
    contactLabel: 'Telegram or phone',
    contactPlaceholder: '@username or +1 ...',
    linksFieldLabel: 'Website / Figma URL',

    messageLabel: 'Core objectives, user flows & expected launch outcome',
    messagePlaceholder:
      'Outline the core problem, target audience, essential pages/screens, and third-party integrations needed for v1...',

    submitPrimaryDesktop: 'Copy brief and open Telegram',
    submitPrimaryMobile: 'Send on Telegram',

    copyOnlyBtn: 'Copy text',
    copiedOnlyMsg: 'Brief copied to clipboard, ready to paste into Telegram anytime.',
    requiredErrorMsg: 'Please add your name, contact, and project description.',
    consentErrorMsg:
      'Please confirm your agreement to the Privacy Policy before sending the project brief.',
    sentTelegramMsg: 'Brief copied, paste it into the Telegram message.',
    sentEmailMsg: 'Brief copied to clipboard and opened in your email client.',

    s2Label: 'Collaboration protocol',
    s2Link: 'About & journey',
    s2Title: 'From first message to production launch',
    s2Intro:
      'A transparent four-stage engineering workflow where every milestone is verified on a live interactive preview.',
    protocolItems: [
      {
        num: '01',
        title: 'Initial context & scenario review',
        text: 'I review your brief, references, or raw concept, ask focused engineering questions on Telegram, and outline the optimal technical path.',
        chips: ['Same-day reply', 'No spec required', 'Direct dialogue', 'EN / DE / ZH / RU'],
      },
      {
        num: '02',
        title: 'Architecture, timeline & milestone scope',
        text: 'We align on page or screen topology, lock the right tech stack, define clear milestones, and split billing transparently across deliverables.',
        chips: ['System map', 'Tailored stack', 'Milestone billing', 'Clear dates'],
      },
      {
        num: '03',
        title: 'Visual system, code & live staging',
        text: 'I craft the visual language, UI, custom shaders, and responsive code end-to-end. You test tangible builds on your own devices via a live staging URL.',
        chips: ['Live staging URL', '60 FPS motion', 'Real-device QA', 'Single owner'],
      },
      {
        num: '04',
        title: 'Production launch, SEO & 100% ownership',
        text: 'I deploy to your domain, configure technical SEO, forms, and analytics, transfer full repository ownership, and stay available as you grow.',
        chips: ['100% code yours', 'Technical SEO', 'Analytics & forms', 'Ongoing support'],
      },
    ],

    s3Label: 'Engagement formats',
    s3Link: 'Explore all work',
    s3Title: 'PROJECT SCOPES & COLLABORATION',
    s3Intro:
      'Select any project track below to pre-load it directly into the brief composer above.',
    selectFormatBtn: 'Select for brief',
    selectedInBriefTag: 'Selected in brief',
    formats: [
      {
        num: '01',
        code: '2-3 WEEKS / WEB',
        preset: schema.typePresets[0],
        title: 'Expressive landing page or brand showcase',
        text: 'A high-impact web experience for a product, service, or creator: bespoke art direction, optical typography, fluid motion, and crisp conversion flow.',
        pills: ['Art Direction', '320px-4K Grid', 'Conversion Flow', 'Core SEO'],
      },
      {
        num: '02',
        code: '4-6 WEEKS / PLATFORM',
        preset: schema.typePresets[1],
        title: 'Multi-page production web platform',
        text: 'A complete digital ecosystem featuring multiple sections, rich video/audio media, custom WebGL shaders, multilingual routing, and booking/CRM integrations.',
        pills: ['React / TypeScript', 'WebGL & Shaders', 'Multilingual URLs', 'Integrations'],
      },
      {
        num: '03',
        code: 'SCOPED PER APP / FLUTTER',
        preset: schema.typePresets[2],
        title: 'Cross-platform mobile & desktop application',
        text: 'End-to-end Flutter and Dart engineering across iOS, Android, and Desktop with Swift/Kotlin native modules, audio engines, and locked 60 FPS motion.',
        pills: ['Flutter / Dart', 'iOS & Android', 'Swift / Kotlin', '60 FPS UI'],
      },
      {
        num: '04',
        code: 'FULL-CYCLE / GO & API',
        preset: schema.typePresets[3],
        title: 'Full-stack product & realtime backend',
        text: 'One cohesive system spanning product framing, UX/UI, client apps, Go backend services, PostgreSQL, WebSocket transport, and deployment infrastructure.',
        pills: ['Product & UX/UI', 'Go / PostgreSQL', 'WebSocket Realtime', 'End-to-end'],
      },
    ],

    horizonKicker: 'Informal dialogue with zero friction',
    horizonLines: ['PREFER A QUICK', 'DIRECT MESSAGE?'],
    horizonLead:
      'Skip the form whenever you like: drop a couple of sentences, a voice note, or a link to your current website directly on Telegram.',
    horizonPrimary: 'Open Telegram chat',
    horizonSecondary: 'Explore live work',
  }
}

export default function ContactPageContent({ locale, onNavigate }: ContactPageProps) {
  const loc = resolveBriefLocale(locale)
  const isZh = loc === 'zh'
  const dictEntry = dictionary[loc]
  const schema = useMemo(() => getBriefSchema(locale), [locale])

  const stageRef = useRef<HTMLDivElement | null>(null)
  const briefSectionRef = useRef<HTMLElement | null>(null)
  const workflowSectionRef = useRef<HTMLElement | null>(null)
  const formatsSectionRef = useRef<HTMLElement | null>(null)
  const horizonSectionRef = useRef<HTMLElement | null>(null)

  useSpatial3DCards(stageRef)

  const [activeChannel, setActiveChannel] = useState(0)
  const [activeProtocol, setActiveProtocol] = useState(0)
  const [pulseTrigger, setPulseTrigger] = useState(0)
  const [copiedPhone, setCopiedPhone] = useState(false)
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [studioTime, setStudioTime] = useState(() => formatStudioTime(locale))

  const [values, setValues] = useState<FullBriefValues>(() =>
    translateBriefPresetsToLocale(loadSavedBriefValues(), locale),
  )
  const [isFullModalOpen, setIsFullModalOpen] = useState(false)
  const [formState, setFormState] = useState<
    'idle' | 'error' | 'consent-error' | 'copied' | 'sent' | 'pdf'
  >('idle')
  const [sentMethod, setSentMethod] = useState<'telegram' | 'email'>('telegram')
  // Mandatory unchecked PD / Privacy consent per 152-FZ, GDPR & PIPL (never pre-checked)
  const [privacyConsent, setPrivacyConsent] = useState(false)
  const [consentError, setConsentError] = useState(false)

  useEffect(() => {
    setValues((prev) => translateBriefPresetsToLocale(prev, locale))
    setPrivacyConsent(false)
    setConsentError(false)
    setFormState('idle')
  }, [locale])

  useEffect(() => {
    saveBriefValues(values)
  }, [values])

  useEffect(() => {
    setStudioTime(formatStudioTime(locale))
    const id = window.setInterval(() => {
      setStudioTime(formatStudioTime(locale))
    }, 30000)
    return () => window.clearInterval(id)
  }, [locale])

  // Sync 3D transceiver harmonic focus as visitor scrolls through sections
  useEffect(() => {
    const targets: Array<[HTMLElement | null, number]> = [
      [briefSectionRef.current, 0],
      [workflowSectionRef.current, 1],
      [formatsSectionRef.current, 2],
    ]
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          const match = targets.find(([el]) => el === entry.target)
          if (match) setActiveChannel(match[1])
        })
      },
      { rootMargin: '-38% 0px -42% 0px', threshold: 0 },
    )
    targets.forEach(([el]) => {
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  const { expressSignal: signalLevel, completedSections } = useMemo(
    () => computeBriefReadiness(values),
    [values],
  )

  const signalPercent = Math.round(signalLevel * 100)
  const isReadyToSend =
    Boolean(values.name.trim()) &&
    Boolean(values.contact.trim()) &&
    Boolean(values.message.trim() || values.businessGoals.trim() || values.sitemapDetails.trim())

  const copy = useMemo(
    () => buildContactPageCopy(loc, schema, signalPercent, copiedEmail, studioTime),
    [loc, schema, signalPercent, copiedEmail, studioTime],
  )

  const directEmailInquiryHref = useMemo(() => {
    if (loc === 'zh') {
      return `mailto:${profile.email}?subject=${encodeURIComponent('项目合作与技术架构咨询 — Andrew Romanov')}`
    }
    if (loc === 'de') {
      return `mailto:${profile.email}?subject=${encodeURIComponent('Projektanfrage — Andrew Romanov')}`
    }
    return profile.emailHref
  }, [loc])

  const triggerPulse = () => setPulseTrigger((prev) => prev + 1)

  const handleSelectProtocol = useCallback((idx: number) => {
    setActiveProtocol(idx)
    setActiveChannel(idx)
  }, [])

  const handleCopyPhone = async () => {
    triggerPulse()
    try {
      await navigator.clipboard.writeText(profile.phone)
      setCopiedPhone(true)
      window.setTimeout(() => setCopiedPhone(false), 2200)
    } catch {
      window.location.href = profile.phoneHref
    }
  }

  const handleCopyEmail = async (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    triggerPulse()
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopiedEmail(true)
      window.setTimeout(() => setCopiedEmail(false), 2200)
    } catch {
      window.location.href = profile.emailHref
    }
  }

  const handleDirectEmailChannelClick = () => {
    triggerPulse()
    // Copy email address to clipboard as an effortless fallback while opening mailto:
    try {
      void navigator.clipboard.writeText(profile.email)
      setCopiedEmail(true)
      window.setTimeout(() => setCopiedEmail(false), 2600)
    } catch {
      // Ignore clipboard restriction; mailto href handles opening mail client natively
    }
  }

  const updateField = <K extends keyof FullBriefValues>(key: K, next: FullBriefValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: next }))
    if (formState !== 'idle') setFormState('idle')
  }

  const toggleMultiItem = (
    key: {
      [K in keyof FullBriefValues]: FullBriefValues[K] extends string[] ? K : never
    }[keyof FullBriefValues],
    item: string,
  ) => {
    setValues((prev) => {
      const list = prev[key] as string[]
      const exists = list.includes(item)
      const nextList = exists ? list.filter((x) => x !== item) : [...list, item]
      return { ...prev, [key]: nextList }
    })
    if (formState !== 'idle') setFormState('idle')
    triggerPulse()
  }

  const handleResetDraft = () => {
    setValues(createEmptyBriefValues())
    setPrivacyConsent(false)
    setConsentError(false)
    setFormState('idle')
  }

  const togglePrivacyConsent = () => {
    setPrivacyConsent((prev) => {
      const next = !prev
      if (next) {
        setConsentError(false)
        if (formState === 'consent-error') setFormState('idle')
      }
      return next
    })
  }

  const navigateToLegalDoc = (to: string) => {
    setIsFullModalOpen(false)
    onNavigate(to)
  }

  const submitToTelegramAction = async () => {
    if (!isReadyToSend) {
      setFormState('error')
      return
    }
    if (!privacyConsent) {
      setConsentError(true)
      setFormState('consent-error')
      return
    }
    triggerPulse()
    try {
      await navigator.clipboard.writeText(composeFullBriefText(locale, values))
    } catch {
      // Fallback still opens direct Telegram chat even if clipboard permission is restricted
    }
    setSentMethod('telegram')
    setFormState('sent')
    window.open(profile.telegram, '_blank', 'noopener,noreferrer')
  }

  const submitToEmailAction = async () => {
    if (!isReadyToSend) {
      setFormState('error')
      return
    }
    if (!privacyConsent) {
      setConsentError(true)
      setFormState('consent-error')
      return
    }
    triggerPulse()
    try {
      await navigator.clipboard.writeText(composeFullBriefText(locale, values))
    } catch {
      // Clipboard copy fallback is best-effort alongside prefilled mailto:
    }
    setSentMethod('email')
    setFormState('sent')
    window.location.href = buildBriefMailtoHref(locale, values, profile.email)
  }

  const handleBriefSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isZh) {
      await submitToEmailAction()
    } else {
      await submitToTelegramAction()
    }
  }

  const handleCopyBriefOnly = async () => {
    if (!isReadyToSend) {
      setFormState('error')
      return
    }
    if (!privacyConsent) {
      setConsentError(true)
      setFormState('consent-error')
      return
    }
    triggerPulse()
    try {
      await navigator.clipboard.writeText(composeFullBriefText(locale, values))
      setFormState('copied')
    } catch {
      setFormState('error')
    }
  }

  const handleSelectFormatForBrief = (presetType: string, channelIdx: number) => {
    updateField('type', presetType)
    setActiveChannel(channelIdx)
    triggerPulse()
    smoothScrollTo('#project-brief')
  }

  const handleDownloadPdf = () => {
    triggerPulse()
    downloadProjectBriefPdf({
      locale,
      values,
    })
    setFormState('pdf')
  }

  const openFullBrief = () => {
    triggerPulse()
    setIsFullModalOpen(true)
  }

  const locationLabel =
    (profile.location as Record<string, string | undefined>)[loc] ?? copy.locationFallback
  const availableLabel = dictEntry?.contact?.available ?? copy.availableFallback
  const copiedPhoneLabel = dictEntry?.footer?.copied ?? copy.phoneCopiedFallback
  const activeSentMessage = sentMethod === 'email' ? copy.sentEmailMsg : copy.sentTelegramMsg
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
              navigateToLegalDoc('/ru/personal-data')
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
              navigateToLegalDoc('/ru/privacy')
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
              navigateToLegalDoc(privacyHref)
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
              navigateToLegalDoc(privacyHref)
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
            navigateToLegalDoc(privacyHref)
          }}
        >
          Privacy Policy
        </a>{' '}
        regarding the processing of my project inquiry details *
      </>
    )
  }

  return (
    <main className="home-apple-page work-apple-page contact-apple-page">
      {/* ===================================================================
          UNIFIED 3D COAXIAL SIGNAL TRANSCEIVER STAGE (HERO -> FLY-THROUGH -> FLANKS)
         =================================================================== */}
      <div className="work-unified-stage contact-unified-stage" ref={stageRef}>
        <ContactSignalStageShader
          stageRef={stageRef}
          horizonRef={horizonSectionRef}
          activeChannel={activeChannel}
          signalLevel={signalLevel}
          pulseTrigger={pulseTrigger}
        />

        <div className="work-stage-content contact-stage-content">
          {/* ===============================================================
              HERO — 3-NODE PARABOLIC SIGNAL ARRAY + KEYNOTE COPY
             =============================================================== */}
          <section className="home-keynote-hero work-keynote-hero contact-keynote-hero">
            <div className="home-keynote-copy">
              <h1>
                {copy.heroLines.map((line, index) => (
                  <span className="hero-line" key={line}>
                    <span style={{ animationDelay: `${0.06 + index * 0.09}s` }}>{line}</span>
                  </span>
                ))}
              </h1>

              <p>{copy.heroText}</p>

              <div className="home-keynote-actions">
                {isZh ? (
                  <>
                    <a
                      className="button button-accent"
                      href={directEmailInquiryHref}
                      onClick={handleDirectEmailChannelClick}
                    >
                      {copy.heroPrimary}
                      <ArrowUpRight />
                    </a>

                    <a
                      className="button button-light"
                      href="#project-brief"
                      onClick={(event) => {
                        event.preventDefault()
                        triggerPulse()
                        smoothScrollTo('#project-brief')
                      }}
                    >
                      {copy.heroSecondary}
                      <ArrowDown />
                    </a>

                    <a
                      className="button button-ghost"
                      href={profile.telegram}
                      target="_blank"
                      rel="noreferrer"
                      onClick={triggerPulse}
                    >
                      {copy.heroTelegramSecondary}
                      <ArrowUpRight />
                    </a>
                  </>
                ) : (
                  <>
                    <a
                      className="button button-accent"
                      href={profile.telegram}
                      target="_blank"
                      rel="noreferrer"
                      onClick={triggerPulse}
                    >
                      {copy.heroPrimary}
                      <ArrowUpRight />
                    </a>

                    <a
                      className="button button-light"
                      href="#project-brief"
                      onClick={(event) => {
                        event.preventDefault()
                        triggerPulse()
                        smoothScrollTo('#project-brief')
                      }}
                    >
                      {copy.heroSecondary}
                      <ArrowDown />
                    </a>
                  </>
                )}

                <PhoneCopyPill
                  phone={profile.phone}
                  copiedLabel={copiedPhoneLabel}
                  copied={copiedPhone}
                  onCopy={handleCopyPhone}
                />
              </div>
            </div>

            <div className="home-keynote-foot section-pad">
              <span>{locationLabel}</span>
              <span className="availability">
                <i />
                {availableLabel}
              </span>
              <a
                href="#project-brief"
                onClick={(event) => {
                  event.preventDefault()
                  smoothScrollTo('#project-brief')
                }}
              >
                <ArrowDown /> {copy.heroScroll}
              </a>
            </div>
          </section>

          {/* ===============================================================
              01 — DIRECT CHANNELS & HARDWARE BRIEF COMPOSER (#project-brief)
             =============================================================== */}
          <section
            className="home-bento-section section-pad"
            id="project-brief"
            ref={briefSectionRef}
          >
            <div className="home-section-header" data-reveal>
              <div className="home-section-header-top">
                <ContactSectionLabel number="01">{copy.s1Label}</ContactSectionLabel>
                <SmartLink
                  className="bento-header-link"
                  to={`/${locale}/work`}
                  onNavigate={onNavigate}
                >
                  {copy.s1Link}
                  <ArrowRight />
                </SmartLink>
              </div>
              <div className="home-section-header-grid">
                <h2>{copy.s1Title}</h2>
                <p>{copy.s1Intro}</p>
              </div>
            </div>

            {/* 3-Column Architectural Telemetry Ledger */}
            <div className="contact-ledger-strip" data-reveal>
              {isZh ? (
                <>
                  {/* 01 Primary on /zh: Email (Mainland China accessible without VPN) */}
                  <a
                    href={directEmailInquiryHref}
                    onClick={handleDirectEmailChannelClick}
                    className="contact-ledger-cell contact-ledger-cell--primary"
                  >
                    <div className="contact-ledger-top">
                      <span className="contact-ledger-num">{copy.telemetryItems[0].num}</span>
                      <span className="contact-ledger-code contact-ledger-code--live">
                        <i aria-hidden="true" />
                        {copy.telemetryItems[0].code}
                        <ArrowUpRight />
                      </span>
                    </div>
                    <div className="contact-ledger-body">
                      <strong>{copy.telemetryItems[0].title}</strong>
                      <small>{copy.telemetryItems[0].sub}</small>
                    </div>
                  </a>

                  {/* 02 Secondary on /zh: Telegram (HK / SG / Overseas) */}
                  <a
                    href={profile.telegram}
                    target="_blank"
                    rel="noreferrer"
                    onClick={triggerPulse}
                    className="contact-ledger-cell"
                  >
                    <div className="contact-ledger-top">
                      <span className="contact-ledger-num">{copy.telemetryItems[1].num}</span>
                      <code className="contact-ledger-code">
                        <span>{copy.telemetryItems[1].code}</span>
                        <ArrowUpRight />
                      </code>
                    </div>
                    <div className="contact-ledger-body">
                      <strong>{copy.telemetryItems[1].title}</strong>
                      <small>{copy.telemetryItems[1].sub}</small>
                    </div>
                  </a>
                </>
              ) : (
                <>
                  {/* 01 Primary on /ru, /en, /de: Direct Telegram */}
                  <a
                    href={profile.telegram}
                    target="_blank"
                    rel="noreferrer"
                    onClick={triggerPulse}
                    className="contact-ledger-cell contact-ledger-cell--primary"
                  >
                    <div className="contact-ledger-top">
                      <span className="contact-ledger-num">{copy.telemetryItems[0].num}</span>
                      <span className="contact-ledger-code contact-ledger-code--live">
                        <i aria-hidden="true" />
                        {copy.telemetryItems[0].code}
                        <ArrowUpRight />
                      </span>
                    </div>
                    <div className="contact-ledger-body">
                      <strong>{copy.telemetryItems[0].title}</strong>
                      <small>{copy.telemetryItems[0].sub}</small>
                    </div>
                  </a>

                  {/* 02 Secondary on /ru, /en, /de: Work Email */}
                  <a
                    href={profile.emailHref}
                    onClick={handleCopyEmail}
                    className="contact-ledger-cell"
                  >
                    <div className="contact-ledger-top">
                      <span className="contact-ledger-num">{copy.telemetryItems[1].num}</span>
                      <code className={`contact-ledger-code${copiedEmail ? ' is-copied' : ''}`}>
                        {copiedEmail ? <Check /> : <Copy />}
                        <span>{copy.telemetryItems[1].code}</span>
                      </code>
                    </div>
                    <div className="contact-ledger-body">
                      <strong>{copy.telemetryItems[1].title}</strong>
                      <small>{copy.telemetryItems[1].sub}</small>
                    </div>
                  </a>
                </>
              )}

              <div className="contact-ledger-cell">
                <div className="contact-ledger-top">
                  <span className="contact-ledger-num">{copy.telemetryItems[2].num}</span>
                  <code className="contact-ledger-code">{copy.telemetryItems[2].code}</code>
                </div>
                <div className="contact-ledger-body">
                  <strong>{copy.telemetryItems[2].title}</strong>
                  <small>{copy.telemetryItems[2].sub}</small>
                </div>
              </div>
            </div>

            {/* Asymmetric Studio Intake Grid: Left Frosted Glass Dossier + Right Frosted Brief */}
            <div className="contact-studio-grid">
              {/* Left Column: Direct Engineer Frosted Glass Card */}
              <aside className="contact-dossier-sheet apple-glass-card" data-reveal>
                <div className="contact-dossier-section contact-dossier-intro">
                  <span className="contact-eyebrow-tag">
                    <i aria-hidden="true" />
                    {copy.asideBadge}
                  </span>
                  <h3>{copy.asideTitle}</h3>
                  <p>{copy.asideText}</p>
                </div>

                {/* Working Principles Rows */}
                <ul className="contact-dossier-facts">
                  {copy.asideFacts.map((fact, fIdx) => (
                    <li key={fact}>
                      <span className="contact-fact-index">0{fIdx + 1}</span>
                      <p>{fact}</p>
                    </li>
                  ))}
                </ul>

                {/* Signal Readiness Meter */}
                <div className="contact-dossier-section contact-signal-meter">
                  <div className="contact-signal-meter-head">
                    <span>{copy.meterLabel}</span>
                    <strong className={isReadyToSend ? 'is-ready' : undefined}>
                      {signalPercent}%
                    </strong>
                  </div>
                  <div className="contact-signal-bar" aria-hidden="true">
                    <span style={{ transform: `scaleX(${Math.max(0.04, signalLevel)})` }} />
                  </div>
                  <small>{isReadyToSend ? copy.meterReady : copy.meterIdle}</small>
                </div>
              </aside>

              {/* Right Column: Frosted Glass Express Brief Sheet */}
              <form
                className="contact-composer-sheet apple-glass-card"
                data-reveal
                onSubmit={handleBriefSubmit}
                noValidate
              >
                <header className="contact-composer-head">
                  <div className="contact-composer-title-group">
                    <span className="contact-composer-doc-title">
                      {copy.expressBriefDocTitle}
                    </span>
                    <span className={`contact-composer-status${isReadyToSend ? ' is-ready' : ''}`}>
                      <i aria-hidden="true" />
                      {isReadyToSend ? copy.formStatusReady : `${copy.formStatusDraft}: ${signalPercent}%`}
                    </span>
                  </div>

                  <div className="contact-brief-topbar-actions">
                    <button
                      type="button"
                      className="contact-doc-action-btn contact-doc-action-btn--accent"
                      onClick={openFullBrief}
                    >
                      <Maximize2 />
                      <span>{copy.fullBriefShortBtn}</span>
                    </button>
                  </div>
                </header>

                {/* Inner Frosted Platter for Full Brief Launcher */}
                <div className="contact-fullbrief-strip apple-glass-platter">
                  <div className="contact-fullbrief-copy">
                    <strong>{copy.fullBriefBannerTitle}</strong>
                    <small>
                      {completedSections > 0
                        ? copy.fullBriefBannerSynced(completedSections)
                        : copy.fullBriefBannerIdle}
                    </small>
                  </div>

                  <button
                    type="button"
                    className="contact-fullbrief-open-btn"
                    onClick={openFullBrief}
                  >
                    <Maximize2 />
                    <span className="btn-label-desktop">{copy.openFullBriefDesktop}</span>
                    <span className="btn-label-mobile">{copy.openFullBriefMobile}</span>
                  </button>
                </div>

                <div className="contact-brief-body">
                  {/* 01. Quick Project Direction */}
                  <div className="contact-spec-section">
                    <div className="contact-sec-heading">
                      <span className="contact-sec-num">01</span>
                      <span className="contact-sec-label">{copy.sec01DirectionLabel}</span>
                    </div>
                    <div className="contact-preset-pills">
                      {schema.typePresets.map((preset, idx) => {
                        const isSelected = values.type === preset
                        return (
                          <button
                            key={preset}
                            type="button"
                            className={`contact-preset-pill${isSelected ? ' is-selected' : ''}`}
                            onClick={() => {
                              updateField('type', isSelected ? '' : preset)
                              setActiveChannel(Math.min(idx, 3))
                              triggerPulse()
                            }}
                          >
                            {preset}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* 02. Quick Budget & Timeline */}
                  <div className="contact-spec-section">
                    <div className="contact-sec-heading">
                      <span className="contact-sec-num">02</span>
                      <span className="contact-sec-label">{copy.sec02BudgetTimelineLabel}</span>
                    </div>

                    <div className="contact-spec-subgrid contact-spec-subgrid--two">
                      <div className="contact-chip-subgroup">
                        <span className="contact-sub-label">{copy.budgetSubLabel}</span>
                        <div className="contact-preset-pills">
                          {schema.budgetPresets.map((preset) => {
                            const isSelected = values.budget === preset
                            return (
                              <button
                                key={preset}
                                type="button"
                                className={`contact-preset-pill${isSelected ? ' is-selected' : ''}`}
                                onClick={() => {
                                  updateField('budget', isSelected ? '' : preset)
                                  triggerPulse()
                                }}
                              >
                                {preset}
                              </button>
                            )
                          })}
                        </div>
                      </div>

                      <div className="contact-chip-subgroup">
                        <span className="contact-sub-label">{copy.timelineSubLabel}</span>
                        <div className="contact-preset-pills">
                          {schema.timelinePresets.map((preset) => {
                            const isSelected = values.timeline === preset
                            return (
                              <button
                                key={preset}
                                type="button"
                                className={`contact-preset-pill${isSelected ? ' is-selected' : ''}`}
                                onClick={() => {
                                  updateField('timeline', isSelected ? '' : preset)
                                  triggerPulse()
                                }}
                              >
                                {preset}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 03. Concise Express Contacts & Task Summary */}
                  <div className="contact-spec-section">
                    <div className="contact-sec-heading">
                      <span className="contact-sec-num">03</span>
                      <span className="contact-sec-label">{copy.sec03ContactsSummaryLabel}</span>
                    </div>

                    <div className="contact-fields-grid">
                      <label className="contact-field">
                        <span>{copy.nameLabel} *</span>
                        <input
                          value={values.name}
                          onChange={(e) => updateField('name', e.target.value)}
                          placeholder={copy.namePlaceholder}
                          autoComplete="name"
                        />
                      </label>

                      <label className="contact-field">
                        <span>{copy.contactLabel} *</span>
                        <input
                          value={values.contact}
                          onChange={(e) => updateField('contact', e.target.value)}
                          placeholder={copy.contactPlaceholder}
                        />
                      </label>

                      <label className="contact-field">
                        <span>{copy.companyLabel}</span>
                        <input
                          value={values.company}
                          onChange={(e) => updateField('company', e.target.value)}
                          placeholder={copy.companyPlaceholder}
                          autoComplete="organization"
                        />
                      </label>

                      <label className="contact-field">
                        <span>{copy.linksFieldLabel}</span>
                        <input
                          value={values.materialsLinks}
                          onChange={(e) => updateField('materialsLinks', e.target.value)}
                          placeholder="https://..."
                        />
                      </label>

                      <label className="contact-field contact-field--wide">
                        <span>{copy.messageLabel} *</span>
                        <textarea
                          value={values.message}
                          onChange={(e) => updateField('message', e.target.value)}
                          placeholder={copy.messagePlaceholder}
                          rows={5}
                        />
                      </label>
                    </div>
                  </div>

                  {/* Mandatory Unchecked Consent Checkbox (152-FZ on /ru, GDPR on /en & /de, PIPL/Privacy on /zh) */}
                  <div className={`contact-consent-row${consentError ? ' is-error' : ''}`}>
                    <label className="contact-consent-label">
                      <input
                        type="checkbox"
                        className="contact-consent-input"
                        checked={privacyConsent}
                        onChange={togglePrivacyConsent}
                      />
                      <span className="contact-consent-box" aria-hidden="true">
                        <Check />
                      </span>
                      <span className="contact-consent-text">{renderConsentText()}</span>
                    </label>
                  </div>

                  <div className="contact-brief-actions">
                    {isZh ? (
                      <>
                        {/* Primary on /zh: Email submit (Mainland China accessible) */}
                        <button type="submit" className="button button-accent">
                          <span className="btn-label-desktop">{copy.submitPrimaryDesktop}</span>
                          <span className="btn-label-mobile">{copy.submitPrimaryMobile}</span>
                          <ArrowUpRight />
                        </button>

                        {/* Secondary on /zh: Telegram (HK / SG / Overseas) */}
                        <button
                          type="button"
                          className="button button-light"
                          onClick={submitToTelegramAction}
                        >
                          <span className="btn-label-desktop">{copy.submitSecondaryTelegram}</span>
                          <span className="btn-label-mobile">{copy.submitSecondaryTelegram}</span>
                          <ArrowUpRight />
                        </button>

                        <button
                          type="button"
                          className="button button-ghost"
                          onClick={openFullBrief}
                        >
                          <span>{copy.fullBriefShortBtn}</span>
                          <Maximize2 />
                        </button>

                        <button
                          type="button"
                          className="button button-ghost contact-download-pdf-btn"
                          onClick={handleDownloadPdf}
                        >
                          <span>{copy.downloadPdfShort}</span>
                          <Download />
                        </button>

                        <button
                          type="button"
                          className="button button-ghost"
                          onClick={handleCopyBriefOnly}
                        >
                          <span>{copy.copyOnlyBtn}</span>
                          {formState === 'copied' ? <Check /> : <Copy />}
                        </button>
                      </>
                    ) : (
                      <>
                        <button type="submit" className="button button-accent">
                          <span className="btn-label-desktop">{copy.submitPrimaryDesktop}</span>
                          <span className="btn-label-mobile">{copy.submitPrimaryMobile}</span>
                          <ArrowUpRight />
                        </button>

                        <button
                          type="button"
                          className="button button-light"
                          onClick={openFullBrief}
                        >
                          <span>{copy.fullBriefShortBtn}</span>
                          <Maximize2 />
                        </button>

                        <button
                          type="button"
                          className="button button-ghost contact-download-pdf-btn"
                          onClick={handleDownloadPdf}
                        >
                          <span>{copy.downloadPdfShort}</span>
                          <Download />
                        </button>

                        <button
                          type="button"
                          className="button button-ghost"
                          onClick={handleCopyBriefOnly}
                        >
                          <span>{copy.copyOnlyBtn}</span>
                          {formState === 'copied' ? <Check /> : <Copy />}
                        </button>
                      </>
                    )}
                  </div>

                  {formState !== 'idle' && (
                    <div
                      className={`contact-form-banner is-${formState === 'consent-error' ? 'error' : formState}`}
                      role="status"
                    >
                      {formState === 'error' && <span>{copy.requiredErrorMsg}</span>}
                      {formState === 'consent-error' && <span>{copy.consentErrorMsg}</span>}
                      {formState === 'sent' && (
                        <>
                          <Check />
                          <span>{activeSentMessage}</span>
                        </>
                      )}
                      {formState === 'copied' && (
                        <>
                          <Check />
                          <span>{copy.copiedOnlyMsg}</span>
                        </>
                      )}
                      {formState === 'pdf' && (
                        <>
                          <Check />
                          <span>{copy.pdfDownloadedMsg}</span>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </form>
            </div>
          </section>

          {/* ===============================================================
              02 — 3D CYLINDER WORKSPACE PROTOCOL SHOWCASE (#workflow)
             =============================================================== */}
          <section
            className="wf-showcase-section"
            id="workflow"
            ref={workflowSectionRef}
          >
            <ContactProtocolDeck
              locale={locale}
              sectionRef={workflowSectionRef}
              items={copy.protocolItems}
              sectionTitle={copy.s2Title}
              activeStage={activeProtocol}
              onSelectStage={handleSelectProtocol}
            />
          </section>

          {/* ===============================================================
              03 — ENGAGEMENT FORMATS & QUICK BRIEF SELECTOR (#formats)
             =============================================================== */}
          <section
            className="home-bento-section section-pad"
            id="formats"
            ref={formatsSectionRef}
          >
            <div className="home-section-header" data-reveal>
              <div className="home-section-header-top">
                <ContactSectionLabel number="03">{copy.s3Label}</ContactSectionLabel>
                <SmartLink
                  className="bento-header-link"
                  to={`/${locale}/work`}
                  onNavigate={onNavigate}
                >
                  {copy.s3Link}
                  <ArrowRight />
                </SmartLink>
              </div>
              <div className="home-section-header-grid">
                <h2>{copy.s3Title}</h2>
                <p>{copy.s3Intro}</p>
              </div>
            </div>

            <div className="contact-formats-matrix">
              {copy.formats.map((fmt, idx) => {
                const isSelected = values.type === fmt.preset
                return (
                  <article
                    key={fmt.num}
                    className={`contact-format-sheet apple-glass-card${isSelected ? ' is-selected' : ''}`}
                    data-reveal
                    onMouseEnter={() => setActiveChannel(idx)}
                  >
                    <header className="contact-format-head">
                      <span className="contact-format-num">{fmt.num}</span>
                      <span className="contact-format-code">{fmt.code}</span>
                    </header>

                    <div className="contact-format-body">
                      <h3>{fmt.title}</h3>
                      <p>{fmt.text}</p>
                    </div>

                    <ul className="contact-format-specs apple-glass-platter">
                      {fmt.pills.map((pill) => (
                        <li key={pill}>
                          <Check />
                          <span>{pill}</span>
                        </li>
                      ))}
                    </ul>

                    <footer className="contact-format-foot">
                      <button
                        type="button"
                        className="contact-format-select-btn"
                        onClick={() => handleSelectFormatForBrief(fmt.preset, idx)}
                      >
                        <span>{copy.selectFormatBtn}</span>
                        <ArrowUp />
                      </button>

                      {isSelected && (
                        <span className="contact-format-active-tag">
                          <Check />
                          {copy.selectedInBriefTag}
                        </span>
                      )}
                    </footer>
                  </article>
                )
              })}
            </div>
          </section>

          {/* ===============================================================
              CLOSING HORIZON STAGE — INSIDE UNIFIED 3D SPIRAL STAGE
             =============================================================== */}
          <section className="contact-horizon-stage" ref={horizonSectionRef}>
            <ContactHorizonShader screenBlend />

            <div className="contact-horizon-copy" data-reveal>
              <div className="hero-kicker">
                <span className="live-dot" />
                {copy.horizonKicker}
              </div>

              <h2>
                {copy.horizonLines.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </h2>

              <p>{copy.horizonLead}</p>

              <div className="contact-banner-actions" data-reveal>
                {isZh ? (
                  <>
                    <a
                      className="button button-accent"
                      href={directEmailInquiryHref}
                      onClick={handleDirectEmailChannelClick}
                    >
                      {copy.horizonPrimary}
                      <ArrowUpRight />
                    </a>

                    <a
                      className="button button-light"
                      href={profile.telegram}
                      target="_blank"
                      rel="noreferrer"
                      onClick={triggerPulse}
                    >
                      {copy.horizonTelegramSecondary}
                      <ArrowUpRight />
                    </a>

                    <SmartLink
                      className="button button-ghost"
                      to={`/${locale}/work`}
                      onNavigate={onNavigate}
                    >
                      {copy.horizonSecondary}
                      <ArrowRight />
                    </SmartLink>
                  </>
                ) : (
                  <>
                    <a
                      className="button button-accent"
                      href={profile.telegram}
                      target="_blank"
                      rel="noreferrer"
                      onClick={triggerPulse}
                    >
                      {copy.horizonPrimary}
                      <ArrowUpRight />
                    </a>

                    <SmartLink
                      className="button button-light"
                      to={`/${locale}/work`}
                      onNavigate={onNavigate}
                    >
                      {copy.horizonSecondary}
                      <ArrowRight />
                    </SmartLink>
                  </>
                )}

                <PhoneCopyPill
                  phone={profile.phone}
                  copiedLabel={copiedPhoneLabel}
                  copied={copiedPhone}
                  onCopy={handleCopyPhone}
                />
              </div>
            </div>
          </section>
        </div>
      </div>

      <ContactBriefModal
        open={isFullModalOpen}
        locale={locale}
        values={values}
        formState={formState}
        privacyConsent={privacyConsent}
        consentError={consentError}
        requiredErrorText={copy.requiredErrorMsg}
        consentErrorText={copy.consentErrorMsg}
        sentText={activeSentMessage}
        copiedText={copy.copiedOnlyMsg}
        pdfDownloadedText={copy.pdfDownloadedMsg}
        onClose={() => setIsFullModalOpen(false)}
        onTogglePrivacyConsent={togglePrivacyConsent}
        onNavigateLegal={navigateToLegalDoc}
        onUpdateString={updateField}
        onToggleMulti={toggleMultiItem}
        onResetDraft={handleResetDraft}
        onDownloadPdf={handleDownloadPdf}
        onCopyText={handleCopyBriefOnly}
        onSubmitTelegram={submitToTelegramAction}
        onSubmitEmail={submitToEmailAction}
      />
    </main>
  )
}
