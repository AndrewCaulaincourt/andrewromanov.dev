import { articles, dictionary, profile, type Article, type Locale } from './content'
import type { LegalDocumentPayload } from './legalContent'

export type SeoRouteKey =
  | 'home'
  | 'work'
  | 'about'
  | 'journal'
  | 'contact'
  | 'article'
  | 'legal'
  | 'notFound'

export type HreflangEntry = {
  hreflang: string
  href: string
}

export type OgLocaleCode = 'ru_RU' | 'en_US' | 'de_DE' | 'zh_CN'

export type ResolvedSeoPayload = {
  locale: Locale
  title: string
  description: string
  keywords: string
  canonicalUrl: string
  ruUrl: string
  enUrl: string
  deUrl: string
  zhUrl: string
  ogType: 'website' | 'article'
  ogLocale: OgLocaleCode
  ogAlternateLocale: string
  ogAlternateLocales: string[]
  ogImage: string
  ogImageAlt: string
  robots: string
  publishedTime?: string
  articleSection?: string
  hreflangs: HreflangEntry[]
  jsonLd: Record<string, unknown>
}

const SITE_URL = profile.siteUrl

const OG_LOCALE_BY_LOCALE: Record<Locale, OgLocaleCode> = {
  ru: 'ru_RU',
  en: 'en_US',
  de: 'de_DE',
  zh: 'zh_CN',
}

const ALL_OG_LOCALES: readonly OgLocaleCode[] = ['ru_RU', 'en_US', 'de_DE', 'zh_CN']

const AREAS_SERVED = [
  { '@type': 'Country', name: 'Russia' },
  { '@type': 'Place', name: 'Europe' },
  { '@type': 'Country', name: 'Germany' },
  { '@type': 'Country', name: 'Austria' },
  { '@type': 'Country', name: 'Switzerland' },
  { '@type': 'Country', name: 'Netherlands' },
  { '@type': 'Country', name: 'United Kingdom' },
  { '@type': 'Country', name: 'United States' },
  { '@type': 'Country', name: 'United Arab Emirates' },
  { '@type': 'Country', name: 'China' },
  { '@type': 'AdministrativeArea', name: 'Hong Kong' },
  { '@type': 'Place', name: 'Taiwan' },
  { '@type': 'Country', name: 'Singapore' },
  { '@type': 'Country', name: 'Japan' },
  { '@type': 'Country', name: 'South Korea' },
  { '@type': 'Place', name: 'Asia' },
  { '@type': 'Place', name: 'Worldwide' },
]

export function buildHreflangClusterForSubpath(subPath: string): HreflangEntry[] {
  const normalized = subPath ? (subPath.startsWith('/') ? subPath : `/${subPath}`) : ''
  const ruUrl = `${SITE_URL}/ru${normalized}`
  const enUrl = `${SITE_URL}/en${normalized}`
  const deUrl = `${SITE_URL}/de${normalized}`
  const zhUrl = `${SITE_URL}/zh${normalized}`
  return buildHreflangCluster(ruUrl, enUrl, deUrl, zhUrl)
}

export function buildHreflangCluster(subPath: string): HreflangEntry[]
export function buildHreflangCluster(
  ruUrl: string,
  enUrl: string,
  deUrl?: string,
  zhUrl?: string,
): HreflangEntry[]
export function buildHreflangCluster(
  ruUrlOrSubPath: string,
  enUrl?: string,
  deUrl?: string,
  zhUrl?: string,
): HreflangEntry[] {
  if (enUrl === undefined) {
    const sub = ruUrlOrSubPath.startsWith('http')
      ? ruUrlOrSubPath.replace(/^https?:\/\/[^/]+\/(?:ru|en|de|zh)/, '')
      : ruUrlOrSubPath
    return buildHreflangClusterForSubpath(sub)
  }

  const ru = ruUrlOrSubPath
  const en = enUrl
  const de = deUrl ?? en.replace(/\/en(?=\/|$)/, '/de')
  const zh = zhUrl ?? en.replace(/\/en(?=\/|$)/, '/zh')
  const xDefault = en === `${SITE_URL}/en` ? `${SITE_URL}/` : en

  return [
    { hreflang: 'ru', href: ru },
    { hreflang: 'ru-RU', href: ru },
    { hreflang: 'en', href: en },
    { hreflang: 'en-US', href: en },
    { hreflang: 'en-GB', href: en },
    { hreflang: 'de', href: de },
    { hreflang: 'de-DE', href: de },
    { hreflang: 'de-AT', href: de },
    { hreflang: 'de-CH', href: de },
    { hreflang: 'zh', href: zh },
    { hreflang: 'zh-Hans', href: zh },
    { hreflang: 'zh-CN', href: zh },
    { hreflang: 'zh-SG', href: zh },
    { hreflang: 'x-default', href: xDefault },
  ]
}

