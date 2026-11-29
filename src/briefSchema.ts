import type { Locale } from './content'

export type SupportedBriefLocale = 'ru' | 'en' | 'de' | 'zh'

export type FullBriefValues = {
  // 01. Контакты, компания и ЛПР
  name: string
  role: string
  company: string
  industry: string
  contact: string
  email: string
  currentSite: string
  preferredChannel: string
  timezoneCity: string
  decisionMaker: string

  // 02. Бизнес-контекст, цели и KPI
  launchReason: string[]
  monetizationModel: string[]
  businessGoals: string
  uspAndOffer: string
  competitors: string

  // 03. Целевая аудитория и пользовательские сценарии
  audienceSegments: string
  geography: string[]
  languages: string[]
  devicePriority: string
  primaryConversionAction: string[]
  userRoles: string[]
  keyUserScenarios: string

  // 04. Тип продукта, архитектура и структура разделов
  type: string
  stage: string
  ExistingAssets: string[]
  screenScale: string
  modules: string[]
  sitemapDetails: string

  // 05. Визуальный стиль, UX/UI, 3D и анимация
  brandIdentityState: string
  visualTheme: string
  motionAnd3dLevel: string
  designMood: string[]
  designReferences: string
  designAntiReferences: string

  // 06. Мобильная и кроссплатформенная разработка
  mobilePlatforms: string
  nativeCapabilities: string[]
  storePublishing: string

  // 07. Backend, база данных, оплаты и интеграции
  backendArchitecture: string
  cmsPreference: string
  paymentSystems: string[]
  externalIntegrations: string[]
  securityAndLoad: string[]
  integrationNotes: string

  // 08. Контент, техническое SEO, аналитика и инфраструктура
  contentReadiness: string[]
  seoAndMarketing: string[]
  analyticsTools: string[]
  hostingAndDeployment: string

  // 09. Сроки, бюджет, этапы и юридический контур
  timeline: string
  targetLaunchDate: string
  budget: string
  terms: string[]

  // 10. Краткое резюме (синхронизировано с экспресс-брифом) и доп. вводные
  message: string
  additionalNotes: string
  materialsLinks: string
}

export type BriefSectionNavItem = {
  num: string
  short: string
  title: string
}

export type BriefSchema = {
  modalWindowCode: string
  modalTitle: string
  modalSubtitle: string
  draftSavedBadge: string
  resetBtn: string
  closeBtn: string
  downloadPdfBtn: string
  downloadBlankHint: string
  sendTelegramBtn: string
  sendEmailBtn: string
  sendTelegramSecondaryBtn: string
  copyTextBtn: string
  sectionsNav: BriefSectionNavItem[]
  industries: string[]
  channels: string[]
  decisionMakers: string[]
  launchReasons: string[]
  monetizationModels: string[]
  geographies: string[]
  languageOptions: string[]
  devicePriorities: string[]
  conversionActions: string[]
  userRoleOptions: string[]
  typePresets: string[]
  stagePresets: string[]
  existingAssetsOptions: string[]
  screenScales: string[]
  modulePresets: string[]
  brandStates: string[]
  visualThemes: string[]
  motionLevels: string[]
  designMoods: string[]
  mobilePlatformOptions: string[]
  nativeCapabilityOptions: string[]
  storePublishingOptions: string[]
  backendOptions: string[]
  cmsOptions: string[]
  paymentOptions: string[]
  integrationOptions: string[]
  securityOptions: string[]
  contentOptions: string[]
  seoOptions: string[]
  analyticsOptions: string[]
  hostingOptions: string[]
  timelinePresets: string[]
  budgetPresets: string[]
  termPresets: string[]
}

export const BRIEF_STORAGE_KEY = 'andrew_romanov_full_brief_v2'

const ALL_BRIEF_LOCALES: SupportedBriefLocale[] = ['ru', 'en', 'de', 'zh']

export function resolveBriefLocale(locale: Locale | string): SupportedBriefLocale {
  if (locale === 'ru' || locale === 'en' || locale === 'de' || locale === 'zh') {
    return locale
  }
  return 'en'
}

export function createEmptyBriefValues(): FullBriefValues {
  return {
    name: '',
    role: '',
    company: '',
    industry: '',
    contact: '',
    email: '',
    currentSite: '',
    preferredChannel: '',
    timezoneCity: '',
    decisionMaker: '',

    launchReason: [],
    monetizationModel: [],
    businessGoals: '',
    uspAndOffer: '',
    competitors: '',

    audienceSegments: '',
    geography: [],
    languages: [],
    devicePriority: '',
    primaryConversionAction: [],
    userRoles: [],
    keyUserScenarios: '',

    type: '',
    stage: '',
    ExistingAssets: [],
    screenScale: '',
    modules: [],
    sitemapDetails: '',

    brandIdentityState: '',
    visualTheme: '',
    motionAnd3dLevel: '',
    designMood: [],
    designReferences: '',
    designAntiReferences: '',

    mobilePlatforms: '',
    nativeCapabilities: [],
    storePublishing: '',

    backendArchitecture: '',
    cmsPreference: '',
    paymentSystems: [],
    externalIntegrations: [],
    securityAndLoad: [],
    integrationNotes: '',

    contentReadiness: [],
    seoAndMarketing: [],
    analyticsTools: [],
    hostingAndDeployment: '',

    timeline: '',
    targetLaunchDate: '',
    budget: '',
    terms: [],

    message: '',
    additionalNotes: '',
    materialsLinks: '',
  }
}

const LEGACY_SINGLE_VALUE_MAP: Record<string, string> = {
  // Legacy RU Express Brief strings -> Canonical RU Schema strings
  'Продукт под ключ': 'Продукт под ключ (Web + Mobile + API)',
  'Дизайн-система / WebGL': 'Дизайн-система / 3D WebGL',
  'Дизайн-система / 3D WebGL-сцена': 'Дизайн-система / 3D WebGL',
  'Веб-приложение / SaaS / Личный кабинет': 'Веб-приложение / SaaS / Кабинет',
  'Срочно (2-3 недели)': 'Срочный MVP (2–3 недели)',
  'Срочный запуск / MVP (2-3 недели)': 'Срочный MVP (2–3 недели)',
  '1-1.5 месяца': '1–1.5 месяца',
  'Оптимальный цикл (1-1.5 месяца)': '1–1.5 месяца',
  '2-3 месяца+': '2–3 месяца',
  'Средний проект (2-3 месяца)': '2–3 месяца',
  'Крупная система (3-6 месяцев, релиз этапами)': '3–6 месяцев (этапами)',
  'Гибкие сроки, в приоритете качество проработки': 'Гибкие сроки',
  '150-350 тыс. ₽': '150–350 тыс. ₽',
  '350-700 тыс. ₽': '350–700 тыс. ₽',
  '700 тыс. ₽+': '700 тыс. – 1.5 млн ₽',
  'От 700 тыс. до 1.5 млн ₽': '700 тыс. – 1.5 млн ₽',
  'Нужна оценка': 'Нужна оценка по этапам',
  'Нужна детальная оценка по этапам': 'Нужна оценка по этапам',

  // Legacy EN Express Brief strings -> Canonical EN Schema strings
  'Full-cycle product': 'Full-cycle product (Web + Mobile + API)',
  'Design system / WebGL': 'Design system / 3D WebGL',
  'Design system / 3D WebGL showcase': 'Design system / 3D WebGL',
  'Urgent (2-3 weeks)': 'Urgent MVP (2–3 weeks)',
  'Urgent MVP (2-3 weeks)': 'Urgent MVP (2–3 weeks)',
  '1-1.5 months': '1–1.5 months',
  'Standard release (1-1.5 months)': '1–1.5 months',
  '2-3 months+': '2–3 months',
  'Mid-scale platform (2-3 months)': '2–3 months',
  'Large product (3-6 months, phased milestones)': '3–6 months (phased)',
  'Flexible, quality & craft come first': 'Flexible timeline',
  '$1.5k-$3k': '$1.5k–$3k',
  '$3k-$6k': '$3k–$6k',
  '$6k-$12k': '$6k–$12k',
  '$12k-$25k': '$12k–$25k',
  '$12k+': '$12k–$25k',
  'Need estimate': 'Need milestone estimate',
  'Need milestone-based estimate': 'Need milestone estimate',
}

const LEGACY_MULTI_VALUE_MAP: Record<string, string> = {
  'Двуязычный (RU + EN)': 'Двуязычный (2 языка)',
  'Bilingual (EN + RU)': 'Bilingual (2 locales)',
}

function normalizeBriefValues(values: FullBriefValues): FullBriefValues {
  const next: FullBriefValues = { ...values }
  const singleKeys: Array<'type' | 'timeline' | 'budget'> = ['type', 'timeline', 'budget']
  singleKeys.forEach((key) => {
    const mapped = LEGACY_SINGLE_VALUE_MAP[next[key]]
    if (mapped) next[key] = mapped
  })
  if (next.languages.length > 0) {
    next.languages = Array.from(
      new Set(next.languages.map((item) => LEGACY_MULTI_VALUE_MAP[item] ?? item)),
    )
  }
  return next
}

export function loadSavedBriefValues(): FullBriefValues {
  const base = createEmptyBriefValues()
  if (typeof window === 'undefined') return base
  try {
    const raw = window.localStorage.getItem(BRIEF_STORAGE_KEY)
    if (!raw) return base
    const parsed = JSON.parse(raw) as Partial<FullBriefValues>
    if (!parsed || typeof parsed !== 'object') return base
    const merged: FullBriefValues = { ...base }
    ;(Object.keys(base) as Array<keyof FullBriefValues>).forEach((k) => {
      const val = parsed[k]
      if (Array.isArray(base[k])) {
        if (Array.isArray(val)) {
          ;(merged[k] as string[]) = val.filter((x): x is string => typeof x === 'string')
        }
      } else if (typeof val === 'string') {
        ;(merged[k] as string) = val
      }
    })
    return normalizeBriefValues(merged)
  } catch {
    return base
  }
}

export function saveBriefValues(values: FullBriefValues): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(BRIEF_STORAGE_KEY, JSON.stringify(values))
  } catch {
    // Ignore storage quota errors
  }
}

export function getSectionCompletionFlags(v: FullBriefValues): boolean[] {
  return [
    // 01 Contacts
    Boolean(v.name.trim() || v.contact.trim() || v.company.trim() || v.email.trim()),
    // 02 Business
    Boolean(
      v.launchReason.length ||
        v.monetizationModel.length ||
        v.businessGoals.trim() ||
        v.uspAndOffer.trim() ||
        v.competitors.trim(),
    ),
    // 03 Audience
    Boolean(
      v.audienceSegments.trim() ||
        v.geography.length ||
        v.languages.length ||
        v.devicePriority.trim() ||
        v.primaryConversionAction.length ||
        v.userRoles.length ||
        v.keyUserScenarios.trim(),
    ),
    // 04 Architecture & Modules
    Boolean(
      v.type.trim() ||
        v.stage.trim() ||
        v.ExistingAssets.length ||
        v.screenScale.trim() ||
        v.modules.length ||
        v.sitemapDetails.trim(),
    ),
    // 05 Design & 3D
    Boolean(
      v.brandIdentityState.trim() ||
        v.visualTheme.trim() ||
        v.motionAnd3dLevel.trim() ||
        v.designMood.length ||
        v.designReferences.trim() ||
        v.designAntiReferences.trim(),
    ),
    // 06 Mobile
    Boolean(v.mobilePlatforms.trim() || v.nativeCapabilities.length || v.storePublishing.trim()),
    // 07 Backend & Integrations
    Boolean(
      v.backendArchitecture.trim() ||
        v.cmsPreference.trim() ||
        v.paymentSystems.length ||
        v.externalIntegrations.length ||
        v.securityAndLoad.length ||
        v.integrationNotes.trim(),
    ),
    // 08 Content, SEO & Infra
    Boolean(
      v.contentReadiness.length ||
        v.seoAndMarketing.length ||
        v.analyticsTools.length ||
        v.hostingAndDeployment.trim(),
    ),
    // 09 Timeline, Budget & Legal
    Boolean(
      v.timeline.trim() || v.targetLaunchDate.trim() || v.budget.trim() || v.terms.length,
    ),
    // 10 Summary & Materials
    Boolean(v.message.trim() || v.additionalNotes.trim() || v.materialsLinks.trim()),
  ]
}

export function computeBriefReadiness(v: FullBriefValues): {
  expressSignal: number
  fullPercent: number
  completedSections: number
} {
  // Express signal (reaches 100% when core express fields + direction/budget are filled, boosted by extended sections)
  let express = 0
  if (v.type.trim()) express += 0.18
  if (v.budget.trim() || v.timeline.trim()) express += 0.14
  if (v.name.trim()) express += 0.22
  if (v.contact.trim()) express += 0.22
  if (v.message.trim() || v.businessGoals.trim() || v.sitemapDetails.trim()) express += 0.24

  const flags = getSectionCompletionFlags(v)
  const completedSections = flags.filter(Boolean).length
  const fullPercent = Math.min(100, Math.round((completedSections / 10) * 100))

  // Blend so filling extended modal sections also elevates the 3D stage signal smoothly
  const signal = Math.min(1, Math.max(express, completedSections * 0.12))
  return {
    expressSignal: signal,
    fullPercent,
    completedSections,
  }
}

