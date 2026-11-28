import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type MouseEvent, type ReactNode } from 'react'
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Check, Copy, Download, Maximize2 } from 'lucide-react'
import ContactBriefModal from './ContactBriefModal'
import { downloadProjectBriefPdf } from './briefPdfGenerator'
import {
  composeFullBriefText,
  computeBriefReadiness,
  createEmptyBriefValues,
  getBriefSchema,
  loadSavedBriefValues,
  saveBriefValues,
  translateBriefPresetsToLocale,
  type FullBriefValues,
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
  try {
    return new Intl.DateTimeFormat(locale === 'ru' ? 'ru-RU' : 'en-GB', {
      timeZone: 'Europe/Moscow',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date())
  } catch {
    return '12:00'
  }
}

export default function ContactPageContent({ locale, onNavigate }: ContactPageProps) {
  const isRu = locale === 'ru'
  const t = dictionary[locale]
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
  // Mandatory unchecked PD / Privacy consent per 152-FZ & GDPR (never pre-checked)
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

  const consentErrorText = isRu
    ? 'Пожалуйста, отметьте согласие на обработку персональных данных перед отправкой брифа.'
    : 'Please confirm your agreement to the Privacy Policy before sending the project brief.'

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
    setFormState('sent')
    window.open(profile.telegram, '_blank', 'noopener,noreferrer')
  }

  const handleBriefSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    await submitToTelegramAction()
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

  const copy = isRu
    ? {
        heroKicker: 'Прямая связь с разработчиком, ответ в течение дня',
        heroLines: ['ОБСУДИМ ВАШУ ЗАДАЧУ', 'И АРХИТЕКТУРУ ПРОЕКТА'],
        heroText:
          'Напишите напрямую в Telegram в свободной форме или соберите структурированный бриф ниже: разберу вводные, предложу техническое решение и оценю сроки без менеджеров.',
        heroPrimary: 'Написать в Telegram',
        heroSecondary: 'Собрать бриф',
        heroScroll: 'К каналам и брифу',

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
            sub: 'Ответ в течение 1 дня · RU / EN',
            code: `СПб ${studioTime}, UTC+3`,
          },
        ],

        asideBadge: 'Условия старта и работы',
        asideTitle: 'Понятная оценка и прозрачные условия ещё до старта кода',
        asideText:
          'После короткого сообщения или брифа фиксируем объём первой версии, контрольные точки и бюджет без скрытых доплат.',
        handleLabel: 'Прямой контакт в Telegram',
        copyNickLabel: 'Копировать',
        copiedNickLabel: 'Скопировано',
        openChatLabel: 'Открыть чат',
        asideFacts: [
          'Первичный ответ, разбор вводных и ориентир по срокам — в течение 1 рабочего дня',
          'Поэтапная оплата за принятый результат на живом staging-стенде',
          'Фиксация объёма работ, сроков и NDA при необходимости до старта разработки',
        ],
        meterLabel: 'Готовность сигнала брифа',
        meterReady: 'Бриф готов к отправке',
        meterIdle: 'Заполните ключевые поля справа',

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

        messageLabel: 'Ключевая задача, сценарии и ожидаемый результат',
        messagePlaceholder:
          'Опишите суть продукта, какие задачи он должен решать, ключевые разделы/экраны и интеграции на первом этапе...',

        copyOnlyBtn: 'Скопировать текст',
        copiedOnlyMsg: 'Текст брифа скопирован в буфер обмена, его можно отправить в любой удобный момент.',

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
            chips: ['Ответ в тот же день', 'Разбор без ТЗ', 'Прямой контакт', 'RU / EN'],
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
            text: 'Цельная digital-система с несколькими разделами, каталогом, видео/аудио-медиа, кастомными WebGL-сценами, локализацией RU/EN и интеграцией онлайн-записи.',
            pills: ['React / TypeScript', 'WebGL и шейдеры', 'RU / EN маршруты', 'Интеграции'],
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
    : {
        heroKicker: 'Direct engineer connection, same-day response',
        heroLines: ['LET’S DISCUSS YOUR', 'PRODUCT & ARCHITECTURE'],
        heroText:
          'Send a quick direct message on Telegram or assemble a structured project brief below. I’ll review your goals, outline the technical approach, and estimate timelines with zero middlemen.',
        heroPrimary: 'Message on Telegram',
        heroSecondary: 'Build a brief',
        heroScroll: 'Channels & brief builder',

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
            sub: '1-day reply · EN / RU worldwide',
            code: `SPB ${studioTime}, UTC+3`,
          },
        ],

        asideBadge: 'Engagement & kickoff terms',
        asideTitle: 'Clear scoping and transparent terms before a line of code is written',
        asideText:
          'After a quick message or brief, I lock the v1 scope, concrete milestones, and budget with zero hidden extras.',
        handleLabel: 'Direct Telegram handle',
        copyNickLabel: 'Copy',
        copiedNickLabel: 'Copied',
        openChatLabel: 'Open chat',
        asideFacts: [
          'Initial reply, context review, and timeline estimate within 1 business day',
          'Milestone-based payment tied to verified deliverables on a live staging link',
          'Written scope, schedule, and NDA when needed before engineering starts',
        ],
        meterLabel: 'Brief signal readiness',
        meterReady: 'Brief ready for handoff',
        meterIdle: 'Complete the core fields on the right',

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

        messageLabel: 'Core objectives, user flows & expected launch outcome',
        messagePlaceholder:
          'Outline the core problem, target audience, essential pages/screens, and third-party integrations needed for v1...',

        copyOnlyBtn: 'Copy text',
        copiedOnlyMsg: 'Brief copied to clipboard, ready to paste into Telegram anytime.',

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
            chips: ['Same-day reply', 'No spec required', 'Direct dialogue', 'EN / RU'],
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
            text: 'A complete digital ecosystem featuring multiple sections, rich video/audio media, custom WebGL shaders, bilingual routing, and booking/CRM integrations.',
            pills: ['React / TypeScript', 'WebGL & Shaders', 'Bilingual URLs', 'Integrations'],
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

                <PhoneCopyPill
                  phone={profile.phone}
                  copiedLabel={t.footer.copied}
                  copied={copiedPhone}
                  onCopy={handleCopyPhone}
                />
              </div>
            </div>

            <div className="home-keynote-foot section-pad">
              <span>{profile.location[locale]}</span>
              <span className="availability">
                <i />
                {t.contact.available}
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
                      {isRu ? 'Краткий бриф проекта' : 'Express Project Brief'}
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
                      <span>{isRu ? 'Полный бриф' : 'Full brief'}</span>
                    </button>
                  </div>
                </header>

                {/* Inner Frosted Platter for Full Brief Launcher */}
                <div className="contact-fullbrief-strip apple-glass-platter">
                  <div className="contact-fullbrief-copy">
                    <strong>
                      {isRu
                        ? 'Нужно детально описать структуру, UX/UI, интеграции, SEO и этапы?'
                        : 'Need to specify architecture, UX/UI, APIs, SEO & milestones in detail?'}
                    </strong>
                    <small>
                      {completedSections > 0
                        ? isRu
                          ? `Краткая версия ниже синхронизирована с полным брифом (заполнено разделов: ${completedSections} из 10).`
                          : `Synced with Full Brief (${completedSections} of 10 sections active).`
                        : isRu
                          ? 'Ниже расположена краткая форма. Для серьёзной проработки проекта откройте расширенный бриф из 10 разделов.'
                          : 'Use the quick express form below, or open the complete 10-section engineering specification.'}
                    </small>
                  </div>

                  <button
                    type="button"
                    className="contact-fullbrief-open-btn"
                    onClick={openFullBrief}
                  >
                    <Maximize2 />
                    <span className="btn-label-desktop">
                      {isRu ? 'Открыть полный бриф (10 разделов)' : 'Open full brief (10 sections)'}
                    </span>
                    <span className="btn-label-mobile">
                      {isRu ? 'Открыть полный бриф' : 'Open full brief'}
                    </span>
                  </button>
                </div>

                <div className="contact-brief-body">
                  {/* 01. Quick Project Direction */}
                  <div className="contact-spec-section">
                    <div className="contact-sec-heading">
                      <span className="contact-sec-num">01</span>
                      <span className="contact-sec-label">
                        {isRu ? 'Направление проекта' : 'Project direction'}
                      </span>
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
                      <span className="contact-sec-label">
                        {isRu ? 'Ориентир по бюджету и срокам' : 'Budget & timeline'}
                      </span>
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
                      <span className="contact-sec-label">
                        {isRu ? 'Контакты и краткое описание' : 'Contacts & brief summary'}
                      </span>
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
                        <span>{isRu ? 'Ссылка на сайт / Figma (если есть)' : 'Website / Figma URL'}</span>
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

                  {/* Mandatory Unchecked Consent Checkbox (152-FZ on /ru, GDPR on /en) */}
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
                      <span className="contact-consent-text">
                        {isRu ? (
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
                        ) : (
                          <>
                            I have read and agree to the{' '}
                            <a
                              href="/en/privacy"
                              onClick={(e) => {
                                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                                e.preventDefault()
                                navigateToLegalDoc('/en/privacy')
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

                  <div className="contact-brief-actions">
                    <button type="submit" className="button button-accent">
                      <span className="btn-label-desktop">{t.contact.submit}</span>
                      <span className="btn-label-mobile">
                        {isRu ? 'Отправить в Telegram' : 'Send on Telegram'}
                      </span>
                      <ArrowUpRight />
                    </button>

                    <button
                      type="button"
                      className="button button-light"
                      onClick={openFullBrief}
                    >
                      <span>{isRu ? 'Полный бриф' : 'Full brief'}</span>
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
                  </div>

                  {formState !== 'idle' && (
                    <div
                      className={`contact-form-banner is-${formState === 'consent-error' ? 'error' : formState}`}
                      role="status"
                    >
                      {formState === 'error' && <span>{t.contact.required}</span>}
                      {formState === 'consent-error' && <span>{consentErrorText}</span>}
                      {formState === 'sent' && (
                        <>
                          <Check />
                          <span>{t.contact.sent}</span>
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
                          {isRu ? 'Выбрано в брифе' : 'Selected in brief'}
                        </span>
                      )}
                    </footer>
                  </article>
                )
              })}
            </div>
          </section>

          {/* ===============================================================
              CLOSING HORIZON STAGE — INSIDE UNIFIED 3D SPIRAL STAGE!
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

                <PhoneCopyPill
                  phone={profile.phone}
                  copiedLabel={t.footer.copied}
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
        requiredErrorText={t.contact.required}
        consentErrorText={consentErrorText}
        sentText={t.contact.sent}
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
      />
    </main>
  )
}
