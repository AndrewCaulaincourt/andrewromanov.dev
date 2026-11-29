import { useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode, type RefObject } from 'react'
import { useLocation } from 'react-router-dom'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, Copy, Link2, Search, X } from 'lucide-react'
import { articles, dictionary, profile, projects, type Article, type ArticleSection, type Locale } from './content'
import { GithubIcon, InstagramIcon } from './SocialIcons'
import AboutStarfieldStageShader from './AboutStarfieldStageShader'
import JournalGraphStageShader from './JournalGraphStageShader'
import { smoothScrollTo, syncLenisAfterRouteChange } from './smoothMotion'
import { useSpatial3DCards } from './spatialCards3D'

type JournalPageProps = {
  locale: Locale
  onNavigate: (to: string) => void
  horizonSectionRef?: RefObject<HTMLElement | null>
  closingBanner?: ReactNode
  afterStage?: ReactNode
}

type JournalArticlePageProps = {
  article: Article
  locale: Locale
  onNavigate: (to: string) => void
  horizonSectionRef?: RefObject<HTMLElement | null>
  closingBanner?: ReactNode
  afterArticle?: ReactNode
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

function JournalSectionLabel({ number, children }: { number: string; children: ReactNode }) {
  return (
    <div className="section-label">
      <span>{number}</span>
      <p>{children}</p>
    </div>
  )
}

function formatEditorialDate(date: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale === 'ru' ? 'ru-RU' : 'en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${date}T12:00:00`))
}

function formatPadCount(count: number) {
  return String(count).padStart(2, '0')
}

function formatRuArticlesWord(count: number) {
  const mod100 = count % 100
  const mod10 = count % 10
  if (mod100 >= 11 && mod100 <= 14) return 'публикаций'
  if (mod10 === 1) return 'публикация'
  if (mod10 >= 2 && mod10 <= 4) return 'публикации'
  return 'публикаций'
}

function formatRuMatchesWord(count: number) {
  const mod100 = count % 100
  const mod10 = count % 10
  if (mod100 >= 11 && mod100 <= 14) return 'совпадений'
  if (mod10 === 1) return 'совпадение'
  if (mod10 >= 2 && mod10 <= 4) return 'совпадения'
  return 'совпадений'
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function tokenizeSearchQuery(query: string): string[] {
  const parts = query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
  return Array.from(new Set(parts))
}

function countOccurrencesInText(text: string, tokens: string[]): number {
  if (tokens.length === 0 || !text) return 0
  const sorted = [...tokens].sort((a, b) => b.length - a.length)
  const pattern = new RegExp(sorted.map(escapeRegExp).join('|'), 'gi')
  const matches = text.match(pattern)
  return matches ? matches.length : 0
}

function highlightMatches(text: string, tokens: string[]): ReactNode {
  if (tokens.length === 0 || !text) return text
  const sorted = [...tokens].sort((a, b) => b.length - a.length)
  const pattern = new RegExp(`(${sorted.map(escapeRegExp).join('|')})`, 'gi')
  const parts = text.split(pattern)
  if (parts.length <= 1) return text

  return parts.map((part, idx) => {
    const lower = part.toLowerCase()
    const isHit = sorted.some((token) => lower === token)
    return isHit ? (
      <mark key={idx} className="journal-search-mark">
        {part}
      </mark>
    ) : (
      part
    )
  })
}

function stripBackticks(text: string): string {
  return text.replace(/`([^`]+)`/g, '$1')
}

function getSectionSearchableText(sec: ArticleSection, locale: Locale): string {
  const parts = [sec.title[locale], stripBackticks(sec.body[locale])]
  if (sec.callout) parts.push(stripBackticks(sec.callout[locale]))
  if (sec.spec) {
    parts.push(sec.spec.overline[locale])
    if (sec.spec.flow) {
      parts.push(...sec.spec.flow.map((item) => item[locale]))
    }
    if (sec.spec.metrics) {
      parts.push(
        ...sec.spec.metrics.map((item) => `${item.label[locale]} ${item.value[locale]}`),
      )
    }
  }
  if (sec.code) {
    parts.push(sec.code.overline[locale], sec.code.lang, sec.code.snippet)
  }
  return parts.join(' \n ')
}

function renderRichProse(text: string, tokens: string[]): ReactNode {
  if (!text) return text
  const chunks = text.split(/(`[^`]+`)/g)
  if (chunks.length <= 1) return highlightMatches(text, tokens)

  return chunks.map((chunk, idx) => {
    if (chunk.length >= 2 && chunk.startsWith('`') && chunk.endsWith('`')) {
      const inner = chunk.slice(1, -1)
      return (
        <code key={idx} className="article-inline-code">
          {highlightMatches(inner, tokens)}
        </code>
      )
    }
    return <span key={idx}>{highlightMatches(chunk, tokens)}</span>
  })
}

function extractMatchSnippet(text: string, tokens: string[], radius = 92): string {
  const clean = stripBackticks(text).replace(/\s+/g, ' ').trim()
  if (!clean || tokens.length === 0) return clean

  const lower = clean.toLowerCase()
  let bestIndex = -1
  for (const token of tokens) {
    const idx = lower.indexOf(token)
    if (idx !== -1 && (bestIndex === -1 || idx < bestIndex)) {
      bestIndex = idx
    }
  }

  if (bestIndex === -1) return clean.slice(0, radius * 2)

  let start = Math.max(0, bestIndex - radius)
  let end = Math.min(clean.length, bestIndex + radius * 1.45)

  if (start > 0) {
    const nextSpace = clean.indexOf(' ', start)
    if (nextSpace !== -1 && nextSpace < bestIndex) start = nextSpace + 1
  }
  if (end < clean.length) {
    const prevSpace = clean.lastIndexOf(' ', end)
    if (prevSpace > bestIndex + 12) end = prevSpace
  }

  const prefix = start > 0 ? '…' : ''
  const suffix = end < clean.length ? '…' : ''
  return `${prefix}${clean.slice(start, end).trim()}${suffix}`
}

type ChapterSearchHit = {
  chapterIndex: number
  chapterTitle: string
  snippet: string
  count: number
}

type ArticleSearchEntry = {
  article: Article
  originalIndex: number
  matchesQuery: boolean
  totalHits: number
  chapterHits: ChapterSearchHit[]
}