function getDefaultOgImage(locale: Locale): string {
  switch (locale) {
    case 'ru':
      return `${SITE_URL}/og-cover-ru.jpg?v=3`
    case 'de':
      return `${SITE_URL}/og-cover-de.jpg?v=3`
    case 'zh':
      return `${SITE_URL}/og-cover-zh.jpg?v=3`
    default:
      return `${SITE_URL}/og-cover.jpg?v=3`
  }
}

function getDefaultOgImageAlt(locale: Locale): string {
  switch (locale) {
    case 'ru':
      return 'Андрей Романов — Разработка сайтов, 3D WebGL и мобильных приложений полного цикла'
    case 'de':
      return 'Andrew Romanov — Full-Cycle Web-Plattformen, 3D WebGL & Flutter App-Entwicklung'
    case 'zh':
      return 'Andrew Romanov — 全栈 Web 平台、3D WebGL 与 Flutter 跨平台移动应用研发'
    default:
      return 'Andrew Romanov — Full-Cycle Web, 3D WebGL & Cross-Platform Mobile Engineering'
  }
}

function resolveArticleOgImage(article: Article, locale: Locale): string {
  if (!article.cover) return getDefaultOgImage(locale)
  const cleanCover = article.cover.split('?')[0]
  if (cleanCover.endsWith('.jpg') || cleanCover.endsWith('.jpeg') || cleanCover.endsWith('.png')) {
    return `${SITE_URL}${article.cover}`
  }
  return getDefaultOgImage(locale)
}

function getAuthorName(locale: Locale): string {
  return profile.name[locale] ?? (locale === 'ru' ? 'Андрей Романов' : 'Andrew Romanov')
}

function getHomeLabel(locale: Locale): string {
  switch (locale) {
    case 'ru':
      return 'Главная'
    case 'de':
      return 'Startseite'
    case 'zh':
      return '首页'
    default:
      return 'Home'
  }
}

