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

export type ResolvedSeoPayload = {
  locale: Locale
  title: string
  description: string
  keywords: string
  canonicalUrl: string
  ruUrl: string
  enUrl: string
  ogType: 'website' | 'article'
  ogLocale: 'ru_RU' | 'en_US'
  ogAlternateLocale: 'en_US' | 'ru_RU'
  ogImage: string
  ogImageAlt: string
  robots: string
  publishedTime?: string
  articleSection?: string
  hreflangs: HreflangEntry[]
  jsonLd: Record<string, unknown>
}

const SITE_URL = profile.siteUrl

const AREAS_SERVED = [
  { '@type': 'Country', name: 'Russia' },
  { '@type': 'Place', name: 'Europe' },
  { '@type': 'Country', name: 'United States' },
  { '@type': 'Country', name: 'United Kingdom' },
  { '@type': 'Country', name: 'Germany' },
  { '@type': 'Country', name: 'Netherlands' },
  { '@type': 'Country', name: 'Switzerland' },
  { '@type': 'Country', name: 'United Arab Emirates' },
  { '@type': 'Country', name: 'Singapore' },
  { '@type': 'Country', name: 'Japan' },
  { '@type': 'Country', name: 'South Korea' },
  { '@type': 'Place', name: 'Asia' },
  { '@type': 'Place', name: 'Worldwide' },
]

export function buildHreflangCluster(ruUrl: string, enUrl: string): HreflangEntry[] {
  return [
    { hreflang: 'ru', href: ruUrl },
    { hreflang: 'ru-RU', href: ruUrl },
    { hreflang: 'en', href: enUrl },
    { hreflang: 'en-US', href: enUrl },
    { hreflang: 'en-GB', href: enUrl },
    { hreflang: 'x-default', href: enUrl },
  ]
}

function getDefaultOgImage(locale: Locale): string {
  return locale === 'ru' ? `${SITE_URL}/og-cover-ru.jpg?v=2` : `${SITE_URL}/og-cover.jpg?v=2`
}

function getDefaultOgImageAlt(locale: Locale): string {
  return locale === 'ru'
    ? 'Андрей Романов — Разработка сайтов, 3D WebGL и мобильных приложений полного цикла'
    : 'Andrew Romanov — Full-Cycle Web, 3D WebGL & Cross-Platform Mobile Engineering'
}

function resolveArticleOgImage(article: Article, locale: Locale): string {
  if (!article.cover) return getDefaultOgImage(locale)
  const cleanCover = article.cover.split('?')[0]
  if (cleanCover.endsWith('.jpg') || cleanCover.endsWith('.jpeg') || cleanCover.endsWith('.png')) {
    return `${SITE_URL}${article.cover}`
  }
  return getDefaultOgImage(locale)
}