const BRIEF_SCHEMAS: Record<SupportedBriefLocale, BriefSchema> = {
  ru: {
    modalWindowCode: 'brief / full-engineering-specification.spec',
    modalTitle: 'Полный технический бриф на разработку',
    modalSubtitle:
      'Детальная анкета из 10 профильных блоков для точной архитектурной оценки, расчёта этапов, команды/стека и подготовки коммерческого предложения. Можно заполнять только релевантные разделы.',
    draftSavedBadge: 'Черновик автосохранён',
    resetBtn: 'Очистить поля',
    closeBtn: 'Закрыть',
    downloadPdfBtn: 'Скачать полный бриф в PDF',
    downloadBlankHint: 'Пустые поля экспортируются как аккуратная анкета-опросник A4',
    sendTelegramBtn: 'Скопировать полный бриф и открыть Telegram',
    sendEmailBtn: 'Скопировать бриф и отправить Email',
    sendTelegramSecondaryBtn: 'Открыть Telegram',
    copyTextBtn: 'Скопировать текст',

    sectionsNav: [
      { num: '01', short: 'Заказчик и ЛПР', title: 'КОНТАКТНЫЕ ДАННЫЕ, КОМПАНИЯ И ЛПР' },
      { num: '02', short: 'Бизнес и KPI', title: 'БИЗНЕС-КОНТЕКСТ, ЦЕЛИ ПРОЕКТА И KPI' },
      { num: '03', short: 'Аудитория и роли', title: 'ЦЕЛЕВАЯ АУДИТОРИЯ, УСТРОЙСТВА И СЦЕНАРИИ' },
      { num: '04', short: 'Структура и модули', title: 'ТИП ПРОДУКТА, СТРУКТУРА И ФУНКЦИОНАЛ' },
      { num: '05', short: 'Дизайн, UX/UI и 3D', title: 'ВИЗУАЛЬНАЯ СИСТЕМА, UX/UI, 3D И АНИМАЦИЯ' },
      { num: '06', short: 'Mobile / Flutter', title: 'МОБИЛЬНАЯ И КРОССПЛАТФОРМЕННАЯ РАЗРАБОТКА' },
      { num: '07', short: 'Backend и API', title: 'BACKEND, БАЗА ДАННЫХ, ОПЛАТЫ И ИНТЕГРАЦИИ' },
      { num: '08', short: 'Контент, SEO и хостинг', title: 'КОНТЕНТ, ТЕХНИЧЕСКОЕ SEO, АНАЛИТИКА И ДЕПЛОЙ' },
      { num: '09', short: 'Сроки, бюджет и договор', title: 'СРОКИ РЕЛИЗА, БЮДЖЕТ И ЮРИДИЧЕСКИЙ КОНТУР' },
      { num: '10', short: 'Резюме и материалы', title: 'РЕЗЮМЕ ПРОЕКТА, МАТЕРИАЛЫ И ОСОБЫЕ ВВОДНЫЕ' },
    ],

    industries: [
      'IT / SaaS / AI-сервис',
      'E-commerce / Ритейл',
      'Финтех / Инвестиции',
      'Недвижимость / Девелопмент / Архитектура',
      'Производство / Промышленность / B2B',
      'Медицина / EdTech / Услуги',
      'Медиа / Креативная индустрия / Бренд',
      'Стартап (новый продукт)',
    ],
    channels: [
      'Telegram (приоритет)',
      'Telegram + созвон (Zoom / Google Meet)',
      'Email + Telegram',
      'WhatsApp / Телефон',
    ],
    decisionMakers: [
      'Принимаю решение лично (основатель / CEO)',
      'Совместно с партнёром / советом директоров',
      'Product Owner / Руководитель направления',
      'Отдел маркетинга / рабочая группа (нужно КП для защиты)',
    ],

    launchReasons: [
      'Запуск нового продукта / бизнеса с нуля',
      'Текущий сайт или приложение устарели визуально и технически',
      'Низкая конверсия и потери заявок на текущем ресурсе',
      'Масштабирование: нужны новые модули, ЛК или автоматизация',
      'Выход на новый рынок / международная экспансия',
      'Усиление имиджа бренда и отстройка от конкурентов',
      'Подготовка продукта к инвест-раунду или крупному релизу',
    ],
    monetizationModels: [
      'Генерация B2B / B2C заявок и лидов (LeadGen)',
      'Прямые онлайн-продажи товаров или услуг (E-commerce)',
      'Подписочная модель (SaaS / рекуррентные платежи)',
      'Онлайн-бронирование слотов / запись на услуги',
      'Имиджевая презентация портфолио и экспертизы',
      'Внутренняя автоматизация / личный кабинет клиентов',
    ],

    geographies: [
      'Россия',
      'СНГ',
      'Европа / США / Global',
      'MENA / Азия',
      'Локальный регион (СПб / Мск)',
    ],
    languageOptions: [
      'Русский (RU)',
      'Английский (EN)',
      'Немецкий (DE)',
      'Китайский (ZH)',
      'Двуязычный (2 языка)',
      '3+ языка (мультиязычность)',
    ],
    devicePriorities: [
      'Mobile-first (70%+ трафика со смартфонов)',
      'Паритет Desktop и Mobile (50 / 50)',
      'Desktop-приоритет (сложные B2B-интерфейсы и кабинеты)',
      'Все экраны: Mobile + Tablet + Desktop 4K',
    ],
    conversionActions: [
      'Оставить заявку / заполнить бриф',
      'Перейти в Telegram-чат / бот',
      'Оформить заказ и оплатить онлайн',
      'Зарегистрироваться в сервисе / ЛК',
      'Рассчитать стоимость в калькуляторе',
      'Записаться на консультацию / слот',
      'Скачать приложение / презентацию / прайс',
    ],
    userRoleOptions: [
      'Гость (без авторизации)',
      'Зарегистрированный клиент / покупатель',
      'Корпоративный клиент / B2B-партнёр',
      'Менеджер / оператор обработки заявок',
      'Редактор контента / маркетолог',
      'Администратор с полным доступом',
    ],

    typePresets: [
      'Имиджевый сайт / Лендинг',
      'Многостраничная платформа',
      'Мобильное приложение (Flutter)',
      'Продукт под ключ (Web + Mobile + API)',
      'Веб-приложение / SaaS / Кабинет',
      'Интернет-магазин / Каталог',
      'Дизайн-система / 3D WebGL',
    ],
    stagePresets: [
      'Запуск с нуля (есть идея)',
      'Есть черновая структура / наброски',
      'Готово ТЗ или интерактивный прототип',
      'Готов дизайн-макет в Figma',
      'Редизайн / развитие действующего продукта',
    ],
    existingAssetsOptions: [
      'Логотип и базовые цвета',
      'Полноценный брендбук / гайдлайн',
      'Текстовое ТЗ / описание процессов',
      'Прототипы экранов (Wireframes)',
      'Дизайн-макеты в Figma',
      'Готовый фото- и видеоконтент',
      'Действующий сайт / старая БД для миграции',
      'Готовый Backend / API документация (Swagger)',
    ],
    screenScales: [
      'Компактный (1-5 страниц / экранов)',
      'Средний (6-15 уникальных экранов)',
      'Крупный (16-35 экранов и состояний)',
      'Масштабная система (35-60+ экранов)',
      'Нужно определить на этапе проектирования',
    ],
    modulePresets: [
      'UX/UI проектирование и дизайн-система',
      '3D-сцены / WebGL / кастомные GLSL-шейдеры',
      'Адаптивная вёрстка 60 FPS (320px-4K)',
      'Каталог с умными фильтрами и поиском',
      'Калькулятор стоимости / интерактивный конфигуратор',
      'Корзина, промокоды и онлайн-оплата',
      'Онлайн-запись / календарь слотов',
      'Личный кабинет пользователя и история операций',
      'Авторизация (Email, телефон/SMS, Telegram, OAuth)',
      'Блог / журнал / медиа-архив с рубриками',
      'Интерактивные карты, гео-точки и маршруты',
      'Чат / уведомления в реальном времени (WebSocket)',
      'Панель администратора / управление контентом (CMS)',
      'Генерация PDF-документов, счетов или отчётов',
      'Мультиязычная маршрутизация (RU / EN / DE / ZH)',
    ],

    brandStates: [
      'Есть строгий брендбук, следуем ему',
      'Есть логотип, но стиль нужно освежить и развить',
      'Фирменного стиля нет, создаём визуальную систему с нуля',
      'Полное переосмысление визуального позиционирования',
    ],
    visualThemes: [
      'Тёмная премиальная (Space Black / технологичная)',
      'Светлая минималистичная (чистый воздух / Editorial)',
      'Контрастная комбинированная (тёмные и светлые блоки)',
      'Две темы с переключателем (Dark + Light Mode)',
      'На усмотрение арт-директора под задачу ниши',
    ],
    motionLevels: [
      'Лаконичные и быстрые микроанимации интерфейса (60 FPS)',
      'Кинематографичная скролл-подача уровня Apple Keynote',
      'Интерактивный 3D-мир / шейдерная графика на WebGL',
      'Функциональный продуктовый UI с акцентом на скорость',
    ],
    designMoods: [
      'Премиальный и статусный',
      'Инженерный и высокотехнологичный',
      'Минималистичный швейцарский стиль',
      'Смелый авангардный арт-дирекшн',
      'Тёплый, дружелюбный и понятный',
      'Строгий корпоративный / финтех',
    ],

    mobilePlatformOptions: [
      'Мобильное приложение не требуется (только адаптивный Web)',
      'iOS + Android на единой кодовой базе Flutter',
      'iOS + Android + Desktop (macOS / Windows) на Flutter',
      'PWA (устанавливаемое веб-приложение)',
      'Пока только Web, но заложить API под будущее приложение',
    ],
    nativeCapabilityOptions: [
      'Push-уведомления (APNs / Firebase)',
      'Биометрия (Face ID / Touch ID)',
      'Камера, сканер QR/штрихкодов, медиагалерея',
      'Офлайн-режим и локальное кэширование БД',
      'Геолокация, фоновый трекинг и карты',
      'Фоновое аудио / кастомный медиаплеер',
      'Нативные модули на Swift / Kotlin (FFI / Platform Channels)',
      'Apple Pay / Google Pay / СБП / In-App покупки',
      'Bluetooth / BLE / подключение внешних устройств',
    ],
    storePublishingOptions: [
      'Публикация под ключ в App Store и Google Play',
      'Аккаунты разработчика Apple / Google уже оформлены',
      'Нужна консультация и помощь с регистрацией аккаунтов',
      'Корпоративное распространение (TestFlight / внутренний APK)',
      'Не применимо',
    ],

    backendOptions: [
      'Лёгкий контур: статика + заявки в Telegram / Email / CRM',
      'Управляемый сайт с удобной CMS для контента и каталога',
      'Кастомный высокопроизводительный Backend на Go + PostgreSQL',
      'Интеграция с уже готовым Backend / API нашей команды',
      'Real-time архитектура (Go + WebSocket + очереди + кэш Redis)',
      'Нужна рекомендация оптимальной архитектуры после разбора',
    ],
    cmsOptions: [
      'Админ-панель не нужна (редкие правки через код)',
      'Headless CMS (Strapi / Directus / Payload / Sanity)',
      'Кастомная админ-панель под бизнес-процессы компании',
      'Управление через Notion / Google Таблицы / Telegram-бота',
      'Подберём оптимальный вариант вместе',
    ],
    paymentOptions: [
      'Оплата не требуется',
      'Т-Банк / Сбер / Альфа / ЮKassa / CloudPayments (РФ)',
      'СБП (Система быстрых платежей / QR)',
      'Stripe / PayPal / международный эквайринг',
      'Выставление PDF-счетов для юрлиц и ИП',
      'Рекуррентные списания / подписки',
    ],
    integrationOptions: [
      'Telegram Bot API / уведомления / Mini App',
      'amoCRM / Bitrix24 / RetailCRM',
      '1С / МойСклад / ERP-синхронизация товаров и остатков',
      'Службы доставки (СДЭК, Boxberry, Яндекс Доставка)',
      'Email-шлюзы (SMTP, UniSender, SendGrid)',
      'SMS / звонок-авторизация / Telegram Gateway',
      'Картографические сервисы (Яндекс Карты, Mapbox, 2ГИС)',
      'Внешние AI / LLM API или парсеры данных',
    ],
    securityOptions: [
      'Стандартная защита (HTTPS, валидация, защита от спама)',
      'Соответствие 152-ФЗ (хранение ПДн на серверах в РФ)',
      'Соответствие GDPR / международным требованиям',
      'Ролевое разграничение прав и журнал действий (Audit Log)',
      'Высокая нагрузка / защита от DDoS / CDN',
      'Автоматическое резервное копирование БД',
    ],

    contentOptions: [
      'Все тексты уже готовы',
      'Нужна помощь со структурой, смыслами и редактурой текстов',
      'Есть качественные фото / видео / рендеры продукта',
      'Нужно создание 3D-графики, иллюстраций или генерация медиа',
      'Нужен бережный перенос контента со старого сайта',
    ],
    seoOptions: [
      'Базовое техническое SEO (метатеги, Sitemap, OpenGraph, микроразметка)',
      'Проектирование структуры под широкое SEO-ядро',
      'Карта 301-редиректов при переезде со старого сайта (без потери позиций)',
      'Зелёная зона Google PageSpeed / Core Web Vitals (90+)',
      'SSR / пререндеринг для идеальной индексации поисковиками',
    ],
    analyticsOptions: [
      'Яндекс.Метрика + Вебвизор + настройка целей',
      'Google Analytics 4 + Google Tag Manager',
      'Электронная коммерция (E-commerce события)',
      'Сквозная аналитика / UTM-метки в CRM и Telegram',
      'Мобильная аналитика (AppMetrica / Firebase / Crashlytics)',
    ],
    hostingOptions: [
      'Уже есть свой домен и сервер / хостинг',
      'Нужен подбор, настройка VPS / облака и выпуск SSL под ключ',
      'Настройка CI/CD автодеплоя из Git-репозитория',
      'Развёртывание во внутреннем контуре / облаке компании (Yandex Cloud, Selectel, AWS)',
    ],

    timelinePresets: [
      'Срочный MVP (2–3 недели)',
      '1–1.5 месяца',
      '2–3 месяца',
      '3–6 месяцев (этапами)',
      'Гибкие сроки',
    ],
    budgetPresets: [
      'До 150 тыс. ₽',
      '150–350 тыс. ₽',
      '350–700 тыс. ₽',
      '700 тыс. – 1.5 млн ₽',
      '1.5 млн ₽+',
      'Нужна оценка по этапам',
    ],
    termPresets: [
      'Поэтапная оплата (аванс + расчёт по спринтам/этапам)',
      'Официальный договор и закрывающие документы (ИП / ЭДО)',
      'Подписание NDA до передачи внутренних материалов',
      'Полная передача 100% исходного кода и доступов к репозиторию',
      'Гарантийное сопровождение и развитие после запуска',
    ],
  },

  en: {
    modalWindowCode: 'brief / full-engineering-specification.spec',
    modalTitle: 'Full Engineering & Product Brief',
    modalSubtitle:
      'Comprehensive 10-section technical intake specification for accurate architectural scoping, milestone breakdown, stack selection, and formal proposal. Fill in only the sections relevant to your product.',
    draftSavedBadge: 'Draft auto-saved',
    resetBtn: 'Reset fields',
    closeBtn: 'Close',
    downloadPdfBtn: 'Download Full PDF Brief',
    downloadBlankHint: 'Unfilled sections export cleanly as a printable A4 questionnaire',
    sendTelegramBtn: 'Copy full brief & open Telegram',
    sendEmailBtn: 'Copy full brief & send Email',
    sendTelegramSecondaryBtn: 'Open Telegram',
    copyTextBtn: 'Copy text',

    sectionsNav: [
      { num: '01', short: 'Client & Stakeholders', title: 'CLIENT DETAILS, COMPANY & STAKEHOLDERS' },
      { num: '02', short: 'Business & KPIs', title: 'BUSINESS CONTEXT, GOALS & SUCCESS METRICS' },
      { num: '03', short: 'Audience & Flows', title: 'TARGET AUDIENCE, DEVICES & USER JOURNEYS' },
      { num: '04', short: 'Scope & Modules', title: 'PRODUCT TYPE, SITEMAP & FUNCTIONAL MODULES' },
      { num: '05', short: 'Design, UX/UI & 3D', title: 'VISUAL SYSTEM, UX/UI, WEBGL & MOTION' },
      { num: '06', short: 'Mobile / Flutter', title: 'MOBILE & CROSS-PLATFORM ENGINEERING' },
      { num: '07', short: 'Backend & APIs', title: 'BACKEND ARCHITECTURE, PAYMENTS & INTEGRATIONS' },
      { num: '08', short: 'Content, SEO & Infra', title: 'CONTENT, TECHNICAL SEO, ANALYTICS & DEPLOYMENT' },
      { num: '09', short: 'Timeline, Budget & Legal', title: 'TIMELINE, BUDGET RANGE & LEGAL WORKFLOW' },
      { num: '10', short: 'Summary & Assets', title: 'EXECUTIVE SUMMARY, LINKS & SPECIAL NOTES' },
    ],

    industries: [
      'IT / SaaS / AI Product',
      'E-commerce / Retail',
      'Fintech / Web3 / Finance',
      'Real Estate / Architecture',
      'Industrial / Manufacturing / B2B',
      'Healthcare / EdTech / Services',
      'Media / Creative Studio / Brand',
      'Early-Stage Startup',
    ],
    channels: [
      'Telegram (Primary)',
      'Telegram + Video Call (Meet / Zoom)',
      'Email + Telegram',
      'WhatsApp / Phone',
    ],
    decisionMakers: [
      'Direct decision-maker (Founder / CEO)',
      'Co-founders / Executive partners',
      'Product Lead / CTO / Engineering Manager',
      'Marketing / Product team (proposal needed for internal sign-off)',
    ],

    launchReasons: [
      'Launching a brand-new product or company from scratch',
      'Legacy website or app feels visually and technically outdated',
      'Improving conversion rates and lead qualification',
      'Scaling product with user accounts, automation, or new modules',
      'International expansion / new market entry',
      'Elevating brand positioning above competitors',
      'Preparing flagship release or investor fundraising showcase',
    ],
    monetizationModels: [
      'B2B / B2C Lead Generation & Inquiries',
      'Direct Online Sales (E-commerce / Checkout)',
      'Recurring Subscription (SaaS)',
      'Online Booking / Slot Scheduling',
      'Brand Showcase & Portfolio Authority',
      'Internal Operations / Client Portal',
    ],

    geographies: [
      'Global / Worldwide',
      'North America & Europe',
      'CIS / Eastern Europe',
      'MENA / Asia',
      'Local / Regional',
    ],
    languageOptions: [
      'English (EN)',
      'German (DE)',
      'Chinese (ZH)',
      'Russian (RU)',
      'Bilingual (2 locales)',
      'Multi-language (3+ locales)',
    ],
    devicePriorities: [
      'Mobile-first (70%+ smartphone traffic)',
      'Balanced Desktop & Mobile (50 / 50)',
      'Desktop-primary (complex B2B workflows & dashboards)',
      'All viewports: Mobile + Tablet + 4K Desktop',
    ],
    conversionActions: [
      'Submit project inquiry / brief form',
      'Start direct Telegram / messenger dialogue',
      'Complete online purchase & payment',
      'Sign up / create user account',
      'Use interactive price calculator / configurator',
      'Book a call or calendar slot',
      'Download app / deck / specification',
    ],
    userRoleOptions: [
      'Guest visitor',
      'Registered customer / member',
      'B2B partner / organization account',
      'Sales manager / support operator',
      'Content editor / marketing team',
      'Super-administrator',
    ],

    typePresets: [
      'Brand website / Landing',
      'Multi-page web platform',
      'Mobile app (Flutter)',
      'Full-cycle product (Web + Mobile + API)',
      'Web app / SaaS / Client portal',
      'E-commerce / Digital catalog',
      'Design system / 3D WebGL',
    ],
    stagePresets: [
      'New product (idea stage)',
      'Rough sitemap / notes ready',
      'Wireframes or written spec ready',
      'Figma UI design ready',
      'Redesign / scaling live product',
    ],
    existingAssetsOptions: [
      'Logo & core brand colors',
      'Complete brandbook / style guide',
      'Written functional specification',
      'UX wireframes / user flows',
      'High-fidelity Figma designs',
      'Production photo / video assets',
      'Live legacy website / database to migrate',
      'Existing Backend / OpenAPI documentation',
    ],
    screenScales: [
      'Compact (1-5 pages / screens)',
      'Medium (6-15 unique templates)',
      'Large (16-35 screens & states)',
      'Enterprise ecosystem (35-60+ screens)',
      'To be scoped during discovery',
    ],
    modulePresets: [
      'UX/UI Architecture & Design System',
      '3D Scenes / WebGL / Custom GLSL Shaders',
      '60 FPS Responsive Frontend (320px-4K)',
      'Catalog with Smart Filtering & Search',
      'Interactive Cost Calculator / Configurator',
      'Cart, Promo Codes & Online Checkout',
      'Appointment / Calendar Booking',
      'Client Dashboard & Order History',
      'Authentication (Email, Phone/OTP, Telegram, OAuth)',
      'Editorial Blog / Knowledge Hub',
      'Interactive Maps & Geolocation',
      'Realtime Chat & Notifications (WebSocket)',
      'Admin Panel / Headless CMS',
      'Automated PDF Generation & Reporting',
      'Multi-language Routing (EN / DE / ZH / RU)',
    ],

    brandStates: [
      'Strict brand guidelines ready, follow closely',
      'Logo exists, visual language needs evolution',
      'No branding yet, craft visual identity from scratch',
      'Complete visual rebranding',
    ],
    visualThemes: [
      'Dark flagship aesthetic (Space Black / precision tech)',
      'Clean light editorial minimalism',
      'High-contrast mixed dark & light sections',
      'Dual theme with Dark / Light switcher',
      'Open to art-direction recommendation',
    ],
    motionLevels: [
      'Crisp, subtle 60 FPS UI micro-interactions',
      'Apple Keynote-grade scroll choreography',
      'Bespoke 3D WebGL world & custom shaders',
      'Speed-focused functional product interface',
    ],
    designMoods: [
      'Premium & architectural',
      'Engineering-driven & futuristic',
      'Swiss editorial minimalism',
      'Bold Awwwards-level art direction',
      'Warm, approachable & human',
      'Clean enterprise / fintech clarity',
    ],

    mobilePlatformOptions: [
      'No mobile app needed (responsive Web only)',
      'iOS + Android via single Flutter codebase',
      'iOS + Android + Desktop (macOS / Windows) via Flutter',
      'Installable PWA',
      'Web first, but design API ready for future mobile app',
    ],
    nativeCapabilityOptions: [
      'Push notifications (APNs / FCM)',
      'Biometric auth (Face ID / Touch ID)',
      'Camera, QR scanner & media processing',
      'Offline-first mode & local database sync',
      'Geolocation, maps & background tracking',
      'Background audio / custom media engine',
      'Native Swift / Kotlin plugins (FFI / Channels)',
      'Apple Pay / Google Pay / In-App Purchases',
      'Bluetooth / BLE hardware connectivity',
    ],
    storePublishingOptions: [
      'End-to-end App Store & Google Play submission',
      'Apple / Google developer accounts already active',
      'Need guidance setting up developer accounts',
      'Internal distribution (TestFlight / Enterprise APK)',
      'Not applicable',
    ],

    backendOptions: [
      'Lightweight: static frontend + Telegram / Email / CRM webhooks',
      'Content-driven platform with Headless CMS',
      'Custom high-performance Go + PostgreSQL backend',
      'Frontend integration with our existing REST / GraphQL API',
      'Realtime distributed backend (Go + WebSocket + Redis)',
      'Recommend optimal architecture after review',
    ],
    cmsOptions: [
      'No CMS needed (code-managed updates)',
      'Headless CMS (Strapi / Directus / Payload / Sanity)',
      'Custom-built admin workspace tailored to workflows',
      'Lightweight sync via Notion / Sheets / Telegram bot',
      'Open to recommendation',
    ],
    paymentOptions: [
      'No online payments needed',
      'Stripe / PayPal / International cards',
      'Regional acquiring (T-Bank / YooKassa / CloudPayments / SBP)',
      'Automated B2B PDF invoicing',
      'Recurring SaaS subscriptions',
    ],
    integrationOptions: [
      'Telegram Bot API / Notifications / Mini App',
      'CRM (HubSpot, Pipedrive, amoCRM, Bitrix24)',
      'ERP / Inventory & warehouse sync',
      'Shipping & logistics providers',
      'Transactional Email (SendGrid, Resend, SMTP)',
      'SMS / OTP / Telegram Gateway auth',
      'Maps (Mapbox, Google Maps, Yandex)',
      'AI / LLM APIs & data pipelines',
    ],
    securityOptions: [
      'Standard production security (TLS, validation, rate-limiting)',
      'GDPR / regional data residency compliance',
      'Role-based access control (RBAC) & audit logs',
      'High-concurrency / DDoS mitigation / CDN',
      'Automated database backups & disaster recovery',
    ],

    contentOptions: [
      'Copywriting is finalized',
      'Need help structuring & editing product copy',
      'High-res photography / video / renders ready',
      'Need bespoke 3D visuals, diagrams, or motion assets',
      'Migrate existing content from legacy site',
    ],
    seoOptions: [
      'Core technical SEO (meta, Sitemap, OpenGraph, Schema.org)',
      'Deep semantic architecture for organic search growth',
      '301 redirect map from legacy URLs (preserve rankings)',
      '90+ Core Web Vitals & instant load optimization',
      'SSR / Pre-rendering for search crawlers',
    ],
    analyticsOptions: [
      'Google Analytics 4 + Tag Manager',
      'Yandex Metrica + conversion goals',
      'E-commerce funnel & event tracking',
      'End-to-end UTM attribution into CRM / Telegram',
      'Mobile analytics & Crashlytics',
    ],
    hostingOptions: [
      'Domain & cloud server already provisioned',
      'Need turnkey cloud / VPS setup & SSL configuration',
      'Automated Git CI/CD staging & production pipelines',
      'Deploy inside company cloud (AWS, GCP, Hetzner, DigitalOcean)',
    ],

    timelinePresets: [
      'Urgent MVP (2–3 weeks)',
      '1–1.5 months',
      '2–3 months',
      '3–6 months (phased)',
      'Flexible timeline',
    ],
    budgetPresets: [
      '$1.5k–$3k',
      '$3k–$6k',
      '$6k–$12k',
      '$12k–$25k',
      '$25k+',
      'Need milestone estimate',
    ],
    termPresets: [
      'Milestone-based payments per sprint / stage',
      'Formal contract & invoices',
      'Mutual NDA prior to sharing internal docs',
      '100% IP, source code & Git repository transfer',
      'Post-launch SLA & ongoing feature evolution',
    ],
  },

  de: {
    modalWindowCode: 'brief / full-engineering-specification.spec',
    modalTitle: 'Vollständiges technisches Projektbriefing',
    modalSubtitle:
      'Umfassende 10-teilige Anforderungsspezifikation für präzise Systemarchitektur, Meilensteinplanung, Tech-Stack-Auswahl und ein verbindliches Angebot. Füllen Sie gerne nur die für Ihr Vorhaben relevanten Abschnitte aus.',
    draftSavedBadge: 'Entwurf automatisch gespeichert',
    resetBtn: 'Felder zurücksetzen',
    closeBtn: 'Schließen',
    downloadPdfBtn: 'Vollständiges PDF-Briefing herunterladen',
    downloadBlankHint: 'Offene Abschnitte werden sauber als druckbarer A4-Fragebogen exportiert',
    sendTelegramBtn: 'Brief kopieren & Telegram öffnen',
    sendEmailBtn: 'Brief kopieren & E-Mail senden',
    sendTelegramSecondaryBtn: 'Via Telegram öffnen',
    copyTextBtn: 'Text kopieren',

    sectionsNav: [
      { num: '01', short: 'Auftraggeber & Entscheider', title: 'KONTAKTDATEN, UNTERNEHMEN & STAKEHOLDER' },
      { num: '02', short: 'Business & KPIs', title: 'GESCHÄFTSKONTEXT, PROJEKTZIELE & KPIS' },
      { num: '03', short: 'Zielgruppe & Flows', title: 'ZIELGRUPPE, ENDGERÄTE & USER JOURNEYS' },
      { num: '04', short: 'Umfang & Module', title: 'PRODUKTTYP, SITEMAP & FUNKTIONSMODULE' },
      { num: '05', short: 'Design, UX/UI & 3D', title: 'VISUELLES SYSTEM, UX/UI, WEBGL & MOTION' },
      { num: '06', short: 'Mobile / Flutter', title: 'MOBILE & CROSS-PLATFORM-ENTWICKLUNG' },
      { num: '07', short: 'Backend & APIs', title: 'BACKEND-ARCHITEKTUR, ZAHLUNGEN & INTEGRATIONEN' },
      { num: '08', short: 'Content, SEO & Hosting', title: 'INHALTE, TECHNISCHES SEO, ANALYTICS & DEPLOYMENT' },
      { num: '09', short: 'Zeitplan, Budget & Recht', title: 'ZEITRAHMEN, BUDGETKORRIDOR & VERTRAGSRAHMEN' },
      { num: '10', short: 'Zusammenfassung & Links', title: 'MANAGEMENT-SUMMARY, UNTERLAGEN & HINWEISE' },
    ],

    industries: [
      'IT / SaaS / KI-Produkt',
      'E-Commerce / Handel',
      'Fintech / Web3 / Finanzwesen',
      'Immobilien / Architektur / Bauwesen',
      'Industrie / Maschinenbau / B2B',
      'MedTech / EdTech / Dienstleistungen',
      'Medien / Kreativstudio / Marke',
      'Early-Stage-Startup',
    ],
    channels: [
      'Telegram (Priorität)',
      'Telegram + Video-Call (Meet / Zoom)',
      'E-Mail + Telegram',
      'WhatsApp / Telefon',
    ],
    decisionMakers: [
      'Direkte Entscheidungsbefugnis (Gründer / Geschäftsführung)',
      'Mitgründer / Geschäftsleitung gemeinsam',
      'Product Lead / CTO / Engineering-Leitung',
      'Marketing- / Produktteam (Angebot zur internen Freigabe benötigt)',
    ],

    launchReasons: [
      'Neuentwicklung eines Produkts oder Unternehmens von Grund auf',
      'Bestehende Website oder App ist optisch und technisch veraltet',
      'Steigerung der Conversion-Rate und Lead-Qualifizierung',
      'Skalierung durch Kundenportal, Automatisierung oder neue Module',
      'Internationale Expansion / Eintritt in neue Märkte',
      'Schärfung der Markenpositionierung gegenüber dem Wettbewerb',
      'Vorbereitung eines Flagship-Releases oder einer Finanzierungsrunde',
    ],
    monetizationModels: [
      'B2B- / B2C-Leadgenerierung & Projektanfragen',
      'Direkter Online-Vertrieb (E-Commerce / Checkout)',
      'Wiederkehrendes Abo-Modell (SaaS / Subscription)',
      'Online-Terminbuchung / Slot-Reservierung',
      'Markenpräsentation & Portfolio-Autorität',
      'Interne Prozessautomatisierung / Kundenportal',
    ],

    geographies: [
      'DACH-Region (Deutschland, Österreich, Schweiz)',
      'Europa & Nordamerika',
      'Global / Weltweit',
      'Asien-Pazifik & MENA',
      'Osteuropa / GUS',
    ],
    languageOptions: [
      'Deutsch (DE)',
      'Englisch (EN)',
      'Chinesisch (ZH)',
      'Russisch (RU)',
      'Zweisprachig (2 Sprachen)',
      'Mehrsprachig (3+ Sprachen)',
    ],
    devicePriorities: [
      'Mobile-First (über 70 % Smartphone-Traffic)',
      'Ausgewogen Desktop & Mobile (50 / 50)',
      'Desktop-Fokus (komplexe B2B-Workflows & Dashboards)',
      'Alle Viewports: Mobile + Tablet + 4K-Desktop',
    ],
    conversionActions: [
      'Projektanfrage / Briefing-Formular absenden',
      'Direkten Chat-Dialog starten (Telegram / Messenger)',
      'Online-Kauf & Bezahlung abschließen',
      'Nutzerkonto registrieren / Onboarding starten',
      'Interaktiven Preisrechner / Konfigurator nutzen',
      'Beratungsgespräch oder Termin buchen',
      'App / Präsentation / Spezifikation herunterladen',
    ],
    userRoleOptions: [
      'Gast-Besucher (ohne Login)',
      'Registrierter Kunde / Mitglied',
      'B2B-Partner / Unternehmenskonto',
      'Vertriebs- / Support-Mitarbeiter',
      'Redakteur / Marketing-Team',
      'Administrator mit Vollzugriff',
    ],

    typePresets: [
      'Marken-Website / Landingpage',
      'Mehrseitige Web-Plattform',
      'Mobile App (Flutter)',
      'Full-Cycle-Produkt (Web + Mobile + API)',
      'Web-App / SaaS / Kundenportal',
      'E-Commerce / Digitaler Katalog',
      'Design-System / 3D WebGL',
    ],
    stagePresets: [
      'Neues Produkt (Ideenphase)',
      'Grobe Sitemap / Notizen vorhanden',
      'Wireframes oder Lastenheft bereit',
      'Figma-UI-Design liegt vor',
      'Relaunch / Skalierung eines Live-Produkts',
    ],
    existingAssetsOptions: [
      'Logo & Markenfarben vorhanden',
      'Vollständiges Brandbook / Styleguide',
      'Schriftliches Lasten- / Pflichtenheft',
      'UX-Wireframes / User Flows',
      'Ausgearbeitete Figma-Designs',
      'Professionelles Foto- & Videomaterial',
      'Bestehende Website / Altdatenbank zur Migration',
      'Vorhandenes Backend / OpenAPI-Dokumentation',
    ],
    screenScales: [
      'Kompakt (1–5 Seiten / Screens)',
      'Mittel (6–15 individuelle Templates)',
      'Umfangreich (16–35 Screens & Zustände)',
      'Enterprise-System (35–60+ Screens)',
      'Wird gemeinsam in der Konzeptionsphase definiert',
    ],
    modulePresets: [
      'UX/UI-Architektur & Design-System',
      '3D-Szenen / WebGL / Eigene GLSL-Shader',
      'Responsives 60-FPS-Frontend (320px–4K)',
      'Produktkatalog mit intelligenter Filterung & Suche',
      'Interaktiver Preisrechner / Produktkonfigurator',
      'Warenkorb, Gutscheincodes & Online-Checkout',
      'Online-Terminbuchung / Kalender-Slots',
      'Kunden-Dashboard & Bestellhistorie',
      'Authentifizierung (E-Mail, SMS/OTP, OAuth, SSO)',
      'Magazin / Blog / Wissensdatenbank',
      'Interaktive Karten & Standortsuche',
      'Echtzeit-Chat & Benachrichtigungen (WebSocket)',
      'Admin-Panel / Headless CMS',
      'Automatisierte PDF-Generierung & Berichte',
      'Mehrsprachiges Routing (DE / EN / ZH / RU)',
    ],

    brandStates: [
      'Verbindlicher Styleguide vorhanden, strikte Umsetzung',
      'Logo vorhanden, visuelle Sprache soll weiterentwickelt werden',
      'Noch kein Branding, Entwicklung des visuellen Systems von Grund auf',
      'Vollständiges visuelles Rebranding',
    ],
    visualThemes: [
      'Dunkle Flagship-Ästhetik (Space Black / Präzisionstechnik)',
      'Heller, reduzierter Editorial-Minimalismus',
      'Kontrastreicher Wechsel aus dunklen und hellen Sektionen',
      'Duales Theme mit Dark- / Light-Mode-Umschalter',
      'Offen für Art-Direction-Empfehlung passend zur Branche',
    ],
    motionLevels: [
      'Präzise, dezente 60-FPS-Mikrointeraktionen',
      'Scroll-Choreografie auf Apple-Keynote-Niveau',
      'Maßgeschneiderte 3D-WebGL-Welt & eigene Shader',
      'Geschwindigkeitsoptimiertes funktionales Produkt-UI',
    ],
    designMoods: [
      'Premium & architektonisch klar',
      'Ingenieursgetrieben & futuristisch',
      'Schweizer Editorial-Minimalismus',
      'Mutige Art Direction auf Awwwards-Niveau',
      'Warm, zugänglich & menschlich',
      'Seriöse Enterprise- / Fintech-Klarheit',
    ],

    mobilePlatformOptions: [
      'Keine Mobile App erforderlich (nur responsives Web)',
      'iOS + Android über gemeinsame Flutter-Codebasis',
      'iOS + Android + Desktop (macOS / Windows) via Flutter',
      'Installierbare Progressive Web App (PWA)',
      'Zunächst Web, aber API direkt für künftige App auslegen',
    ],
    nativeCapabilityOptions: [
      'Push-Mitteilungen (APNs / FCM)',
      'Biometrische Authentifizierung (Face ID / Touch ID)',
      'Kamera, QR-Scanner & Medienverarbeitung',
      'Offline-First-Modus & lokale Datenbanksynchronisation',
      'Geolokalisierung, Karten & Hintergrund-Tracking',
      'Hintergrund-Audio / eigene Media-Engine',
      'Native Swift- / Kotlin-Module (FFI / Platform Channels)',
      'Apple Pay / Google Pay / In-App-Käufe',
      'Bluetooth / BLE-Hardware-Anbindung',
    ],
    storePublishingOptions: [
      'Schlüsselfertige Veröffentlichung im App Store & Google Play',
      'Apple- / Google-Entwicklerkonten bereits aktiv',
      'Unterstützung bei der Einrichtung der Entwicklerkonten gewünscht',
      'Interne Verteilung (TestFlight / Enterprise-APK)',
      'Nicht zutreffend',
    ],

    backendOptions: [
      'Schlankes Setup: statisches Frontend + E-Mail- / Telegram- / CRM-Webhooks',
      'Content-Plattform mit komfortablem Headless CMS',
      'Maßgeschneidertes Hochleistungs-Backend in Go + PostgreSQL',
      'Frontend-Anbindung an bestehende REST- / GraphQL-API Ihres Teams',
      'Verteilte Echtzeit-Architektur (Go + WebSocket + Redis)',
      'Architekturempfehlung nach technischer Prüfung gewünscht',
    ],
    cmsOptions: [
      'Kein CMS erforderlich (Pflege direkt über Code)',
      'Headless CMS (Strapi / Directus / Payload / Sanity)',
      'Maßgeschneidertes Admin-Backend für Ihre Geschäftsprozesse',
      'Schlanke Pflege über Notion / Sheets / Bot-Workflow',
      'Gemeinsame Auswahl der optimalen Lösung',
    ],
    paymentOptions: [
      'Keine Online-Zahlungsabwicklung erforderlich',
      'Stripe / PayPal / Kreditkarten & SEPA-Lastschrift',
      'Regionale Zahlungsarten (Klarna / Sofort / Apple Pay / Google Pay)',
      'Automatisierte B2B-Rechnungserstellung (PDF)',
      'Wiederkehrende SaaS-Abonnements & Billing',
    ],
    integrationOptions: [
      'Telegram Bot API / Benachrichtigungen / Mini App',
      'CRM-Systeme (HubSpot, Pipedrive, Salesforce, Zoho)',
      'ERP- / Warenwirtschafts- & Bestandssynchronisation',
      'Versand- & Logistikdienstleister (DHL, UPS, DPD)',
      'Transaktions-E-Mails (Resend, SendGrid, Postmark, SMTP)',
      'SMS- / OTP-Verifizierung & Login-Gateways',
      'Kartendienste (Mapbox, Google Maps, OpenStreetMap)',
      'KI- / LLM-APIs & automatisierte Datenpipelines',
    ],
    securityOptions: [
      'Produktionssicherheit nach Best Practice (TLS, Validierung, Rate-Limiting)',
      'DSGVO-Konformität & EU-Datenresidenz (z. B. Hetzner / Frankfurt)',
      'Rollenbasierte Zugriffskontrolle (RBAC) & Audit-Logs',
      'Hochlast-Architektur / DDoS-Schutz / Edge-CDN',
      'Automatisierte Datenbank-Backups & Disaster Recovery',
    ],

    contentOptions: [
      'Alle Texte liegen final vor',
      'Unterstützung bei Strukturierung & Fachlektorat gewünscht',
      'Hochauflösende Fotos / Videos / Produkt-Renderings vorhanden',
      'Erstellung individueller 3D-Visuals, Grafiken oder Motion-Assets benötigt',
      'Sorgfältige Content-Migration von bestehender Website',
    ],
    seoOptions: [
      'Technisches Basis-SEO (Meta-Tags, Sitemap, OpenGraph, Schema.org)',
      'Semantische Seitenarchitektur für organisches Suchwachstum',
      '301-Weiterleitungskonzept bei Domain-/Relaunch-Umzug',
      '90+ Core Web Vitals & minimale Ladezeiten',
      'SSR / Pre-Rendering für optimale Suchmaschinen-Indexierung',
    ],
    analyticsOptions: [
      'Google Analytics 4 + Tag Manager (Consent-Mode)',
      'Datenschutzfreundliche Webanalyse (Plausible / Matomo)',
      'E-Commerce-Funnel & Conversion-Tracking',
      'End-to-End-UTM-Attribution bis ins CRM',
      'Mobile App Analytics & Crashlytics',
    ],
    hostingOptions: [
      'Domain & Cloud-Server bereits vorhanden',
      'Schlüsselfertiges Cloud- / VPS-Setup inkl. SSL gewünscht',
      'Automatisierte Git-CI/CD-Pipelines (Staging & Produktion)',
      'Deployment in Ihrer Unternehmens-Cloud (Hetzner, AWS, GCP, Azure)',
    ],

    timelinePresets: [
      'Dringendes MVP (2–3 Wochen)',
      '1–1,5 Monate',
      '2–3 Monate',
      '3–6 Monate (in Phasen)',
      'Flexibler Zeitplan',
    ],
    budgetPresets: [
      '1.500–3.000 €',
      '3.000–6.000 €',
      '6.000–12.000 €',
      '12.000–25.000 €',
      '25.000 €+',
      'Meilenstein-Schätzung gewünscht',
    ],
    termPresets: [
      'Meilensteinbasierte Vergütung pro Sprint / Projektphase',
      'Verbindlicher Vertrag & ordnungsgemäße Rechnungsstellung',
      'Gegenseitiges NDA vor Austausch vertraulicher Unterlagen',
      '100 % Übertragung von Quellcode, Nutzungsrechten (IP) & Git-Repository',
      'Wartung, SLA & kontinuierliche Weiterentwicklung nach Go-Live',
    ],
  },

  zh: {
    modalWindowCode: 'brief / full-engineering-specification.spec',
    modalTitle: '完整技术与产品需求简报',
    modalSubtitle:
      '涵盖 10 个核心工程模块的详细需求规格表，用于精准评估系统架构、里程碑排期、技术栈选型与正式报价方案。您只需填写与当前项目相关的模块即可。',
    draftSavedBadge: '草稿已自动保存',
    resetBtn: '清空重填',
    closeBtn: '关闭',
    downloadPdfBtn: '下载完整 PDF 需求简报',
    downloadBlankHint: '未填写模块将自动排版为整洁的 A4 可打印需求问卷',
    sendTelegramBtn: 'Telegram（香港 / 新加坡 / 海外）',
    sendEmailBtn: '复制简报并发送邮件',
    sendTelegramSecondaryBtn: 'Telegram（香港 / 新加坡 / 海外）',
    copyTextBtn: '复制文本',

    sectionsNav: [
      { num: '01', short: '客户与决策人', title: '联系信息、企业背景与项目决策机制' },
      { num: '02', short: '业务目标与 KPI', title: '商业背景、核心目标与量化考核指标' },
      { num: '03', short: '受众与用户旅程', title: '目标受众、终端优先级与核心交互场景' },
      { num: '04', short: '产品架构与功能', title: '产品形态、页面拓扑与功能模块清单' },
      { num: '05', short: '视觉、UX/UI 与 3D', title: '视觉规范、UX/UI 设计、WebGL 与动效层级' },
      { num: '06', short: '移动端 / Flutter', title: '跨平台移动应用与原生底层能力研发' },
      { num: '07', short: '后端架构与集成', title: '服务端架构、支付网关与第三方 API 集成' },
      { num: '08', short: '内容、SEO 与部署', title: '内容准备度、技术 SEO、埋点分析与云端部署' },
      { num: '09', short: '排期、预算与商务', title: '上线周期、预算区间与合同/源码交付条款' },
      { num: '10', short: '项目概述与附件', title: '核心需求摘要、参考资料链接与补充说明' },
    ],

    industries: [
      'IT / SaaS / AI 人工智能产品',
      '跨境电商 / 品牌零售',
      '金融科技 / Web3 / 投研服务',
      '商业地产 / 建筑空间设计',
      '工业制造 / 智能硬件 / B2B 企业服务',
      '医疗健康 / 教育科技 / 专业咨询',
      '数字媒体 / 创意厂牌 / 消费品牌',
      '早期创业项目（从 0 到 1）',
    ],
    channels: [
      '商务邮件直连（中国大陆推荐）',
      '邮件 + 视频会议（Zoom / Google Meet / 腾讯会议）',
      'Telegram（香港 / 新加坡 / 海外）',
      '电话 / WhatsApp / 即时沟通',
    ],
    decisionMakers: [
      '本人直接决策（创始人 / CEO）',
      '联合创始人 / 合伙人共同决策',
      '产品负责人 / CTO / 技术总监',
      '市场部 / 项目组推进（需正式方案用于内部立项审批）',
    ],

    launchReasons: [
      '从零启动全新数字产品或新品牌业务',
      '现有官网或应用在视觉体验与技术架构上已明显老化',
      '提升访问转化率、线索质量与商业变现效率',
      '业务扩张：需新增客户门户、自动化流程或核心功能模块',
      '品牌出海 / 拓展国际与多语种市场',
      '重塑高端品牌形象，建立差异化竞争壁垒',
      '筹备旗舰产品发布、大型展会或融资路演展示',
    ],
    monetizationModels: [
      'B2B / B2C 商机获客与咨询转化（LeadGen）',
      '在线直接销售与结账履约（E-commerce）',
      '周期性订阅制服务（SaaS / 会员续费）',
      '在线预约排期 / 服务时段预订',
      '旗舰品牌展示与标杆案例背书',
      '企业内部运营协同 / 专属客户门户系统',
    ],

    geographies: [
      '中国大陆及港澳台地区',
      '亚太市场（新加坡 / 日韩 / 东南亚 / 中东）',
      '欧美成熟市场（北美 / 欧洲）',
      '全球多区域同步运营（Global）',
      '东欧及独联体市场',
    ],
    languageOptions: [
      '简体中文 (ZH)',
      '英文 (EN)',
      '德文 (DE)',
      '俄文 (RU)',
      '双语版本 (2 种语言)',
      '多语言国际化 (3+ 语种)',
    ],
    devicePriorities: [
      '移动端优先（70%+ 流量来自手机）',
      '桌面端与移动端并重（50 / 50）',
      '桌面端优先（复杂 B2B 工作台与数据后台）',
      '全终端响应式适配：手机 + 平板 + 4K 桌面大屏',
    ],
    conversionActions: [
      '提交项目咨询表单 / 在线需求简报',
      '发起即时沟通（邮件 / 企业IM / Telegram）',
      '完成在线下单与支付闭环',
      '注册账号 / 开通工作台试用',
      '使用交互式报价计算器 / 产品配置器',
      '预约顾问演示或日历时段',
      '下载客户端应用 / 产品白皮书 / 方案手册',
    ],
    userRoleOptions: [
      '访客用户（免登录浏览）',
      '注册个人客户 / 会员',
      '企业客户 / B2B 合作伙伴账号',
      '销售顾问 / 客服运营人员',
      '内容编辑 / 市场运营团队',
      '超级管理员（全量权限控制）',
    ],

    typePresets: [
      '品牌官网 / 落地页',
      '多页面 Web 平台',
      '移动应用开发 (Flutter)',
      '全栈数字产品 (Web + 移动端 + API)',
      'Web 应用 / SaaS / 客户门户',
      '电商平台 / 在线产品目录',
      '设计系统 / 3D WebGL 交互',
    ],
    stagePresets: [
      '全新构想阶段（从 0 到 1）',
      '已有初步页面框架或需求大纲',
      '已完成需求规格书（PRD）或交互原型',
      '已完成 Figma 高保真视觉设计稿',
      '现有线上产品的重构升级 / 二期扩展',
    ],
    existingAssetsOptions: [
      '品牌 Logo 与基础标准色',
      '完整品牌视觉识别手册（VI / Style Guide）',
      '书面功能需求文档（PRD）或业务流程图',
      '交互线框图（UX Wireframes）',
      'Figma 高保真 UI 设计源文件',
      '高清产品摄影 / 视频 / 3D 渲染素材',
      '待迁移的旧版网站或历史业务数据库',
      '现有后端服务及 OpenAPI / Swagger 接口文档',
    ],
    screenScales: [
      '轻量精悍（1–5 个核心页面/屏幕）',
      '中等规模（6–15 个独立页面模板）',
      '中大型平台（16–35 个页面及交互状态）',
      '大型企业级系统（35–60+ 页面与复杂状态）',
      '需在前期需求梳理阶段共同评估界定',
    ],
    modulePresets: [
      'UX/UI 信息架构与组件化设计系统',
      '3D 交互场景 / WebGL / 定制 GLSL 着色器',
      '60 FPS 全分辨率响应式前端（320px–4K）',
      '智能多维筛选与即时搜索产品目录',
      '交互式价格计算器 / 在线定制配置器',
      '购物车、优惠码与在线支付结账',
      '在线日历排期与服务预约系统',
      '客户个人中心与订单/业务流水记录',
      '多方式身份认证（邮箱、手机验证码、OAuth、SSO）',
      '专栏博客 / 行业洞察 / 媒体资料库',
      '交互式地图、门店定位与路线导航',
      '实时消息聊天与状态推送（WebSocket）',
      '可视化内容管理后台（Admin / Headless CMS）',
      '自动化 PDF 报告、合同或账单生成',
      '多语言国际化路由（中 / 英 / 德 / 俄）',
    ],

    brandStates: [
      '已有严谨的品牌 VI 规范，需严格遵循执行',
      '已有基础 Logo，需全面升级视觉语言与质感',
      '尚无品牌视觉，需从零构建完整视觉识别体系',
      '品牌形象焕新与彻底的视觉重塑',
    ],
    visualThemes: [
      '深邃旗舰暗色系（Space Black / 精密科技质感）',
      '纯净留白浅色系（现代杂志感 / Editorial 极简）',
      '高对比度深浅交替版式结构',
      '支持深色 / 浅色双主题自由切换（Dark + Light）',
      '由艺术总监结合行业定位提供最优视觉建议',
    ],
    motionLevels: [
      '克制利落的 60 FPS 界面微交互',
      'Apple 发布会级别的滚动叙事与镜头调度',
      '定制级 3D WebGL 空间体验与实时着色器',
      '极致加载速度优先的高效工具型界面',
    ],
    designMoods: [
      '高端旗舰与建筑秩序感',
      '硬核工程美学与未来科技感',
      '瑞士国际主义极简排版',
      '先锋前卫的 Awwwards 级艺术指导',
      '温暖亲和、清晰易懂的人文体验',
      '严谨专业的企业级 / 金融科技质感',
    ],

    mobilePlatformOptions: [
      '暂不需要原生/跨端 App（仅需高品质响应式 Web）',
      '基于 Flutter 单一代码库同步交付 iOS + Android',
      '基于 Flutter 覆盖 iOS + Android + 桌面端（macOS / Windows）',
      '可安装渐进式 Web 应用（PWA）',
      '一期先行上线 Web，但后端 API 需预留未来 App 扩展能力',
    ],
    nativeCapabilityOptions: [
      '系统级消息推送（APNs / FCM / 厂商通道）',
      '生物识别安全认证（Face ID / 指纹识别）',
      '相机拍摄、二维码扫描与本地媒体处理',
      '离线优先模式（Offline-first）与本地数据库同步',
      '高精度地理定位、地图渲染与后台轨迹',
      '后台音频播放引擎 / 定制低延迟媒体处理',
      'Swift / Kotlin 原生底层插件桥接（FFI / Channels）',
      'Apple Pay / Google Pay / 应用内购买（IAP）',
      '蓝牙 BLE 智能硬件连接与数据通信',
    ],
    storePublishingOptions: [
      '全流程协助上架 App Store 与 Google Play',
      '企业已备妥 Apple / Google 开发者账号',
      '需指导协助申请注册开发者账号',
      '企业内部测试与分发（TestFlight / 企业签名 APK）',
      '不涉及应用商店上架',
    ],

    backendOptions: [
      '轻量无状态架构：静态前端 + 邮件 / Webhook / CRM 线索推送',
      '内容驱动型平台：接入成熟的 Headless CMS 管理内容与目录',
      '定制高并发后端服务：Go 语言 + PostgreSQL 关系型数据库',
      '前端独立工程：直接对接贵方团队已有的 REST / GraphQL 接口',
      '实时分布式架构：Go + WebSocket 长连接 + Redis 缓存队列',
      '希望在技术评估后获取最优架构选型建议',
    ],
    cmsOptions: [
      '无需管理后台（低频更新直接通过代码维护）',
      '主流 Headless CMS（Strapi / Directus / Payload / Sanity）',
      '贴合企业专属业务流的定制化管理后台',
      '轻量化内容同步（对接 Notion / 多维表格 / 自动化脚本）',
      '沟通具体工作流后共同确定最佳方案',
    ],
    paymentOptions: [
      '暂不涉及在线支付功能',
      '国际支付网关（Stripe / PayPal / 国际信用卡）',
      '本地及聚合支付渠道（支付宝 / 微信支付 / Apple Pay）',
      'B2B 企业对公账单与自动化 PDF 发票生成',
      '周期性自动扣款与 SaaS 订阅计费系统',
    ],
    integrationOptions: [
      '企业通知机器人 / Webhook / Telegram Mini App',
      '主流 CRM 系统对接（HubSpot, Salesforce, 纷享销客等）',
      'ERP / 进销存与实时库存数据同步',
      '跨境与本地物流快递追踪接口',
      '事务性邮件服务（Resend, SendGrid, 企业 SMTP）',
      '短信验证码（OTP）与多渠道安全登录网关',
      '地图服务集成（Mapbox, Google Maps, 高德地图）',
      '大模型 AI / LLM 接口集成与自动化数据流',
    ],
    securityOptions: [
      '生产级基础安全防护（全站 HTTPS、输入校验、防刷限流）',
      '数据隐私与跨境合规（PIPL / GDPR / 指定区域数据驻留）',
      '细粒度角色权限控制（RBAC）与全量操作审计日志',
      '高并发承载架构 / 全球边缘 CDN 加速 / DDoS 防护',
      '数据库自动定时备份与容灾恢复机制',
    ],

    contentOptions: [
      '全套定稿文案已准备就绪',
      '需协助梳理信息逻辑、产品叙事与文案润色',
      '已备齐高清商业摄影、视频或产品渲染图',
      '需定制创作 3D 视觉资产、信息图表或动态影像',
      '需从旧版网站平滑迁移并重构历史内容数据',
    ],
    seoOptions: [
      '完善的底层技术 SEO（Meta 标签、Sitemap、OpenGraph、结构化数据）',
      '面向自然搜索增长的语义化信息架构设计',
      '旧站改版 301 重定向映射表（完整保留搜索权重）',
      'Google Core Web Vitals 90+ 极致加载性能优化',
      'SSR 服务端渲染 / 静态预渲染以保障搜索引擎高效收录',
    ],
    analyticsOptions: [
      'Google Analytics 4 + Tag Manager 事件追踪',
      '隐私合规统计 / 区域分析工具（Plausible / 百度统计等）',
      '电商漏斗与关键转化行为埋点体系',
      '全链路 UTM 渠道归因并同步至 CRM 后台',
      '移动端归因统计与崩溃监控（Firebase / Crashlytics）',
    ],
    hostingOptions: [
      '企业已自有域名与云服务器环境',
      '需一站式代配云服务器 / 边缘节点与 SSL 安全证书',
      '搭建基于 Git 的自动化 CI/CD 测试与生产发布流水线',
      '部署至企业指定云平台（AWS, Cloudflare, 阿里云, 腾讯云, Hetzner）',
    ],

    timelinePresets: [
      '紧急 MVP（2–3 周）',
      '1–1.5 个月',
      '2–3 个月',
      '3–6 个月（分阶段交付）',
      '时间灵活（品质优先）',
    ],
    budgetPresets: [
      '¥1万–2.2万 ($1.5k–$3k)',
      '¥2.2万–4.5万 ($3k–$6k)',
      '¥4.5万–9万 ($6k–$12k)',
      '¥9万–18万 ($12k–$25k)',
      '¥18万+ ($25k+)',
      '需按阶段评估报价',
    ],
    termPresets: [
      '按里程碑分阶段付款（首付 + 阶段验收结算）',
      '签署正式技术开发合同并提供合规商业账单/发票',
      '交接内部资料前先行签署双向保密协议（NDA）',
      '项目结项后 100% 移交完整源代码、知识产权与 Git 仓库权限',
      '上线后质保护航（SLA）与后续迭代技术支持',
    ],
  },
}