function buildBaseGraph(locale: Locale): Array<Record<string, unknown>> {
  const personName = getAuthorName(locale)
  const alternateName = locale === 'ru' ? 'Andrew Romanov' : 'Андрей Романов'

  const jobTitleMap: Record<Locale, string> = {
    ru: 'Разработчик веб-сайтов и мобильных приложений полного цикла',
    en: 'Full-Cycle Web & Mobile Software Developer',
    de: 'Full-Cycle Web- & Mobile-App-Entwickler',
    zh: '全栈 Web 与跨平台移动应用研发工程师',
  }

  const personDescriptionMap: Record<Locale, string> = {
    ru: 'Андрей Романов — разработчик веб-сайтов под ключ, интерактивных 3D WebGL-интерфейсов на React/TypeScript, кроссплатформенных приложений на Flutter (iOS/Android) и серверных систем на Go (Санкт-Петербург).',
    en: 'Andrew Romanov — full-cycle software developer building custom React & 3D WebGL web platforms, cross-platform Flutter apps (iOS & Android), native Swift/Kotlin bridges, and Go backend systems for clients worldwide.',
    de: 'Andrew Romanov — Full-Cycle Software-Entwickler für maßgeschneiderte React- & 3D-WebGL-Plattformen, plattformübergreifende Flutter-Apps (iOS & Android), native Swift-/Kotlin-Bridges und Go-Backends im DACH-Raum und weltweit.',
    zh: 'Andrew Romanov — 独立全栈软件工程师，专注定制 React 与 3D WebGL 交互平台、Flutter 跨平台移动应用（iOS 与 Android）、Swift/Kotlin 原生桥接及 Go 高并发后端系统研发，服务全球客户。',
  }

  const alumniMap: Record<Locale, string> = {
    ru: 'РГПУ им. А. И. Герцена — Информатика и вычислительная техника',
    en: 'Herzen University — Computer Science & Software Engineering',
    de: 'Herzen-Universität — Informatik & Software Engineering',
    zh: '赫尔岑国立师范大学 — 计算机科学与软件工程',
  }

  const websiteNameMap: Record<Locale, string> = {
    ru: 'Андрей Романов — Web & Mobile разработка',
    en: 'Andrew Romanov — Web & Mobile Engineering',
    de: 'Andrew Romanov — Web- & App-Entwicklung',
    zh: 'Andrew Romanov — 全栈 Web 与移动应用研发',
  }

  const serviceNameMap: Record<Locale, string> = {
    ru: 'Разработка веб-платформ и мобильных приложений полного цикла',
    en: 'Full-Cycle Web Platform & Mobile App Engineering',
    de: 'Full-Cycle Entwicklung von Web-Plattformen & Mobile Apps',
    zh: '全栈定制 Web 平台与跨平台移动应用研发服务',
  }

  const serviceTypesMap: Record<Locale, string[]> = {
    ru: [
      'Разработка сайтов под ключ',
      'Интерактивные 3D WebGL сайты',
      'Кроссплатформенная разработка на Flutter (iOS и Android)',
      'Backend-разработка на Go и PostgreSQL',
      'UX/UI дизайн и дизайн-системы',
    ],
    en: [
      'Custom Website & Web Platform Development',
      'Interactive 3D WebGL & GLSL Shader Engineering',
      'Cross-Platform Mobile App Development (Flutter, iOS & Android)',
      'Go Backend & Real-Time API Architecture',
      'UX/UI Design & Design Systems',
    ],
    de: [
      'Individuelle Website- & Web-Plattform-Entwicklung',
      'Interaktive 3D-WebGL- & GLSL-Shader-Entwicklung',
      'Plattformübergreifende App-Entwicklung mit Flutter (iOS & Android)',
      'Go-Backend- & Echtzeit-API-Architektur',
      'UX/UI-Design & Designsysteme',
    ],
    zh: [
      '高端定制网站与 Web 平台全栈开发',
      '交互式 3D WebGL 与 GLSL 着色器工程',
      'Flutter 跨平台移动应用研发（iOS 与 Android）',
      'Go 后端系统与实时通信 API 架构',
      'UX/UI 体验设计与组件化设计系统',
    ],
  }

  return [
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: personName,
      alternateName: [alternateName, 'Андрей Романов разработчик', 'Andrew Romanov Developer'],
      disambiguatingDescription:
        locale === 'ru'
          ? 'Андрей Романов (Санкт-Петербург, andrewromanov.dev) — независимый full-stack разработчик веб-сайтов, 3D WebGL-платформ и мобильных приложений на Flutter и Go (РГПУ им. А. И. Герцена, 09.03.01); автор приложения MindFlow и веб-платформ TITOV PRODUCTION и HEAD LINE. Не путать с однофамильцем фронтенд-разработчиком из Лиссабона (andrew-r).'
          : 'Andrew Romanov (Saint Petersburg, andrewromanov.dev) — independent full-cycle web, 3D WebGL, Flutter mobile (iOS/Android), and Go backend developer; creator of MindFlow, TITOV PRODUCTION, and HEAD LINE (distinct from frontend developer @andrew-r).',
      url: `${SITE_URL}/${locale}`,
      image: `${SITE_URL}/andrew-romanov.jpg`,
      email: `mailto:${profile.email}`,
      telephone: '+79399383874',
      jobTitle: jobTitleMap[locale],
      description: personDescriptionMap[locale],
      address: {
        '@type': 'PostalAddress',
        addressLocality: locale === 'ru' ? 'Санкт-Петербург' : 'Saint Petersburg',
        addressCountry: 'RU',
      },
      knowsLanguage: ['ru', 'en', 'de', 'zh'],
      knowsAbout: [
        'Web Development',
        'Mobile Application Development',
        'TypeScript',
        'React',
        'WebGL',
        'GLSL Shaders',
        'UI/UX Design Systems',
        'Flutter',
        'Dart',
        'Swift',
        'Kotlin',
        'Go (Golang)',
        'PostgreSQL',
        'WebSocket',
        'Core ML & On-Device AI',
      ],
      alumniOf: {
        '@type': 'CollegeOrUniversity',
        name: alumniMap[locale],
      },
      sameAs: [
        profile.github,
        profile.linkedin,
        profile.habr,
        profile.telegram,
        profile.mindflowInstagram,
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: websiteNameMap[locale],
      alternateName: locale === 'ru' ? 'Andrew Romanov Portfolio' : 'Портфолио Андрея Романова',
      inLanguage: ['ru', 'en', 'de', 'zh'],
      publisher: { '@id': `${SITE_URL}/#person` },
    },
    {
      '@type': 'Service',
      '@id': `${SITE_URL}/#service`,
      name: serviceNameMap[locale],
      provider: { '@id': `${SITE_URL}/#person` },
      areaServed: AREAS_SERVED,
      availableLanguage: ['ru', 'en', 'de', 'zh'],
      serviceType: serviceTypesMap[locale],
    },
  ]
}

function buildBreadcrumbList(
  items: Array<{ name: string; url: string }>,
): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

