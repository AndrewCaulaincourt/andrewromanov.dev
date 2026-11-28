import type { Locale } from './content'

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

export const BRIEF_STORAGE_KEY = 'andrew_romanov_full_brief_v2'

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

function normalizeBriefValues(values: FullBriefValues): FullBriefValues {
  const next: FullBriefValues = { ...values }
  const singleKeys: Array<'type' | 'timeline' | 'budget'> = ['type', 'timeline', 'budget']
  singleKeys.forEach((key) => {
    const mapped = LEGACY_SINGLE_VALUE_MAP[next[key]]
    if (mapped) next[key] = mapped
  })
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

export function getBriefSchema(locale: Locale) {
  const isRu = locale === 'ru'

  if (isRu) {
    return {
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

      // Presets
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
      channels: ['Telegram (приоритет)', 'Telegram + созвон (Zoom / Google Meet)', 'Email + Telegram', 'WhatsApp / Телефон'],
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

      geographies: ['Россия', 'СНГ', 'Европа / США / Global', 'MENA / Азия', 'Локальный регион (СПб / Мск)'],
      languageOptions: ['Русский (RU)', 'Английский (EN)', 'Двуязычный (RU + EN)', '3+ языка (мультиязычность)'],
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
        'Мультиязычная маршрутизация (RU / EN)',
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
    }
  }

  return {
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
    channels: ['Telegram (Primary)', 'Telegram + Video Call (Meet / Zoom)', 'Email + Telegram', 'WhatsApp / Phone'],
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

    geographies: ['Global / Worldwide', 'North America & Europe', 'CIS / Eastern Europe', 'MENA / Asia', 'Local / Regional'],
    languageOptions: ['English (EN)', 'Russian (RU)', 'Bilingual (EN + RU)', 'Multi-language (3+ locales)'],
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
      'Multi-language Routing (EN / RU)',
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
  }
}

export function translateBriefPresetsToLocale(
  values: FullBriefValues,
  targetLocale: Locale,
): FullBriefValues {
  const sourceLocale: Locale = targetLocale === 'ru' ? 'en' : 'ru'
  const src = getBriefSchema(sourceLocale)
  const dst = getBriefSchema(targetLocale)

  const buildPairMap = (fromArr: string[], toArr: string[]): Map<string, string> => {
    const map = new Map<string, string>()
    const len = Math.min(fromArr.length, toArr.length)
    for (let i = 0; i < len; i += 1) {
      map.set(fromArr[i], toArr[i])
    }
    return map
  }

  const mapSingle = (val: string, fromArr: string[], toArr: string[]) => {
    if (!val) return val
    return buildPairMap(fromArr, toArr).get(val) ?? val
  }

  const mapMulti = (arr: string[], fromArr: string[], toArr: string[]) => {
    if (arr.length === 0) return arr
    const pairMap = buildPairMap(fromArr, toArr)
    return Array.from(new Set(arr.map((item) => pairMap.get(item) ?? item)))
  }

  // Explicit 1:1 maps for lists where RU and EN order or granularity differs
  const languagePairs: Array<[string, string]> = [
    ['Русский (RU)', 'Russian (RU)'],
    ['Английский (EN)', 'English (EN)'],
    ['Двуязычный (RU + EN)', 'Bilingual (EN + RU)'],
    ['3+ языка (мультиязычность)', 'Multi-language (3+ locales)'],
  ]
  const analyticsPairs: Array<[string, string]> = [
    ['Яндекс.Метрика + Вебвизор + настройка целей', 'Yandex Metrica + conversion goals'],
    ['Google Analytics 4 + Google Tag Manager', 'Google Analytics 4 + Tag Manager'],
    ['Электронная коммерция (E-commerce события)', 'E-commerce funnel & event tracking'],
    ['Сквозная аналитика / UTM-метки в CRM и Telegram', 'End-to-end UTM attribution into CRM / Telegram'],
    ['Мобильная аналитика (AppMetrica / Firebase / Crashlytics)', 'Mobile analytics & Crashlytics'],
  ]
  const paymentPairs: Array<[string, string]> = [
    ['Оплата не требуется', 'No online payments needed'],
    ['Т-Банк / Сбер / Альфа / ЮKassa / CloudPayments (РФ)', 'Regional acquiring (T-Bank / YooKassa / CloudPayments / SBP)'],
    ['СБП (Система быстрых платежей / QR)', 'Regional acquiring (T-Bank / YooKassa / CloudPayments / SBP)'],
    ['Stripe / PayPal / международный эквайринг', 'Stripe / PayPal / International cards'],
    ['Выставление PDF-счетов для юрлиц и ИП', 'Automated B2B PDF invoicing'],
    ['Рекуррентные списания / подписки', 'Recurring SaaS subscriptions'],
  ]
  const securityPairs: Array<[string, string]> = [
    ['Стандартная защита (HTTPS, валидация, защита от спама)', 'Standard production security (TLS, validation, rate-limiting)'],
    ['Соответствие 152-ФЗ (хранение ПДн на серверах в РФ)', 'GDPR / regional data residency compliance'],
    ['Соответствие GDPR / международным требованиям', 'GDPR / regional data residency compliance'],
    ['Ролевое разграничение прав и журнал действий (Audit Log)', 'Role-based access control (RBAC) & audit logs'],
    ['Высокая нагрузка / защита от DDoS / CDN', 'High-concurrency / DDoS mitigation / CDN'],
    ['Автоматическое резервное копирование БД', 'Automated database backups & disaster recovery'],
  ]

  const mapExplicitPairs = (arr: string[], pairs: Array<[string, string]>) => {
    if (arr.length === 0) return arr
    const map = new Map<string, string>()
    pairs.forEach(([ruStr, enStr]) => {
      if (targetLocale === 'en') {
        if (!map.has(ruStr)) map.set(ruStr, enStr)
      } else {
        if (!map.has(enStr)) map.set(enStr, ruStr)
      }
    })
    return Array.from(new Set(arr.map((item) => map.get(item) ?? item)))
  }

  return normalizeBriefValues({
    ...values,
    industry: mapSingle(values.industry, src.industries, dst.industries),
    preferredChannel: mapSingle(values.preferredChannel, src.channels, dst.channels),
    decisionMaker: mapSingle(values.decisionMaker, src.decisionMakers, dst.decisionMakers),
    launchReason: mapMulti(values.launchReason, src.launchReasons, dst.launchReasons),
    monetizationModel: mapMulti(values.monetizationModel, src.monetizationModels, dst.monetizationModels),
    geography: mapMulti(values.geography, src.geographies, dst.geographies),
    languages: mapExplicitPairs(values.languages, languagePairs),
    devicePriority: mapSingle(values.devicePriority, src.devicePriorities, dst.devicePriorities),
    primaryConversionAction: mapMulti(values.primaryConversionAction, src.conversionActions, dst.conversionActions),
    userRoles: mapMulti(values.userRoles, src.userRoleOptions, dst.userRoleOptions),
    type: mapSingle(values.type, src.typePresets, dst.typePresets),
    stage: mapSingle(values.stage, src.stagePresets, dst.stagePresets),
    ExistingAssets: mapMulti(values.ExistingAssets, src.existingAssetsOptions, dst.existingAssetsOptions),
    screenScale: mapSingle(values.screenScale, src.screenScales, dst.screenScales),
    modules: mapMulti(values.modules, src.modulePresets, dst.modulePresets),
    brandIdentityState: mapSingle(values.brandIdentityState, src.brandStates, dst.brandStates),
    visualTheme: mapSingle(values.visualTheme, src.visualThemes, dst.visualThemes),
    motionAnd3dLevel: mapSingle(values.motionAnd3dLevel, src.motionLevels, dst.motionLevels),
    designMood: mapMulti(values.designMood, src.designMoods, dst.designMoods),
    mobilePlatforms: mapSingle(values.mobilePlatforms, src.mobilePlatformOptions, dst.mobilePlatformOptions),
    nativeCapabilities: mapMulti(values.nativeCapabilities, src.nativeCapabilityOptions, dst.nativeCapabilityOptions),
    storePublishing: mapSingle(values.storePublishing, src.storePublishingOptions, dst.storePublishingOptions),
    backendArchitecture: mapSingle(values.backendArchitecture, src.backendOptions, dst.backendOptions),
    cmsPreference: mapSingle(values.cmsPreference, src.cmsOptions, dst.cmsOptions),
    paymentSystems: mapExplicitPairs(values.paymentSystems, paymentPairs),
    externalIntegrations: mapMulti(values.externalIntegrations, src.integrationOptions, dst.integrationOptions),
    securityAndLoad: mapExplicitPairs(values.securityAndLoad, securityPairs),
    contentReadiness: mapMulti(values.contentReadiness, src.contentOptions, dst.contentOptions),
    seoAndMarketing: mapMulti(values.seoAndMarketing, src.seoOptions, dst.seoOptions),
    analyticsTools: mapExplicitPairs(values.analyticsTools, analyticsPairs),
    hostingAndDeployment: mapSingle(values.hostingAndDeployment, src.hostingOptions, dst.hostingOptions),
    timeline: mapSingle(values.timeline, src.timelinePresets, dst.timelinePresets),
    budget: mapSingle(values.budget, src.budgetPresets, dst.budgetPresets),
    terms: mapMulti(values.terms, src.termPresets, dst.termPresets),
  })
}

export function composeFullBriefText(locale: Locale, v: FullBriefValues): string {
  const isRu = locale === 'ru'
  const dash = isRu ? 'не указано' : 'not specified'
  const fmtList = (arr: string[]) => (arr.length > 0 ? arr.join(', ') : dash)
  const fmtStr = (s: string) => s.trim() || dash

  const lines: string[] = []
  if (isRu) {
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