export function getBriefSchema(locale: Locale): BriefSchema {
  return BRIEF_SCHEMAS[resolveBriefLocale(locale)]
}

type ConceptRow = Record<SupportedBriefLocale, string>

// Explicit semantic concept tables for lists where regional ordering or granularity varies across RU / EN / DE / ZH
const CHANNEL_CONCEPTS: ConceptRow[] = [
  {
    ru: 'Telegram (приоритет)',
    en: 'Telegram (Primary)',
    de: 'Telegram (Priorität)',
    zh: 'Telegram（香港 / 新加坡 / 海外）',
  },
  {
    ru: 'Telegram + созвон (Zoom / Google Meet)',
    en: 'Telegram + Video Call (Meet / Zoom)',
    de: 'Telegram + Video-Call (Meet / Zoom)',
    zh: '邮件 + 视频会议（Zoom / Google Meet / 腾讯会议）',
  },
  {
    ru: 'Email + Telegram',
    en: 'Email + Telegram',
    de: 'E-Mail + Telegram',
    zh: '商务邮件直连（中国大陆推荐）',
  },
  {
    ru: 'WhatsApp / Телефон',
    en: 'WhatsApp / Phone',
    de: 'WhatsApp / Telefon',
    zh: '电话 / WhatsApp / 即时沟通',
  },
]