const ROUTE_SEO_COPY = {
  home: {
    title: {
      ru: 'Андрей Романов — Разработчик сайтов, 3D WebGL и мобильных приложений',
      en: 'Andrew Romanov — Full-Cycle Web, 3D WebGL & Flutter App Developer',
      de: 'Andrew Romanov — Web- & App-Entwickler: React, 3D WebGL & Flutter',
      zh: 'Andrew Romanov — 全栈网站定制开发、3D WebGL 交互与 Flutter 移动应用工程师',
    },
    description: {
      ru: 'Андрей Романов — веб-разработчик и разработчик мобильных приложений полного цикла (Санкт-Петербург): сайты под ключ на React и 3D WebGL, iOS/Android на Flutter и Go.',
      en: 'Full-cycle software engineer building custom React & 3D WebGL websites, cross-platform Flutter apps (iOS & Android), Swift/Kotlin bridges, and Go backends for Europe, US & Asia.',
      de: 'Full-Cycle Software-Entwickler für maßgeschneiderte React- & 3D-WebGL-Plattformen, plattformübergreifende Flutter-Apps (iOS/Android) und Go-Backends im DACH-Raum.',
      zh: '独立全栈软件工程师，专注定制高帧率 React 与 3D WebGL 品牌网站、Flutter 跨平台 iOS/Android 应用、Swift/Kotlin 原生桥接及 Go 高并发后端研发，支持全球远程交付与 NDA。',
    },
    keywords: {
      ru: 'Андрей Романов, Андрей Романов разработчик, веб-разработчик Андрей Романов, разработка сайтов под ключ, мобильный разработчик Flutter, 3D WebGL сайты, React TypeScript разработчик, Go backend, Санкт-Петербург',
      en: 'Andrew Romanov, full-cycle web developer, Flutter app developer, 3D WebGL developer, React TypeScript engineer, Go backend engineer, custom website development, cross-platform mobile apps, Europe, USA, Asia',
      de: 'Andrew Romanov, Webentwickler, App-Entwickler Flutter, Webentwicklung nach Maß, Full-Stack Entwickler, 3D WebGL Entwickler, React TypeScript Ingenieur, Go Backend, Deutschland, Österreich, Schweiz',
      zh: 'Andrew Romanov, 全栈独立开发者, 高端网站定制开发, 3D WebGL 交互网站, Flutter 跨平台应用开发, React TypeScript 工程师, Go 后端架构, iOS Android APP定制开发, 出海网站开发',
    },
  },
  work: {
    title: {
      ru: 'Портфолио разработчика Андрея Романова — Сайты, 3D WebGL и Flutter',
      en: 'Portfolio: Web Platforms, 3D WebGL & Mobile Apps · Andrew Romanov',
      de: 'Portfolio & Referenzen: Web, 3D WebGL & Flutter · Andrew Romanov',
      zh: '精选作品集：定制 Web 平台、3D WebGL 与 Flutter 移动应用案例 · Andrew Romanov',
    },
    description: {
      ru: 'Реальные запуски без выдуманных концептов: цифровая сцена TITOV PRODUCTION, сайт с онлайн-записью HEAD LINE, AI-аудиоприложение MindFlow и защищённый Messenger на Flutter + Go.',
      en: 'Production web platforms and cross-platform mobile apps: TITOV PRODUCTION, HEAD LINE, MindFlow (48 kHz FLAC + Core ML/LiteRT), and an encrypted Flutter + Go 1.23 messenger.',
      de: 'Echte Produktivsysteme statt Konzeptstudien: TITOV PRODUCTION, HEAD LINE, die KI-Audio-App MindFlow (48 kHz FLAC) und ein verschlüsselter Flutter- & Go-Messenger.',
      zh: '真实上线的生产级 Web 与移动产品案例：TITOV PRODUCTION 数字舞台、HEAD LINE 在线预约官网、MindFlow 端侧 AI 48kHz 无损音频应用及 Flutter + Go 加密即时通讯系统。',
    },
    keywords: {
      ru: 'портфолио веб-разработчика, кейсы разработки сайтов, портфолио Flutter разработчика, 3D WebGL портфолио, MindFlow, TITOV PRODUCTION, HEAD LINE, Андрей Романов',
      en: 'web developer portfolio, 3D WebGL case studies, Flutter mobile app portfolio, Go backend projects, MindFlow app, TITOV PRODUCTION, Andrew Romanov',
      de: 'Webentwickler Portfolio, 3D WebGL Referenzen, Flutter App Referenzen, Go Backend Projekte, MindFlow App, TITOV PRODUCTION, HEAD LINE, Andrew Romanov',
      zh: '全栈工程师作品集, 3D WebGL 网站案例, Flutter 移动应用案例, Go 后端项目, MindFlow 应用, TITOV PRODUCTION, HEAD LINE, Andrew Romanov',
    },
    itemListName: {
      ru: 'Избранные веб- и мобильные проекты',
      en: 'Selected Web & Mobile Projects',
      de: 'Ausgewählte Web- & Mobile-Projekte',
      zh: '精选 Web 平台与移动应用项目',
    },
  },
  about: {
    title: {
      ru: 'Андрей Романов — О разработчике: стек React, 3D WebGL, Flutter и Go',
      en: 'About Developer Andrew Romanov: React, WebGL, Flutter & Go Stack',
      de: 'Über Entwickler Andrew Romanov: React, WebGL, Flutter & Go',
      zh: '关于我：全栈软件工程背景与 React、WebGL、Flutter、Go 技术栈 · Andrew Romanov',
    },
    description: {
      ru: 'Андрей Романов — full-stack разработчик сайтов и мобильных приложений полного цикла (Санкт-Петербург, РГПУ им. Герцена, 09.03.01): React, TypeScript, GLSL, Flutter и Go.',
      en: 'Full-cycle software engineer uniting IT project delivery, Computer Science foundations, and production systems across React, 3D WebGL/GLSL, Flutter, Swift, Kotlin, and Go.',
      de: 'Full-Cycle Software-Ingenieur mit IT-Projektleitung und Informatik-Fundament: TypeScript, React, 60-FPS-GLSL-Shader, Flutter, Swift, Kotlin und Go aus einer Hand.',
      zh: '融合 IT 项目交付管理与计算机科学科班背景的全栈工程师：一人贯通 UI/UX 设计系统、TypeScript/React、60 FPS GLSL 着色器、Flutter、Swift、Kotlin 与 Go 服务端架构。',
    },
    keywords: {
      ru: 'Андрей Романов разработчик, об авторе, full-stack разработчик React Go, Flutter разработчик Россия, инженер-программист Санкт-Петербург',
      en: 'about Andrew Romanov, full-stack engineer React Go, Flutter Swift Kotlin developer, WebGL shader engineer, software engineer portfolio',
      de: 'über Andrew Romanov, Freiberuflicher Software-Ingenieur, Full-Stack Entwickler React Go, Flutter Swift Kotlin Entwickler, WebGL GLSL Shader Spezialist, DACH',
      zh: '关于 Andrew Romanov, 独立全栈软件工程师, React Go 开发者, Flutter Swift Kotlin 原生开发, WebGL GLSL 着色器工程师',
    },
  },
  journal: {
    title: {
      ru: 'Инженерный блог: архитектура, WebGL 60 FPS и Flutter · Андрей Романов',
      en: 'Engineering Journal: WebGL, Flutter & Architecture · Andrew Romanov',
      de: 'Engineering-Journal: 60 FPS WebGL, Flutter & Go · Andrew Romanov',
      zh: '技术专栏：60 FPS WebGL 着色器、Flutter 原生音频与架构深度解析 · Andrew Romanov',
    },
    description: {
      ru: 'Практические разборы реальных проектов: архитектура двуязычных платформ, 60 FPS WebGL-графика без просадок, локальный AI и 48 кГц аудиодвижок на Flutter, Swift и Kotlin.',
      en: 'Engineering case studies and technical deep dives on 60 FPS WebGL shaders, bilingual web architecture, native 48 kHz FLAC audio on Flutter/Swift/Kotlin, and Go backends.',
      de: 'Technische Fallstudien und Architektur-Analysen zu 60-FPS-WebGL-Shadern, mehrsprachigen Web-Plattformen, nativen 48-kHz-Audio-Engines auf Flutter und Go-Backends.',
      zh: '来自真实生产环境的工程深度复盘：60 FPS WebGL 着色器渲染优化、多语言 SEO 架构、Flutter + Swift/Kotlin 原生 48kHz FLAC 音频引擎与端侧 Core ML 推理实践。',
    },
    keywords: {
      ru: 'блог веб-разработчика, статьи по WebGL, оптимизация 60 FPS, архитектура Flutter, аудиодвижок Swift Kotlin, кейсы разработки сайтов',
      en: 'software engineering blog, WebGL 60 FPS performance, Flutter native audio architecture, Core ML LiteRT mobile AI, bilingual web architecture',
      de: 'Software Engineering Blog, WebGL 60 FPS Optimierung, Flutter Audio Engine Swift Kotlin, Core ML LiteRT On-Device KI, mehrsprachige Web-Architektur',
      zh: '软件工程技术博客, WebGL 60 FPS 性能优化, Flutter 原生音频架构, Core ML LiteRT 端侧 AI, 多语言网站 SEO 架构',
    },
  },
  contact: {
    title: {
      ru: 'Андрей Романов — Контакты разработчика и бриф на сайт или приложение',
      en: 'Contact & Project Brief: Web & Mobile Developer · Andrew Romanov',
      de: 'Kontakt & Projekt-Briefing: Web- & App-Entwickler · Andrew Romanov',
      zh: '联系合作与在线项目需求简报：定制网站及 Flutter 移动应用开发 · Andrew Romanov',
    },
    description: {
      ru: 'Обсудить разработку сайта, веб-платформы или мобильного приложения: прямая связь в Telegram и по почте, интерактивный бриф с экспортом в PDF, оценка за 1 день, договор и NDA.',
      en: 'Start a web platform or mobile app project: direct communication via Telegram or email, interactive project brief with instant PDF export, transparent milestones, and NDA.',
      de: 'Web-Plattform oder Mobile App starten: direkter Kontakt per E-Mail oder Telegram, interaktives Projekt-Briefing mit lokalem PDF-Export, klare Meilensteine & NDA.',
      zh: '开启定制网站、Web 平台或移动应用合作：支持邮件与 Telegram 工程师直连沟通，内置隐私优先的在线项目需求简报与本地 PDF 规格书导出，提供清晰里程碑评估与 NDA 保密协议。',
    },
    keywords: {
      ru: 'заказать разработку сайта, заказать мобильное приложение Flutter, бриф на разработку сайта, контакты Андрей Романов, разработчик под ключ договор НПД NDA',
      en: 'hire full-cycle web developer, hire Flutter developer, custom website brief, mobile app development inquiry, Andrew Romanov contact, remote developer NDA',
      de: 'Webentwickler beauftragen, Flutter Entwickler buchen, Website erstellen lassen Briefing, App Entwicklung Anfrage, Remote Software-Ingenieur NDA, Andrew Romanov Kontakt',
      zh: '定制网站开发咨询, 雇佣 Flutter 开发者, 项目需求简报 Brief, 移动应用外包与顾问, 远程全栈工程师 NDA, 联系 Andrew Romanov',
    },
  },
  legalFallbackTitle: {
    ru: 'Правовая информация',
    en: 'Legal Notice',
    de: 'Rechtliche Hinweise',
    zh: '法律与隐私声明',
  },
  notFoundDescription: {
    ru: 'Запрошенная страница не найдена. Перейдите на главную страницу портфолио Андрея Романова.',
    en: 'The requested page could not be found. Return to Andrew Romanov’s engineering portfolio.',
    de: 'Die angeforderte Seite wurde nicht gefunden. Kehren Sie zur Startseite des Engineering-Portfolios von Andrew Romanov zurück.',
    zh: '未找到您访问的页面。请返回 Andrew Romanov 全栈软件工程作品集首页。',
  },
} as const

