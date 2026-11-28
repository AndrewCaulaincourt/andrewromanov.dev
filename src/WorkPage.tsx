import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight, Check } from 'lucide-react'
import { dictionary, profile, projects, type Locale } from './content'
import { GithubIcon } from './SocialIcons'
import { getLenis, smoothScrollTo } from './smoothMotion'
import { useSpatial3DCards } from './spatialCards3D'
import WorkMobilePhoneShowcase from './WorkMobilePhoneShowcase'
import WorkViewportStageShader from './WorkViewportStageShader'

const INITIAL_VISIBLE_SITES = 4

type WorkPageProps = {
  locale: Locale
  onNavigate: (to: string) => void
  horizonSectionRef?: RefObject<HTMLElement | null>
  closingBanner?: ReactNode
  afterStage?: ReactNode
}

function formatDomain(url: string) {
  try {
    const parsed = new URL(url)
    const cleanPath = parsed.pathname.replace(/^\/+|\/+$/g, '')
    if (parsed.hostname.endsWith('github.io') && cleanPath) {
      return cleanPath.split('/')[0]
    }
    return parsed.hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

function slugifyId(text: string, index: number) {
  const slug = text
    .toLowerCase()
    .replace(/[^a-z0-9а-яё]+/gi, '-')
    .replace(/^-+|-+$/g, '')
  return slug || `site-${index + 1}`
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

function WorkSectionLabel({ number, children }: { number: string; children: ReactNode }) {
  return (
    <div className="section-label">
      <span>{number}</span>
      <p>{children}</p>
    </div>
  )
}

export default function WorkPageContent({
  locale,
  onNavigate,
  horizonSectionRef,
  closingBanner,
  afterStage,
}: WorkPageProps) {
  const [activeProject, setActiveProject] = useState(0)
  const [pulseTrigger, setPulseTrigger] = useState(0)
  const [showAllSites, setShowAllSites] = useState(false)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const cardRefs = useRef<Array<HTMLElement | null>>([])

  const selectProjectWithPulse = (idx: number) => {
    setActiveProject(idx % 3)
    setPulseTrigger((prev) => prev + 1)
  }

  useSpatial3DCards(stageRef)

  const t = dictionary[locale]
  const flagship = projects[0]
  const showcase = t.work.showcase
  const isRu = locale === 'ru'

  const sitePresets = isRu
    ? [
        {
          id: flagship.id,
          badge: 'Live 2026 · RU / EN',
          domain: 'titovmusprod.ru',
          role: 'Full-cycle: арт-дирекшн, UX/UI, фронтенд, Web Audio и SEO',
          summary:
            'Задача — уйти от шаблонного мультиссылочного лендинга и собрать авторскую сцену для двух аудиторий: слушателей и коммерческих заказчиков студии. Реализован кастомный плеер на Web Audio API с авто-паузой при запуске клипов, адаптивная двуязычная сетка RU/EN и микроразметка SEO.',
          tags: ['Web Audio API плеер', 'RU / EN локализация', 'Изоляция видео и аудио', 'Техническое SEO'],
          journalTo: `/${locale}/journal/titov-production-behind-the-scenes`,
          caseLabel: 'Разбор кейса',
        },
        {
          id: 'head-line',
          badge: 'Live 2025 · Онлайн-запись',
          domain: 'headlinespb.ru',
          role: 'Full-cycle в одних руках: структура, дизайн, вёрстка и интеграции',
          summary:
            'Задача — конвертировать мобильный трафик в запись к мастеру за 30 секунд без перегруза спецэффектами. Спроектирован прямой маршрут (прайс, портфолио барберов, отзывы, слот 24/7) и потоковое MP4-видео на первом экране с мгновенным постером без задержки интерактивности.',
          tags: ['Мобильный UX за 30 сек', 'Потоковое Hero-видео', 'Каталог и портфолио', 'Интеграция CRM-записи'],
          journalTo: `/${locale}/journal/head-line-and-direct-work`,
          caseLabel: 'Разбор кейса',
        },
        {
          id: 'sergey-abramyan',
          badge: 'В разработке · Бренд ARAVEN',
          domain: 'В разработке',
          role: 'Архитектура бренда, UX-маршрутизация ролей и фронтенд',
          summary:
            'Задача — объединить на одном домене три полярные роли одного автора (психологическую практику, тренинги и электронный проект ARAVEN) без смешения тональности. Выстроена многостраничная хаб-система с чистым разведением пользовательских коридоров.',
          tags: ['Мультиролевой хаб', 'Разведение 3 аудиторий', 'Дизайн-система бренда', 'Масштабируемая сетка'],
          journalTo: `/${locale}/journal/architecture-that-survives-growth#chapter-1`,
          caseLabel: 'Разбор архитектуры',
        },
        {
          id: 'engineering-portfolio',
          badge: 'Live 2026 · React & WebGL',
          domain: 'andrewromanov.dev',
          role: 'Авторская платформа: дизайн-система, 6 WebGL-сцен и PDF-движок',
          summary:
            'Собственная инженерная витрина и блог на React 19 и строгом TypeScript без готовых UI-библиотек: 6 процедурных 3D-сцен на OGL и GLSL с бюджетом кадра 60 FPS, синхронный 10-секционный конструктор брифа и клиентский генератор многостраничного PDF.',
          tags: ['React 19 / Strict TS', '6 OGL / GLSL 3D-сцен', 'Бриф 10 секций + PDF', 'RU / EN маршрутизация'],
          actionLabel: 'Профиль GitHub',
          journalTo: `/${locale}/journal/motion-and-webgl-without-lag`,
          caseLabel: 'Разбор 3D и 60 FPS',
        },
      ]
    : [
        {
          id: flagship.id,
          badge: 'Live 2026 · RU / EN',
          domain: 'titovmusprod.ru',
          role: 'Full-cycle: Art Direction, UX/UI, Frontend, Web Audio & SEO',
          summary:
            'Replaced generic link-tree templates with a cohesive digital stage serving both music listeners and commercial studio clients. Engineered a custom Web Audio API player with automatic video-focus locking, balanced RU/EN typography, and structured SEO.',
          tags: ['Web Audio API Player', 'Bilingual RU / EN', 'Audio / Video Isolation', 'Technical SEO'],
          journalTo: `/${locale}/journal/titov-production-behind-the-scenes`,
          caseLabel: 'Case study',
        },
        {
          id: 'head-line',
          badge: 'Live 2025 · Online Booking',
          domain: 'headlinespb.ru',
          role: 'Solo Full-cycle: Information Architecture, UI, Code & Booking',
          summary:
            'Built to convert street-level mobile visitors into booked appointments within 30 seconds. Structured a thumb-friendly path across transparent pricing, barber portfolios, and 24/7 booking, paired with instant-poster MP4 hero video that never blocks CTA taps.',
          tags: ['30-Sec Mobile Flow', 'Instant-Poster MP4', 'Catalog & Barbers', '24/7 CRM Booking'],
          journalTo: `/${locale}/journal/head-line-and-direct-work`,
          caseLabel: 'Case study',
        },
        {
          id: 'sergey-abramyan',
          badge: 'In Development · Brand ARAVEN',
          domain: 'In development',
          role: 'Brand Architecture, Multi-Audience UX Routing & Frontend',
          summary:
            'Designed to house three distinct facets under one personal brand—private therapy, public coaching, and the ARAVEN electronic music project—via a multi-page hub that routes each audience into its own tonal corridor without visual collision.',
          tags: ['Multi-Role Hub', '3-Audience Routing', 'Unified Brand Tokens', 'Modular Grid'],
          journalTo: `/${locale}/journal/architecture-that-survives-growth#chapter-1`,
          caseLabel: 'Architecture breakdown',
        },
        {
          id: 'engineering-portfolio',
          badge: 'Live 2026 · React & WebGL',
          domain: 'andrewromanov.dev',
          role: 'Creator: Design System, 6 OGL/GLSL 3D Stages & PDF Engine',
          summary:
            'This engineering platform and technical journal built from scratch in React 19 and strict TypeScript with zero UI component libraries: 6 procedural 60 FPS OGL/GLSL 3D stages, a synced 10-section brief composer, and a client-side multi-page PDF generator.',
          tags: ['React 19 / Strict TS', '6 OGL / GLSL 3D Stages', '10-Section Brief + PDF', 'Canonical EN / RU URLs'],
          actionLabel: 'GitHub Profile',
          journalTo: `/${locale}/journal/motion-and-webgl-without-lag`,
          caseLabel: '3D & 60 FPS breakdown',
        },
      ]

  const defaultSiteTags = isRu
    ? ['UX/UI дизайн', 'Адаптивная вёрстка', 'Быстрая загрузка', 'Техническое SEO']
    : ['UX/UI Design', 'Responsive Layout', 'Fast Performance', 'Technical SEO']

  const dossiers = showcase.map((site, idx) => {
    const preset = sitePresets[idx]
    const siteWithMedia = site as typeof site & {
      id?: string
      badge?: string
      domain?: string
      role?: string
      summary?: string
      actionLabel?: string
      preview?: string
      poster?: string
      tags?: string[]
      journalTo?: string
      caseLabel?: string
    }
    const presetWithOptional = preset as (typeof preset & { actionLabel?: string }) | undefined
    return {
      id: siteWithMedia.id ?? preset?.id ?? slugifyId(site.title, idx),
      index: String(idx + 1).padStart(2, '0'),
      badge: siteWithMedia.badge ?? preset?.badge ?? (isRu ? 'Live в продакшене' : 'Live in production'),
      domain:
        siteWithMedia.domain ??
        preset?.domain ??
        (site.url ? formatDomain(site.url) : isRu ? 'В разработке' : 'In development'),
      title: site.title,
      subtitle: site.type,
      role: siteWithMedia.role ?? preset?.role,
      url: site.url,
      actionLabel: siteWithMedia.actionLabel ?? presetWithOptional?.actionLabel ?? t.work.showcaseAction,
      cover: site.cover,
      preview: siteWithMedia.preview,
      poster: siteWithMedia.poster,
      summary: preset?.summary ?? siteWithMedia.summary ?? site.description,
      tags: siteWithMedia.tags ?? preset?.tags ?? defaultSiteTags,
      journalTo: siteWithMedia.journalTo ?? preset?.journalTo,
      caseLabel: siteWithMedia.caseLabel ?? preset?.caseLabel ?? (isRu ? 'Разбор кейса' : 'Case study'),
    }
  })

  const hasMoreSites = dossiers.length > INITIAL_VISIBLE_SITES
  const visibleDossiers = showAllSites ? dossiers : dossiers.slice(0, INITIAL_VISIBLE_SITES)

  useEffect(() => {
    const hashId = window.location.hash.replace(/^#/, '')
    if (!hashId) return
    const idx = dossiers.findIndex((d) => d.id === hashId)
    if (idx >= INITIAL_VISIBLE_SITES) {
      setShowAllSites(true)
    }
  }, [dossiers])

  const liveSitesCount = showcase.filter((s) => Boolean(s.url)).length
  const inDevSitesCount = showcase.length - liveSitesCount

  const ruSitesNoun =
    liveSitesCount % 10 === 1 && liveSitesCount % 100 !== 11
      ? 'живой сайт'
      : liveSitesCount % 10 >= 2 &&
          liveSitesCount % 10 <= 4 &&
          (liveSitesCount % 100 < 10 || liveSitesCount % 100 >= 20)
        ? 'живых сайта'
        : 'живых сайтов'

  const copy = isRu
    ? {
        heroKicker:
          inDevSitesCount > 0
            ? `Портфолио: ${liveSitesCount} ${ruSitesNoun}, ${inDevSitesCount} платформа в работе и 2 мобильных продукта`
            : `Портфолио: ${liveSitesCount} ${ruSitesNoun} и 2 мобильных продукта`,
        heroLines: ['САЙТЫ И МОБИЛЬНЫЕ ПРОДУКТЫ,', 'ГДЕ КАЖДАЯ ДЕТАЛЬ НА МЕСТЕ'],
        heroText:
          'Запущенные веб-платформы в продакшене без вымышленных кейсов, проект в разработке и два собственных кроссплатформенных продукта на Flutter, Swift, Kotlin и Go.',
        heroPrimary: 'Смотреть работы',
        heroContact: 'Обсудить задачу',
        heroScroll: 'К проектам',

        s1Label: 'Веб-разработка',
        s1Link: 'Мобильные приложения',
        s1Title: 'ВЕБ-ПРОЕКТЫ И ПЛАТФОРМЫ',
        s1Intro:
          'Два клиентских сайта в боевой работе, эта инженерная 3D-платформа на React и OGL, плюс многостраничная персональная экосистема на этапе разработки.',
        showMoreSites: 'Показать больше',
        showLessSites: 'Свернуть проекты',

        s2MobileLabel: 'Мобильные приложения',
        s2MobileLink: 'Стек технологий',

        s3StackLabel: 'Технологическая основа',
        s3StackLink: 'Заметки в блоге',
        s3StackTitle: 'ЧТО ЭТОТ СТЕК ДАЁТ ПРОДУКТУ В БОЮ',
        s3StackIntro:
          'Каждая технология решает конкретную задачу релиза: мгновенная загрузка и конверсия в вебе, нативное качество на телефонах и предсказуемый сервер под нагрузкой.',
        stackBadges: [
          'Core Web Vitals · 60 FPS',
          'iOS · Android · Desktop',
          'Realtime · Хранение · ML',
          'Релиз · SEO · Поддержка',
        ],
        stackGroups: [
          {
            code: 'WEB PRODUCTION',
            title: 'Быстрая загрузка и выразительная подача',
            text: 'Сайты открываются без тяжёлых конструкторов, держат зелёную зону Core Web Vitals, корректно индексируются на двух языках и плавно работают на мобильных браузерах.',
            items: ['TypeScript / React 19', 'Кастомные WebGL / GLSL сцены', 'Web Audio и адаптивная вёрстка', 'Двуязычные канонические маршруты'],
          },
          {
            code: 'CROSS-PLATFORM APPS',
            title: 'Один релизный цикл для iOS и Android',
            text: 'Общее ядро бизнес-логики на Flutter экономит время разработки, а прямые нативные модули на Swift и Kotlin дают системный звук 48 кГц, защиту экрана и локальный ИИ.',
            items: ['Flutter 3.38+ / Dart 3.10+', 'Swift / AVAudioEngine · Core ML', 'Kotlin / AudioTrack DSP · LiteRT', 'FlutterSecureStorage и 152+ автотеста'],
          },
          {
            code: 'BACKEND & SECURITY',
            title: 'Устойчивый API и защита данных',
            text: 'Сервисы на Go выдерживают постоянные WebSocket-соединения, строгие SQL-миграции исключают потерю данных, а Docker-окружение воспроизводимо на любом сервере.',
            items: ['Go 1.23 / REST & WebSocket', 'PostgreSQL 16 (миграции) / Redis 7', 'X25519 / AES-256-GCM криптоконтур', 'MinIO S3 / Docker / Prometheus'],
          },
          {
            code: 'DELIVERY & OWNERSHIP',
            title: 'Прозрачная сдача и 100% прав у заказчика',
            text: 'Вы видите живой staging-стенд на каждом этапе, а после запуска получаете чистый репозиторий, настроенные метрики, SEO-базу и все доступы к инфраструктуре.',
            items: ['Живой staging-превью по этапам', 'Техническое SEO и OpenGraph', 'Интеграция аналитики и онлайн-записи', 'Полная передача Git-репозитория'],
          },
        ],
      }
    : {
        heroKicker:
          inDevSitesCount > 0
            ? `Portfolio: ${liveSitesCount} live websites, ${inDevSitesCount} platform in progress & 2 mobile products`
            : `Portfolio: ${liveSitesCount} live websites & 2 mobile products`,
        heroLines: ['WEBSITES & MOBILE PRODUCTS', 'ENGINEERED WITH PRECISION'],
        heroText:
          'Live production websites with zero fictional case studies, an active multi-role platform build, and two independent cross-platform products in Flutter, Swift, Kotlin, and Go.',
        heroPrimary: 'Explore work',
        heroContact: 'Start a project',
        heroScroll: 'Explore work',

        s1Label: 'Web platforms',
        s1Link: 'Mobile applications',
        s1Title: 'WEB PLATFORMS & CASE STUDIES',
        s1Intro:
          'Two commercial client websites running live in production, this custom React 19 & OGL 3D platform, and a multi-role personal brand ecosystem in active development.',
        showMoreSites: 'Show more',
        showLessSites: 'Show less',

        s2MobileLabel: 'Mobile applications',
        s2MobileLink: 'Technology stack',

        s3StackLabel: 'Engineering stack',
        s3StackLink: 'All journal notes',
        s3StackTitle: 'WHAT THIS STACK DELIVERS IN PRODUCTION',
        s3StackIntro:
          'Every layer is chosen for tangible release outcomes: instant web load times, native-grade mobile fidelity, and predictable backend uptime.',
        stackBadges: [
          'Core Web Vitals · 60 FPS',
          'iOS · Android · Desktop',
          'Realtime · Storage · ML',
          'Release · SEO · Handover',
        ],
        stackGroups: [
          {
            code: 'WEB PRODUCTION',
            title: 'Instant load speed & expressive brand craft',
            text: 'Zero bloated page builders: green Core Web Vitals, clean bilingual indexing, and custom 60 FPS WebGL/audio experiences that stay smooth on mobile browsers.',
            items: ['TypeScript / React 19', 'Bespoke WebGL / GLSL stages', 'Web Audio & responsive layouts', 'Canonical EN / RU URL routing'],
          },
          {
            code: 'CROSS-PLATFORM APPS',
            title: 'Unified iOS & Android release velocity',
            text: 'Shared Flutter domain logic cuts delivery overhead while native Swift and Kotlin bridges unlock 48 kHz audio DSP, screen security, and offline on-device ML.',
            items: ['Flutter 3.38+ / Dart 3.10+', 'Swift / AVAudioEngine · Core ML', 'Kotlin / AudioTrack DSP · LiteRT', 'Secure storage & 152+ unit tests'],
          },
          {
            code: 'BACKEND & SECURITY',
            title: 'Resilient APIs & protected user data',
            text: 'Go services handle persistent WebSocket streams with minimal memory footprint, versioned SQL migrations protect data integrity, and Docker keeps deployment reproducible.',
            items: ['Go 1.23 / REST & WebSocket', 'PostgreSQL 16 (migrations) / Redis 7', 'X25519 / AES-256-GCM envelopes', 'MinIO S3 / Docker / Prometheus'],
          },
          {
            code: 'DELIVERY & OWNERSHIP',
            title: 'Transparent staging & 100% IP ownership',
            text: 'Every milestone is verified on a live staging URL, concluding with full Git repository transfer, technical SEO setup, analytics, and complete infrastructure credentials.',
            items: ['Live milestone staging previews', 'Technical SEO & OpenGraph tags', 'Booking, CRM & analytics hooks', '100% Git repository handover'],
          },
        ],
      }

  return (
    <main className="home-apple-page work-apple-page">
      {/* ===================================================================
          UNIFIED 3D VIEWPORT ARCHITECTURE STAGE (HERO -> CAMERA FLY-THROUGH -> FLANKS)
         =================================================================== */}
      <div className="work-unified-stage" ref={stageRef}>
        <WorkViewportStageShader
          stageRef={stageRef}
          horizonRef={horizonSectionRef}
          activeProject={activeProject}
          pulseTrigger={pulseTrigger}
        />

        <div className="work-stage-content">
          {/* ===============================================================
              HERO: 3D ARCHITECTURAL WEB CORRIDOR + KEYNOTE COPY
             =============================================================== */}
          <section className="home-keynote-hero work-keynote-hero">
            <div className="home-keynote-copy">
              <div className="hero-kicker">
                <span className="live-dot" />
                {copy.heroKicker}
              </div>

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
                  href="#live-projects"
                  onClick={(event) => {
                    event.preventDefault()
                    selectProjectWithPulse(0)
                    smoothScrollTo('#live-projects')
                  }}
                >
                  {copy.heroPrimary}
                  <ArrowDown />
                </a>
                <SmartLink
                  className="button button-light"
                  to={`/${locale}/contact`}
                  onNavigate={onNavigate}
                >
                  {copy.heroContact}
                  <ArrowUpRight />
                </SmartLink>
              </div>
            </div>

            <div className="home-keynote-foot section-pad">
              <span>{profile.location[locale]}</span>
              <span className="availability">
                <i />
                {t.hero.available}
              </span>
              <a
                href="#live-projects"
                onClick={(event) => {
                  event.preventDefault()
                  selectProjectWithPulse(0)
                  smoothScrollTo('#live-projects')
                }}
              >
                <ArrowDown /> {copy.heroScroll}
              </a>
            </div>
          </section>

          {/* ===============================================================
              01: WEBSITES IN PRODUCTION (#live-projects, 2 PER ROW + SHOW MORE > 4)
             =============================================================== */}
          <section className="home-bento-section section-pad" id="live-projects">
            <div className="home-section-header" data-reveal>
              <div className="home-section-header-top">
                <WorkSectionLabel number="01">{copy.s1Label}</WorkSectionLabel>
                <a
                  className="bento-header-link"
                  href="#mobile-products"
                  onClick={(event) => {
                    event.preventDefault()
                    smoothScrollTo('#mobile-products')
                  }}
                >
                  {copy.s1Link}
                  <ArrowDown />
                </a>
              </div>
              <div className="home-section-header-grid">
                <h2>{copy.s1Title}</h2>
                <p>{copy.s1Intro}</p>
              </div>
            </div>

            {/* 2-Column Matte Obsidian Production Websites Grid */}
            <div className="work-dossier-grid">
              {visibleDossiers.map((dossier, dIdx) => {
                const isSelected = activeProject === dIdx % 3
                const isExtra = dIdx >= INITIAL_VISIBLE_SITES
                return (
                  <article
                    key={dossier.id}
                    id={dossier.id}
                    ref={(el) => {
                      cardRefs.current[dIdx] = el
                    }}
                    className={`work-dossier-sheet apple-glass-card rb-border-glow${
                      isSelected ? ' is-selected' : ''
                    }${isExtra ? ' work-dossier-sheet--extra' : ''}`}
                    data-reveal={isExtra ? undefined : ''}
                    onMouseEnter={() => setActiveProject(dIdx % 3)}
                  >
                    <header className="contact-format-head work-dossier-head">
                      <div className="work-dossier-head-left">
                        <span className="contact-format-num">{dossier.index}</span>
                        <span className="contact-eyebrow-tag">
                          <i aria-hidden="true" />
                          {dossier.badge}
                        </span>
                      </div>
                      <code className="contact-format-code">{dossier.domain}</code>
                    </header>

                    {dossier.url ? (
                      <a
                        className="work-dossier-media apple-glass-platter"
                        href={dossier.url}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${dossier.title}: ${dossier.actionLabel}`}
                      >
                        {dossier.preview ? (
                          <video
                            autoPlay
                            muted
                            loop
                            playsInline
                            preload="metadata"
                            poster={dossier.poster}
                            aria-hidden="true"
                          >
                            <source src={dossier.preview} type="video/mp4" />
                          </video>
                        ) : (
                          <img src={dossier.cover} alt={dossier.title} loading="lazy" />
                        )}
                        <span className="web-stagger-corner" aria-hidden="true">
                          <ArrowUpRight />
                        </span>
                      </a>
                    ) : dossier.journalTo ? (
                      <SmartLink
                        className="work-dossier-media apple-glass-platter"
                        to={dossier.journalTo}
                        onNavigate={onNavigate}
                        ariaLabel={`${dossier.title}: ${dossier.caseLabel}`}
                      >
                        <img src={dossier.cover} alt={dossier.title} loading="lazy" />
                        <span className="web-stagger-corner" aria-hidden="true">
                          <ArrowRight />
                        </span>
                      </SmartLink>
                    ) : (
                      <div className="work-dossier-media apple-glass-platter">
                        <img src={dossier.cover} alt={dossier.title} loading="lazy" />
                      </div>
                    )}

                    <div className="contact-format-body work-dossier-copy">
                      <span className="journal-platter-overline">{dossier.subtitle}</span>
                      <h3>
                        {dossier.url ? (
                          <a href={dossier.url} target="_blank" rel="noreferrer">
                            {dossier.title}
                          </a>
                        ) : dossier.journalTo ? (
                          <SmartLink to={dossier.journalTo} onNavigate={onNavigate}>
                            {dossier.title}
                          </SmartLink>
                        ) : (
                          dossier.title
                        )}
                      </h3>
                      {dossier.role && (
                        <span className="bento-spec-overline about-product-role">
                          {dossier.role}
                        </span>
                      )}
                      <p>{dossier.summary}</p>
                    </div>

                    <ul className="contact-format-specs apple-glass-platter">
                      {dossier.tags.map((tag) => (
                        <li key={tag}>
                          <Check />
                          <span>{tag}</span>
                        </li>
                      ))}
                    </ul>

                    <footer className="work-dossier-foot">
                      {dossier.id === 'engineering-portfolio' ? (
                        <>
                          {dossier.journalTo && (
                            <SmartLink
                              className="button button-light button--compact"
                              to={dossier.journalTo}
                              onNavigate={onNavigate}
                            >
                              <span>{dossier.caseLabel}</span>
                              <ArrowRight />
                            </SmartLink>
                          )}
                          {dossier.url && (
                            <a
                              className="social-icon-btn"
                              href={dossier.url}
                              target="_blank"
                              rel="noreferrer"
                              aria-label="GitHub"
                              title="GitHub"
                            >
                              <GithubIcon />
                            </a>
                          )}
                        </>
                      ) : dossier.url ? (
                        <>
                          <a
                            className="button button-light button--compact"
                            href={dossier.url}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <span>{dossier.actionLabel}</span>
                            <ArrowUpRight />
                          </a>
                          {dossier.journalTo && (
                            <SmartLink
                              className="work-dossier-case-link"
                              to={dossier.journalTo}
                              onNavigate={onNavigate}
                            >
                              <span>{dossier.caseLabel}</span>
                              <ArrowRight />
                            </SmartLink>
                          )}
                        </>
                      ) : (
                        dossier.journalTo && (
                          <SmartLink
                            className="button button-light button--compact"
                            to={dossier.journalTo}
                            onNavigate={onNavigate}
                          >
                            <span>{dossier.caseLabel}</span>
                            <ArrowRight />
                          </SmartLink>
                        )
                      )}
                    </footer>
                  </article>
                )
              })}
            </div>

            {hasMoreSites && (
              <div className="work-show-more-wrap">
                <button
                  type="button"
                  className="button button-light work-show-more-btn"
                  aria-expanded={showAllSites}
                  onClick={() => {
                    const next = !showAllSites
                    setShowAllSites(next)
                    window.requestAnimationFrame(() => {
                      getLenis()?.resize()
                      if (!next) {
                        smoothScrollTo('#live-projects')
                      }
                    })
                  }}
                >
                  <span>
                    {showAllSites
                      ? copy.showLessSites
                      : `${copy.showMoreSites} (${dossiers.length - INITIAL_VISIBLE_SITES})`}
                  </span>
                  <ArrowDown
                    style={{
                      transform: showAllSites ? 'rotate(180deg)' : 'none',
                      transition: 'transform 0.25s ease',
                    }}
                  />
                </button>
              </div>
            )}
          </section>

          {/* ===============================================================
              02: INDEPENDENT MOBILE & DESKTOP APPLICATIONS (#mobile-products)
             =============================================================== */}
          <WorkMobilePhoneShowcase
            locale={locale}
            sectionLabel={copy.s2MobileLabel}
            nextLinkLabel={copy.s2MobileLink}
            title={t.about.productsTitle}
            intro={t.about.productsIntro}
            products={t.about.products}
            onNavigate={onNavigate}
            onActiveChange={setActiveProject}
          />

          {/* ===============================================================
              03: ENGINEERING TECHNOLOGY STACK (#tech-stack)
             =============================================================== */}
          <section className="home-bento-section section-pad" id="tech-stack">
            <div className="home-section-header" data-reveal>
              <div className="home-section-header-top">
                <WorkSectionLabel number="03">{copy.s3StackLabel}</WorkSectionLabel>
                <SmartLink
                  className="bento-header-link"
                  to={`/${locale}/journal`}
                  onNavigate={onNavigate}
                >
                  {copy.s3StackLink}
                  <ArrowRight />
                </SmartLink>
              </div>
              <div className="home-section-header-grid">
                <h2>{copy.s3StackTitle}</h2>
                <p>{copy.s3StackIntro}</p>
              </div>
            </div>

            <div className="contact-formats-matrix">
              {copy.stackGroups.map((group, idx) => (
                <article
                  key={group.code}
                  className="contact-format-sheet apple-glass-card rb-border-glow"
                  data-reveal
                  onMouseEnter={() => selectProjectWithPulse(idx % 3)}
                >
                  <header className="contact-format-head">
                    <div className="bento-eyebrow-row">
                      <span className="contact-format-num">0{idx + 1}</span>
                      <code className="contact-format-code">{group.code}</code>
                    </div>
                    <span className="contact-eyebrow-tag">
                      <i aria-hidden="true" />
                      {copy.stackBadges[idx]}
                    </span>
                  </header>

                  <div className="contact-format-body">
                    <h3>{group.title}</h3>
                    <p>{group.text}</p>
                  </div>

                  <ul className="contact-format-specs apple-glass-platter">
                    {group.items.map((item) => (
                      <li key={item}>
                        <Check />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>

          {closingBanner}
        </div>
      </div>

      {afterStage}
    </main>
  )
}