const GEOGRAPHY_CONCEPTS: ConceptRow[] = [
  {
    ru: 'Европа / США / Global',
    en: 'Global / Worldwide',
    de: 'Global / Weltweit',
    zh: '全球多区域同步运营（Global）',
  },
  {
    ru: 'Европа / США / Global',
    en: 'North America & Europe',
    de: 'Europa & Nordamerika',
    zh: '欧美成熟市场（北美 / 欧洲）',
  },
  {
    ru: 'Локальный регион (СПб / Мск)',
    en: 'Local / Regional',
    de: 'DACH-Region (Deutschland, Österreich, Schweiz)',
    zh: '中国大陆及港澳台地区',
  },
  {
    ru: 'MENA / Азия',
    en: 'MENA / Asia',
    de: 'Asien-Pazifik & MENA',
    zh: '亚太市场（新加坡 / 日韩 / 东南亚 / 中东）',
  },
  {
    ru: 'СНГ',
    en: 'CIS / Eastern Europe',
    de: 'Osteuropa / GUS',
    zh: '东欧及独联体市场',
  },
  {
    ru: 'Россия',
    en: 'CIS / Eastern Europe',
    de: 'Osteuropa / GUS',
    zh: '东欧及独联体市场',
  },
]

const LANGUAGE_CONCEPTS: ConceptRow[] = [
  {
    ru: 'Русский (RU)',
    en: 'Russian (RU)',
    de: 'Russisch (RU)',
    zh: '俄文 (RU)',
  },
  {
    ru: 'Английский (EN)',
    en: 'English (EN)',
    de: 'Englisch (EN)',
    zh: '英文 (EN)',
  },
  {
    ru: 'Немецкий (DE)',
    en: 'German (DE)',
    de: 'Deutsch (DE)',
    zh: '德文 (DE)',
  },
  {
    ru: 'Китайский (ZH)',
    en: 'Chinese (ZH)',
    de: 'Chinesisch (ZH)',
    zh: '简体中文 (ZH)',
  },
  {
    ru: 'Двуязычный (2 языка)',
    en: 'Bilingual (2 locales)',
    de: 'Zweisprachig (2 Sprachen)',
    zh: '双语版本 (2 种语言)',
  },
  {
    ru: '3+ языка (мультиязычность)',
    en: 'Multi-language (3+ locales)',
    de: 'Mehrsprachig (3+ Sprachen)',
    zh: '多语言国际化 (3+ 语种)',
  },
]