export default function JournalPageContent({
  locale,
  onNavigate,
  horizonSectionRef,
  closingBanner,
  afterStage,
}: JournalPageProps) {
  const isRu = locale === 'ru'
  const t = dictionary[locale]

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCluster, setActiveCluster] = useState(0)
  const [pulseTrigger, setPulseTrigger] = useState(0)

  const stageRef = useRef<HTMLDivElement | null>(null)
  const searchInputRef = useRef<HTMLInputElement | null>(null)
  useSpatial3DCards(stageRef)

  const triggerPulse = () => setPulseTrigger((prev) => prev + 1)

  useEffect(() => {
    setSelectedCategory(null)
    setSearchQuery('')
  }, [locale])

  const searchTokens = useMemo(() => tokenizeSearchQuery(searchQuery), [searchQuery])
  const hasSearch = searchTokens.length > 0
  const trimmedSearch = searchQuery.trim()

  const totalReadMinutes = useMemo(
    () =>
      articles.reduce((sum, item) => {
        const parsed = Number.parseInt(item.readTime.en, 10)
        return sum + (Number.isFinite(parsed) ? parsed : 5)
      }, 0),
    [],
  )

  const searchedEntries = useMemo<ArticleSearchEntry[]>(() => {
    return articles.map((article, originalIndex) => {
      if (searchTokens.length === 0) {
        return {
          article,
          originalIndex,
          matchesQuery: true,
          totalHits: 0,
          chapterHits: [],
        }
      }

      const headerCorpus = stripBackticks(
        [
          article.title[locale],
          article.category[locale],
          article.excerpt[locale],
          article.intro[locale],
        ].join(' \n '),
      )

      const fullCorpus = [
        headerCorpus,
        ...article.sections.map((sec) => getSectionSearchableText(sec, locale)),
      ]
        .join(' \n ')
        .toLowerCase()

      const matchesQuery = searchTokens.every((token) => fullCorpus.includes(token))
      if (!matchesQuery) {
        return {
          article,
          originalIndex,
          matchesQuery: false,
          totalHits: 0,
          chapterHits: [],
        }
      }

      let totalHits = countOccurrencesInText(headerCorpus, searchTokens)
      const chapterHits: ChapterSearchHit[] = []

      article.sections.forEach((sec, sIdx) => {
        const secTitle = sec.title[locale]
        const secFullText = getSectionSearchableText(sec, locale)
        const hitsInSection = countOccurrencesInText(secFullText, searchTokens)

        totalHits += hitsInSection
        if (hitsInSection > 0) {
          const cleanBody = stripBackticks(sec.body[locale])
          const cleanCallout = sec.callout ? stripBackticks(sec.callout[locale]) : ''
          const sourceForSnippet =
            countOccurrencesInText(cleanBody, searchTokens) > 0
              ? cleanBody
              : countOccurrencesInText(cleanCallout, searchTokens) > 0
                ? cleanCallout
                : secFullText
          chapterHits.push({
            chapterIndex: sIdx,
            chapterTitle: secTitle,
            snippet: extractMatchSnippet(sourceForSnippet, searchTokens),
            count: hitsInSection,
          })
        }
      })

      return {
        article,
        originalIndex,
        matchesQuery: true,
        totalHits,
        chapterHits,
      }
    })
  }, [locale, searchTokens])

  const allQueryMatchesCount = useMemo(
    () => searchedEntries.filter((entry) => entry.matchesQuery).length,
    [searchedEntries],
  )

  const categoryGroups = useMemo(() => {
    const map = new Map<string, { label: string; count: number; firstIndex: number }>()
    searchedEntries.forEach(({ article, originalIndex, matchesQuery }) => {
      const label = article.category[locale]
      const existing = map.get(label)
      const add = matchesQuery ? 1 : 0
      if (existing) {
        existing.count += add
      } else {
        map.set(label, { label, count: add, firstIndex: originalIndex })
      }
    })
    return Array.from(map.values())
  }, [locale, searchedEntries])

  const filteredArticles = useMemo(() => {
    return searchedEntries.filter(({ article, matchesQuery }) => {
      if (!matchesQuery) return false
      if (selectedCategory === null) return true
      return article.category[locale] === selectedCategory
    })
  }, [locale, searchedEntries, selectedCategory])

  useEffect(() => {
    syncLenisAfterRouteChange()
  }, [filteredArticles.length, hasSearch, selectedCategory])

  const categorySubtitles: Record<string, string> = isRu
    ? {
        Кейс: 'Разборы реальных запусков и продуктов',
        Разработка: 'Интерфейсы, движение и инженерные детали',
        Архитектура: 'Системное проектирование, URL и структура кода',
      }
    : {
        'Case study': 'Deep dives into shipped client & product builds',
        Development: 'Client architecture, native modules & 60 FPS motion',
        Architecture: 'System structure, routing & scalable foundations',
      }

  const copy = isRu
    ? {
        heroLines: ['ЗАМЕТКИ О КОДЕ,', 'АРХИТЕКТУРЕ И ПРОДУКТАХ'],
        heroText:
          'Разборы живых запусков, проектирования двуязычных систем и логики навигационного движения без шаблонной теории и пересказа документации.',
        heroPrimary: 'Читать публикации',
        heroSecondary: 'О чём этот блог',
        heroWorkCta: 'Живые проекты',
        heroFootLeft: `${formatPadCount(articles.length)} ${formatRuArticlesWord(articles.length)}, ${totalReadMinutes} мин чтения`,
        heroScroll: 'О чём этот блог',

        s1Label: 'Редакционный стандарт',
        s1Link: 'Перейти к статьям',
        s1Title: 'О ЧЁМ И КАК Я ПИШУ В БЛОГЕ',
        s1Intro:
          'Каждая публикация фиксирует конкретную инженерную или продуктовую задачу, проверенную в реальной разработке.',

        s2Label: 'Публикации',
        s2Link: 'Интерактивная история обо мне',
        s2Title: 'ВСЕ СТАТЬИ И ИНЖЕНЕРНЫЕ ЗАМЕТКИ',
        s2Intro:
          'Фильтруйте публикации по рубрикам, ищите нужные темы по словам или переходите сразу к полному тексту разбора из реальной практики.',
        allFilterLabel: 'ВСЕ РУБРИКИ',
        allFilterSub: 'Полная лента публикаций блога',
        defaultCategorySub: 'Практические заметки и разборы',
        dossierChaptersLabel: 'Внутри статьи',
        searchPlaceholder:
          'Поиск по статьям и главам: например, WebGL, Flutter, Go, плеер, SEO…',
        searchAriaLabel: 'Поиск по словам в статьях блога',
        searchClear: 'Сбросить',
        searchQuickLabel: 'Быстрый поиск:',
        searchQuickTerms: ['WebGL', 'Flutter', 'Go', 'Core ML', 'Web Audio', '60 FPS', 'SEO', 'WebSocket'],
        searchMatchesHeading: 'Найдено в тексте статьи',
        searchChapterWord: 'Глава',
        searchEmptyTitle: 'По этому запросу совпадений не нашлось',
        searchEmptySub:
          'Попробуйте другое ключевое слово, сократите фразу или выберите одну из популярных тем выше.',
        searchShowAllCategories: 'Показать совпадения во всех рубриках',
        searchResetBtn: 'Сбросить поиск и фильтры',
        principles: [
          {
            num: '01',
            code: 'REAL LAUNCHES',
            title: 'Опыт реальных запусков',
            text: 'Разбираю решения из живых клиентских и собственных продуктов с реальными ограничениями по медиа, скорости, срокам и бизнес-задачам.',
            pills: ['Живой продакшен', 'Без пересказа доков', 'Реальные метрики', 'Практика релизов'],
          },
          {
            num: '02',
            code: 'SYSTEM ARCHITECTURE',
            title: 'Архитектура вместо заплаток',
            text: 'Показываю, как структура данных, URL-маршрутизация и дизайн-токены закладываются на старте, чтобы продукт не рассыпался при росте.',
            pills: ['Структура кода', 'Масштабируемость', 'Чистые URL-схемы', 'Единые токены'],
          },
          {
            num: '03',
            code: 'PURPOSEFUL MOTION',
            title: 'Движение как часть UX',
            text: 'Исследую физику переходов, тайминги восприятия и 60 FPS WebGL-сцены, которые помогают ориентироваться, а не задерживают человека.',
            pills: ['60 FPS бюджет', 'Окно 400-700 мс', 'Смысл движения', 'Reduced Motion'],
          },
          {
            num: '04',
            code: 'DESIGN × CODE',
            title: 'Взгляд на стыке дизайна и инженерии',
            text: 'Рассматриваю продукт целиком: как визуальный характер, типографика, клиентский и серверный код усиливают друг друга в одних руках.',
            pills: ['Арт-дирекшн', 'React · Flutter · Go', 'GLSL и нативный DSP', 'В одних руках'],
          },
        ],
      }
    : {
        heroLines: ['NOTES ON CODE,', 'ARCHITECTURE & PRODUCTS'],
        heroText:
          'Field notes from live production launches, bilingual system architecture, and purposeful interface motion, grounded in practice with zero filler.',
        heroPrimary: 'Read articles',
        heroSecondary: 'Editorial standard',
        heroWorkCta: 'Explore live work',
        heroFootLeft: `${formatPadCount(articles.length)} ${articles.length === 1 ? 'article' : 'articles'}, ${totalReadMinutes} min reading`,
        heroScroll: 'Editorial standard',

        s1Label: 'Editorial standard',
        s1Link: 'Browse articles',
        s1Title: 'WHAT DEFINES THIS ENGINEERING JOURNAL',
        s1Intro:
          'Every note documents concrete product, interface, and architectural trade-offs validated in real builds.',

        s2Label: 'Publications',
        s2Link: 'Interactive story about me',
        s2Title: 'ALL ARTICLES & ARCHITECTURAL NOTES',
        s2Intro:
          'Filter by topic, search by keyword, or open any full breakdown directly. Every piece is distilled from real production work.',
        allFilterLabel: 'ALL TOPICS',
        allFilterSub: 'Complete engineering journal feed',
        defaultCategorySub: 'Practical breakdowns & field notes',
        dossierChaptersLabel: 'Inside this article',
        searchPlaceholder:
          'Search across articles and chapters: e.g. WebGL, Flutter, Go, audio, SEO…',
        searchAriaLabel: 'Search keywords across journal articles',
        searchClear: 'Clear',
        searchQuickLabel: 'Quick topics:',
        searchQuickTerms: ['WebGL', 'Flutter', 'Go', 'Core ML', 'Web Audio', '60 FPS', 'SEO', 'WebSocket'],
        searchMatchesHeading: 'Matched passages inside this article',
        searchChapterWord: 'Chapter',
        searchEmptyTitle: 'No articles matched your query',
        searchEmptySub:
          'Try a shorter keyword, check spelling, or pick one of the suggested engineering topics above.',
        searchShowAllCategories: 'Show matches across all topics',
        searchResetBtn: 'Reset search & filters',
        principles: [
          {
            num: '01',
            code: 'REAL LAUNCHES',
            title: 'Grounded in shipped work',
            text: 'Every breakdown comes directly from real client platforms and independent applications, tackling actual media, performance, and business constraints.',
            pills: ['Live Production', 'Zero Boilerplate', 'Real Constraints', 'Shipped Releases'],
          },
          {
            num: '02',
            code: 'SYSTEM ARCHITECTURE',
            title: 'Architecture over quick patches',
            text: 'Focusing on how content schemas, URL routing, and design tokens are structured upfront so products scale cleanly after launch.',
            pills: ['Clean Structure', 'Maintainability', 'Canonical URLs', 'Unified Tokens'],
          },
          {
            num: '03',
            code: 'PURPOSEFUL MOTION',
            title: 'Motion as navigation',
            text: 'Exploring perceptual timing budgets, spring curves, and 60 FPS WebGL stages that clarify spatial hierarchy without slowing visitors down.',
            pills: ['60 FPS Budget', '400-700 ms Span', 'Spatial Clarity', 'Reduced Motion'],
          },
          {
            num: '04',
            code: 'DESIGN × CODE',
            title: 'Where design meets systems engineering',
            text: 'Treating art direction, typography, client interfaces, and backend architecture as one continuous discipline in a single pair of hands.',
            pills: ['Art Direction', 'React · Flutter · Go', 'GLSL & Native DSP', 'Single Owner'],
          },
        ],
      }

  return (
    <main className="home-apple-page work-apple-page journal-apple-page">
      {/* ===================================================================
          UNIFIED 3D SYNAPTIC TUNNEL STAGE
         =================================================================== */}
      <div className="work-unified-stage journal-unified-stage" ref={stageRef}>
        <JournalGraphStageShader
          stageRef={stageRef}
          horizonRef={horizonSectionRef}
          activeFolio={activeCluster}
          pulseTrigger={pulseTrigger}
        />

        <div className="work-stage-content journal-stage-content">
          {/* ===============================================================
              HERO — KEYNOTE EDITORIAL COPY OVER 3D SYNAPTIC TUNNEL
             =============================================================== */}
          <section className="home-keynote-hero work-keynote-hero journal-keynote-hero">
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
                  href="#journal-archive"
                  onClick={(event) => {
                    event.preventDefault()
                    triggerPulse()
                    smoothScrollTo('#journal-archive')
                  }}
                >
                  {copy.heroPrimary}
                  <ArrowDown />
                </a>

                <a
                  className="button button-light"
                  href="#editorial-principles"
                  onClick={(event) => {
                    event.preventDefault()
                    smoothScrollTo('#editorial-principles')
                  }}
                >
                  {copy.heroSecondary}
                  <ArrowDown />
                </a>

                <SmartLink
                  className="button button-ghost"
                  to={`/${locale}/work`}
                  onNavigate={onNavigate}
                >
                  {copy.heroWorkCta}
                  <ArrowUpRight />
                </SmartLink>
              </div>
            </div>

            <div className="home-keynote-foot section-pad">
              <span>{copy.heroFootLeft}</span>
              <span className="availability">
                <i />
                {t.hero.available}
              </span>
              <a
                href="#editorial-principles"
                onClick={(event) => {
                  event.preventDefault()
                  smoothScrollTo('#editorial-principles')
                }}
              >
                <ArrowDown /> {copy.heroScroll}
              </a>
            </div>
          </section>

          {/* ===============================================================
              01 — EDITORIAL & ENGINEERING STANDARDS (#editorial-principles)
             =============================================================== */}
          <section className="home-bento-section section-pad" id="editorial-principles">
            <div className="home-section-header" data-reveal>
              <div className="home-section-header-top">
                <JournalSectionLabel number="01">{copy.s1Label}</JournalSectionLabel>
                <a
                  className="bento-header-link"
                  href="#journal-archive"
                  onClick={(event) => {
                    event.preventDefault()
                    smoothScrollTo('#journal-archive')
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

            {/* 2×2 Matte Obsidian Format Matrix (1:1 ContactPage #formats) */}
            <div className="contact-formats-matrix">
              {copy.principles.map((item) => (
                <article
                  key={item.num}
                  className="contact-format-sheet apple-glass-card"
                  data-reveal
                >
                  <header className="contact-format-head">
                    <span className="contact-format-num">{item.num}</span>
                    <span className="contact-format-code">{item.code}</span>
                  </header>

                  <div className="contact-format-body">
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>

                  <ul className="contact-format-specs apple-glass-platter">
                    {item.pills.map((pill) => (
                      <li key={pill}>
                        <Check />
                        <span>{pill}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>

          {/* ===============================================================
              02 — PUBLICATIONS ARCHIVE & SCALABLE CATEGORY FILTER (#journal-archive)
             =============================================================== */}
          <section className="home-bento-section section-pad" id="journal-archive">
            <div className="home-section-header" data-reveal>
              <div className="home-section-header-top">
                <JournalSectionLabel number="02">{copy.s2Label}</JournalSectionLabel>
                <SmartLink
                  className="bento-header-link"
                  to={`/${locale}/about`}
                  onNavigate={onNavigate}
                >
                  {copy.s2Link}
                  <ArrowRight />
                </SmartLink>
              </div>
              <div className="home-section-header-grid">
                <h2>{copy.s2Title}</h2>
                <p>{copy.s2Intro}</p>
              </div>
            </div>

            {/* Full-Text Keyword Search Console (Matte Obsidian + Recessed Platter) */}
            <div className="journal-search-console apple-glass-card" data-reveal>
              <div
                className={`journal-search-bar apple-glass-platter${hasSearch ? ' is-active' : ''}`}
              >
                <span className="journal-search-icon" aria-hidden="true">
                  <Search />
                </span>

                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  aria-label={copy.searchAriaLabel}
                  placeholder={copy.searchPlaceholder}
                  className="journal-search-input"
                  onChange={(event) => setSearchQuery(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Escape' && searchQuery) {
                      event.preventDefault()
                      setSearchQuery('')
                    }
                  }}
                />

                <div className="journal-search-actions">
                  <code className="contact-ledger-code journal-search-counter">
                    {hasSearch
                      ? `${formatPadCount(filteredArticles.length)} / ${formatPadCount(articles.length)}`
                      : `${formatPadCount(articles.length)}`}
                  </code>

                  {searchQuery.length > 0 && (
                    <button
                      type="button"
                      className="contact-mini-btn journal-search-clear-btn"
                      onClick={() => {
                        setSearchQuery('')
                        searchInputRef.current?.focus()
                      }}
                    >
                      <X />
                      <span>{copy.searchClear}</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="journal-search-quick">
                <span className="journal-platter-overline">{copy.searchQuickLabel}</span>
                <div className="journal-search-chips">
                  {copy.searchQuickTerms.map((term) => {
                    const isTermActive =
                      trimmedSearch.toLowerCase() === term.toLowerCase()
                    return (
                      <button
                        key={term}
                        type="button"
                        aria-pressed={isTermActive}
                        className={`journal-search-chip${isTermActive ? ' is-active' : ''}`}
                        onClick={() => {
                          setSearchQuery(isTermActive ? '' : term)
                          triggerPulse()
                        }}
                      >
                        {term}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Scalable Category Filter Tiles (1:1 ContactPage .contact-ledger-strip) */}
            <div
              className="contact-ledger-strip journal-ledger-strip"
              data-reveal
              role="toolbar"
              aria-label={copy.s2Label}
            >
              <button
                type="button"
                aria-pressed={selectedCategory === null}
                className={`contact-ledger-cell journal-ledger-btn${selectedCategory === null ? ' contact-ledger-cell--primary is-active' : ''}`}
                onClick={() => {
                  setSelectedCategory(null)
                  triggerPulse()
                }}
              >
                <div className="contact-ledger-top">
                  <span className="contact-ledger-num">ALL</span>
                  <code className="contact-ledger-code">
                    {formatPadCount(hasSearch ? allQueryMatchesCount : articles.length)}
                  </code>
                </div>
                <div className="contact-ledger-body">
                  <strong>{copy.allFilterLabel}</strong>
                  <small>{copy.allFilterSub}</small>
                </div>
              </button>

              {categoryGroups.map((group, idx) => {
                const isSelected = selectedCategory === group.label
                return (
                  <button
                    key={group.label}
                    type="button"
                    aria-pressed={isSelected}
                    className={`contact-ledger-cell journal-ledger-btn${isSelected ? ' contact-ledger-cell--primary is-active' : ''}`}
                    onClick={() => {
                      const next = isSelected ? null : group.label
                      setSelectedCategory(next)
                      setActiveCluster(group.firstIndex % 3)
                      triggerPulse()
                    }}
                  >
                    <div className="contact-ledger-top">
                      <span className="contact-ledger-num">{formatPadCount(idx + 1)}</span>
                      <code className="contact-ledger-code">{formatPadCount(group.count)}</code>
                    </div>
                    <div className="contact-ledger-body">
                      <strong>{group.label.toUpperCase()}</strong>
                      <small>{categorySubtitles[group.label] ?? copy.defaultCategorySub}</small>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Matte Obsidian Editorial Dossier Sheets */}
            {filteredArticles.length === 0 ? (
              <div className="journal-search-empty apple-glass-card" data-reveal>
                <div className="journal-search-empty-body">
                  <span className="contact-format-num">00</span>
                  <h3>{copy.searchEmptyTitle}</h3>
                  <p>{copy.searchEmptySub}</p>
                </div>

                <div className="journal-search-empty-actions">
                  {selectedCategory !== null && allQueryMatchesCount > 0 && (
                    <button
                      type="button"
                      className="button button-accent button--compact"
                      onClick={() => setSelectedCategory(null)}
                    >
                      <span>
                        {copy.searchShowAllCategories} ({allQueryMatchesCount})
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    className="button button-light button--compact"
                    onClick={() => {
                      setSearchQuery('')
                      setSelectedCategory(null)
                      searchInputRef.current?.focus()
                    }}
                  >
                    <X />
                    <span>{copy.searchResetBtn}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="journal-archive-grid">
                {filteredArticles.map(({ article, originalIndex, totalHits, chapterHits }) => {
                  const isFocused = selectedCategory === article.category[locale]
                  const articleQuerySuffix = hasSearch
                    ? `?q=${encodeURIComponent(trimmedSearch)}`
                    : ''
                  const articleBaseUrl = `/${locale}/journal/${article.slug}${articleQuerySuffix}`

                  return (
                    <article
                      key={article.slug}
                      className={`journal-dossier-sheet apple-glass-card${isFocused || hasSearch ? ' is-selected' : ''}`}
                      data-reveal
                    >
                      <header className="contact-format-head journal-dossier-head">
                        <div className="journal-dossier-head-left">
                          <span className="contact-format-num">
                            {formatPadCount(originalIndex + 1)}
                          </span>
                          <span className="contact-eyebrow-tag">
                            <i aria-hidden="true" />
                            {highlightMatches(article.category[locale], searchTokens)}
                          </span>
                          <span className="journal-dossier-date">
                            {formatEditorialDate(article.date, locale)}
                          </span>
                        </div>

                        <div className="journal-dossier-head-right">
                          {hasSearch && totalHits > 0 && (
                            <code className="contact-format-code journal-hit-badge">
                              {isRu
                                ? `${totalHits} ${formatRuMatchesWord(totalHits)}`
                                : `${totalHits} ${totalHits === 1 ? 'match' : 'matches'}`}
                            </code>
                          )}
                          <code className="contact-format-code">{article.readTime[locale]}</code>
                        </div>
                      </header>

                      <div className="journal-dossier-body">
                        <div className="journal-dossier-main">
                          <h3>
                            <SmartLink to={articleBaseUrl} onNavigate={onNavigate}>
                              {highlightMatches(article.title[locale], searchTokens)}
                            </SmartLink>
                          </h3>

                          <p className="journal-dossier-excerpt">
                            {highlightMatches(article.excerpt[locale], searchTokens)}
                          </p>

                          {hasSearch && chapterHits.length > 0 && (
                            <div className="journal-search-snippets apple-glass-platter">
                              <span className="journal-platter-overline">
                                {copy.searchMatchesHeading}
                              </span>
                              <div className="journal-search-snippet-list">
                                {chapterHits.slice(0, 2).map((hit) => (
                                  <SmartLink
                                    key={hit.chapterIndex}
                                    to={`${articleBaseUrl}#chapter-${hit.chapterIndex + 1}`}
                                    onNavigate={onNavigate}
                                    className="journal-search-snippet-item"
                                  >
                                    <div className="journal-search-snippet-head">
                                      <code>
                                        {copy.searchChapterWord}{' '}
                                        {formatPadCount(hit.chapterIndex + 1)}
                                      </code>
                                      <strong>
                                        {highlightMatches(hit.chapterTitle, searchTokens)}
                                      </strong>
                                      <ArrowRight />
                                    </div>
                                    <p>{highlightMatches(hit.snippet, searchTokens)}</p>
                                  </SmartLink>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="journal-dossier-side">
                          <div className="journal-dossier-chapters apple-glass-platter">
                            <span className="journal-platter-overline">
                              {copy.dossierChaptersLabel}
                            </span>
                            <ul>
                              {article.sections.map((sec, sIdx) => {
                                const hasChapterHit =
                                  hasSearch &&
                                  chapterHits.some((item) => item.chapterIndex === sIdx)
                                return (
                                  <li
                                    key={sec.title.en}
                                    className={hasChapterHit ? 'is-search-hit' : undefined}
                                  >
                                    <span>{formatPadCount(sIdx + 1)}</span>
                                    <strong>
                                      <SmartLink
                                        to={`${articleBaseUrl}#chapter-${sIdx + 1}`}
                                        onNavigate={onNavigate}
                                      >
                                        {highlightMatches(sec.title[locale], searchTokens)}
                                      </SmartLink>
                                    </strong>
                                  </li>
                                )
                              })}
                            </ul>
                          </div>

                          <div className="journal-dossier-actions">
                            <SmartLink
                              className="button button-light button--compact"
                              to={articleBaseUrl}
                              onNavigate={onNavigate}
                            >
                              {t.journal.read}
                              <ArrowRight />
                            </SmartLink>
                          </div>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </section>

          {closingBanner}
        </div>
      </div>

      {afterStage}
    </main>
  )
}

/* ============================================================================
   ARTICLE READER PAGE (/:lang/journal/:slug) — MATTE OBSIDIAN MONOGRAPH READER
   ============================================================================ */

export function JournalArticlePage({
  article,
  locale,
  onNavigate,
  horizonSectionRef,
  closingBanner,
  afterArticle,
}: JournalArticlePageProps) {
  const isRu = locale === 'ru'
  const t = dictionary[locale]
  const location = useLocation()

  const [activeSection, setActiveSection] = useState(0)
  const [readProgress, setReadProgress] = useState(0)
  const [copiedUrl, setCopiedUrl] = useState(false)
  const [copiedChapterIdx, setCopiedChapterIdx] = useState<number | null>(null)
  const [copiedCodeIdx, setCopiedCodeIdx] = useState<number | null>(null)
  const [mobileTocOpen, setMobileTocOpen] = useState(false)
  const [articleQuery, setArticleQuery] = useState(() => {
    const params = new URLSearchParams(location.search)
    return params.get('q') ?? ''
  })

  const articleRootRef = useRef<HTMLElement | null>(null)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const proseRef = useRef<HTMLDivElement | null>(null)
  const sectionRefs = useRef<Array<HTMLElement | null>>([])

  useSpatial3DCards(articleRootRef)

  const articleTokens = useMemo(() => tokenizeSearchQuery(articleQuery), [articleQuery])
  const sectionHitCounts = useMemo(
    () =>
      article.sections.map((sec) =>
        countOccurrencesInText(getSectionSearchableText(sec, locale), articleTokens),
      ),
    [article.sections, articleTokens, locale],
  )
  const totalArticleHits = useMemo(() => {
    if (articleTokens.length === 0) return 0
    return (
      countOccurrencesInText(article.title[locale], articleTokens) +
      countOccurrencesInText(article.excerpt[locale], articleTokens) +
      countOccurrencesInText(stripBackticks(article.intro[locale]), articleTokens) +
      sectionHitCounts.reduce((sum, n) => sum + n, 0)
    )
  }, [article, articleTokens, locale, sectionHitCounts])

  const articleIndex = Math.max(0, articles.findIndex((item) => item.slug === article.slug))
  const prevArticle = articles[(articleIndex - 1 + articles.length) % articles.length]
  const nextArticle = articles[(articleIndex + 1) % articles.length]
  const otherArticles = articles.filter((item) => item.slug !== article.slug).slice(0, 4)
  const flagshipProject = projects[0]

  const totalMinutes = useMemo(() => {
    const parsed = Number.parseInt(article.readTime.en, 10)
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 6
  }, [article.readTime.en])

  const remainingMinutes = Math.max(1, Math.ceil(totalMinutes * (1 - readProgress)))

  const articleShowcaseMap: Record<
    string,
    {
      num: string
      overline: string
      domain: string
      workTo: string
      workLabel: string
      liveUrl?: string
      liveLabel?: string
      liveIcon?: 'github' | 'instagram'
      cover?: string
      alt?: string
    }
  > = {
    'titov-production-behind-the-scenes': {
      num: '01',
      overline: isRu
        ? 'Живой продакшен: TITOV PRODUCTION'
        : 'Live Production: TITOV PRODUCTION',
      domain: 'titovmusprod.ru',
      workTo: `/${locale}/work#${flagshipProject?.id ?? 'titov-production'}`,
      workLabel: isRu ? 'Разбор в Работах' : 'View portfolio case',
      liveUrl: flagshipProject?.url ?? 'https://titovmusprod.ru/',
      liveLabel: isRu ? 'Открыть titovmusprod.ru' : 'Visit titovmusprod.ru',
      cover: flagshipProject?.cover ?? '/titov-production.jpg?v=3',
      alt: flagshipProject?.title ?? 'TITOV PRODUCTION',
    },
    'head-line-and-direct-work': {
      num: '02',
      overline: isRu ? 'Живой продакшен: HEAD LINE' : 'Live Production: HEAD LINE',
      domain: 'headlinespb.ru',
      workTo: `/${locale}/work#head-line`,
      workLabel: isRu ? 'Смотреть в Работах' : 'View in Work',
      liveUrl: 'https://headlinespb.ru/',
      liveLabel: isRu ? 'Открыть headlinespb.ru' : 'Visit headlinespb.ru',
      cover: '/head-line.jpg?v=2',
      alt: 'HEAD LINE Barbershop',
    },
    'motion-and-webgl-without-lag': {
      num: '04',
      overline: isRu
        ? 'Живая архитектура: ANDREW ROMANOV STUDIO'
        : 'Live Architecture: ANDREW ROMANOV STUDIO',
      domain: 'andrewromanov.dev',
      workTo: `/${locale}/work#engineering-portfolio`,
      workLabel: isRu ? 'Смотреть в Работах' : 'View in Work',
      liveUrl: profile.github,
      liveIcon: 'github',
      cover: '/portfolio-platform.jpg?v=2',
      alt: 'Andrew Romanov 3D WebGL Portfolio Platform',
    },
    'mindflow-adaptive-audio-architecture': {
      num: 'R&D',
      overline: isRu
        ? 'Собственный R&D-продукт: MindFlow'
        : 'Independent R&D Product: MindFlow',
      domain: 'Flutter · Swift · Kotlin · Core ML / LiteRT',
      workTo: `/${locale}/work#mobile-products`,
      workLabel: isRu ? 'Смотреть в Работах' : 'View in Work',
      liveUrl: profile.mindflowInstagram,
      liveIcon: 'instagram',
    },
    'architecture-that-survives-growth': {
      num: '03',
      overline: isRu
        ? 'В разработке: экосистема СЕРГЕЙ АБРАМЯН / ARAVEN'
        : 'In Development: SERGEY ABRAMYAN / ARAVEN',
      domain: isRu ? 'Многостраничный хаб · В работе' : 'Multi-page hub · In progress',
      workTo: `/${locale}/work#sergey-abramyan`,
      workLabel: isRu ? 'Смотреть в Работах' : 'Inspect in Work',
      cover: '/sergey-abramyan-araven.webp',
      alt: 'Sergey Abramyan, ARAVEN',
    },
  }

  const activeShowcase = articleShowcaseMap[article.slug]

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    setArticleQuery(params.get('q') ?? '')
    setActiveSection(0)
    setReadProgress(0)
    setCopiedUrl(false)
    setCopiedChapterIdx(null)
    setMobileTocOpen(false)
  }, [article.slug, location.search])

  useEffect(() => {
    const updateProgress = () => {
      const el = proseRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const vh = Math.max(1, window.innerHeight)
      const total = Math.max(1, rect.height - vh * 0.45)
      const current = Math.max(0, vh * 0.42 - rect.top)
      setReadProgress(Math.max(0, Math.min(1, current / total)))
    }

    updateProgress()
    window.addEventListener('scroll', updateProgress, { passive: true })
    window.addEventListener('resize', updateProgress, { passive: true })
    return () => {
      window.removeEventListener('scroll', updateProgress)
      window.removeEventListener('resize', updateProgress)
    }
  }, [article.slug])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          const idx = sectionRefs.current.findIndex((el) => el === entry.target)
          if (idx !== -1) setActiveSection(idx)
        })
      },
      { rootMargin: '-28% 0px -52% 0px', threshold: 0 },
    )

    sectionRefs.current.forEach((el) => {
      if (el) observer.observe(el)
    })

    return () => observer.disconnect()
  }, [article.slug])

  const handleCopyArticleLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopiedUrl(true)
      window.setTimeout(() => setCopiedUrl(false), 2200)
    } catch {
      // Ignore clipboard restriction
    }
  }

  const handleCopyChapterLink = async (idx: number) => {
    try {
      const base = `${window.location.origin}${window.location.pathname}`
      await navigator.clipboard.writeText(`${base}#chapter-${idx + 1}`)
      setCopiedChapterIdx(idx)
      window.setTimeout(() => {
        setCopiedChapterIdx((prev) => (prev === idx ? null : prev))
      }, 2000)
    } catch {
      // Ignore clipboard restriction
    }
  }

  const handleCopyCodeSnippet = async (idx: number, snippet: string) => {
    try {
      await navigator.clipboard.writeText(snippet)
      setCopiedCodeIdx(idx)
      window.setTimeout(() => {
        setCopiedCodeIdx((prev) => (prev === idx ? null : prev))
      }, 2000)
    } catch {
      // Ignore clipboard restriction
    }
  }

  const remainingTimeText =
    readProgress >= 0.94
      ? isRu
        ? 'Прочитано'
        : 'Completed'
      : readProgress < 0.04
        ? isRu
          ? `~${totalMinutes} мин чтения`
          : `~${totalMinutes} min read`
        : isRu
          ? `~${remainingMinutes} мин до конца`
          : `~${remainingMinutes} min left`

  const copy = isRu
    ? {
        backToJournal: 'Все публикации блога',
        copyLink: 'Скопировать ссылку',
        copiedLink: 'Ссылка скопирована',
        inArticleSearchLabel: 'Поиск по тексту',
        inArticlePlaceholder: 'Найти слово в статье…',
        tocLabel: 'Оглавление публикации',
        mobileTocToggle: 'Оглавление и поиск',
        progressLabel: 'Прогресс чтения',
        copyChapterAria: 'Скопировать ссылку на главу',
        copiedChapterLabel: 'Ссылка на главу скопирована',
        copyCodeLabel: 'Копировать код',
        copiedCodeLabel: 'Скопировано',
        calloutOverline: 'Ключевая мысль',
        authorRole: 'Автор, Web & Mobile разработка',
        authorCta: 'Смотреть работы',
        githubCta: 'GitHub @andrewcaulaincourt',
        finaleOverline: 'Код и живой продакшен',
        finaleTitle: 'Посмотреть код и архитектуру в деле',
        finaleText:
          'Все разборы в блоге опираются на реальные запуски и собственные R&D-репозитории: изучите живые кейсы в портфолио или загляните в открытые проекты на GitHub.',
        prevLabel: 'Предыдущая статья',
        nextLabel: 'Следующая статья',
        moreLabel: 'Продолжить чтение',
        moreTitle: 'ДРУГИЕ РАЗБОРЫ В ЖУРНАЛЕ',
        allJournalLink: 'Весь архив блога',
      }
    : {
        backToJournal: 'Back to journal',
        copyLink: 'Copy link',
        copiedLink: 'Link copied',
        inArticleSearchLabel: 'Find in article',
        inArticlePlaceholder: 'Find word in text…',
        tocLabel: 'Article contents',
        mobileTocToggle: 'Contents & search',
        progressLabel: 'Reading progress',
        copyChapterAria: 'Copy link to chapter',
        copiedChapterLabel: 'Chapter link copied',
        copyCodeLabel: 'Copy code',
        copiedCodeLabel: 'Copied',
        calloutOverline: 'Key takeaway',
        authorRole: 'Author, Web & Mobile engineering',
        authorCta: 'Explore portfolio',
        githubCta: 'GitHub @andrewcaulaincourt',
        finaleOverline: 'Source code & live builds',
        finaleTitle: 'Inspect the code and live architecture in action',
        finaleText:
          'Every breakdown in this journal comes from shipped client platforms and R&D repositories: explore the portfolio case studies or browse public projects on GitHub.',
        prevLabel: 'Previous article',
        nextLabel: 'Next article',
        moreLabel: 'Continue reading',
        moreTitle: 'MORE NOTES FROM THE JOURNAL',
        allJournalLink: 'Full journal archive',
      }

  const progressPercent = Math.round(readProgress * 100)
  const activeChapterObj = article.sections[activeSection] ?? article.sections[0]

  return (
    <main className="home-apple-page article-apple-page" ref={articleRootRef}>
      {/* Subtle Top Reading Progress Hairline */}
      <div className="article-reading-track" aria-hidden="true">
        <span style={{ transform: `scaleX(${readProgress.toFixed(3)})` }} />
      </div>

      {/* Unified Calm Starfield Cosmos + Horizon Stage */}
      <div className="work-unified-stage article-unified-stage" ref={stageRef}>
        <AboutStarfieldStageShader stageRef={stageRef} horizonRef={horizonSectionRef} />

        <div className="work-stage-content article-stage-content">
          {/* Studio Monograph Hero */}
          <header className="article-studio-hero section-pad">
            <div className="article-studio-inner">
              <div className="article-studio-topbar">
                <SmartLink
                  className="bento-header-link"
                  to={`/${locale}/journal`}
                  onNavigate={onNavigate}
                >
                  <ArrowLeft />
                  {copy.backToJournal}
                </SmartLink>

                <button
                  type="button"
                  className={`contact-mini-btn${copiedUrl ? ' is-copied' : ''}`}
                  onClick={handleCopyArticleLink}
                >
                  {copiedUrl ? <Check /> : <Copy />}
                  <span>{copiedUrl ? copy.copiedLink : copy.copyLink}</span>
                </button>
              </div>

              <div className="article-studio-meta">
                <span className="contact-format-num">
                  {formatPadCount(articleIndex + 1)} / {formatPadCount(articles.length)}
                </span>
                <span className="contact-eyebrow-tag">
                  <i aria-hidden="true" />
                  {article.category[locale]}
                </span>
                <code className="contact-format-code">
                  {formatEditorialDate(article.date, locale)}
                </code>
                <code className="contact-format-code">{article.readTime[locale]}</code>
              </div>

              <h1>{highlightMatches(article.title[locale], articleTokens)}</h1>
              <p className="article-studio-subtitle">
                {highlightMatches(article.excerpt[locale], articleTokens)}
              </p>

              {activeShowcase && (
                <div className="article-showcase-sheet apple-glass-card">
                  <div className="contact-composer-head journal-sheet-head">
                    <div className="contact-composer-title-group">
                      <span className="contact-format-num">{activeShowcase.num}</span>
                      <strong className="contact-composer-doc-title">
                        {activeShowcase.overline}
                      </strong>
                      <code className="contact-format-code">{activeShowcase.domain}</code>
                    </div>
                    <div className="contact-brief-topbar-actions">
                      <SmartLink
                        className="bento-header-link article-bar-mini-link"
                        to={activeShowcase.workTo}
                        onNavigate={onNavigate}
                      >
                        <span>{activeShowcase.workLabel}</span>
                        <ArrowRight />
                      </SmartLink>
                      {activeShowcase.liveUrl && activeShowcase.liveIcon ? (
                        <a
                          className="social-icon-btn social-icon-btn--sm"
                          href={activeShowcase.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={
                            activeShowcase.liveIcon === 'github'
                              ? 'GitHub'
                              : 'MindFlow Instagram'
                          }
                          title={
                            activeShowcase.liveIcon === 'github'
                              ? 'GitHub'
                              : 'MindFlow · Instagram'
                          }
                        >
                          {activeShowcase.liveIcon === 'github' ? (
                            <GithubIcon />
                          ) : (
                            <InstagramIcon />
                          )}
                        </a>
                      ) : (
                        activeShowcase.liveUrl &&
                        activeShowcase.liveLabel && (
                          <a
                            className="contact-mini-btn contact-mini-btn--accent"
                            href={activeShowcase.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <span>{activeShowcase.liveLabel}</span>
                            <ArrowUpRight />
                          </a>
                        )
                      )}
                    </div>
                  </div>
                  {activeShowcase.cover && (
                    <div className="article-project-media apple-glass-platter">
                      <img
                        src={activeShowcase.cover}
                        alt={activeShowcase.alt ?? activeShowcase.domain}
                        loading="eager"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          </header>

          {/* Two-Column Studio Reader: Sticky Matte Obsidian Dossier Rail + Monograph Prose */}
          <section className="article-studio-stage section-pad" ref={proseRef}>
            <div className="article-studio-grid">
              {/* Compact Collapsible Mobile / Tablet TOC & Search Bar (<= 980px) */}
              <div
                className={`article-mobile-toc apple-glass-card${mobileTocOpen ? ' is-open' : ''}`}
              >
                <button
                  type="button"
                  className="article-mobile-toc-trigger"
                  aria-expanded={mobileTocOpen}
                  onClick={() => setMobileTocOpen((prev) => !prev)}
                >
                  <div className="article-mobile-toc-current">
                    <span className="contact-format-num">{formatPadCount(activeSection + 1)}</span>
                    <div className="article-mobile-toc-copy">
                      <small>{copy.mobileTocToggle}</small>
                      <strong>{activeChapterObj?.title[locale]}</strong>
                    </div>
                  </div>

                  <div className="article-mobile-toc-right">
                    <code className={readProgress >= 0.94 ? 'is-ready' : undefined}>
                      {remainingTimeText}
                    </code>
                    <ChevronDown />
                  </div>
                </button>

                {mobileTocOpen && (
                  <div className="article-mobile-toc-body">
                    <div
                      className={`article-rail-search-box apple-glass-platter${articleTokens.length > 0 ? ' is-active' : ''}`}
                    >
                      <Search />
                      <input
                        type="search"
                        value={articleQuery}
                        placeholder={copy.inArticlePlaceholder}
                        aria-label={copy.inArticleSearchLabel}
                        onChange={(event) => setArticleQuery(event.target.value)}
                      />
                      {articleQuery.length > 0 && (
                        <button
                          type="button"
                          className="article-rail-clear"
                          aria-label={isRu ? 'Очистить поиск' : 'Clear search'}
                          onClick={() => setArticleQuery('')}
                        >
                          <X />
                        </button>
                      )}
                    </div>

                    <nav
                      className="article-toc-list apple-glass-platter"
                      aria-label={copy.tocLabel}
                    >
                      {article.sections.map((sec, idx) => {
                        const hitsHere = sectionHitCounts[idx] ?? 0
                        return (
                          <a
                            key={sec.title.en}
                            href={`#chapter-${idx + 1}`}
                            onClick={(event) => {
                              event.preventDefault()
                              setActiveSection(idx)
                              setMobileTocOpen(false)
                              window.history.replaceState(null, '', `#chapter-${idx + 1}`)
                              smoothScrollTo(`#chapter-${idx + 1}`)
                            }}
                            className={`article-toc-link${activeSection === idx ? ' is-active' : ''}${hitsHere > 0 ? ' has-hits' : ''}`}
                          >
                            <code>{formatPadCount(idx + 1)}</code>
                            <span>{highlightMatches(sec.title[locale], articleTokens)}</span>
                            {hitsHere > 0 && <em className="article-toc-hit-pill">{hitsHere}</em>}
                          </a>
                        )
                      })}
                    </nav>
                  </div>
                )}
              </div>

              <aside className="article-studio-rail">
                <div className="article-open-rail">
                  <div
                    className={`article-open-search${articleTokens.length > 0 ? ' is-active' : ''}`}
                  >
                    <Search />
                    <input
                      type="search"
                      value={articleQuery}
                      placeholder={copy.inArticlePlaceholder}
                      aria-label={copy.inArticleSearchLabel}
                      onChange={(event) => setArticleQuery(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Escape' && articleQuery) {
                          event.preventDefault()
                          setArticleQuery('')
                        } else if (event.key === 'Enter') {
                          const firstHitIdx = sectionHitCounts.findIndex((c) => c > 0)
                          if (firstHitIdx !== -1) {
                            setActiveSection(firstHitIdx)
                            smoothScrollTo(`#chapter-${firstHitIdx + 1}`)
                          }
                        }
                      }}
                    />
                    {articleTokens.length > 0 && (
                      <code className="article-open-hit-count">{totalArticleHits}</code>
                    )}
                    {articleQuery.length > 0 && (
                      <button
                        type="button"
                        className="article-rail-clear"
                        aria-label={isRu ? 'Очистить поиск' : 'Clear search'}
                        onClick={() => setArticleQuery('')}
                      >
                        <X />
                      </button>
                    )}
                  </div>

                  <div className="article-open-toc">
                    <div className="article-open-toc-head">
                      <span className="journal-platter-overline">{copy.tocLabel}</span>
                      <code className={progressPercent >= 94 ? 'is-ready' : undefined}>
                        {progressPercent}% · {remainingTimeText}
                      </code>
                    </div>

                    <nav className="article-open-track" aria-label={copy.tocLabel}>
                      <span className="article-open-track-line" aria-hidden="true">
                        <i style={{ transform: `scaleY(${Math.max(0.04, readProgress)})` }} />
                      </span>

                      {article.sections.map((sec, idx) => {
                        const hitsHere = sectionHitCounts[idx] ?? 0
                        const isCurrent = activeSection === idx
                        const isPassed = idx < activeSection
                        return (
                          <a
                            key={sec.title.en}
                            href={`#chapter-${idx + 1}`}
                            onClick={(event) => {
                              event.preventDefault()
                              setActiveSection(idx)
                              window.history.replaceState(null, '', `#chapter-${idx + 1}`)
                              smoothScrollTo(`#chapter-${idx + 1}`)
                            }}
                            className={`article-open-step${isCurrent ? ' is-active' : ''}${isPassed ? ' is-passed' : ''}${hitsHere > 0 ? ' has-hits' : ''}`}
                          >
                            <span className="article-open-step-dot" aria-hidden="true" />
                            <code>{formatPadCount(idx + 1)}</code>
                            <span className="article-open-step-title">
                              {highlightMatches(sec.title[locale], articleTokens)}
                            </span>
                            {hitsHere > 0 && <em className="article-toc-hit-pill">{hitsHere}</em>}
                          </a>
                        )
                      })}
                    </nav>
                  </div>
                </div>
              </aside>

              <article className="article-studio-prose">
                <div className="article-lead-prose" data-reveal>
                  {article.intro[locale].split('\n\n').map((paragraph, pIdx) => (
                    <p key={pIdx}>{renderRichProse(paragraph, articleTokens)}</p>
                  ))}
                </div>

                <div className="article-chapters-stack">
                  {article.sections.map((section, index) => {
                    const isChapterCopied = copiedChapterIdx === index
                    return (
                      <section
                        key={section.title.en}
                        id={`chapter-${index + 1}`}
                        ref={(el) => {
                          sectionRefs.current[index] = el
                        }}
                        className={`article-chapter-section${activeSection === index ? ' is-active' : ''}`}
                        data-reveal
                      >
                        <div className="article-chapter-head">
                          <span className="contact-format-num">{formatPadCount(index + 1)}</span>
                          <h2>{highlightMatches(section.title[locale], articleTokens)}</h2>
                          <button
                            type="button"
                            className={`article-chapter-anchor-btn${isChapterCopied ? ' is-copied' : ''}`}
                            aria-label={
                              isChapterCopied ? copy.copiedChapterLabel : copy.copyChapterAria
                            }
                            title={
                              isChapterCopied ? copy.copiedChapterLabel : copy.copyChapterAria
                            }
                            onClick={() => handleCopyChapterLink(index)}
                          >
                            {isChapterCopied ? <Check /> : <Link2 />}
                          </button>
                        </div>

                        <div className="article-chapter-body">
                          {section.body[locale].split('\n\n').map((paragraph, pIdx) => (
                            <p key={pIdx}>{renderRichProse(paragraph, articleTokens)}</p>
                          ))}
                        </div>

                        {section.spec && (
                          <div className="article-spec-card apple-glass-card">
                            <span className="journal-platter-overline">
                              {highlightMatches(section.spec.overline[locale], articleTokens)}
                            </span>

                            {section.spec.flow && section.spec.flow.length > 0 && (
                              <div className="article-spec-flow">
                                {section.spec.flow.map((node, nIdx) => (
                                  <div className="article-spec-node" key={node.en}>
                                    <code>{formatPadCount(nIdx + 1)}</code>
                                    <strong>
                                      {highlightMatches(node[locale], articleTokens)}
                                    </strong>
                                  </div>
                                ))}
                              </div>
                            )}

                            {section.spec.metrics && section.spec.metrics.length > 0 && (
                              <div className="article-spec-metrics">
                                {section.spec.metrics.map((metric) => (
                                  <div className="article-spec-metric-cell" key={metric.label.en}>
                                    <code>
                                      {highlightMatches(metric.label[locale], articleTokens)}
                                    </code>
                                    <strong>
                                      {highlightMatches(metric.value[locale], articleTokens)}
                                    </strong>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        {section.code && (
                          <div className="article-code-card apple-glass-card">
                            <div className="article-code-head">
                              <div className="article-code-meta">
                                <span className="journal-platter-overline">
                                  {highlightMatches(section.code.overline[locale], articleTokens)}
                                </span>
                                <code className="contact-format-code">{section.code.lang}</code>
                              </div>
                              <button
                                type="button"
                                className={`contact-mini-btn article-code-copy-btn${
                                  copiedCodeIdx === index ? ' is-copied' : ''
                                }`}
                                onClick={() => handleCopyCodeSnippet(index, section.code!.snippet)}
                              >
                                {copiedCodeIdx === index ? <Check /> : <Copy />}
                                <span>
                                  {copiedCodeIdx === index
                                    ? copy.copiedCodeLabel
                                    : copy.copyCodeLabel}
                                </span>
                              </button>
                            </div>
                            <pre className="article-code-pre apple-glass-platter">
                              <code>{highlightMatches(section.code.snippet, articleTokens)}</code>
                            </pre>
                          </div>
                        )}

                        {section.callout && (
                          <blockquote className="article-callout-box apple-glass-platter">
                            <span className="journal-platter-overline">{copy.calloutOverline}</span>
                            <p>{renderRichProse(section.callout[locale], articleTokens)}</p>
                          </blockquote>
                        )}
                      </section>
                    )
                  })}
                </div>

                {/* Author Finale & Share Sheet Right After Final Chapter */}
                <div className="article-finale-sheet apple-glass-card" data-reveal>
                  <div className="article-finale-copy">
                    <span className="contact-eyebrow-tag">
                      <i aria-hidden="true" />
                      {copy.finaleOverline}
                    </span>
                    <h3>{copy.finaleTitle}</h3>
                    <p>{copy.finaleText}</p>
                  </div>

                  <div className="article-finale-actions">
                    <SmartLink
                      to={`/${locale}/work`}
                      onNavigate={onNavigate}
                      className="button button-accent button--compact"
                    >
                      <span>{copy.authorCta}</span>
                      <ArrowRight />
                    </SmartLink>

                    <a
                      href={profile.github}
                      target="_blank"
                      rel="noreferrer"
                      className="social-icon-btn"
                      aria-label="GitHub"
                      title="GitHub"
                    >
                      <GithubIcon />
                    </a>

                    <button
                      type="button"
                      className={`contact-mini-btn article-finale-copy-btn${copiedUrl ? ' is-copied' : ''}`}
                      onClick={handleCopyArticleLink}
                    >
                      {copiedUrl ? <Check /> : <Copy />}
                      <span>{copiedUrl ? copy.copiedLink : copy.copyLink}</span>
                    </button>
                  </div>
                </div>

                {/* Sequential Prev / Next Article Switcher */}
                {articles.length > 1 && prevArticle && nextArticle && (
                  <nav
                    className="article-prevnext-grid"
                    aria-label={copy.moreLabel}
                    data-reveal
                  >
                    <SmartLink
                      to={`/${locale}/journal/${prevArticle.slug}`}
                      onNavigate={onNavigate}
                      className="article-prevnext-card apple-glass-card"
                    >
                      <div className="article-prevnext-top">
                        <span className="article-prevnext-dir">
                          <ArrowLeft />
                          {copy.prevLabel}
                        </span>
                        <code className="contact-format-code">{prevArticle.readTime[locale]}</code>
                      </div>
                      <strong>{prevArticle.title[locale]}</strong>
                    </SmartLink>

                    <SmartLink
                      to={`/${locale}/journal/${nextArticle.slug}`}
                      onNavigate={onNavigate}
                      className="article-prevnext-card article-prevnext-card--next apple-glass-card"
                    >
                      <div className="article-prevnext-top">
                        <code className="contact-format-code">{nextArticle.readTime[locale]}</code>
                        <span className="article-prevnext-dir">
                          {copy.nextLabel}
                          <ArrowRight />
                        </span>
                      </div>
                      <strong>{nextArticle.title[locale]}</strong>
                    </SmartLink>
                  </nav>
                )}
              </article>
            </div>
          </section>

          {/* Related Articles Continuation Section (1:1 ContactPage 2-Column Format Matrix) */}
          <section className="home-bento-section section-pad article-more-section">
            <div className="home-section-header" data-reveal>
              <div className="home-section-header-top">
                <JournalSectionLabel number="02">{copy.moreLabel}</JournalSectionLabel>
                <SmartLink
                  className="bento-header-link"
                  to={`/${locale}/journal`}
                  onNavigate={onNavigate}
                >
                  {copy.allJournalLink}
                  <ArrowRight />
                </SmartLink>
              </div>
              <div className="home-section-header-grid">
                <h2>{copy.moreTitle}</h2>
              </div>
            </div>

            <div className="contact-formats-matrix">
              {otherArticles.map((nextArt) => {
                const idx = articles.findIndex((a) => a.slug === nextArt.slug)
                return (
                  <article
                    key={nextArt.slug}
                    className="contact-format-sheet article-next-sheet apple-glass-card"
                    data-reveal
                  >
                    <header className="contact-format-head">
                      <div className="journal-dossier-head-left">
                        <span className="contact-format-num">{formatPadCount(idx + 1)}</span>
                        <span className="contact-eyebrow-tag">
                          <i aria-hidden="true" />
                          {nextArt.category[locale]}
                        </span>
                      </div>
                      <code className="contact-format-code">{nextArt.readTime[locale]}</code>
                    </header>

                    <div className="contact-format-body">
                      <h3>
                        <SmartLink
                          to={`/${locale}/journal/${nextArt.slug}`}
                          onNavigate={onNavigate}
                        >
                          {nextArt.title[locale]}
                        </SmartLink>
                      </h3>
                      <p>{nextArt.excerpt[locale]}</p>
                    </div>

                    <footer className="contact-format-foot">
                      <SmartLink
                        to={`/${locale}/journal/${nextArt.slug}`}
                        onNavigate={onNavigate}
                        className="contact-format-select-btn journal-card-action-btn"
                      >
                        <span>{t.journal.read}</span>
                        <ArrowRight />
                      </SmartLink>
                      <code className="contact-format-code">
                        {formatEditorialDate(nextArt.date, locale)}
                      </code>
                    </footer>
                  </article>
                )
              })}
            </div>
          </section>

          {closingBanner ?? afterArticle}
        </div>
      </div>
    </main>
  )
}
