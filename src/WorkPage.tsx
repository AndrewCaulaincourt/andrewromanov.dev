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

  type SitePresetItem = {
    id: string
    badge: string
    domain: string
    role: string
    summary: string
    tags: string[]
    actionLabel?: string
    journalTo: string
    caseLabel: string
  }

  const sitePresets = (
    {
      ru: [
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
          tags: ['React 19 / Strict TS', '6 OGL / GLSL 3D-сцен', 'Бриф 10 секций + PDF', 'Мультиязычные URL'],
          actionLabel: 'Профиль GitHub',
          journalTo: `/${locale}/journal/motion-and-webgl-without-lag`,
          caseLabel: 'Разбор 3D и 60 FPS',
        },
      ],
      en: [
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
          tags: ['React 19 / Strict TS', '6 OGL / GLSL 3D Stages', '10-Section Brief + PDF', 'Multilingual URLs'],
          actionLabel: 'GitHub Profile',
          journalTo: `/${locale}/journal/motion-and-webgl-without-lag`,
          caseLabel: '3D & 60 FPS breakdown',
        },
      ],
      de: [
        {
          id: flagship.id,
          badge: 'Live 2026 · RU / EN',
          domain: 'titovmusprod.ru',
          role: 'Full-Cycle: Art Direction, UX/UI, Frontend, Web Audio & SEO',
          summary:
            'Ablösung generischer Link-Sammlungen durch eine eigenständige digitale Bühne für Hörer und kommerzielle Studiokunden. Entwickelt mit eigenem Web-Audio-API-Player samt automatischer Video-Fokus-Sperre, ausgewogener RU/EN-Typografie und strukturiertem SEO.',
          tags: ['Web-Audio-API-Player', 'Zweisprachig RU / EN', 'Audio-/Video-Isolation', 'Technisches SEO'],
          journalTo: `/${locale}/journal/titov-production-behind-the-scenes`,
          caseLabel: 'Fallstudie',
        },
        {
          id: 'head-line',
          badge: 'Live 2025 · Online-Buchung',
          domain: 'headlinespb.ru',
          role: 'Solo Full-Cycle: Informationsarchitektur, UI, Code & Buchung',
          summary:
            'Konzipiert, um mobile Besucher unterwegs in unter 30 Sekunden zur Terminbuchung zu führen: direkte Nutzerführung über transparente Preise, Barber-Portfolios und 24/7-Buchung sowie verzögerungsfreies MP4-Hero-Video mit Sofort-Poster.',
          tags: ['30-Sek.-Mobile-Flow', 'MP4 mit Sofort-Poster', 'Katalog & Team', '24/7-CRM-Buchung'],
          journalTo: `/${locale}/journal/head-line-and-direct-work`,
          caseLabel: 'Fallstudie',
        },
        {
          id: 'sergey-abramyan',
          badge: 'In Entwicklung · Marke ARAVEN',
          domain: 'In Entwicklung',
          role: 'Markenarchitektur, Multi-Zielgruppen-Routing & Frontend',
          summary:
            'Vereint drei gegensätzliche Facetten unter einer Personenmarke – psychologische Praxis, Coaching und das Elektronik-Projekt ARAVEN – über ein mehrseitiges Hub-System mit klar getrennten Nutzerpfaden.',
          tags: ['Multi-Rollen-Hub', '3-Zielgruppen-Routing', 'Marken-Design-System', 'Modulares Raster'],
          journalTo: `/${locale}/journal/architecture-that-survives-growth#chapter-1`,
          caseLabel: 'Architektur-Analyse',
        },
        {
          id: 'engineering-portfolio',
          badge: 'Live 2026 · React & WebGL',
          domain: 'andrewromanov.dev',
          role: 'Autor: Design-System, 6 OGL/GLSL-3D-Szenen & PDF-Engine',
          summary:
            'Diese Engineering-Plattform samt Fachjournal – komplett eigenständig in React 19 und striktem TypeScript ohne UI-Bibliotheken entwickelt: 6 prozedurale 60-FPS-3D-Szenen in OGL/GLSL, synchroner 10-Sektionen-Briefing-Editor und clientseitiger PDF-Generator.',
          tags: ['React 19 / Strict TS', '6 OGL / GLSL 3D-Szenen', '10-Sektionen-Brief + PDF', 'Kanonische 4-Sprachen-URLs'],
          actionLabel: 'GitHub-Profil',
          journalTo: `/${locale}/journal/motion-and-webgl-without-lag`,
          caseLabel: '3D- & 60-FPS-Analyse',
        },
      ],
      zh: [
        {
          id: flagship.id,
          badge: '已上线 2026 · RU / EN',
          domain: 'titovmusprod.ru',
          role: '全周期交付：艺术指导、UX/UI、前端、Web Audio 与 SEO',
          summary:
            '告别千篇一律的链接聚合模板，为音乐听众与商业录音棚客户打造统一的数字舞台。自研基于 Web Audio API 的定制播放器（播放视频时自动暂停背景曲目），搭配双语自适应网格与结构化 SEO。',
          tags: ['Web Audio 定制播放器', 'RU / EN 双语架构', '音视频焦点隔离', '技术 SEO'],
          journalTo: `/${locale}/journal/titov-production-behind-the-scenes`,
          caseLabel: '案例解析',
        },
        {
          id: 'head-line',
          badge: '已上线 2025 · 在线预约',
          domain: 'headlinespb.ru',
          role: '独立全栈交付：信息架构、界面设计、代码与预约集成',
          summary:
            '专为移动端访客打造，30 秒内即可完成理发师预约。以单手友好的直达路径串联透明价目表、作品集、评价与 24/7 在线排期，并采用首帧秒开的流式 MP4 视频，绝不阻塞核心交互。',
          tags: ['30 秒移动端转化流', '首帧秒开 MP4 视频', '服务目录与作品集', '24/7 CRM 在线预约'],
          journalTo: `/${locale}/journal/head-line-and-direct-work`,
          caseLabel: '案例解析',
        },
        {
          id: 'sergey-abramyan',
          badge: '开发中 · 品牌 ARAVEN',
          domain: '开发中',
          role: '品牌架构、多受众 UX 路由与前端开发',
          summary:
            '在同一域名下融合同一创作者的三种鲜明身份——心理咨询、公开培训与电子音乐计划 ARAVEN。通过多页面枢纽架构为不同受众建立清晰的浏览走廊，避免视觉与调性冲突。',
          tags: ['多角色中心架构', '三类受众精准分流', '统一品牌设计令牌', '模块化网格'],
          journalTo: `/${locale}/journal/architecture-that-survives-growth#chapter-1`,
          caseLabel: '架构深度解析',
        },
        {
          id: 'engineering-portfolio',
          badge: '已上线 2026 · React & WebGL',
          domain: 'andrewromanov.dev',
          role: '独立自研：设计系统、6 个 OGL/GLSL 3D 场景与 PDF 引擎',
          summary:
            '当前这座工程作品集与技术专栏，基于 React 19 与严格 TypeScript 从零构建，零第三方 UI 组件库：内置 6 个 60 FPS OGL/GLSL 程序化 3D 场景、同步 10 步需求生成器与纯前端多页 PDF 导出引擎。',
          tags: ['React 19 / Strict TS', '6 个 OGL / GLSL 3D 场景', '10 步需求书 + PDF 导出', '四语规范化路由'],
          actionLabel: 'GitHub 主页',
          journalTo: `/${locale}/journal/motion-and-webgl-without-lag`,
          caseLabel: '3D 与 60 FPS 解析',
        },
      ],
    } satisfies Record<Locale, SitePresetItem[]>
  )[locale]

  const dossierFallbacks = (
    {
      ru: {
        tags: ['UX/UI дизайн', 'Адаптивная вёрстка', 'Быстрая загрузка', 'Техническое SEO'],
        liveBadge: 'Live в продакшене',
        inDevDomain: 'В разработке',
        caseLabel: 'Разбор кейса',
      },
      en: {
        tags: ['UX/UI Design', 'Responsive Layout', 'Fast Performance', 'Technical SEO'],
        liveBadge: 'Live in production',
        inDevDomain: 'In development',
        caseLabel: 'Case study',
      },
      de: {
        tags: ['UX/UI-Design', 'Responsives Layout', 'Schnelle Ladezeit', 'Technisches SEO'],
        liveBadge: 'Live im Einsatz',
        inDevDomain: 'In Entwicklung',
        caseLabel: 'Fallstudie',
      },
      zh: {
        tags: ['UX/UI 设计', '响应式布局', '极速加载', '技术 SEO'],
        liveBadge: '已上线运行',
        inDevDomain: '开发中',
        caseLabel: '案例解析',
      },
    } satisfies Record<
      Locale,
      { tags: string[]; liveBadge: string; inDevDomain: string; caseLabel: string }
    >
  )[locale]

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
    return {
      id: siteWithMedia.id ?? preset?.id ?? slugifyId(site.title, idx),
      index: String(idx + 1).padStart(2, '0'),
      badge: siteWithMedia.badge ?? preset?.badge ?? dossierFallbacks.liveBadge,
      domain:
        siteWithMedia.domain ??
        preset?.domain ??
        (site.url ? formatDomain(site.url) : dossierFallbacks.inDevDomain),
      title: site.title,
      subtitle: site.type,
      role: siteWithMedia.role ?? preset?.role,
      url: site.url,
      actionLabel: siteWithMedia.actionLabel ?? preset?.actionLabel ?? t.work.showcaseAction,
      cover: site.cover,
      preview: siteWithMedia.preview,
      poster: siteWithMedia.poster,
      summary: preset?.summary ?? siteWithMedia.summary ?? site.description,
      tags: siteWithMedia.tags ?? preset?.tags ?? dossierFallbacks.tags,
      journalTo: siteWithMedia.journalTo ?? preset?.journalTo,
      caseLabel: siteWithMedia.caseLabel ?? preset?.caseLabel ?? dossierFallbacks.caseLabel,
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

  const copy = (
    {
      ru: {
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
            text: 'Сайты открываются без тяжёлых конструкторов, держат зелёную зону Core Web Vitals, корректно индексируются и плавно работают на мобильных браузерах.',
            items: ['TypeScript / React 19', 'Кастомные WebGL / GLSL сцены', 'Web Audio и адаптивная вёрстка', 'Канонические мультиязычные маршруты'],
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
      },
      en: {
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
            text: 'Zero bloated page builders: green Core Web Vitals, clean multilingual indexing, and custom 60 FPS WebGL/audio experiences that stay smooth on mobile browsers.',
            items: ['TypeScript / React 19', 'Bespoke WebGL / GLSL stages', 'Web Audio & responsive layouts', 'Canonical multilingual URL routing'],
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
      },
      de: {
        heroKicker:
          inDevSitesCount > 0
            ? `Portfolio: ${liveSitesCount} ${liveSitesCount === 1 ? 'Live-Website' : 'Live-Websites'}, ${inDevSitesCount} Plattform in Arbeit & 2 Mobile-Produkte`
            : `Portfolio: ${liveSitesCount} ${liveSitesCount === 1 ? 'Live-Website' : 'Live-Websites'} & 2 Mobile-Produkte`,
        heroLines: ['WEBSITES & MOBILE-PRODUKTE', 'MIT TECHNISCHER PRÄZISION'],
        heroText:
          'Produktiv laufende Webplattformen ohne fiktive Konzeptstudien, ein Multi-Rollen-System in Entwicklung sowie zwei eigene Cross-Platform-Produkte mit Flutter, Swift, Kotlin und Go.',
        heroPrimary: 'Projekte ansehen',
        heroContact: 'Projekt anfragen',
        heroScroll: 'Zu den Projekten',

        s1Label: 'Webplattformen',
        s1Link: 'Mobile-Applikationen',
        s1Title: 'WEBPROJEKTE & FALLSTUDIEN',
        s1Intro:
          'Zwei kommerzielle Kunden-Websites im Live-Betrieb, diese eigenentwickelte React-19- & OGL-3D-Plattform sowie ein mehrseitiges Marken-Ökosystem in aktiver Umsetzung.',
        showMoreSites: 'Mehr anzeigen',
        showLessSites: 'Weniger anzeigen',

        s2MobileLabel: 'Mobile-Applikationen',
        s2MobileLink: 'Technologie-Stack',

        s3StackLabel: 'Technologie-Fundament',
        s3StackLink: 'Beiträge im Journal',
        s3StackTitle: 'WAS DIESER STACK IM PRODUKTIVBETRIEB LEISTET',
        s3StackIntro:
          'Jede Technologie erfüllt ein klares Release-Ziel: verzögerungsfreie Ladezeiten im Web, native Qualität auf Mobilgeräten und ein stabiles Backend unter Last.',
        stackBadges: [
          'Core Web Vitals · 60 FPS',
          'iOS · Android · Desktop',
          'Realtime · Speicher · ML',
          'Release · SEO · Übergabe',
        ],
        stackGroups: [
          {
            code: 'WEB PRODUCTION',
            title: 'Sofortige Ladezeit & präzise Markenwirkung',
            text: 'Keine trägen Baukastensysteme: grüne Core Web Vitals, saubere mehrsprachige Indexierung und maßgeschneiderte 60-FPS-WebGL- und Audio-Erlebnisse auf Mobilgeräten.',
            items: ['TypeScript / React 19', 'Eigene WebGL- / GLSL-Szenen', 'Web Audio & responsive Layouts', 'Kanonisches mehrsprachiges Routing'],
          },
          {
            code: 'CROSS-PLATFORM APPS',
            title: 'Einheitlicher Release-Zyklus für iOS & Android',
            text: 'Gemeinsame Flutter-Domänenlogik reduziert den Entwicklungsaufwand, während native Swift- und Kotlin-Module 48-kHz-Audio-DSP, Screenshield und On-Device-KI liefern.',
            items: ['Flutter 3.38+ / Dart 3.10+', 'Swift / AVAudioEngine · Core ML', 'Kotlin / AudioTrack DSP · LiteRT', 'Secure Storage & 152+ Unit-Tests'],
          },
          {
            code: 'BACKEND & SECURITY',
            title: 'Belastbare APIs & geschützte Nutzerdaten',
            text: 'Go-Services halten persistente WebSocket-Streams ressourcenschonend offen, versionierte SQL-Migrationen sichern Datenintegrität und Docker garantiert reproduzierbare Deployments.',
            items: ['Go 1.23 / REST & WebSocket', 'PostgreSQL 16 (Migrationen) / Redis 7', 'X25519 / AES-256-GCM Kryptografie', 'MinIO S3 / Docker / Prometheus'],
          },
          {
            code: 'DELIVERY & OWNERSHIP',
            title: 'Transparentes Staging & 100 % Code-Eigentum',
            text: 'Jeder Meilenstein ist auf einer Live-Staging-URL prüfbar – zum Abschluss erhalten Sie das vollständige Git-Repository, technisches SEO, Analytics und sämtliche Zugänge.',
            items: ['Live-Staging-Vorschau je Etappe', 'Technisches SEO & OpenGraph', 'Buchungs-, CRM- & Analytics-Anbindung', '100 % Git-Repository-Übergabe'],
          },
        ],
      },
      zh: {
        heroKicker:
          inDevSitesCount > 0
            ? `作品集：${liveSitesCount} 个已上线网站、${inDevSitesCount} 个在研平台与 2 款移动产品`
            : `作品集：${liveSitesCount} 个已上线网站与 2 款移动产品`,
        heroLines: ['以工程级精度打造', '网站与跨平台移动产品'],
        heroText:
          '真实上线运行的商业 Web 平台（零虚构概念稿）、正在构建的多角色品牌系统，以及两款基于 Flutter、Swift、Kotlin 与 Go 独立研发的跨端产品。',
        heroPrimary: '浏览全部作品',
        heroContact: '沟通项目需求',
        heroScroll: '查看项目',

        s1Label: 'Web 平台开发',
        s1Link: '移动与桌面应用',
        s1Title: 'WEB 平台与实战案例解析',
        s1Intro:
          '两个稳定运行的商业客户网站、当前这座自研 React 19 与 OGL 3D 工程平台，以及一个正在开发中的多角色个人品牌生态系统。',
        showMoreSites: '展开更多项目',
        showLessSites: '收起项目列表',

        s2MobileLabel: '移动与桌面应用',
        s2MobileLink: '核心技术栈',

        s3StackLabel: '技术底座',
        s3StackLink: '阅读技术专栏',
        s3StackTitle: '这套技术栈在生产环境中的真实价值',
        s3StackIntro:
          '每一层选型都服务于明确的交付结果：Web 端的秒级首屏与高转化体验、移动端的原生级视听品质，以及高并发下可预测的后端稳定性。',
        stackBadges: [
          'Core Web Vitals · 60 FPS',
          'iOS · Android · Desktop',
          '实时通信 · 存储 · ML',
          '部署 · SEO · 源码交付',
        ],
        stackGroups: [
          {
            code: 'WEB PRODUCTION',
            title: '秒级加载速度与鲜明的品牌表现力',
            text: '摒弃臃肿的建站模板：全绿 Core Web Vitals 指标、干净的多语言搜索收录，以及在移动浏览器上依然稳定 60 FPS 的定制 WebGL 与音频体验。',
            items: ['TypeScript / React 19', '定制 WebGL / GLSL 3D 场景', 'Web Audio 与全端响应式网格', '规范化多语言路由架构'],
          },
          {
            code: 'CROSS-PLATFORM APPS',
            title: 'iOS 与 Android 统一高质量迭代',
            text: '共享 Flutter 核心业务逻辑显著缩短研发周期，同时通过原生 Swift 与 Kotlin 桥接解锁 48 kHz 音频 DSP、防截屏保护与离线端侧 AI 推理。',
            items: ['Flutter 3.38+ / Dart 3.10+', 'Swift / AVAudioEngine · Core ML', 'Kotlin / AudioTrack DSP · LiteRT', '安全存储与 152+ 自动化测试'],
          },
          {
            code: 'BACKEND & SECURITY',
            title: '高可用 API 与端到端数据安全',
            text: 'Go 服务以极低内存开销承载持久化 WebSocket 连接，版本化 SQL 迁移保障数据零丢失，Docker 容器化让任何服务器环境均可一键复现。',
            items: ['Go 1.23 / REST & WebSocket', 'PostgreSQL 16 (版本迁移) / Redis 7', 'X25519 / AES-256-GCM 加密链路', 'MinIO S3 / Docker / Prometheus'],
          },
          {
            code: 'DELIVERY & OWNERSHIP',
            title: '透明阶段预览与 100% 源码所有权',
            text: '每个里程碑均提供可实时体验的预发布环境，上线后完整移交干净的 Git 代码仓库、技术 SEO 配置、数据埋点及全部基础设施权限。',
            items: ['里程碑实时预发布演示', '技术 SEO 与 OpenGraph 元数据', '在线预约、CRM 与分析集成', '100% Git 源码仓库移交'],
          },
        ],
      },
    } satisfies Record<
      Locale,
      {
        heroKicker: string
        heroLines: string[]
        heroText: string
        heroPrimary: string
        heroContact: string
        heroScroll: string
        s1Label: string
        s1Link: string
        s1Title: string
        s1Intro: string
        showMoreSites: string
        showLessSites: string
        s2MobileLabel: string
        s2MobileLink: string
        s3StackLabel: string
        s3StackLink: string
        s3StackTitle: string
        s3StackIntro: string
        stackBadges: string[]
        stackGroups: Array<{ code: string; title: string; text: string; items: string[] }>
      }
    >
  )[locale]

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