const PAYMENT_CONCEPTS: ConceptRow[] = [
  {
    ru: 'Оплата не требуется',
    en: 'No online payments needed',
    de: 'Keine Online-Zahlungsabwicklung erforderlich',
    zh: '暂不涉及在线支付功能',
  },
  {
    ru: 'Stripe / PayPal / международный эквайринг',
    en: 'Stripe / PayPal / International cards',
    de: 'Stripe / PayPal / Kreditkarten & SEPA-Lastschrift',
    zh: '国际支付网关（Stripe / PayPal / 国际信用卡）',
  },
  {
    ru: 'Т-Банк / Сбер / Альфа / ЮKassa / CloudPayments (РФ)',
    en: 'Regional acquiring (T-Bank / YooKassa / CloudPayments / SBP)',
    de: 'Regionale Zahlungsarten (Klarna / Sofort / Apple Pay / Google Pay)',
    zh: '本地及聚合支付渠道（支付宝 / 微信支付 / Apple Pay）',
  },
  {
    ru: 'СБП (Система быстрых платежей / QR)',
    en: 'Regional acquiring (T-Bank / YooKassa / CloudPayments / SBP)',
    de: 'Regionale Zahlungsarten (Klarna / Sofort / Apple Pay / Google Pay)',
    zh: '本地及聚合支付渠道（支付宝 / 微信支付 / Apple Pay）',
  },
  {
    ru: 'Выставление PDF-счетов для юрлиц и ИП',
    en: 'Automated B2B PDF invoicing',
    de: 'Automatisierte B2B-Rechnungserstellung (PDF)',
    zh: 'B2B 企业对公账单与自动化 PDF 发票生成',
  },
  {
    ru: 'Рекуррентные списания / подписки',
    en: 'Recurring SaaS subscriptions',
    de: 'Wiederkehrende SaaS-Abonnements & Billing',
    zh: '周期性自动扣款与 SaaS 订阅计费系统',
  },
]

const SECURITY_CONCEPTS: ConceptRow[] = [
  {
    ru: 'Стандартная защита (HTTPS, валидация, защита от спама)',
    en: 'Standard production security (TLS, validation, rate-limiting)',
    de: 'Produktionssicherheit nach Best Practice (TLS, Validierung, Rate-Limiting)',
    zh: '生产级基础安全防护（全站 HTTPS、输入校验、防刷限流）',
  },
  {
    ru: 'Соответствие GDPR / международным требованиям',
    en: 'GDPR / regional data residency compliance',
    de: 'DSGVO-Konformität & EU-Datenresidenz (z. B. Hetzner / Frankfurt)',
    zh: '数据隐私与跨境合规（PIPL / GDPR / 指定区域数据驻留）',
  },
  {
    ru: 'Соответствие 152-ФЗ (хранение ПДн на серверах в РФ)',
    en: 'GDPR / regional data residency compliance',
    de: 'DSGVO-Konformität & EU-Datenresidenz (z. B. Hetzner / Frankfurt)',
    zh: '数据隐私与跨境合规（PIPL / GDPR / 指定区域数据驻留）',
  },
  {
    ru: 'Ролевое разграничение прав и журнал действий (Audit Log)',
    en: 'Role-based access control (RBAC) & audit logs',
    de: 'Rollenbasierte Zugriffskontrolle (RBAC) & Audit-Logs',
    zh: '细粒度角色权限控制（RBAC）与全量操作审计日志',
  },
  {
    ru: 'Высокая нагрузка / защита от DDoS / CDN',
    en: 'High-concurrency / DDoS mitigation / CDN',
    de: 'Hochlast-Architektur / DDoS-Schutz / Edge-CDN',
    zh: '高并发承载架构 / 全球边缘 CDN 加速 / DDoS 防护',
  },
  {
    ru: 'Автоматическое резервное копирование БД',
    en: 'Automated database backups & disaster recovery',
    de: 'Automatisierte Datenbank-Backups & Disaster Recovery',
    zh: '数据库自动定时备份与容灾恢复机制',
  },
]

const ANALYTICS_CONCEPTS: ConceptRow[] = [
  {
    ru: 'Google Analytics 4 + Google Tag Manager',
    en: 'Google Analytics 4 + Tag Manager',
    de: 'Google Analytics 4 + Tag Manager (Consent-Mode)',
    zh: 'Google Analytics 4 + Tag Manager 事件追踪',
  },
  {
    ru: 'Яндекс.Метрика + Вебвизор + настройка целей',
    en: 'Yandex Metrica + conversion goals',
    de: 'Datenschutzfreundliche Webanalyse (Plausible / Matomo)',
    zh: '隐私合规统计 / 区域分析工具（Plausible / 百度统计等）',
  },
  {
    ru: 'Электронная коммерция (E-commerce события)',
    en: 'E-commerce funnel & event tracking',
    de: 'E-Commerce-Funnel & Conversion-Tracking',
    zh: '电商漏斗与关键转化行为埋点体系',
  },
  {
    ru: 'Сквозная аналитика / UTM-метки в CRM и Telegram',
    en: 'End-to-end UTM attribution into CRM / Telegram',
    de: 'End-to-End-UTM-Attribution bis ins CRM',
    zh: '全链路 UTM 渠道归因并同步至 CRM 后台',
  },
  {
    ru: 'Мобильная аналитика (AppMetrica / Firebase / Crashlytics)',
    en: 'Mobile analytics & Crashlytics',
    de: 'Mobile App Analytics & Crashlytics',
    zh: '移动端归因统计与崩溃监控（Firebase / Crashlytics）',
  },
]