export function resolveSeoForRoute(
  routeKey: SeoRouteKey,
  locale: Locale,
  article?: Article,
  legalDoc?: LegalDocumentPayload,
): ResolvedSeoPayload {
  const t = dictionary[locale] ?? dictionary.en
  const authorName = getAuthorName(locale)
  const homeLabel = getHomeLabel(locale)
  const homeUrl = `${SITE_URL}/${locale}`

  let subPath = ''
  let title = ''
  let description = ''
  let keywords = ''
  let ogType: 'website' | 'article' = 'website'
  let ogImage = getDefaultOgImage(locale)
  let ogImageAlt = getDefaultOgImageAlt(locale)
  let robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
  let publishedTime: string | undefined
  let articleSection: string | undefined

  const extraGraph: Array<Record<string, unknown>> = []

  switch (routeKey) {
    case 'home': {
      subPath = ''
      title = ROUTE_SEO_COPY.home.title[locale]
      description = ROUTE_SEO_COPY.home.description[locale]
      keywords = ROUTE_SEO_COPY.home.keywords[locale]

      extraGraph.push({
        '@type': 'WebPage',
        '@id': `${homeUrl}#webpage`,
        url: homeUrl,
        name: title,
        description,
        inLanguage: locale,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${SITE_URL}/#person` },
      })

      extraGraph.push({
        '@type': 'FAQPage',
        '@id': `${homeUrl}#faq`,
        inLanguage: locale,
        mainEntity: t.faq.items.map(([q, a]) => ({
          '@type': 'Question',
          name: q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: a,
          },
        })),
      })
      break
    }

    case 'work': {
      subPath = '/work'
      const pageUrl = `${SITE_URL}/${locale}/work`
      title = ROUTE_SEO_COPY.work.title[locale]
      description = ROUTE_SEO_COPY.work.description[locale]
      keywords = ROUTE_SEO_COPY.work.keywords[locale]

      extraGraph.push(
        {
          '@type': 'CollectionPage',
          '@id': `${pageUrl}#webpage`,
          url: pageUrl,
          name: title,
          description,
          inLanguage: locale,
          isPartOf: { '@id': `${SITE_URL}/#website` },
          about: { '@id': `${SITE_URL}/#person` },
        },
        buildBreadcrumbList([
          { name: homeLabel, url: homeUrl },
          { name: t.nav.work, url: pageUrl },
        ]),
        {
          '@type': 'ItemList',
          '@id': `${pageUrl}#projects`,
          name: ROUTE_SEO_COPY.work.itemListName[locale],
          itemListElement: [
            ...t.work.showcase.map((item, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              item: {
                '@type': 'CreativeWork',
                name: item.title,
                description: item.description,
                ...(item.url ? { url: item.url } : {}),
                creator: { '@id': `${SITE_URL}/#person` },
              },
            })),
            ...t.mobile.cards.map((card, idx) => ({
              '@type': 'ListItem',
              position: t.work.showcase.length + idx + 1,
              item: {
                '@type': 'SoftwareApplication',
                name: card.title,
                applicationCategory: idx === 0 ? 'HealthApplication' : 'CommunicationApplication',
                operatingSystem: 'iOS, Android',
                description: card.description,
                author: { '@id': `${SITE_URL}/#person` },
              },
            })),
          ],
        },
      )
      break
    }

    case 'about': {
      subPath = '/about'
      const pageUrl = `${SITE_URL}/${locale}/about`
      title = ROUTE_SEO_COPY.about.title[locale]
      description = ROUTE_SEO_COPY.about.description[locale]
      keywords = ROUTE_SEO_COPY.about.keywords[locale]

      extraGraph.push(
        {
          '@type': 'ProfilePage',
          '@id': `${pageUrl}#webpage`,
          url: pageUrl,
          name: title,
          description,
          inLanguage: locale,
          isPartOf: { '@id': `${SITE_URL}/#website` },
          mainEntity: { '@id': `${SITE_URL}/#person` },
        },
        buildBreadcrumbList([
          { name: homeLabel, url: homeUrl },
          { name: t.nav.about, url: pageUrl },
        ]),
      )
      break
    }

    case 'journal': {
      subPath = '/journal'
      const pageUrl = `${SITE_URL}/${locale}/journal`
      title = ROUTE_SEO_COPY.journal.title[locale]
      description = ROUTE_SEO_COPY.journal.description[locale]
      keywords = ROUTE_SEO_COPY.journal.keywords[locale]

      extraGraph.push(
        {
          '@type': 'Blog',
          '@id': `${pageUrl}#blog`,
          url: pageUrl,
          name: title,
          description,
          inLanguage: locale,
          publisher: { '@id': `${SITE_URL}/#person` },
          blogPost: articles.map((art) => ({
            '@type': 'BlogPosting',
            headline: art.title[locale] ?? art.title.en,
            description: art.excerpt[locale] ?? art.excerpt.en,
            datePublished: art.date,
            url: `${SITE_URL}/${locale}/journal/${art.slug}`,
            author: { '@id': `${SITE_URL}/#person` },
          })),
        },
        buildBreadcrumbList([
          { name: homeLabel, url: homeUrl },
          { name: t.nav.journal, url: pageUrl },
        ]),
      )
      break
    }

    case 'article': {
      const targetArticle = article ?? articles[0]
      subPath = `/journal/${targetArticle.slug}`
      const pageUrl = `${SITE_URL}/${locale}${subPath}`
      const articleTitle = targetArticle.title[locale] ?? targetArticle.title.en
      const articleExcerpt = targetArticle.excerpt[locale] ?? targetArticle.excerpt.en
      const articleCategory = targetArticle.category[locale] ?? targetArticle.category.en

      title = `${articleTitle} · ${authorName}`
      description = articleExcerpt
      if (locale === 'ru') {
        keywords = `${articleCategory}, Андрей Романов, инженерный разбор, WebGL, Flutter, React, архитектура ПО`
      } else if (locale === 'de') {
        keywords = `${articleCategory}, Andrew Romanov, Technischer Fachartikel, WebGL, Flutter, React, Software-Architektur`
      } else if (locale === 'zh') {
        keywords = `${articleCategory}, Andrew Romanov, 工程技术深度解析, WebGL, Flutter, React, 软件架构`
      } else {
        keywords = `${articleCategory}, Andrew Romanov, engineering case study, WebGL, Flutter, React, software architecture`
      }

      ogType = 'article'
      ogImage = resolveArticleOgImage(targetArticle, locale)
      ogImageAlt = articleTitle
      publishedTime = targetArticle.date
      articleSection = articleCategory

      extraGraph.push(
        {
          '@type': 'TechArticle',
          '@id': `${pageUrl}#article`,
          mainEntityOfPage: pageUrl,
          headline: articleTitle,
          description: articleExcerpt,
          image: ogImage,
          datePublished: targetArticle.date,
          dateModified: targetArticle.date,
          inLanguage: locale,
          articleSection: articleCategory,
          author: { '@id': `${SITE_URL}/#person` },
          publisher: { '@id': `${SITE_URL}/#person` },
        },
        buildBreadcrumbList([
          { name: homeLabel, url: homeUrl },
          { name: t.nav.journal, url: `${SITE_URL}/${locale}/journal` },
          { name: articleTitle, url: pageUrl },
        ]),
      )
      break
    }

    case 'contact': {
      subPath = '/contact'
      const pageUrl = `${SITE_URL}/${locale}/contact`
      title = ROUTE_SEO_COPY.contact.title[locale]
      description = ROUTE_SEO_COPY.contact.description[locale]
      keywords = ROUTE_SEO_COPY.contact.keywords[locale]

      extraGraph.push(
        {
          '@type': 'ContactPage',
          '@id': `${pageUrl}#webpage`,
          url: pageUrl,
          name: title,
          description,
          inLanguage: locale,
          isPartOf: { '@id': `${SITE_URL}/#website` },
          mainEntity: { '@id': `${SITE_URL}/#person` },
        },
        buildBreadcrumbList([
          { name: homeLabel, url: homeUrl },
          { name: t.nav.contact, url: pageUrl },
        ]),
      )
      break
    }

    case 'legal': {
      const slug = legalDoc?.slug ?? 'privacy'
      subPath = `/${slug}`
      const pageUrl = `${SITE_URL}/${locale}${subPath}`
      title = legalDoc
        ? `${legalDoc.title} · ${authorName}`
        : `${ROUTE_SEO_COPY.legalFallbackTitle[locale]} · ${authorName}`
      description = legalDoc?.subtitle ?? ''
      keywords = ''
      // Prevent legal requisites from polluting brand SERPs
      robots = 'noindex, follow'

      extraGraph.push(
        {
          '@type': 'WebPage',
          '@id': `${pageUrl}#webpage`,
          url: pageUrl,
          name: title,
          description,
          inLanguage: locale,
          isPartOf: { '@id': `${SITE_URL}/#website` },
        },
        buildBreadcrumbList([
          { name: homeLabel, url: homeUrl },
          { name: legalDoc?.title ?? slug, url: pageUrl },
        ]),
      )
      break
    }

    case 'notFound': {
      subPath = '/404'
      title = `${t.common.notFound} · ${authorName}`
      description = ROUTE_SEO_COPY.notFoundDescription[locale]
      keywords = ''
      robots = 'noindex, nofollow'
      break
    }
  }

  const canonicalUrl =
    routeKey === 'notFound' ? `${SITE_URL}/${locale}` : `${SITE_URL}/${locale}${subPath}`

  let ruUrl: string
  let enUrl: string
  let deUrl: string
  let zhUrl: string

  if (routeKey === 'notFound') {
    ruUrl = `${SITE_URL}/ru`
    enUrl = `${SITE_URL}/en`
    deUrl = `${SITE_URL}/de`
    zhUrl = `${SITE_URL}/zh`
  } else if (routeKey === 'legal') {
    const legalSlug = legalDoc?.slug ?? 'privacy'
    ruUrl = legalSlug === 'impressum' ? `${SITE_URL}/ru/privacy` : `${SITE_URL}/ru/${legalSlug}`
    enUrl =
      legalSlug === 'personal-data' || legalSlug === 'impressum'
        ? `${SITE_URL}/en/privacy`
        : `${SITE_URL}/en/${legalSlug}`
    deUrl =
      legalSlug === 'personal-data' ? `${SITE_URL}/de/privacy` : `${SITE_URL}/de/${legalSlug}`
    zhUrl =
      legalSlug === 'personal-data' || legalSlug === 'impressum'
        ? `${SITE_URL}/zh/privacy`
        : `${SITE_URL}/zh/${legalSlug}`
  } else {
    ruUrl = `${SITE_URL}/ru${subPath}`
    enUrl = `${SITE_URL}/en${subPath}`
    deUrl = `${SITE_URL}/de${subPath}`
    zhUrl = `${SITE_URL}/zh${subPath}`
  }

  let hreflangs: HreflangEntry[]
  if (routeKey === 'notFound') {
    hreflangs = []
  } else if (routeKey === 'legal') {
    const legalSlug = legalDoc?.slug ?? 'privacy'
    if (legalSlug === 'personal-data') {
      // Single-locale Russian 152-FZ document: list only ru hreflangs so Google never sees non-reciprocal cross-language tags
      hreflangs = [
        { hreflang: 'ru', href: ruUrl },
        { hreflang: 'ru-RU', href: ruUrl },
      ]
    } else if (legalSlug === 'impressum') {
      // Single-locale DACH § 5 DDG Impressum: list only de* hreflangs so Google never sees non-reciprocal cross-language tags
      hreflangs = [
        { hreflang: 'de', href: deUrl },
        { hreflang: 'de-DE', href: deUrl },
        { hreflang: 'de-AT', href: deUrl },
        { hreflang: 'de-CH', href: deUrl },
      ]
    } else {
      // Reciprocal 4-locale legal routes (/privacy, /cookies)
      hreflangs = buildHreflangCluster(ruUrl, enUrl, deUrl, zhUrl)
    }
  } else {
    hreflangs = buildHreflangCluster(ruUrl, enUrl, deUrl, zhUrl)
  }

  const ogLocale = OG_LOCALE_BY_LOCALE[locale]
  const ogAlternateLocales = ALL_OG_LOCALES.filter((code) => code !== ogLocale)
  const ogAlternateLocale = locale === 'en' ? 'ru_RU' : 'en_US'

  return {
    locale,
    title,
    description,
    keywords,
    canonicalUrl,
    ruUrl,
    enUrl,
    deUrl,
    zhUrl,
    ogType,
    ogLocale,
    ogAlternateLocale,
    ogAlternateLocales,
    ogImage,
    ogImageAlt,
    robots,
    publishedTime,
    articleSection,
    hreflangs,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [...buildBaseGraph(locale), ...extraGraph],
    },
  }
}
