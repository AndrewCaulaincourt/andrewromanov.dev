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

const DATE_LOCALE_MAP: Record<Locale, string> = {
  ru: 'ru-RU',
  en: 'en-US',
  de: 'de-DE',
  zh: 'zh-CN',
}

function formatEditorialDate(date: string, locale: Locale) {
  return new Intl.DateTimeFormat(DATE_LOCALE_MAP[locale], {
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
    if (nextSpace !== -1 && nextSpace < bestIndex && nextSpace - start < 24) {
      start = nextSpace + 1
    }
  }
  if (end < clean.length) {
    const prevSpace = clean.lastIndexOf(' ', end)
    if (prevSpace > bestIndex + 12 && end - prevSpace < 24) {
      end = prevSpace
    }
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

  const categorySubtitles: Record<string, string> = (
    {
      ru: {
        Кейс: 'Разборы реальных запусков и продуктов',
        Разработка: 'Интерфейсы, движение и инженерные детали',
        Архитектура: 'Системное проектирование, URL и структура кода',
      },
      en: {
        'Case study': 'Deep dives into shipped client & product builds',
        Development: 'Client architecture, native modules & 60 FPS motion',
        Architecture: 'System structure, routing & scalable foundations',
      },
      de: {
        'Case Study': 'Einblicke in produktive Kunden- und Produkt-Releases',
        Fallstudie: 'Einblicke in produktive Kunden- und Produkt-Releases',
        Engineering: 'Client-Architektur, Shader & konstante 60 FPS',
        Entwicklung: 'Client-Architektur, Shader & konstante 60 FPS',
        Architektur: 'Systemdesign, Routing & skalierbare Fundamente',
      },
      zh: {
        实战案例: '真实商业交付与自研产品的幕后拆解',
        前端工程: '客户端架构、着色器渲染与真 60 FPS 动效',
        系统架构: '系统拓扑、多语言路由与可扩展底座',
      },
    } satisfies Record<Locale, Record<string, string>>
  )[locale]

  const copy = (
    {
      ru: {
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
        formatHitCount: (n: number) => `${n} ${formatRuMatchesWord(n)}`,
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
      },
      en: {
        heroLines: ['NOTES ON CODE,', 'ARCHITECTURE & PRODUCTS'],
        heroText:
          'Field notes from live production launches, multilingual system architecture, and purposeful interface motion, grounded in practice with zero filler.',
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
        formatHitCount: (n: number) => `${n} ${n === 1 ? 'match' : 'matches'}`,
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
      },
      de: {
        heroLines: ['NOTIZEN ZU CODE,', 'ARCHITEKTUR & PRODUKTEN'],
        heroText:
          'Praxisanalysen aus produktiven Launches, mehrsprachiger Systemarchitektur und funktionaler Interface-Dynamik – fundiert aus der Entwicklung, ganz ohne Theorie-Ballast.',
        heroPrimary: 'Artikel lesen',
        heroSecondary: 'Redaktionsprinzipien',
        heroWorkCta: 'Live-Projekte',
        heroFootLeft: `${formatPadCount(articles.length)} ${articles.length === 1 ? 'Beitrag' : 'Beiträge'}, ${totalReadMinutes} Min. Lesezeit`,
        heroScroll: 'Redaktionsprinzipien',

        s1Label: 'Redaktionsstandard',
        s1Link: 'Zu den Beiträgen',
        s1Title: 'WORÜBER ICH IN DIESEM JOURNAL SCHREIBE',
        s1Intro:
          'Jeder Beitrag dokumentiert konkrete Architektur-, Interface- und Produktentscheidungen aus realen Entwicklungsprojekten.',

        s2Label: 'Publikationen',
        s2Link: 'Interaktive Story über mich',
        s2Title: 'ALLE ARTIKEL & ARCHITEKTUR-NOTIZEN',
        s2Intro:
          'Filtern Sie nach Rubrik, durchsuchen Sie Kapitel nach Stichwörtern oder öffnen Sie direkt die vollständige Analyse aus der Praxis.',
        allFilterLabel: 'ALLE RUBRIKEN',
        allFilterSub: 'Gesamtes Engineering-Journal',
        defaultCategorySub: 'Praxisanalysen & technische Notizen',
        dossierChaptersLabel: 'Kapitel im Beitrag',
        searchPlaceholder:
          'Suche in Artikeln & Kapiteln: z. B. WebGL, Flutter, Go, Audio, SEO…',
        searchAriaLabel: 'Volltextsuche im Engineering-Journal',
        searchClear: 'Zurücksetzen',
        searchQuickLabel: 'Schnellwahl:',
        searchQuickTerms: ['WebGL', 'Flutter', 'Go', 'Core ML', 'Web Audio', '60 FPS', 'SEO', 'WebSocket'],
        searchMatchesHeading: 'Gefundene Textstellen im Beitrag',
        searchChapterWord: 'Kapitel',
        formatHitCount: (n: number) => `${n} Treffer`,
        searchEmptyTitle: 'Keine Treffer für diese Suchanfrage',
        searchEmptySub:
          'Versuchen Sie einen kürzeren Begriff, prüfen Sie die Schreibweise oder wählen Sie eines der Themen oben.',
        searchShowAllCategories: 'Treffer in allen Rubriken anzeigen',
        searchResetBtn: 'Suche & Filter zurücksetzen',
        principles: [
          {
            num: '01',
            code: 'REAL LAUNCHES',
            title: 'Aus produktiven Releases',
            text: 'Jede Analyse stammt direkt aus realen Kundenplattformen und eigenen Produkten – mit echten Anforderungen an Medien, Ladezeit und Geschäftsziele.',
            pills: ['Live-Betrieb', 'Kein Doku-Nachbau', 'Reale Metriken', 'Echte Releases'],
          },
          {
            num: '02',
            code: 'SYSTEM ARCHITECTURE',
            title: 'Architektur statt Flickwerk',
            text: 'Wie Datenmodelle, kanonisches URL-Routing und Design-Tokens von Beginn an angelegt werden, damit Produkte sauber mitwachsen.',
            pills: ['Klare Modulgrenzen', 'Wartbarkeit', 'Kanonische URLs', 'Einheitliche Tokens'],
          },
          {
            num: '03',
            code: 'PURPOSEFUL MOTION',
            title: 'Bewegung als Orientierung',
            text: 'Wahrnehmungsfenster, Federkurven und 60-FPS-WebGL-Szenen, die räumliche Hierarchien klären, statt Besucher auszubremsen.',
            pills: ['60-FPS-Budget', '400–700 ms Fenster', 'Räumliche Klarheit', 'Reduced Motion'],
          },
          {
            num: '04',
            code: 'DESIGN × CODE',
            title: 'Schnittstelle von Design & Engineering',
            text: 'Art Direction, Typografie, Client-Interfaces und Backend-Architektur als zusammenhängende Disziplin aus einer Hand gedacht.',
            pills: ['Art Direction', 'React · Flutter · Go', 'GLSL & Native DSP', 'Aus einer Hand'],
          },
        ],
      },
      zh: {
        heroLines: ['关于代码、系统架构', '与数字产品的工程笔记'],
        heroText:
          '源自真实上线项目、多语言系统架构与高帧率界面动效的一线实战复盘——拒绝空洞理论与文档搬运。',
        heroPrimary: '阅读技术文章',
        heroSecondary: '写作准则',
        heroWorkCta: '浏览线上作品',
        heroFootLeft: `${formatPadCount(articles.length)} 篇深度文章 · 共约 ${totalReadMinutes} 分钟阅读`,
        heroScroll: '写作准则',

        s1Label: '写作标准',
        s1Link: '浏览全部文章',
        s1Title: '这座工程专栏记录什么',
        s1Intro:
          '每一篇文章都聚焦于真实研发中经过验证的产品权衡、界面工程细节与底层架构决策。',

        s2Label: '全部文章',
        s2Link: '关于我的交互式历程',
        s2Title: '全部深度文章与架构笔记',
        s2Intro:
          '按专题筛选、按关键词检索全文与章节，或直接进入完整技术复盘——所有内容均提炼自真实生产实践。',
        allFilterLabel: '全部专题',
        allFilterSub: '完整工程技术专栏列表',
        defaultCategorySub: '工程实践拆解与技术笔记',
        dossierChaptersLabel: '文章章节导览',
        searchPlaceholder:
          '全文检索文章与章节：例如 WebGL、Flutter、Go、音频、SEO…',
        searchAriaLabel: '检索技术专栏文章关键词',
        searchClear: '清空',
        searchQuickLabel: '热门检索：',
        searchQuickTerms: ['WebGL', 'Flutter', 'Go', 'Core ML', 'Web Audio', '60 FPS', 'SEO', 'WebSocket'],
        searchMatchesHeading: '正文命中段落预览',
        searchChapterWord: '章节',
        formatHitCount: (n: number) => `${n} 处匹配`,
        searchEmptyTitle: '未找到匹配该关键词的文章',
        searchEmptySub:
          '请尝试缩短搜索词、更换技术关键词，或直接点击上方的热门工程标签。',
        searchShowAllCategories: '显示全部专题下的匹配结果',
        searchResetBtn: '重置搜索与筛选',
        principles: [
          {
            num: '01',
            code: 'REAL LAUNCHES',
            title: '扎根真实上线项目',
            text: '所有拆解均来自已交付的商业客户平台与自研应用，直面真实的富媒体并发、性能预算与商业转化约束。',
            pills: ['真实生产环境', '拒绝空谈概念', '实测性能指标', '完整上线闭环'],
          },
          {
            num: '02',
            code: 'SYSTEM ARCHITECTURE',
            title: '重架构而非打补丁',
            text: '探讨如何在项目初期确立清晰的数据契约、规范化 URL 路由与设计令牌，让系统在业务增长后依然稳健。',
            pills: ['清晰模块边界', '长期可维护性', '规范化路由', '统一设计令牌'],
          },
          {
            num: '03',
            code: 'PURPOSEFUL MOTION',
            title: '服务于导航的动效工程',
            text: '研究人因感知时间窗、物理弹簧曲线与 60 FPS WebGL 场景，用空间反馈提升清晰度而非拖慢访客。',
            pills: ['60 FPS 帧预算', '400–700 ms 窗口', '空间层次清晰', '减弱动态兼容'],
          },
          {
            num: '04',
            code: 'DESIGN × CODE',
            title: '设计与系统工程的交汇',
            text: '将视觉艺术指导、字体排印、跨端客户端与后端服务视为同一双手中的连续工程体系。',
            pills: ['艺术指导', 'React · Flutter · Go', 'GLSL 与原生 DSP', '独立全链路交付'],
          },
        ],
      },
    } satisfies Record<
      Locale,
      {
        heroLines: string[]
        heroText: string
        heroPrimary: string
        heroSecondary: string
        heroWorkCta: string
        heroFootLeft: string
        heroScroll: string
        s1Label: string
        s1Link: string
        s1Title: string
        s1Intro: string
        s2Label: string
        s2Link: string
        s2Title: string
        s2Intro: string
        allFilterLabel: string
        allFilterSub: string
        defaultCategorySub: string
        dossierChaptersLabel: string
        searchPlaceholder: string
        searchAriaLabel: string
        searchClear: string
        searchQuickLabel: string
        searchQuickTerms: string[]
        searchMatchesHeading: string
        searchChapterWord: string
        formatHitCount: (n: number) => string
        searchEmptyTitle: string
        searchEmptySub: string
        searchShowAllCategories: string
        searchResetBtn: string
        principles: Array<{
          num: string
          code: string
          title: string
          text: string
          pills: string[]
        }>
      }
    >
  )[locale]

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
                              {copy.formatHitCount(totalHits)}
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

  const showcaseText = (
    {
      ru: {
        titovOverline: 'Живой продакшен: TITOV PRODUCTION',
        titovWork: 'Разбор в Работах',
        titovLive: 'Открыть titovmusprod.ru',
        headLineOverline: 'Живой продакшен: HEAD LINE',
        headLineWork: 'Смотреть в Работах',
        headLineLive: 'Открыть headlinespb.ru',
        studioOverline: 'Живая архитектура: ANDREW ROMANOV STUDIO',
        studioWork: 'Смотреть в Работах',
        mindflowOverline: 'Собственный R&D-продукт: MindFlow',
        mindflowWork: 'Смотреть в Работах',
        aravenOverline: 'В разработке: экосистема СЕРГЕЙ АБРАМЯН / ARAVEN',
        aravenDomain: 'Многостраничный хаб · В работе',
        aravenWork: 'Смотреть в Работах',
      },
      en: {
        titovOverline: 'Live Production: TITOV PRODUCTION',
        titovWork: 'View portfolio case',
        titovLive: 'Visit titovmusprod.ru',
        headLineOverline: 'Live Production: HEAD LINE',
        headLineWork: 'View in Work',
        headLineLive: 'Visit headlinespb.ru',
        studioOverline: 'Live Architecture: ANDREW ROMANOV STUDIO',
        studioWork: 'View in Work',
        mindflowOverline: 'Independent R&D Product: MindFlow',
        mindflowWork: 'View in Work',
        aravenOverline: 'In Development: SERGEY ABRAMYAN / ARAVEN',
        aravenDomain: 'Multi-page hub · In progress',
        aravenWork: 'Inspect in Work',
      },
      de: {
        titovOverline: 'Live-System: TITOV PRODUCTION',
        titovWork: 'Im Portfolio ansehen',
        titovLive: 'titovmusprod.ru öffnen',
        headLineOverline: 'Live-System: HEAD LINE',
        headLineWork: 'Im Portfolio ansehen',
        headLineLive: 'headlinespb.ru öffnen',
        studioOverline: 'Live-Architektur: ANDREW ROMANOV STUDIO',
        studioWork: 'Im Portfolio ansehen',
        mindflowOverline: 'Eigenes R&D-Produkt: MindFlow',
        mindflowWork: 'Im Portfolio ansehen',
        aravenOverline: 'In Entwicklung: SERGEY ABRAMYAN / ARAVEN',
        aravenDomain: 'Mehrseitiger Hub · In Arbeit',
        aravenWork: 'Im Portfolio ansehen',
      },
      zh: {
        titovOverline: '已上线商业项目：TITOV PRODUCTION',
        titovWork: '查看作品集案例',
        titovLive: '访问 titovmusprod.ru',
        headLineOverline: '已上线商业项目：HEAD LINE',
        headLineWork: '在作品集中查看',
        headLineLive: '访问 headlinespb.ru',
        studioOverline: '实时线上架构：ANDREW ROMANOV STUDIO',
        studioWork: '在作品集中查看',
        mindflowOverline: '独立自研 R&D 产品：MindFlow',
        mindflowWork: '在作品集中查看',
        aravenOverline: '开发中：SERGEY ABRAMYAN / ARAVEN 品牌生态',
        aravenDomain: '多页面枢纽架构 · 开发中',
        aravenWork: '在作品集中查看',
      },
    } satisfies Record<
      Locale,
      {
        titovOverline: string
        titovWork: string
        titovLive: string
        headLineOverline: string
        headLineWork: string
        headLineLive: string
        studioOverline: string
        studioWork: string
        mindflowOverline: string
        mindflowWork: string
        aravenOverline: string
        aravenDomain: string
        aravenWork: string
      }
    >
  )[locale]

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
      overline: showcaseText.titovOverline,
      domain: 'titovmusprod.ru',
      workTo: `/${locale}/work#${flagshipProject?.id ?? 'titov-production'}`,
      workLabel: showcaseText.titovWork,
      liveUrl: flagshipProject?.url ?? 'https://titovmusprod.ru/',
      liveLabel: showcaseText.titovLive,
      cover: flagshipProject?.cover ?? '/titov-production.jpg?v=3',
      alt: flagshipProject?.title ?? 'TITOV PRODUCTION',
    },
    'head-line-and-direct-work': {
      num: '02',
      overline: showcaseText.headLineOverline,
      domain: 'headlinespb.ru',
      workTo: `/${locale}/work#head-line`,
      workLabel: showcaseText.headLineWork,
      liveUrl: 'https://headlinespb.ru/',
      liveLabel: showcaseText.headLineLive,
      cover: '/head-line.jpg?v=2',
      alt: 'HEAD LINE Barbershop',
    },
    'motion-and-webgl-without-lag': {
      num: '04',
      overline: showcaseText.studioOverline,
      domain: 'andrewromanov.dev',
      workTo: `/${locale}/work#engineering-portfolio`,
      workLabel: showcaseText.studioWork,
      liveUrl: profile.github,
      liveIcon: 'github',
      cover: '/portfolio-platform.jpg?v=3',
      alt: 'Andrew Romanov 3D WebGL Portfolio Platform',
    },
    'mindflow-adaptive-audio-architecture': {
      num: 'R&D',
      overline: showcaseText.mindflowOverline,
      domain: 'Flutter · Swift · Kotlin · Core ML / LiteRT',
      workTo: `/${locale}/work#mobile-products`,
      workLabel: showcaseText.mindflowWork,
      liveUrl: profile.mindflowInstagram,
      liveIcon: 'instagram',
    },
    'architecture-that-survives-growth': {
      num: '03',
      overline: showcaseText.aravenOverline,
      domain: showcaseText.aravenDomain,
      workTo: `/${locale}/work#sergey-abramyan`,
      workLabel: showcaseText.aravenWork,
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

  const copy = (
    {
      ru: {
        readCompleted: 'Прочитано',
        readStart: `~${totalMinutes} мин чтения`,
        readLeft: `~${remainingMinutes} мин до конца`,
        backToJournal: 'Все публикации блога',
        copyLink: 'Скопировать ссылку',
        copiedLink: 'Ссылка скопирована',
        inArticleSearchLabel: 'Поиск по тексту',
        inArticlePlaceholder: 'Найти слово в статье…',
        clearSearchAria: 'Очистить поиск',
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
      },
      en: {
        readCompleted: 'Completed',
        readStart: `~${totalMinutes} min read`,
        readLeft: `~${remainingMinutes} min left`,
        backToJournal: 'Back to journal',
        copyLink: 'Copy link',
        copiedLink: 'Link copied',
        inArticleSearchLabel: 'Find in article',
        inArticlePlaceholder: 'Find word in text…',
        clearSearchAria: 'Clear search',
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
      },
      de: {
        readCompleted: 'Gelesen',
        readStart: `~${totalMinutes} Min. Lesezeit`,
        readLeft: `noch ~${remainingMinutes} Min.`,
        backToJournal: 'Zurück zum Journal',
        copyLink: 'Link kopieren',
        copiedLink: 'Link kopiert',
        inArticleSearchLabel: 'Im Beitrag suchen',
        inArticlePlaceholder: 'Begriff im Text suchen…',
        clearSearchAria: 'Suche löschen',
        tocLabel: 'Inhaltsverzeichnis',
        mobileTocToggle: 'Kapitel & Suche',
        progressLabel: 'Lesefortschritt',
        copyChapterAria: 'Link zum Kapitel kopieren',
        copiedChapterLabel: 'Kapitel-Link kopiert',
        copyCodeLabel: 'Code kopieren',
        copiedCodeLabel: 'Kopiert',
        calloutOverline: 'Kernaussage',
        authorRole: 'Autor, Web & Mobile Engineering',
        authorCta: 'Portfolio ansehen',
        githubCta: 'GitHub @andrewcaulaincourt',
        finaleOverline: 'Quellcode & Live-Systeme',
        finaleTitle: 'Code und Live-Architektur im Einsatz prüfen',
        finaleText:
          'Alle Analysen in diesem Journal basieren auf produktiven Kundenplattformen und eigenen R&D-Repositories: Entdecken Sie die Fallstudien im Portfolio oder meine öffentlichen Projekte auf GitHub.',
        prevLabel: 'Vorheriger Beitrag',
        nextLabel: 'Nächster Beitrag',
        moreLabel: 'Weiterlesen',
        moreTitle: 'WEITERE ANALYSEN AUS DEM JOURNAL',
        allJournalLink: 'Gesamtes Journal-Archiv',
      },
      zh: {
        readCompleted: '已读完',
        readStart: `约 ${totalMinutes} 分钟阅读`,
        readLeft: `剩余约 ${remainingMinutes} 分钟`,
        backToJournal: '返回专栏列表',
        copyLink: '复制链接',
        copiedLink: '链接已复制',
        inArticleSearchLabel: '正文内检索',
        inArticlePlaceholder: '在正文中查找关键词…',
        clearSearchAria: '清空搜索',
        tocLabel: '文章章节目录',
        mobileTocToggle: '目录与正文检索',
        progressLabel: '阅读进度',
        copyChapterAria: '复制当前章节链接',
        copiedChapterLabel: '章节链接已复制',
        copyCodeLabel: '复制代码',
        copiedCodeLabel: '已复制',
        calloutOverline: '核心要点',
        authorRole: '作者 · 全周期 Web 与移动端研发',
        authorCta: '浏览作品集',
        githubCta: 'GitHub @andrewcaulaincourt',
        finaleOverline: '源代码与线上实例',
        finaleTitle: '查看真实运行的线上系统与源代码',
        finaleText:
          '本专栏的所有技术拆解均源自真实上线的客户平台与自研 R&D 代码仓库：欢迎在作品集中体验完整案例，或前往 GitHub 浏览开源工程。',
        prevLabel: '上一篇',
        nextLabel: '下一篇',
        moreLabel: '延伸阅读',
        moreTitle: '专栏更多深度技术文章',
        allJournalLink: '查看全部文章归档',
      },
    } satisfies Record<
      Locale,
      {
        readCompleted: string
        readStart: string
        readLeft: string
        backToJournal: string
        copyLink: string
        copiedLink: string
        inArticleSearchLabel: string
        inArticlePlaceholder: string
        clearSearchAria: string
        tocLabel: string
        mobileTocToggle: string
        progressLabel: string
        copyChapterAria: string
        copiedChapterLabel: string
        copyCodeLabel: string
        copiedCodeLabel: string
        calloutOverline: string
        authorRole: string
        authorCta: string
        githubCta: string
        finaleOverline: string
        finaleTitle: string
        finaleText: string
        prevLabel: string
        nextLabel: string
        moreLabel: string
        moreTitle: string
        allJournalLink: string
      }
    >
  )[locale]

  const remainingTimeText =
    readProgress >= 0.94
      ? copy.readCompleted
      : readProgress < 0.04
        ? copy.readStart
        : copy.readLeft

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
                          aria-label={copy.clearSearchAria}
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
                        aria-label={copy.clearSearchAria}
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