const EXTRA_MODULE_ALIASES: Record<string, ConceptRow> = {
  'Мультиязычная маршрутизация (RU / EN)': {
    ru: 'Мультиязычная маршрутизация (RU / EN / DE / ZH)',
    en: 'Multi-language Routing (EN / DE / ZH / RU)',
    de: 'Mehrsprachiges Routing (DE / EN / ZH / RU)',
    zh: '多语言国际化路由（中 / 英 / 德 / 俄）',
  },
  'Multi-language Routing (EN / RU)': {
    ru: 'Мультиязычная маршрутизация (RU / EN / DE / ZH)',
    en: 'Multi-language Routing (EN / DE / ZH / RU)',
    de: 'Mehrsprachiges Routing (DE / EN / ZH / RU)',
    zh: '多语言国际化路由（中 / 英 / 德 / 俄）',
  },
}

export function translateBriefPresetsToLocale(
  values: FullBriefValues,
  targetLocale: Locale,
): FullBriefValues {
  const normalized = normalizeBriefValues(values)
  const dstLoc = resolveBriefLocale(targetLocale)
  const dst = BRIEF_SCHEMAS[dstLoc]

  const buildAlignedIndexMap = (
    pick: (schema: BriefSchema) => string[],
  ): Map<string, string> => {
    const map = new Map<string, string>()
    const dstArr = pick(dst)
    ALL_BRIEF_LOCALES.forEach((loc) => {
      if (loc === dstLoc) return
      const srcArr = pick(BRIEF_SCHEMAS[loc])
      const len = Math.min(srcArr.length, dstArr.length)
      for (let i = 0; i < len; i += 1) {
        if (!map.has(srcArr[i])) {
          map.set(srcArr[i], dstArr[i])
        }
      }
    })
    // Ensure target locale values always map cleanly to themselves
    dstArr.forEach((item) => map.set(item, item))
    return map
  }

  const buildConceptMap = (rows: ConceptRow[]): Map<string, string> => {
    const map = new Map<string, string>()
    rows.forEach((row) => {
      const targetVal = row[dstLoc]
      ALL_BRIEF_LOCALES.forEach((loc) => {
        const srcVal = row[loc]
        if (loc === dstLoc) {
          map.set(srcVal, srcVal)
        } else if (!map.has(srcVal)) {
          map.set(srcVal, targetVal)
        }
      })
    })
    return map
  }

  const mapSingleAligned = (val: string, pick: (schema: BriefSchema) => string[]) => {
    if (!val) return val
    return buildAlignedIndexMap(pick).get(val) ?? val
  }

  const mapSingleConcept = (val: string, rows: ConceptRow[]) => {
    if (!val) return val
    return buildConceptMap(rows).get(val) ?? val
  }

  const mapMultiAligned = (arr: string[], pick: (schema: BriefSchema) => string[]) => {
    if (arr.length === 0) return arr
    const map = buildAlignedIndexMap(pick)
    Object.entries(EXTRA_MODULE_ALIASES).forEach(([legacyKey, row]) => {
      map.set(legacyKey, row[dstLoc])
    })
    return Array.from(new Set(arr.map((item) => map.get(item) ?? item)))
  }

  const mapMultiConcept = (arr: string[], rows: ConceptRow[]) => {
    if (arr.length === 0) return arr
    const map = buildConceptMap(rows)
    return Array.from(new Set(arr.map((item) => map.get(item) ?? item)))
  }

  return {
    ...normalized,
    industry: mapSingleAligned(normalized.industry, (s) => s.industries),
    preferredChannel: mapSingleConcept(normalized.preferredChannel, CHANNEL_CONCEPTS),
    decisionMaker: mapSingleAligned(normalized.decisionMaker, (s) => s.decisionMakers),
    launchReason: mapMultiAligned(normalized.launchReason, (s) => s.launchReasons),
    monetizationModel: mapMultiAligned(normalized.monetizationModel, (s) => s.monetizationModels),
    geography: mapMultiConcept(normalized.geography, GEOGRAPHY_CONCEPTS),
    languages: mapMultiConcept(normalized.languages, LANGUAGE_CONCEPTS),
    devicePriority: mapSingleAligned(normalized.devicePriority, (s) => s.devicePriorities),
    primaryConversionAction: mapMultiAligned(
      normalized.primaryConversionAction,
      (s) => s.conversionActions,
    ),
    userRoles: mapMultiAligned(normalized.userRoles, (s) => s.userRoleOptions),
    type: mapSingleAligned(normalized.type, (s) => s.typePresets),
    stage: mapSingleAligned(normalized.stage, (s) => s.stagePresets),
    ExistingAssets: mapMultiAligned(normalized.ExistingAssets, (s) => s.existingAssetsOptions),
    screenScale: mapSingleAligned(normalized.screenScale, (s) => s.screenScales),
    modules: mapMultiAligned(normalized.modules, (s) => s.modulePresets),
    brandIdentityState: mapSingleAligned(normalized.brandIdentityState, (s) => s.brandStates),
    visualTheme: mapSingleAligned(normalized.visualTheme, (s) => s.visualThemes),
    motionAnd3dLevel: mapSingleAligned(normalized.motionAnd3dLevel, (s) => s.motionLevels),
    designMood: mapMultiAligned(normalized.designMood, (s) => s.designMoods),
    mobilePlatforms: mapSingleAligned(normalized.mobilePlatforms, (s) => s.mobilePlatformOptions),
    nativeCapabilities: mapMultiAligned(
      normalized.nativeCapabilities,
      (s) => s.nativeCapabilityOptions,
    ),
    storePublishing: mapSingleAligned(normalized.storePublishing, (s) => s.storePublishingOptions),
    backendArchitecture: mapSingleAligned(normalized.backendArchitecture, (s) => s.backendOptions),
    cmsPreference: mapSingleAligned(normalized.cmsPreference, (s) => s.cmsOptions),
    paymentSystems: mapMultiConcept(normalized.paymentSystems, PAYMENT_CONCEPTS),
    externalIntegrations: mapMultiAligned(
      normalized.externalIntegrations,
      (s) => s.integrationOptions,
    ),
    securityAndLoad: mapMultiConcept(normalized.securityAndLoad, SECURITY_CONCEPTS),
    contentReadiness: mapMultiAligned(normalized.contentReadiness, (s) => s.contentOptions),
    seoAndMarketing: mapMultiAligned(normalized.seoAndMarketing, (s) => s.seoOptions),
    analyticsTools: mapMultiConcept(normalized.analyticsTools, ANALYTICS_CONCEPTS),
    hostingAndDeployment: mapSingleAligned(
      normalized.hostingAndDeployment,
      (s) => s.hostingOptions,
    ),
    timeline: mapSingleAligned(normalized.timeline, (s) => s.timelinePresets),
    budget: mapSingleAligned(normalized.budget, (s) => s.budgetPresets),
    terms: mapMultiAligned(normalized.terms, (s) => s.termPresets),
  }
}

export function formatExpressBriefText(locale: Locale, v: FullBriefValues): string {
  const loc = resolveBriefLocale(locale)
  const dashMap: Record<SupportedBriefLocale, string> = {
    ru: 'не указано',
    en: 'not specified',
    de: 'nicht angegeben',
    zh: '未填写',
  }
  const dash = dashMap[loc]
  const fmtStr = (s: string) => s.trim() || dash

  if (loc === 'ru') {
    return [
      'Здравствуйте, Андрей! Направляю краткий бриф проекта.',
      '',
      `• Имя: ${fmtStr(v.name)}`,
      `• Компания / Проект: ${fmtStr(v.company)}`,
      `• Контакт: ${fmtStr(v.contact)}`,
      `• Направление: ${fmtStr(v.type)}`,
      `• Сроки: ${fmtStr(v.timeline)}`,
      `• Бюджет: ${fmtStr(v.budget)}`,
      ...(v.materialsLinks.trim() ? [`• Материалы / ссылки: ${v.materialsLinks.trim()}`] : []),
      '',
      fmtStr(v.message || v.businessGoals || v.sitemapDetails),
    ].join('\n')
  }

  if (loc === 'de') {
    return [
      'Guten Tag Andrew, hier ist unser Kurz-Briefing zum Projekt.',
      '',
      `• Name: ${fmtStr(v.name)}`,
      `• Unternehmen / Projekt: ${fmtStr(v.company)}`,
      `• Kontakt: ${fmtStr(v.contact)}`,
      `• Projektrichtung: ${fmtStr(v.type)}`,
      `• Zeitrahmen: ${fmtStr(v.timeline)}`,
      `• Budgetrahmen: ${fmtStr(v.budget)}`,
      ...(v.materialsLinks.trim() ? [`• Links / Unterlagen: ${v.materialsLinks.trim()}`] : []),
      '',
      fmtStr(v.message || v.businessGoals || v.sitemapDetails),
    ].join('\n')
  }

  if (loc === 'zh') {
    return [
      '您好 Andrew！以下是我们的项目需求简报：',
      '',
      `• 姓名：${fmtStr(v.name)}`,
      `• 公司 / 项目：${fmtStr(v.company)}`,
      `• 联系方式：${fmtStr(v.contact)}`,
      `• 项目方向：${fmtStr(v.type)}`,
      `• 期望周期：${fmtStr(v.timeline)}`,
      `• 预算区间：${fmtStr(v.budget)}`,
      ...(v.materialsLinks.trim() ? [`• 参考链接 / 资料：${v.materialsLinks.trim()}`] : []),
      '',
      fmtStr(v.message || v.businessGoals || v.sitemapDetails),
    ].join('\n')
  }

  return [
    'Hi Andrew! Sharing our express project brief.',
    '',
    `• Name: ${fmtStr(v.name)}`,
    `• Company / Project: ${fmtStr(v.company)}`,
    `• Contact: ${fmtStr(v.contact)}`,
    `• Direction: ${fmtStr(v.type)}`,
    `• Timeline: ${fmtStr(v.timeline)}`,
    `• Budget: ${fmtStr(v.budget)}`,
    ...(v.materialsLinks.trim() ? [`• Links / Assets: ${v.materialsLinks.trim()}`] : []),
    '',
    fmtStr(v.message || v.businessGoals || v.sitemapDetails),
  ].join('\n')
}