function buildBaseGraph(locale: Locale): Array<Record<string, unknown>> {
  const isRu = locale === 'ru'
  return [
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: isRu ? 'Андрей Романов' : 'Andrew Romanov',
      alternateName: isRu ? 'Andrew Romanov' : 'Андрей Романов',
      url: `${SITE_URL}/${locale}`,
      image: `${SITE_URL}/andrew-romanov.jpg`,
      email: `mailto:${profile.email}`,
      telephone: '+79399383874',
      jobTitle: isRu
        ? 'Инженер-разработчик Web & Mobile продуктов полного цикла'
        : 'Full-Cycle Web & Mobile Software Engineer',
      description: isRu
        ? 'Разработка сайтов под ключ, интерактивных 3D WebGL-интерфейсов на React/TypeScript, кроссплатформенных приложений на Flutter (iOS/Android) и серверных систем на Go.'
        : 'Full-cycle software engineer building custom React & 3D WebGL web platforms, cross-platform Flutter apps (iOS & Android), native Swift/Kotlin bridges, and Go backend systems for clients worldwide.',
      knowsLanguage: ['ru', 'en'],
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
        name: isRu
          ? 'РГПУ им. А. И. Герцена — Информатика и вычислительная техника'
          : 'Herzen University — Computer Science & Software Engineering',
      },
      sameAs: [
        profile.github,
        profile.linkedin,
        profile.telegram,
        profile.mindflowInstagram,
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: isRu
        ? 'Андрей Романов — Web & Mobile разработка'
        : 'Andrew Romanov — Web & Mobile Engineering',
      alternateName: isRu ? 'Andrew Romanov Portfolio' : 'Портфолио Андрея Романова',
      inLanguage: ['ru', 'en'],
      publisher: { '@id': `${SITE_URL}/#person` },
    },
    {
      '@type': 'Service',
      '@id': `${SITE_URL}/#service`,
      name: isRu
        ? 'Разработка веб-платформ и мобильных приложений полного цикла'
        : 'Full-Cycle Web Platform & Mobile App Engineering',
      provider: { '@id': `${SITE_URL}/#person` },
      areaServed: AREAS_SERVED,
      availableLanguage: ['ru', 'en'],
      serviceType: isRu
        ? [
            'Разработка сайтов под ключ',
            'Интерактивные 3D WebGL сайты',
            'Кроссплатформенная разработка на Flutter (iOS и Android)',
            'Backend-разработка на Go и PostgreSQL',
            'UX/UI дизайн и дизайн-системы',
          ]
        : [
            'Custom Website & Web Platform Development',
            'Interactive 3D WebGL & GLSL Shader Engineering',
            'Cross-Platform Mobile App Development (Flutter, iOS & Android)',
            'Go Backend & Real-Time API Architecture',
            'UX/UI Design & Design Systems',
          ],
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

export function resolveSeoForRoute(
  routeKey: SeoRouteKey,
  locale: Locale,
  article?: Article,
  legalDoc?: LegalDocumentPayload,
): ResolvedSeoPayload {
  const isRu = locale === 'ru'
  const t = dictionary[locale]
  const homeLabel = isRu ? 'Главная' : 'Home'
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
      title = isRu
        ? 'Андрей Романов — Разработка сайтов, 3D WebGL и мобильных приложений'
        : 'Andrew Romanov — Full-Cycle Web, 3D WebGL & Flutter App Developer'
      description = isRu
        ? 'Разработка сайтов под ключ и мобильных приложений полного цикла: UX/UI, React, 3D WebGL, iOS/Android клиенты на Flutter и серверы на Go. Работа по России и всему миру.'
        : 'Full-cycle software engineer building custom React & 3D WebGL websites, cross-platform Flutter apps (iOS & Android), Swift/Kotlin bridges, and Go backends for Europe, US & Asia.'
      keywords = isRu
        ? 'Андрей Романов, разработка сайтов под ключ, веб-разработчик, мобильная разработка Flutter, 3D WebGL сайты, React TypeScript разработчик, Go backend, заказать сайт, разработка приложений iOS Android'
        : 'Andrew Romanov, full-cycle web developer, Flutter app developer, 3D WebGL developer, React TypeScript engineer, Go backend engineer, custom website development, cross-platform mobile apps, Europe, USA, Asia'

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
      title = isRu
        ? 'Портфолио: веб-сайты, 3D WebGL и мобильные приложения · Андрей Романов'
        : 'Portfolio: Web Platforms, 3D WebGL & Mobile Apps · Andrew Romanov'
      description = isRu
        ? 'Реальные запуски без выдуманных концептов: цифровая сцена TITOV PRODUCTION, сайт с онлайн-записью HEAD LINE, AI-аудиоприложение MindFlow и защищённый Messenger на Flutter + Go.'
        : 'Production web platforms and cross-platform mobile apps: TITOV PRODUCTION, HEAD LINE, MindFlow (48 kHz FLAC + Core ML/LiteRT), and an encrypted Flutter + Go 1.23 messenger.'
      keywords = isRu
        ? 'портфолио веб-разработчика, кейсы разработки сайтов, портфолио Flutter разработчика, 3D WebGL портфолио, MindFlow, TITOV PRODUCTION, HEAD LINE, Андрей Романов'
        : 'web developer portfolio, 3D WebGL case studies, Flutter mobile app portfolio, Go backend projects, MindFlow app, TITOV PRODUCTION, Andrew Romanov'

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
          name: isRu ? 'Избранные веб- и мобильные проекты' : 'Selected Web & Mobile Projects',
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
      title = isRu
        ? 'Обо мне: инженерный путь, стек React, Flutter и Go · Андрей Романов'
        : 'About: Engineering Background, React, Flutter & Go · Andrew Romanov'
      description = isRu
        ? 'Опыт управления IT-проектами, программная инженерия (09.03.01) и разработка цифровых продуктов полного цикла: TypeScript, React, GLSL-шейдеры, Flutter, Swift, Kotlin и Go.'
        : 'Full-cycle software engineer uniting IT project delivery, Computer Science foundations, and production systems across React, 3D WebGL/GLSL, Flutter, Swift, Kotlin, and Go.'
      keywords = isRu
        ? 'Андрей Романов разработчик, об авторе, full-stack разработчик React Go, Flutter разработчик Россия, инженер-программист Санкт-Петербург'
        : 'about Andrew Romanov, full-stack engineer React Go, Flutter Swift Kotlin developer, WebGL shader engineer, software engineer portfolio'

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
      title = isRu
        ? 'Инженерный блог: архитектура, WebGL 60 FPS и Flutter · Андрей Романов'
        : 'Engineering Journal: WebGL, Flutter & Architecture · Andrew Romanov'
      description = isRu
        ? 'Практические разборы реальных проектов: архитектура двуязычных платформ, 60 FPS WebGL-графика без просадок, локальный AI и 48 кГц аудиодвижок на Flutter, Swift и Kotlin.'
        : 'Engineering case studies and technical deep dives on 60 FPS WebGL shaders, bilingual web architecture, native 48 kHz FLAC audio on Flutter/Swift/Kotlin, and Go backends.'
      keywords = isRu
        ? 'блог веб-разработчика, статьи по WebGL, оптимизация 60 FPS, архитектура Flutter, аудиодвижок Swift Kotlin, кейсы разработки сайтов'
        : 'software engineering blog, WebGL 60 FPS performance, Flutter native audio architecture, Core ML LiteRT mobile AI, bilingual web architecture'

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
            headline: art.title[locale],
            description: art.excerpt[locale],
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
      title = `${targetArticle.title[locale]} · ${profile.name[locale]}`
      description = targetArticle.excerpt[locale]
      keywords = isRu
        ? `${targetArticle.category.ru}, Андрей Романов, инженерный разбор, WebGL, Flutter, React, архитектура ПО`
        : `${targetArticle.category.en}, Andrew Romanov, engineering case study, WebGL, Flutter, React, software architecture`
      ogType = 'article'
      ogImage = resolveArticleOgImage(targetArticle, locale)
      ogImageAlt = targetArticle.title[locale]
      publishedTime = targetArticle.date
      articleSection = targetArticle.category[locale]

      extraGraph.push(
        {
          '@type': 'TechArticle',
          '@id': `${pageUrl}#article`,
          mainEntityOfPage: pageUrl,
          headline: targetArticle.title[locale],
          description: targetArticle.excerpt[locale],
          image: ogImage,
          datePublished: targetArticle.date,
          dateModified: targetArticle.date,
          inLanguage: locale,
          articleSection: targetArticle.category[locale],
          author: { '@id': `${SITE_URL}/#person` },
          publisher: { '@id': `${SITE_URL}/#person` },
        },
        buildBreadcrumbList([
          { name: homeLabel, url: homeUrl },
          { name: t.nav.journal, url: `${SITE_URL}/${locale}/journal` },
          { name: targetArticle.title[locale], url: pageUrl },
        ]),
      )
      break
    }

    case 'contact': {
      subPath = '/contact'
      const pageUrl = `${SITE_URL}/${locale}/contact`
      title = isRu
        ? 'Контакты и бриф на разработку сайта или приложения · Андрей Романов'
        : 'Contact & Project Brief: Web & Mobile Development · Andrew Romanov'
      description = isRu
        ? 'Обсудить разработку сайта, веб-платформы или мобильного приложения: прямая связь в Telegram и по почте, интерактивный бриф с экспортом в PDF, оценка за 1 день, договор и NDA.'
        : 'Start a web platform or mobile app project: direct communication via Telegram or email, interactive project brief with instant PDF export, transparent milestones, and NDA.'
      keywords = isRu
        ? 'заказать разработку сайта, заказать мобильное приложение Flutter, бриф на разработку сайта, контакты Андрей Романов, разработчик под ключ договор НПД NDA'
        : 'hire full-cycle web developer, hire Flutter developer, custom website brief, mobile app development inquiry, Andrew Romanov contact, remote developer NDA'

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
        ? `${legalDoc.title} · ${profile.name[locale]}`
        : `${isRu ? 'Правовая информация' : 'Legal Notice'} · ${profile.name[locale]}`
      description = legalDoc?.subtitle ?? ''
      keywords = ''
      // Prevent legal requisites from polluting brand SERPs or cross-linking RU/EN contours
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
      title = `${t.common.notFound} · ${profile.name[locale]}`
      description = isRu
        ? 'Запрошенная страница не найдена. Перейдите на главную страницу портфолио Андрея Романова.'
        : 'The requested page could not be found. Return to Andrew Romanov’s engineering portfolio.'
      keywords = ''
      robots = 'noindex, nofollow'
      break
    }
  }

  const canonicalUrl =
    routeKey === 'notFound' ? `${SITE_URL}/${locale}` : `${SITE_URL}/${locale}${subPath}`
  const ruUrl = routeKey === 'notFound' ? `${SITE_URL}/ru` : `${SITE_URL}/ru${subPath}`
  const enUrl = routeKey === 'notFound' ? `${SITE_URL}/en` : `${SITE_URL}/en${subPath}`

  return {
    locale,
    title,
    description,
    keywords,
    canonicalUrl,
    ruUrl,
    enUrl,
    ogType,
    ogLocale: isRu ? 'ru_RU' : 'en_US',
    ogAlternateLocale: isRu ? 'en_US' : 'ru_RU',
    ogImage,
    ogImageAlt,
    robots,
    publishedTime,
    articleSection,
    // Isolate RU and EN legal contours: do not emit cross-locale hreflang tags on legal pages
    hreflangs: routeKey === 'legal' ? [] : buildHreflangCluster(ruUrl, enUrl),
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [...buildBaseGraph(locale), ...extraGraph],
    },
  }
}
