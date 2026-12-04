import { useRef, useState, type MouseEvent, type ReactNode, type RefObject } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react'
import AboutStarfieldStageShader from './AboutStarfieldStageShader'
import { dictionary, profile, projects, type Locale } from './content'
import HomeAwwwardsShader from './HomeAwwwardsShader'
import HomeMobileShowcase from './HomeMobileShowcase'
import HomePrecisionFlanksShader from './HomePrecisionFlanksShader'
import HomeSystemWorkbench from './HomeSystemWorkbench'
import { smoothScrollTo } from './smoothMotion'

type HomePageProps = {
  locale: Locale
  onNavigate: (to: string) => void
  horizonSectionRef?: RefObject<HTMLElement | null>
  children?: ReactNode
  afterSpine?: ReactNode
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

function BentoSectionLabel({ number, children }: { number: string; children: ReactNode }) {
  return (
    <div className="section-label">
      <span>{number}</span>
      <p>{children}</p>
    </div>
  )
}

export default function HomePageContent({
  locale,
  onNavigate,
  horizonSectionRef,
  children,
  afterSpine,
}: HomePageProps) {
  const [activeCapability, setActiveCapability] = useState(0)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const spineRef = useRef<HTMLDivElement | null>(null)
  const t = dictionary[locale]
  const flagship = projects[0]
  const webShowcase = t.work.showcase

  const copy = (
    {
      ru: {
        scrollLabel: 'К проектам',
        webLabel: 'Веб-разработка',
        webTitle: 'Сайты с характером для бизнеса',
        webIntro:
          'Два запущенных сайта в продакшене и многостраничная платформа в разработке: от музыкальной digital-сцены и сервисного бизнеса до мультиролевой экосистемы.',
        webAll: 'Все веб-проекты и разборы',
        flagshipBadge: 'Флагманский кейс, 2026',
        liveVideoBadge: 'Live Video и онлайн-запись',
        ecosystemBadge: 'В разработке · Бренд ARAVEN',
        archAction: 'Разбор архитектуры',
        headLineTags: ['Структура и UX', 'Live Video UI', 'Каталог и мастера', 'Онлайн-запись'],
        aravenTags: ['Архитектура бренда', 'Маршрутизация 3 ролей', 'Адаптивная сетка', 'Бренд ARAVEN'],
        mobileLabel: 'Мобильное направление',
        mobileTitle: 'Мобильные продукты и ИИ-системы',
        mobileIntro:
          'Архитектура, интерфейс, 60 FPS движение и серверная логика на Flutter, Swift, Kotlin и Go в едином контуре.',
        mobileAll: 'Смотреть в разделе Работы',
        capabilitiesSub:
          'Как разработчик полного цикла я веду проект в одних руках: от продуктовой архитектуры и дизайн-системы до веб-платформ, мобильных приложений на Flutter и серверов на Go.',
        aboutAction: 'О разработчике и инженерном пути',
        capabilityDeliverables: [
          ['Продуктовая логика', 'Арт-дирекшн', 'Архитектура смыслов', 'Маршруты аудиторий'],
          ['Интерактивные прототипы', 'Дизайн-система', 'Адаптивная сетка', 'Сценарии и состояния'],
          ['React, TS и 3D WebGL', 'Flutter (iOS / Android)', 'Swift & Kotlin мосты', 'Go, WebSocket и БД'],
          ['Деплой и Docker', 'Техническое SEO', 'Аналитика и метрики', 'Передача 100% кода'],
        ],
      },
      en: {
        scrollLabel: 'Explore work',
        webLabel: 'Web platforms',
        webTitle: 'Websites built for real impact',
        webIntro:
          'Two live production launches and a multi-role platform in development, spanning a music producer’s digital stage, a local service business, and a personal brand ecosystem.',
        webAll: 'All web work & case studies',
        flagshipBadge: 'Flagship Launch, 2026',
        liveVideoBadge: 'Live Video & Online Booking',
        ecosystemBadge: 'In Development · Brand ARAVEN',
        archAction: 'Architecture breakdown',
        headLineTags: ['UX Structure', 'Live Video UI', 'Catalog & Barbers', 'Online Booking'],
        aravenTags: ['Brand Architecture', '3-Audience Routing', 'Responsive Grid', 'ARAVEN Music'],
        mobileLabel: 'Mobile engineering',
        mobileTitle: 'Independent apps and AI systems',
        mobileIntro:
          'Architecture, interface design, 60 FPS motion, and Go backend infrastructure built as one unified system.',
        mobileAll: 'View in Work portfolio',
        capabilitiesSub:
          'End-to-end execution in one pair of hands: from product architecture and design systems to React/WebGL platforms, Flutter apps, and Go backends.',
        aboutAction: 'Interactive story about me',
        capabilityDeliverables: [
          ['Product Framing', 'Art Direction', 'Content Architecture', 'Audience Routing'],
          ['Interactive Prototypes', 'Design Systems', 'Responsive Grids', 'User Flows'],
          ['React, TS & 3D WebGL', 'Flutter (iOS / Android)', 'Swift & Kotlin Bridges', 'Go, WebSocket & SQL'],
          ['Docker & Deployment', 'Technical SEO', 'Analytics & Metrics', '100% Code Handover'],
        ],
      },
      de: {
        scrollLabel: 'Projekte entdecken',
        webLabel: 'Webplattformen',
        webTitle: 'Websites mit Charakter und Wirkung',
        webIntro:
          'Zwei produktive Live-Releases und eine mehrseitige Plattform in Entwicklung: von der digitalen Bühne eines Musikproduzenten über lokales Service-Business bis zum Marken-Ökosystem.',
        webAll: 'Alle Webprojekte & Analysen',
        flagshipBadge: 'Flagship-Release, 2026',
        liveVideoBadge: 'Live-Video & Online-Buchung',
        ecosystemBadge: 'In Entwicklung · Marke ARAVEN',
        archAction: 'Architektur-Analyse',
        headLineTags: ['UX-Struktur', 'Live-Video-UI', 'Katalog & Team', 'Online-Buchung'],
        aravenTags: ['Markenarchitektur', '3-Zielgruppen-Routing', 'Responsives Raster', 'ARAVEN Music'],
        mobileLabel: 'Mobile Engineering',
        mobileTitle: 'Eigene Apps und KI-Systeme',
        mobileIntro:
          'Architektur, Interface-Design, flüssige 60 FPS und Go-Backend als einheitliches System mit Flutter, Swift und Kotlin.',
        mobileAll: 'Im Portfolio ansehen',
        capabilitiesSub:
          'End-to-End-Umsetzung aus einer Hand: von Produktarchitektur und Design-System bis zu React/WebGL-Plattformen, Flutter-Apps und Go-Backends.',
        aboutAction: 'Interaktive Story über mich',
        capabilityDeliverables: [
          ['Produktlogik', 'Art Direction', 'Inhaltsarchitektur', 'Zielgruppen-Routing'],
          ['Interaktive Prototypen', 'Design-Systeme', 'Responsive Raster', 'User Flows'],
          ['React, TS & 3D WebGL', 'Flutter (iOS / Android)', 'Swift- & Kotlin-Bridges', 'Go, WebSocket & SQL'],
          ['Docker & Deployment', 'Technisches SEO', 'Analytics & Metriken', '100 % Code-Übergabe'],
        ],
      },
      zh: {
        scrollLabel: '浏览作品',
        webLabel: 'Web 平台开发',
        webTitle: '兼具视觉质感与商业转化的网站',
        webIntro:
          '两个已上线运行的商业网站与一个在研多角色平台：涵盖音乐制作人数字舞台、本地服务品牌与个人品牌生态系统。',
        webAll: '全部 Web 项目与案例解析',
        flagshipBadge: '旗舰上线 · 2026',
        liveVideoBadge: '实景视频 · 在线预约',
        ecosystemBadge: '开发中 · 品牌 ARAVEN',
        archAction: '架构深度解析',
        headLineTags: ['UX 信息架构', '实景视频 UI', '服务与作品集', '在线预约'],
        aravenTags: ['品牌架构', '三类受众分流', '响应式网格', 'ARAVEN 音乐'],
        mobileLabel: '移动端研发',
        mobileTitle: '独立自研应用与 AI 系统',
        mobileIntro:
          '基于 Flutter、Swift、Kotlin 与 Go，将系统架构、界面设计、60 FPS 流畅动效与后端基础设施融为一体。',
        mobileAll: '在作品集中查看',
        capabilitiesSub:
          '全周期独立交付：从产品架构与设计系统，到 React/WebGL 平台、Flutter 跨端应用及 Go 后端服务。',
        aboutAction: '关于我的交互式历程',
        capabilityDeliverables: [
          ['产品逻辑定义', '视觉艺术指导', '内容信息架构', '多受众路径'],
          ['交互式原型', '统一设计系统', '响应式网格', '状态与交互流'],
          ['React, TS 与 3D WebGL', 'Flutter (iOS / Android)', 'Swift 与 Kotlin 桥接', 'Go, WebSocket 与 SQL'],
          ['Docker 与生产部署', '技术 SEO', '数据埋点与指标', '100% 源码交付'],
        ],
      },
    } satisfies Record<Locale, {
      scrollLabel: string
      webLabel: string
      webTitle: string
      webIntro: string
      webAll: string
      flagshipBadge: string
      liveVideoBadge: string
      ecosystemBadge: string
      archAction: string
      headLineTags: string[]
      aravenTags: string[]
      mobileLabel: string
      mobileTitle: string
      mobileIntro: string
      mobileAll: string
      capabilitiesSub: string
      aboutAction: string
      capabilityDeliverables: string[][]
    }>
  )[locale]

  const headLineProject = webShowcase[1]
  const aravenProject = webShowcase[2]

  return (
    <main className="home-apple-page">
      <div className="work-unified-stage home-unified-stage" ref={stageRef}>
        <AboutStarfieldStageShader stageRef={stageRef} horizonRef={horizonSectionRef} />

        <div className="work-stage-content home-stage-content">
          {/* ===================================================================
              HERO — FULL-VIEWPORT AWWWARDS RAYMARCHED GIMBAL SHADER + CENTERED COPY
             =================================================================== */}
          <section className="home-keynote-hero">
        <HomeAwwwardsShader />

        <div className="home-keynote-copy">
          <div className="hero-kicker">
            <span className="live-dot" />
            {t.hero.kicker}
          </div>

          <h1>
            {t.hero.title.map((line, index) => (
              <span className="hero-line" key={line}>
                <span style={{ animationDelay: `${0.06 + index * 0.09}s` }}>{line}</span>
              </span>
            ))}
          </h1>

          <p>{t.hero.text}</p>

          <div className="home-keynote-actions">
            <SmartLink className="button button-accent" to={`/${locale}/work`} onNavigate={onNavigate}>
              {t.hero.work}
              <ArrowRight />
            </SmartLink>
            <SmartLink className="button button-light" to={`/${locale}/work#mobile-products`} onNavigate={onNavigate}>
              {t.hero.mobileCta}
              <ArrowRight />
            </SmartLink>
            <SmartLink className="button button-ghost" to={`/${locale}/contact`} onNavigate={onNavigate}>
              {t.hero.contact}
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
            href="#web-platforms"
            onClick={(event) => {
              event.preventDefault()
              smoothScrollTo('#web-platforms')
            }}
          >
            <ArrowDown /> {copy.scrollLabel}
          </a>
        </div>
      </section>

      {/* ===================================================================
          SCROLL-GEARED 3D CNC TITANIUM FLANKS STAGE (SECTIONS 01 — 05)
         =================================================================== */}
      <div className="home-flanks-spine" ref={spineRef}>
        <HomePrecisionFlanksShader spineRef={spineRef} />

        <div className="home-flanks-content">
          {/* ===================================================================
              01 — WEB PLATFORMS STAGGERED CHECKERBOARD GALLERY
             =================================================================== */}
          <section className="home-bento-section section-pad" id="web-platforms">
        <div className="home-section-header" data-reveal>
          <div className="home-section-header-top">
            <BentoSectionLabel number="01">{copy.webLabel}</BentoSectionLabel>
            <SmartLink className="bento-header-link" to={`/${locale}/work`} onNavigate={onNavigate}>
              {copy.webAll}
              <ArrowRight />
            </SmartLink>
          </div>
          <div className="home-section-header-grid">
            <h2>{copy.webTitle}</h2>
            <p>{copy.webIntro}</p>
          </div>
        </div>

        <div className="web-stagger-grid">
          {/* 01 — Left Top: TITOV PRODUCTION */}
          <article className="web-stagger-item web-stagger-item--1" data-reveal>
            <SmartLink
              className="web-stagger-media"
              to={`/${locale}/work#${flagship.id}`}
              onNavigate={onNavigate}
              ariaLabel={`${flagship.title}: ${t.featured.case}`}
            >
              <img src={flagship.cover} alt={`${flagship.title} preview`} loading="lazy" />
              <span className="web-stagger-corner" aria-hidden="true">
                <ArrowUpRight />
              </span>
            </SmartLink>

            <div className="web-stagger-body">
              <div className="bento-eyebrow-row">
                <span className="bento-pill-badge bento-pill-badge--orange">{copy.flagshipBadge}</span>
                <span className="bento-muted-tag">{flagship.type[locale]}</span>
              </div>

              <h3>
                <SmartLink to={`/${locale}/work#${flagship.id}`} onNavigate={onNavigate}>
                  {flagship.title}
                </SmartLink>
              </h3>

              <p>{flagship.description[locale]}</p>

              <div className="bento-tag-row">
                {flagship.services.map((service) => (
                  <span key={service.en}>{service[locale]}</span>
                ))}
              </div>

              <div className="web-stagger-actions">
                <SmartLink
                  className="button button-light button--compact"
                  to={`/${locale}/journal/titov-production-behind-the-scenes`}
                  onNavigate={onNavigate}
                >
                  {t.featured.case}
                  <ArrowRight />
                </SmartLink>
                <a
                  className="button button-ghost button--compact"
                  href={flagship.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {t.featured.open}
                  <ArrowUpRight />
                </a>
              </div>
            </div>
          </article>

          {/* 02 — Right Staggered Offset: HEAD LINE (Live Video) */}
          <article className="web-stagger-item web-stagger-item--2" data-reveal>
            <SmartLink
              className="web-stagger-media"
              to={`/${locale}/work#head-line`}
              onNavigate={onNavigate}
              ariaLabel={`${headLineProject.title}: ${t.featured.case}`}
            >
              {'preview' in headLineProject && headLineProject.preview ? (
                <video
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  poster={headLineProject.poster}
                  aria-hidden="true"
                >
                  <source src={headLineProject.preview} type="video/mp4" />
                </video>
              ) : (
                <img src={headLineProject.cover} alt={headLineProject.title} loading="lazy" />
              )}
              <span className="web-stagger-corner" aria-hidden="true">
                <ArrowUpRight />
              </span>
            </SmartLink>

            <div className="web-stagger-body">
              <div className="bento-eyebrow-row">
                <span className="bento-pill-badge bento-pill-badge--orange">{copy.liveVideoBadge}</span>
                <span className="bento-muted-tag">{headLineProject.type}</span>
              </div>

              <h3>
                <SmartLink to={`/${locale}/work#head-line`} onNavigate={onNavigate}>
                  {headLineProject.title}
                </SmartLink>
              </h3>

              <p>{headLineProject.description}</p>

              <div className="bento-tag-row">
                {copy.headLineTags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>

              <div className="web-stagger-actions">
                <SmartLink
                  className="button button-light button--compact"
                  to={`/${locale}/journal/head-line-and-direct-work`}
                  onNavigate={onNavigate}
                >
                  {t.featured.case}
                  <ArrowRight />
                </SmartLink>
                <a
                  className="button button-ghost button--compact"
                  href={headLineProject.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {t.work.showcaseAction}
                  <ArrowUpRight />
                </a>
              </div>
            </div>
          </article>

          {/* 03 — Left Lower: SERGEY ABRAMYAN (In Development -> Journal Architecture Breakdown) */}
          <article className="web-stagger-item web-stagger-item--3" data-reveal>
            <SmartLink
              className="web-stagger-media"
              to={`/${locale}/journal/architecture-that-survives-growth#chapter-1`}
              onNavigate={onNavigate}
              ariaLabel={`${aravenProject.title}: ${copy.archAction}`}
            >
              <img src={aravenProject.cover} alt={aravenProject.title} loading="lazy" />
              <span className="web-stagger-corner" aria-hidden="true">
                <ArrowRight />
              </span>
            </SmartLink>

            <div className="web-stagger-body">
              <div className="bento-eyebrow-row">
                <span className="bento-pill-badge bento-pill-badge--orange">{copy.ecosystemBadge}</span>
                <span className="bento-muted-tag">{aravenProject.type}</span>
              </div>

              <h3>
                <SmartLink
                  to={`/${locale}/journal/architecture-that-survives-growth#chapter-1`}
                  onNavigate={onNavigate}
                >
                  {aravenProject.title}
                </SmartLink>
              </h3>

              <p>{aravenProject.description}</p>

              <div className="bento-tag-row">
                {copy.aravenTags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>

              <div className="web-stagger-actions">
                <SmartLink
                  className="button button-light button--compact"
                  to={`/${locale}/journal/architecture-that-survives-growth#chapter-1`}
                  onNavigate={onNavigate}
                >
                  {copy.archAction}
                  <ArrowRight />
                </SmartLink>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* ===================================================================
          02 — MOBILE PRODUCT TRIPTYCH & REACTIVE STACK DOCK
         =================================================================== */}
      <section className="home-bento-section section-pad" id="mobile-ecosystem">
        <div className="home-section-header" data-reveal>
          <div className="home-section-header-top">
            <BentoSectionLabel number="02">{copy.mobileLabel}</BentoSectionLabel>
            <SmartLink className="bento-header-link" to={`/${locale}/work#mobile-products`} onNavigate={onNavigate}>
              {copy.mobileAll}
              <ArrowRight />
            </SmartLink>
          </div>
          <div className="home-section-header-grid">
            <h2>{copy.mobileTitle}</h2>
            <p>{copy.mobileIntro}</p>
          </div>
        </div>

        <HomeMobileShowcase locale={locale} onNavigate={onNavigate} />
      </section>

      {/* ===================================================================
          03 — RAYMARCHED 3D SYSTEM CORE & INTERACTIVE KINETIC CAPABILITIES
         =================================================================== */}
      <section className="home-bento-section section-pad" id="capabilities">
        <div className="home-section-header" data-reveal>
          <div className="home-section-header-top">
            <BentoSectionLabel number="03">{t.services.label}</BentoSectionLabel>
            <SmartLink className="bento-header-link" to={`/${locale}/about`} onNavigate={onNavigate}>
              {copy.aboutAction}
              <ArrowRight />
            </SmartLink>
          </div>
          <div className="home-section-header-grid">
            <h2>{t.services.title}</h2>
            <p>{copy.capabilitiesSub}</p>
          </div>
        </div>

        <div className="dna-editorial-stage">
          {/* Left: Live Interactive Product Studio Workbench Synchronized to 01..04 */}
          <div className="dna-workbench-wrap" data-reveal>
            <HomeSystemWorkbench
              locale={locale}
              activeStage={activeCapability}
              onSelectStage={setActiveCapability}
            />
          </div>

          {/* Right: Interactive Kinetic Engineering Index (01 — 04) */}
          <div className="dna-kinetic-list" data-reveal>
            {t.services.items.map(([number, title, text], index) => {
              const isOpen = activeCapability === index
              const deliverables = copy.capabilityDeliverables[index] ?? []
              return (
                <article
                  key={number}
                  className={`dna-kinetic-item${isOpen ? ' is-active' : ''}`}
                  onMouseEnter={() => setActiveCapability(index)}
                >
                  <span className="dna-kinetic-laser" aria-hidden="true" />
                  <button
                    type="button"
                    className="dna-kinetic-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setActiveCapability(index)}
                  >
                    <span className="dna-kinetic-num">{number}</span>
                    <h3>{title}</h3>
                    <span className="dna-kinetic-disc" aria-hidden="true">
                      +
                    </span>
                  </button>

                  <div className="dna-kinetic-collapse">
                    <div className="dna-kinetic-inner">
                      <p>{text}</p>
                      <div className="dna-deliverable-row">
                        {deliverables.map((chip) => (
                          <span key={chip}>{chip}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

          {children}
        </div>
      </div>

      {afterSpine}
        </div>
      </div>
    </main>
  )
}