export function formatFullBriefText(locale: Locale, v: FullBriefValues): string {
  const loc = resolveBriefLocale(locale)
  const dashMap: Record<SupportedBriefLocale, string> = {
    ru: 'не указано',
    en: 'not specified',
    de: 'nicht angegeben',
    zh: '未填写',
  }
  const sep = loc === 'zh' ? '、' : ', '
  const dash = dashMap[loc]
  const fmtList = (arr: string[]) => (arr.length > 0 ? arr.join(sep) : dash)
  const fmtStr = (s: string) => s.trim() || dash

  const lines: string[] = []

  if (loc === 'ru') {
    lines.push('Здравствуйте, Андрей! Направляю бриф на разработку проекта.')
    lines.push('')
    lines.push('=== 01. КОНТАКТЫ И КОМПАНИЯ ===')
    lines.push(`• Имя и должность: ${fmtStr([v.name.trim(), v.role.trim()].filter(Boolean).join(', '))}`)
    lines.push(`• Компания / Проект: ${fmtStr(v.company)}`)
    if (v.industry.trim()) lines.push(`• Сфера бизнеса: ${v.industry.trim()}`)
    lines.push(`• Контакт: ${fmtStr(v.contact)}`)
    if (v.email.trim()) lines.push(`• Email: ${v.email.trim()}`)
    if (v.currentSite.trim()) lines.push(`• Текущий сайт: ${v.currentSite.trim()}`)
    if (v.preferredChannel.trim()) lines.push(`• Формат связи: ${v.preferredChannel.trim()}`)
    if (v.timezoneCity.trim()) lines.push(`• Город / Часовой пояс: ${v.timezoneCity.trim()}`)
    if (v.decisionMaker.trim()) lines.push(`• Принятие решений: ${v.decisionMaker.trim()}`)

    if (
      v.launchReason.length ||
      v.monetizationModel.length ||
      v.businessGoals.trim() ||
      v.uspAndOffer.trim() ||
      v.competitors.trim()
    ) {
      lines.push('')
      lines.push('=== 02. БИЗНЕС-ЦЕЛИ И KPI ===')
      if (v.launchReason.length) lines.push(`• Предпосылки запуска: ${fmtList(v.launchReason)}`)
      if (v.monetizationModel.length) lines.push(`• Бизнес-модель: ${fmtList(v.monetizationModel)}`)
      if (v.businessGoals.trim()) lines.push(`• Цели и KPI: ${v.businessGoals.trim()}`)
      if (v.uspAndOffer.trim()) lines.push(`• Продукт и УТП: ${v.uspAndOffer.trim()}`)
      if (v.competitors.trim()) lines.push(`• Конкуренты: ${v.competitors.trim()}`)
    }

    if (
      v.audienceSegments.trim() ||
      v.geography.length ||
      v.languages.length ||
      v.devicePriority.trim() ||
      v.primaryConversionAction.length ||
      v.userRoles.length ||
      v.keyUserScenarios.trim()
    ) {
      lines.push('')
      lines.push('=== 03. АУДИТОРИЯ И СЦЕНАРИИ ===')
      if (v.audienceSegments.trim()) lines.push(`• Сегменты ЦА: ${v.audienceSegments.trim()}`)
      if (v.geography.length) lines.push(`• География: ${fmtList(v.geography)}`)
      if (v.languages.length) lines.push(`• Языковые версии: ${fmtList(v.languages)}`)
      if (v.devicePriority.trim()) lines.push(`• Приоритет устройств: ${v.devicePriority.trim()}`)
      if (v.primaryConversionAction.length)
        lines.push(`• Целевые действия: ${fmtList(v.primaryConversionAction)}`)
      if (v.userRoles.length) lines.push(`• Роли пользователей: ${fmtList(v.userRoles)}`)
      if (v.keyUserScenarios.trim()) lines.push(`• Ключевые сценарии: ${v.keyUserScenarios.trim()}`)
    }

    lines.push('')
    lines.push('=== 04. ПРОДУКТ, СТРУКТУРА И МОДУЛИ ===')
    lines.push(`• Направление: ${fmtStr(v.type)}`)
    if (v.stage.trim()) lines.push(`• Текущая стадия: ${v.stage.trim()}`)
    if (v.ExistingAssets.length) lines.push(`• Готовые материалы: ${fmtList(v.ExistingAssets)}`)
    if (v.screenScale.trim()) lines.push(`• Масштаб (экраны): ${v.screenScale.trim()}`)
    if (v.modules.length) lines.push(`• Функциональные модули: ${fmtList(v.modules)}`)
    if (v.sitemapDetails.trim()) lines.push(`• Структура разделов: ${v.sitemapDetails.trim()}`)

    if (
      v.brandIdentityState.trim() ||
      v.visualTheme.trim() ||
      v.motionAnd3dLevel.trim() ||
      v.designMood.length ||
      v.designReferences.trim() ||
      v.designAntiReferences.trim()
    ) {
      lines.push('')
      lines.push('=== 05. ДИЗАЙН, UX/UI И 3D ===')
      if (v.brandIdentityState.trim()) lines.push(`• Айдентика: ${v.brandIdentityState.trim()}`)
      if (v.visualTheme.trim()) lines.push(`• Цветовая тема: ${v.visualTheme.trim()}`)
      if (v.motionAnd3dLevel.trim()) lines.push(`• Уровень 3D и анимации: ${v.motionAnd3dLevel.trim()}`)
      if (v.designMood.length) lines.push(`• Характер подачи: ${fmtList(v.designMood)}`)
      if (v.designReferences.trim()) lines.push(`• Референсы: ${v.designReferences.trim()}`)
      if (v.designAntiReferences.trim())
        lines.push(`• Чего избегать: ${v.designAntiReferences.trim()}`)
    }

    if (v.mobilePlatforms.trim() || v.nativeCapabilities.length || v.storePublishing.trim()) {
      lines.push('')
      lines.push('=== 06. МОБИЛЬНАЯ РАЗРАБОТКА ===')
      if (v.mobilePlatforms.trim()) lines.push(`• Платформы: ${v.mobilePlatforms.trim()}`)
      if (v.nativeCapabilities.length)
        lines.push(`• Нативные функции: ${fmtList(v.nativeCapabilities)}`)
      if (v.storePublishing.trim()) lines.push(`• Публикация в сторах: ${v.storePublishing.trim()}`)
    }

    if (
      v.backendArchitecture.trim() ||
      v.cmsPreference.trim() ||
      v.paymentSystems.length ||
      v.externalIntegrations.length ||
      v.securityAndLoad.length ||
      v.integrationNotes.trim()
    ) {
      lines.push('')
      lines.push('=== 07. BACKEND, ОПЛАТЫ И ИНТЕГРАЦИИ ===')
      if (v.backendArchitecture.trim()) lines.push(`• Архитектура Backend: ${v.backendArchitecture.trim()}`)
      if (v.cmsPreference.trim()) lines.push(`• Управление контентом (CMS): ${v.cmsPreference.trim()}`)
      if (v.paymentSystems.length) lines.push(`• Платежи: ${fmtList(v.paymentSystems)}`)
      if (v.externalIntegrations.length)
        lines.push(`• Внешние интеграции: ${fmtList(v.externalIntegrations)}`)
      if (v.securityAndLoad.length)
        lines.push(`• Безопасность и нагрузка: ${fmtList(v.securityAndLoad)}`)
      if (v.integrationNotes.trim()) lines.push(`• Детали по API: ${v.integrationNotes.trim()}`)
    }

    if (
      v.contentReadiness.length ||
      v.seoAndMarketing.length ||
      v.analyticsTools.length ||
      v.hostingAndDeployment.trim()
    ) {
      lines.push('')
      lines.push('=== 08. КОНТЕНТ, SEO И ИНФРАСТРУКТУРА ===')
      if (v.contentReadiness.length) lines.push(`• Контент: ${fmtList(v.contentReadiness)}`)
      if (v.seoAndMarketing.length) lines.push(`• SEO-требования: ${fmtList(v.seoAndMarketing)}`)
      if (v.analyticsTools.length) lines.push(`• Аналитика: ${fmtList(v.analyticsTools)}`)
      if (v.hostingAndDeployment.trim()) lines.push(`• Хостинг и деплой: ${v.hostingAndDeployment.trim()}`)
    }

    lines.push('')
    lines.push('=== 09. СРОКИ, БЮДЖЕТ И УСЛОВИЯ ===')
    lines.push(`• Ориентир по срокам: ${fmtStr(v.timeline)}`)
    if (v.targetLaunchDate.trim()) lines.push(`• Целевая дата / дедлайн: ${v.targetLaunchDate.trim()}`)
    lines.push(`• Ориентир по бюджету: ${fmtStr(v.budget)}`)
    if (v.terms.length) lines.push(`• Юридический контур: ${fmtList(v.terms)}`)

    if (v.message.trim() || v.materialsLinks.trim() || v.additionalNotes.trim()) {
      lines.push('')
      lines.push('=== 10. ОПИСАНИЕ ЗАДАЧИ И ССЫЛКИ ===')
      if (v.materialsLinks.trim()) lines.push(`• Материалы и ссылки: ${v.materialsLinks.trim()}`)
      if (v.message.trim()) lines.push(v.message.trim())
      if (v.additionalNotes.trim()) {
        if (v.message.trim()) lines.push('')
        lines.push(`Дополнительные комментарии: ${v.additionalNotes.trim()}`)
      }
    }

    return lines.join('\n')
  }

  if (loc === 'de') {
    lines.push('Guten Tag Andrew, anbei unser strukturiertes Projekt- & Architekturbriefing.')
    lines.push('')
    lines.push('=== 01. AUFTRAGGEBER & STAKEHOLDER ===')
    lines.push(`• Name & Rolle: ${fmtStr([v.name.trim(), v.role.trim()].filter(Boolean).join(', '))}`)
    lines.push(`• Unternehmen / Projekt: ${fmtStr(v.company)}`)
    if (v.industry.trim()) lines.push(`• Branche: ${v.industry.trim()}`)
    lines.push(`• Kontakt: ${fmtStr(v.contact)}`)
    if (v.email.trim()) lines.push(`• E-Mail: ${v.email.trim()}`)
    if (v.currentSite.trim()) lines.push(`• Aktuelle Website: ${v.currentSite.trim()}`)
    if (v.preferredChannel.trim()) lines.push(`• Bevorzugter Kanal: ${v.preferredChannel.trim()}`)
    if (v.timezoneCity.trim()) lines.push(`• Standort / Zeitzone: ${v.timezoneCity.trim()}`)
    if (v.decisionMaker.trim()) lines.push(`• Entscheidungsprozess: ${v.decisionMaker.trim()}`)

    if (
      v.launchReason.length ||
      v.monetizationModel.length ||
      v.businessGoals.trim() ||
      v.uspAndOffer.trim() ||
      v.competitors.trim()
    ) {
      lines.push('')
      lines.push('=== 02. GESCHÄFTSKONTEXT & KPIS ===')
      if (v.launchReason.length) lines.push(`• Projektanlass: ${fmtList(v.launchReason)}`)
      if (v.monetizationModel.length) lines.push(`• Geschäftsmodell: ${fmtList(v.monetizationModel)}`)
      if (v.businessGoals.trim()) lines.push(`• Ziele & KPIs: ${v.businessGoals.trim()}`)
      if (v.uspAndOffer.trim()) lines.push(`• Kernangebot & USP: ${v.uspAndOffer.trim()}`)
      if (v.competitors.trim()) lines.push(`• Wettbewerber: ${v.competitors.trim()}`)
    }

    if (
      v.audienceSegments.trim() ||
      v.geography.length ||
      v.languages.length ||
      v.devicePriority.trim() ||
      v.primaryConversionAction.length ||
      v.userRoles.length ||
      v.keyUserScenarios.trim()
    ) {
      lines.push('')
      lines.push('=== 03. ZIELGRUPPE & USER JOURNEYS ===')
      if (v.audienceSegments.trim()) lines.push(`• Zielgruppensegmente: ${v.audienceSegments.trim()}`)
      if (v.geography.length) lines.push(`• Zielmärkte: ${fmtList(v.geography)}`)
      if (v.languages.length) lines.push(`• Sprachen: ${fmtList(v.languages)}`)
      if (v.devicePriority.trim()) lines.push(`• Geräte-Priorität: ${v.devicePriority.trim()}`)
      if (v.primaryConversionAction.length)
        lines.push(`• Primäre Conversions: ${fmtList(v.primaryConversionAction)}`)
      if (v.userRoles.length) lines.push(`• Nutzerrollen: ${fmtList(v.userRoles)}`)
      if (v.keyUserScenarios.trim()) lines.push(`• Kern-Szenarien: ${v.keyUserScenarios.trim()}`)
    }

    lines.push('')
    lines.push('=== 04. PRODUKTUMFANG & MODULE ===')
    lines.push(`• Projektrichtung: ${fmtStr(v.type)}`)
    if (v.stage.trim()) lines.push(`• Projektphase: ${v.stage.trim()}`)
    if (v.ExistingAssets.length) lines.push(`• Vorhandene Assets: ${fmtList(v.ExistingAssets)}`)
    if (v.screenScale.trim()) lines.push(`• Umfang (Screens): ${v.screenScale.trim()}`)
    if (v.modules.length) lines.push(`• Funktionsmodule: ${fmtList(v.modules)}`)
    if (v.sitemapDetails.trim()) lines.push(`• Sitemap & Logik: ${v.sitemapDetails.trim()}`)

    if (
      v.brandIdentityState.trim() ||
      v.visualTheme.trim() ||
      v.motionAnd3dLevel.trim() ||
      v.designMood.length ||
      v.designReferences.trim() ||
      v.designAntiReferences.trim()
    ) {
      lines.push('')
      lines.push('=== 05. DESIGN, UX/UI & 3D ===')
      if (v.brandIdentityState.trim()) lines.push(`• Markenidentität: ${v.brandIdentityState.trim()}`)
      if (v.visualTheme.trim()) lines.push(`• Farbthema: ${v.visualTheme.trim()}`)
      if (v.motionAnd3dLevel.trim()) lines.push(`• Motion & 3D: ${v.motionAnd3dLevel.trim()}`)
      if (v.designMood.length) lines.push(`• Visuelle Tonalität: ${fmtList(v.designMood)}`)
      if (v.designReferences.trim()) lines.push(`• Referenzen: ${v.designReferences.trim()}`)
      if (v.designAntiReferences.trim()) lines.push(`• Zu vermeiden: ${v.designAntiReferences.trim()}`)
    }

    if (v.mobilePlatforms.trim() || v.nativeCapabilities.length || v.storePublishing.trim()) {
      lines.push('')
      lines.push('=== 06. MOBILE-ENTWICKLUNG ===')
      if (v.mobilePlatforms.trim()) lines.push(`• Plattformen: ${v.mobilePlatforms.trim()}`)
      if (v.nativeCapabilities.length)
        lines.push(`• Native Funktionen: ${fmtList(v.nativeCapabilities)}`)
      if (v.storePublishing.trim()) lines.push(`• Store-Veröffentlichung: ${v.storePublishing.trim()}`)
    }

    if (
      v.backendArchitecture.trim() ||
      v.cmsPreference.trim() ||
      v.paymentSystems.length ||
      v.externalIntegrations.length ||
      v.securityAndLoad.length ||
      v.integrationNotes.trim()
    ) {
      lines.push('')
      lines.push('=== 07. BACKEND & INTEGRATIONEN ===')
      if (v.backendArchitecture.trim()) lines.push(`• Backend: ${v.backendArchitecture.trim()}`)
      if (v.cmsPreference.trim()) lines.push(`• CMS / Admin: ${v.cmsPreference.trim()}`)
      if (v.paymentSystems.length) lines.push(`• Zahlungssysteme: ${fmtList(v.paymentSystems)}`)
      if (v.externalIntegrations.length)
        lines.push(`• Integrationen: ${fmtList(v.externalIntegrations)}`)
      if (v.securityAndLoad.length)
        lines.push(`• Sicherheit & Skalierung: ${fmtList(v.securityAndLoad)}`)
      if (v.integrationNotes.trim()) lines.push(`• API-Hinweise: ${v.integrationNotes.trim()}`)
    }

    if (
      v.contentReadiness.length ||
      v.seoAndMarketing.length ||
      v.analyticsTools.length ||
      v.hostingAndDeployment.trim()
    ) {
      lines.push('')
      lines.push('=== 08. CONTENT, SEO & INFRASTRUKTUR ===')
      if (v.contentReadiness.length) lines.push(`• Inhalte: ${fmtList(v.contentReadiness)}`)
      if (v.seoAndMarketing.length) lines.push(`• SEO: ${fmtList(v.seoAndMarketing)}`)
      if (v.analyticsTools.length) lines.push(`• Analytics: ${fmtList(v.analyticsTools)}`)
      if (v.hostingAndDeployment.trim())
        lines.push(`• Hosting & CI/CD: ${v.hostingAndDeployment.trim()}`)
    }

    lines.push('')
    lines.push('=== 09. ZEITPLAN, BUDGET & VERTRAGSRAHMEN ===')
    lines.push(`• Zeitrahmen: ${fmtStr(v.timeline)}`)
    if (v.targetLaunchDate.trim()) lines.push(`• Zieltermin: ${v.targetLaunchDate.trim()}`)
    lines.push(`• Budgetrahmen: ${fmtStr(v.budget)}`)
    if (v.terms.length) lines.push(`• Vertragsbedingungen: ${fmtList(v.terms)}`)

    if (v.message.trim() || v.materialsLinks.trim() || v.additionalNotes.trim()) {
      lines.push('')
      lines.push('=== 10. ZUSAMMENFASSUNG & UNTERLAGEN ===')
      if (v.materialsLinks.trim()) lines.push(`• Links & Unterlagen: ${v.materialsLinks.trim()}`)
      if (v.message.trim()) lines.push(v.message.trim())
      if (v.additionalNotes.trim()) {
        if (v.message.trim()) lines.push('')
        lines.push(`Ergänzende Hinweise: ${v.additionalNotes.trim()}`)
      }
    }

    return lines.join('\n')
  }

  if (loc === 'zh') {
    lines.push('您好 Andrew！以下提交我们的结构化产品与技术架构需求简报。')
    lines.push('')
    lines.push('=== 01. 客户与决策信息 ===')
    lines.push(`• 姓名与职位：${fmtStr([v.name.trim(), v.role.trim()].filter(Boolean).join(' · '))}`)
    lines.push(`• 公司 / 项目：${fmtStr(v.company)}`)
    if (v.industry.trim()) lines.push(`• 所属行业：${v.industry.trim()}`)
    lines.push(`• 联系方式：${fmtStr(v.contact)}`)
    if (v.email.trim()) lines.push(`• 商务邮箱：${v.email.trim()}`)
    if (v.currentSite.trim()) lines.push(`• 现有网站：${v.currentSite.trim()}`)
    if (v.preferredChannel.trim()) lines.push(`• 偏好沟通方式：${v.preferredChannel.trim()}`)
    if (v.timezoneCity.trim()) lines.push(`• 所在城市 / 时区：${v.timezoneCity.trim()}`)
    if (v.decisionMaker.trim()) lines.push(`• 决策机制：${v.decisionMaker.trim()}`)

    if (
      v.launchReason.length ||
      v.monetizationModel.length ||
      v.businessGoals.trim() ||
      v.uspAndOffer.trim() ||
      v.competitors.trim()
    ) {
      lines.push('')
      lines.push('=== 02. 商业背景与核心指标 (KPI) ===')
      if (v.launchReason.length) lines.push(`• 启动背景：${fmtList(v.launchReason)}`)
      if (v.monetizationModel.length) lines.push(`• 商业/转化模式：${fmtList(v.monetizationModel)}`)
      if (v.businessGoals.trim()) lines.push(`• 业务目标与 KPI：${v.businessGoals.trim()}`)
      if (v.uspAndOffer.trim()) lines.push(`• 核心产品与差异化优势：${v.uspAndOffer.trim()}`)
      if (v.competitors.trim()) lines.push(`• 主要竞品参考：${v.competitors.trim()}`)
    }

    if (
      v.audienceSegments.trim() ||
      v.geography.length ||
      v.languages.length ||
      v.devicePriority.trim() ||
      v.primaryConversionAction.length ||
      v.userRoles.length ||
      v.keyUserScenarios.trim()
    ) {
      lines.push('')
      lines.push('=== 03. 目标受众与用户路径 ===')
      if (v.audienceSegments.trim()) lines.push(`• 目标受众群体：${v.audienceSegments.trim()}`)
      if (v.geography.length) lines.push(`• 目标市场区域：${fmtList(v.geography)}`)
      if (v.languages.length) lines.push(`• 界面语言版本：${fmtList(v.languages)}`)
      if (v.devicePriority.trim()) lines.push(`• 终端设备优先级：${v.devicePriority.trim()}`)
      if (v.primaryConversionAction.length)
        lines.push(`• 核心转化动作：${fmtList(v.primaryConversionAction)}`)
      if (v.userRoles.length) lines.push(`• 系统用户角色：${fmtList(v.userRoles)}`)
      if (v.keyUserScenarios.trim()) lines.push(`• 关键使用场景：${v.keyUserScenarios.trim()}`)
    }

    lines.push('')
    lines.push('=== 04. 产品范围与功能模块 ===')
    lines.push(`• 产品形态：${fmtStr(v.type)}`)
    if (v.stage.trim()) lines.push(`• 当前阶段：${v.stage.trim()}`)
    if (v.ExistingAssets.length) lines.push(`• 已有项目资料：${fmtList(v.ExistingAssets)}`)
    if (v.screenScale.trim()) lines.push(`• 预估页面/屏幕规模：${v.screenScale.trim()}`)
    if (v.modules.length) lines.push(`• 所需功能模块：${fmtList(v.modules)}`)
    if (v.sitemapDetails.trim()) lines.push(`• 页面结构与业务逻辑：${v.sitemapDetails.trim()}`)

    if (
      v.brandIdentityState.trim() ||
      v.visualTheme.trim() ||
      v.motionAnd3dLevel.trim() ||
      v.designMood.length ||
      v.designReferences.trim() ||
      v.designAntiReferences.trim()
    ) {
      lines.push('')
      lines.push('=== 05. 视觉系统、UX/UI 与 3D 动效 ===')
      if (v.brandIdentityState.trim()) lines.push(`• 品牌视觉现状：${v.brandIdentityState.trim()}`)
      if (v.visualTheme.trim()) lines.push(`• 界面色调偏好：${v.visualTheme.trim()}`)
      if (v.motionAnd3dLevel.trim()) lines.push(`• 动效与 3D WebGL 层级：${v.motionAnd3dLevel.trim()}`)
      if (v.designMood.length) lines.push(`• 视觉气质关键词：${fmtList(v.designMood)}`)
      if (v.designReferences.trim()) lines.push(`• 欣赏的参考案例：${v.designReferences.trim()}`)
      if (v.designAntiReferences.trim()) lines.push(`• 需避免的风格禁忌：${v.designAntiReferences.trim()}`)
    }

    if (v.mobilePlatforms.trim() || v.nativeCapabilities.length || v.storePublishing.trim()) {
      lines.push('')
      lines.push('=== 06. 移动端与跨平台研发 ===')
      if (v.mobilePlatforms.trim()) lines.push(`• 目标运行平台：${v.mobilePlatforms.trim()}`)
      if (v.nativeCapabilities.length)
        lines.push(`• 原生硬件与系统能力：${fmtList(v.nativeCapabilities)}`)
      if (v.storePublishing.trim()) lines.push(`• 应用商店发布：${v.storePublishing.trim()}`)
    }

    if (
      v.backendArchitecture.trim() ||
      v.cmsPreference.trim() ||
      v.paymentSystems.length ||
      v.externalIntegrations.length ||
      v.securityAndLoad.length ||
      v.integrationNotes.trim()
    ) {
      lines.push('')
      lines.push('=== 07. 后端架构、支付与接口集成 ===')
      if (v.backendArchitecture.trim()) lines.push(`• 后端架构：${v.backendArchitecture.trim()}`)
      if (v.cmsPreference.trim()) lines.push(`• 内容管理后台 (CMS)：${v.cmsPreference.trim()}`)
      if (v.paymentSystems.length) lines.push(`• 支付与计费渠道：${fmtList(v.paymentSystems)}`)
      if (v.externalIntegrations.length)
        lines.push(`• 第三方服务集成：${fmtList(v.externalIntegrations)}`)
      if (v.securityAndLoad.length) lines.push(`• 安全合规与并发要求：${fmtList(v.securityAndLoad)}`)
      if (v.integrationNotes.trim()) lines.push(`• 接口对接补充说明：${v.integrationNotes.trim()}`)
    }

    if (
      v.contentReadiness.length ||
      v.seoAndMarketing.length ||
      v.analyticsTools.length ||
      v.hostingAndDeployment.trim()
    ) {
      lines.push('')
      lines.push('=== 08. 内容资产、SEO 与基础设施 ===')
      if (v.contentReadiness.length) lines.push(`• 内容准备情况：${fmtList(v.contentReadiness)}`)
      if (v.seoAndMarketing.length) lines.push(`• 技术 SEO 要求：${fmtList(v.seoAndMarketing)}`)
      if (v.analyticsTools.length) lines.push(`• 数据统计与埋点：${fmtList(v.analyticsTools)}`)
      if (v.hostingAndDeployment.trim()) lines.push(`• 云端部署与 CI/CD：${v.hostingAndDeployment.trim()}`)
    }

    lines.push('')
    lines.push('=== 09. 周期排期、预算区间与商务条款 ===')
    lines.push(`• 期望上线周期：${fmtStr(v.timeline)}`)
    if (v.targetLaunchDate.trim()) lines.push(`• 明确上线节点/日期：${v.targetLaunchDate.trim()}`)
    lines.push(`• 预估预算区间：${fmtStr(v.budget)}`)
    if (v.terms.length) lines.push(`• 商务与源码交付条款：${fmtList(v.terms)}`)

    if (v.message.trim() || v.materialsLinks.trim() || v.additionalNotes.trim()) {
      lines.push('')
      lines.push('=== 10. 项目需求概述与参考资料 ===')
      if (v.materialsLinks.trim()) lines.push(`• 参考文档与设计链接：${v.materialsLinks.trim()}`)
      if (v.message.trim()) lines.push(v.message.trim())
      if (v.additionalNotes.trim()) {
        if (v.message.trim()) lines.push('')
        lines.push(`补充说明与问题：${v.additionalNotes.trim()}`)
      }
    }

    return lines.join('\n')
  }

  lines.push('Hi Andrew! Sharing our structured project & architecture brief.')
  lines.push('')
  lines.push('=== 01. CLIENT & STAKEHOLDERS ===')
  lines.push(`• Name & Role: ${fmtStr([v.name.trim(), v.role.trim()].filter(Boolean).join(', '))}`)
  lines.push(`• Company / Project: ${fmtStr(v.company)}`)
  if (v.industry.trim()) lines.push(`• Industry: ${v.industry.trim()}`)
  lines.push(`• Contact: ${fmtStr(v.contact)}`)
  if (v.email.trim()) lines.push(`• Email: ${v.email.trim()}`)
  if (v.currentSite.trim()) lines.push(`• Current Website: ${v.currentSite.trim()}`)
  if (v.preferredChannel.trim()) lines.push(`• Preferred Channel: ${v.preferredChannel.trim()}`)
  if (v.timezoneCity.trim()) lines.push(`• Location / Timezone: ${v.timezoneCity.trim()}`)
  if (v.decisionMaker.trim()) lines.push(`• Decision Process: ${v.decisionMaker.trim()}`)

  if (
    v.launchReason.length ||
    v.monetizationModel.length ||
    v.businessGoals.trim() ||
    v.uspAndOffer.trim() ||
    v.competitors.trim()
  ) {
    lines.push('')
    lines.push('=== 02. BUSINESS CONTEXT & KPIs ===')
    if (v.launchReason.length) lines.push(`• Project Drivers: ${fmtList(v.launchReason)}`)
    if (v.monetizationModel.length) lines.push(`• Business Model: ${fmtList(v.monetizationModel)}`)
    if (v.businessGoals.trim()) lines.push(`• Goals & KPIs: ${v.businessGoals.trim()}`)
    if (v.uspAndOffer.trim()) lines.push(`• Value Proposition: ${v.uspAndOffer.trim()}`)
    if (v.competitors.trim()) lines.push(`• Competitors: ${v.competitors.trim()}`)
  }

  if (
    v.audienceSegments.trim() ||
    v.geography.length ||
    v.languages.length ||
    v.devicePriority.trim() ||
    v.primaryConversionAction.length ||
    v.userRoles.length ||
    v.keyUserScenarios.trim()
  ) {
    lines.push('')
    lines.push('=== 03. AUDIENCE & USER FLOWS ===')
    if (v.audienceSegments.trim()) lines.push(`• Target Audience: ${v.audienceSegments.trim()}`)
    if (v.geography.length) lines.push(`• Markets: ${fmtList(v.geography)}`)
    if (v.languages.length) lines.push(`• Languages: ${fmtList(v.languages)}`)
    if (v.devicePriority.trim()) lines.push(`• Device Priority: ${v.devicePriority.trim()}`)
    if (v.primaryConversionAction.length)
      lines.push(`• Primary Conversions: ${fmtList(v.primaryConversionAction)}`)
    if (v.userRoles.length) lines.push(`• User Roles: ${fmtList(v.userRoles)}`)
    if (v.keyUserScenarios.trim()) lines.push(`• Key Journeys: ${v.keyUserScenarios.trim()}`)
  }

  lines.push('')
  lines.push('=== 04. PRODUCT SCOPE & MODULES ===')
  lines.push(`• Direction: ${fmtStr(v.type)}`)
  if (v.stage.trim()) lines.push(`• Stage: ${v.stage.trim()}`)
  if (v.ExistingAssets.length) lines.push(`• Existing Assets: ${fmtList(v.ExistingAssets)}`)
  if (v.screenScale.trim()) lines.push(`• Scale: ${v.screenScale.trim()}`)
  if (v.modules.length) lines.push(`• Functional Modules: ${fmtList(v.modules)}`)
  if (v.sitemapDetails.trim()) lines.push(`• Sitemap & Logic: ${v.sitemapDetails.trim()}`)

  if (
    v.brandIdentityState.trim() ||
    v.visualTheme.trim() ||
    v.motionAnd3dLevel.trim() ||
    v.designMood.length ||
    v.designReferences.trim() ||
    v.designAntiReferences.trim()
  ) {
    lines.push('')
    lines.push('=== 05. DESIGN, UX/UI & 3D ===')
    if (v.brandIdentityState.trim()) lines.push(`• Brand Identity: ${v.brandIdentityState.trim()}`)
    if (v.visualTheme.trim()) lines.push(`• Visual Theme: ${v.visualTheme.trim()}`)
    if (v.motionAnd3dLevel.trim()) lines.push(`• Motion & 3D: ${v.motionAnd3dLevel.trim()}`)
    if (v.designMood.length) lines.push(`• Aesthetic Tone: ${fmtList(v.designMood)}`)
    if (v.designReferences.trim()) lines.push(`• Visual References: ${v.designReferences.trim()}`)
    if (v.designAntiReferences.trim()) lines.push(`• Avoid: ${v.designAntiReferences.trim()}`)
  }

  if (v.mobilePlatforms.trim() || v.nativeCapabilities.length || v.storePublishing.trim()) {
    lines.push('')
    lines.push('=== 06. MOBILE ENGINEERING ===')
    if (v.mobilePlatforms.trim()) lines.push(`• Platforms: ${v.mobilePlatforms.trim()}`)
    if (v.nativeCapabilities.length)
      lines.push(`• Native Capabilities: ${fmtList(v.nativeCapabilities)}`)
    if (v.storePublishing.trim()) lines.push(`• App Store Publishing: ${v.storePublishing.trim()}`)
  }

  if (
    v.backendArchitecture.trim() ||
    v.cmsPreference.trim() ||
    v.paymentSystems.length ||
    v.externalIntegrations.length ||
    v.securityAndLoad.length ||
    v.integrationNotes.trim()
  ) {
    lines.push('')
    lines.push('=== 07. BACKEND & INTEGRATIONS ===')
    if (v.backendArchitecture.trim()) lines.push(`• Backend: ${v.backendArchitecture.trim()}`)
    if (v.cmsPreference.trim()) lines.push(`• CMS: ${v.cmsPreference.trim()}`)
    if (v.paymentSystems.length) lines.push(`• Payments: ${fmtList(v.paymentSystems)}`)
    if (v.externalIntegrations.length)
      lines.push(`• Integrations: ${fmtList(v.externalIntegrations)}`)
    if (v.securityAndLoad.length) lines.push(`• Security & Scale: ${fmtList(v.securityAndLoad)}`)
    if (v.integrationNotes.trim()) lines.push(`• API Notes: ${v.integrationNotes.trim()}`)
  }

  if (
    v.contentReadiness.length ||
    v.seoAndMarketing.length ||
    v.analyticsTools.length ||
    v.hostingAndDeployment.trim()
  ) {
    lines.push('')
    lines.push('=== 08. CONTENT, SEO & INFRASTRUCTURE ===')
    if (v.contentReadiness.length) lines.push(`• Content: ${fmtList(v.contentReadiness)}`)
    if (v.seoAndMarketing.length) lines.push(`• SEO: ${fmtList(v.seoAndMarketing)}`)
    if (v.analyticsTools.length) lines.push(`• Analytics: ${fmtList(v.analyticsTools)}`)
    if (v.hostingAndDeployment.trim()) lines.push(`• Hosting & CI/CD: ${v.hostingAndDeployment.trim()}`)
  }

  lines.push('')
  lines.push('=== 09. TIMELINE, BUDGET & LEGAL ===')
  lines.push(`• Timeline: ${fmtStr(v.timeline)}`)
  if (v.targetLaunchDate.trim()) lines.push(`• Target Date: ${v.targetLaunchDate.trim()}`)
  lines.push(`• Budget Range: ${fmtStr(v.budget)}`)
  if (v.terms.length) lines.push(`• Legal & Billing: ${fmtList(v.terms)}`)

  if (v.message.trim() || v.materialsLinks.trim() || v.additionalNotes.trim()) {
    lines.push('')
    lines.push('=== 10. SUMMARY & MATERIALS ===')
    if (v.materialsLinks.trim()) lines.push(`• Materials & Links: ${v.materialsLinks.trim()}`)
    if (v.message.trim()) lines.push(v.message.trim())
    if (v.additionalNotes.trim()) {
      if (v.message.trim()) lines.push('')
      lines.push(`Additional Notes: ${v.additionalNotes.trim()}`)
    }
  }

  return lines.join('\n')
}

export function composeFullBriefText(locale: Locale, v: FullBriefValues): string {
  return formatFullBriefText(locale, v)
}

export function composeBriefEmailSubject(locale: Locale, v: FullBriefValues): string {
  const loc = resolveBriefLocale(locale)
  const sender = v.company.trim() || v.name.trim()
  const track = v.type.trim()

  if (loc === 'zh') {
    const parts = ['项目需求简报', sender, track].filter(Boolean)
    return parts.join(' · ')
  }
  if (loc === 'de') {
    const parts = ['Projektbriefing', sender, track].filter(Boolean)
    return parts.join(' — ')
  }
  if (loc === 'ru') {
    const parts = ['Бриф на разработку', sender, track].filter(Boolean)
    return parts.join(' — ')
  }
  const parts = ['Project Brief', sender, track].filter(Boolean)
  return parts.join(' — ')
}

export function buildBriefMailtoHref(
  locale: Locale,
  v: FullBriefValues,
  recipientEmail: string,
): string {
  const subject = composeBriefEmailSubject(locale, v)
  const fullBody = formatFullBriefText(locale, v)
  const encodedFull = encodeURIComponent(fullBody)

  // Keep mailto URL safely within OS/browser URI handler limits (~1800 encoded chars)
  if (encodedFull.length <= 1750) {
    return `mailto:${recipientEmail}?subject=${encodeURIComponent(subject)}&body=${encodedFull}`
  }

  const loc = resolveBriefLocale(locale)
  const clipNotice: Record<SupportedBriefLocale, string> = {
    zh: '\n\n（注：完整 10 模块需求简报已自动复制到剪贴板，您可直接粘贴至邮件正文，或附上导出的 PDF 简报。）',
    de: '\n\n(Hinweis: Das vollständige Briefing wurde in Ihre Zwischenablage kopiert – bitte fügen Sie es hier ein oder hängen Sie das PDF an.)',
    ru: '\n\n(Полный текст брифа также скопирован в буфер обмена — вы можете вставить его в письмо или прикрепить PDF.)',
    en: '\n\n(Note: The full multi-section brief has also been copied to your clipboard — paste it below or attach the exported PDF.)',
  }
  const compactBody = `${formatExpressBriefText(locale, v)}${clipNotice[loc]}`
  return `mailto:${recipientEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(compactBody)}`
}
