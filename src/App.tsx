import { createContext, lazy, Suspense, type MouseEvent, type ReactNode, type RefObject, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, ArrowUp, ArrowUpRight, Check, ChevronDown, Globe } from 'lucide-react'
import { Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import AboutToolkitDeck from './AboutToolkitDeck'
import {
  applyConsentRuntime,
  openConsentPreferences,
  trackSpaPageView,
} from './consentManager'
import {
  LOCALE_META,
  SUPPORTED_LOCALES,
  articles,
  dictionary,
  isSupportedLocale,
  profile,
  projects,
  type Article,
  type Locale,
} from './content'
import ContactHorizonShader from './ContactHorizonShader'
import CookieConsentBanner from './CookieConsentBanner'
import HomePageContent from './HomePage'
import {
  getContourLegalLinks,
  getLegalDocument,
  type LegalDocSlug,
  type LegalDocumentPayload,
} from './legalContent'
import ParticleClusterCursor from './ParticleClusterCursor'
import { PhoneCopyPill } from './PhoneCopyPill'
import { resolveSeoForRoute, type SeoRouteKey } from './seoConfig'
import {
  GithubIcon,
  HabrIcon,
  InstagramIcon,
  LinkedinIcon,
  MailIcon,
  PhoneIcon,
  TelegramIcon,
} from './SocialIcons'
import { useArrowFillButtons } from './arrowFillButtons'
import { getLenis, smoothScrollTo, syncLenisAfterRouteChange, useBidirectionalReveal, useLenisSmoothScroll } from './smoothMotion'
import { useSpatial3DCards } from './spatialCards3D'

const WorkPageContent = lazy(() => import('./WorkPage'))
const AboutExperience = lazy(() => import('./AboutExperience'))
const JournalPageContent = lazy(() => import('./JournalPage'))
const JournalArticlePage = lazy(() =>
  import('./JournalPage').then((mod) => ({ default: mod.JournalArticlePage })),
)
const ContactPageContent = lazy(() => import('./ContactPage'))
const LegalPageContent = lazy(() => import('./LegalPage'))

function preloadRouteChunk(to: string) {
  if (to.includes('/work')) void import('./WorkPage')
  else if (to.includes('/about')) void import('./AboutExperience')
  else if (to.includes('/journal')) void import('./JournalPage')
  else if (to.includes('/contact')) void import('./ContactPage')
  else if (
    to.includes('/privacy') ||
    to.includes('/personal-data') ||
    to.includes('/cookies') ||
    to.includes('/impressum')
  ) {
    void import('./LegalPage')
  }
}

function writePreferredLocaleCookie(locale: Locale) {
  if (typeof document === 'undefined') return
  document.cookie = `ar_locale=${locale}; path=/; max-age=31536000; SameSite=Lax`
}

function readPreferredLocaleCookie(): Locale | null {
  if (typeof document === 'undefined' || !document.cookie) return null
  const match = document.cookie.match(/(?:^|;\s*)ar_locale=([a-z]{2})(?:;|$)/i)
  const code = match?.[1]?.toLowerCase()
  return isSupportedLocale(code) ? code : null
}

function detectLocale(): Locale {
  const fromCookie = readPreferredLocaleCookie()
  if (fromCookie) return fromCookie
  const saved = localStorage.getItem('portfolio-locale')
  if (isSupportedLocale(saved)) return saved

  const languages = navigator.languages?.length ? navigator.languages : [navigator.language]
  for (const raw of languages) {
    const lang = (raw || '').toLowerCase()
    if (lang.startsWith('ru')) return 'ru'
    if (lang.startsWith('de')) return 'de'
    if (lang.startsWith('zh')) return 'zh'
    if (lang.startsWith('en')) return 'en'
  }

  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const ruZones = [
    'Europe/Moscow',
    'Europe/Kaliningrad',
    'Europe/Samara',
    'Asia/Yekaterinburg',
    'Asia/Omsk',
    'Asia/Novosibirsk',
    'Asia/Irkutsk',
    'Asia/Yakutsk',
    'Asia/Vladivostok',
    'Asia/Magadan',
    'Asia/Kamchatka',
    'Europe/Minsk',
    'Asia/Almaty',
  ]
  if (ruZones.includes(timezone)) return 'ru'
  if (['Europe/Berlin', 'Europe/Vienna', 'Europe/Zurich', 'Europe/Vaduz'].includes(timezone)) {
    return 'de'
  }
  if (
    [
      'Asia/Shanghai',
      'Asia/Chongqing',
      'Asia/Harbin',
      'Asia/Urumqi',
      'Asia/Hong_Kong',
      'Asia/Macau',
      'Asia/Taipei',
    ].includes(timezone)
  ) {
    return 'zh'
  }
  return 'en'
}

function replaceLocale(pathname: string, locale: Locale) {
  const parts = pathname.split('/').filter(Boolean)
  if (isSupportedLocale(parts[0])) parts[0] = locale
  else parts.unshift(locale)
  // Regional single-contour legal pages redirect cleanly to /<locale>/privacy when switching language
  if (locale !== 'ru' && parts[1] === 'personal-data') {
    return `/${locale}/privacy`
  }
  if (locale !== 'de' && parts[1] === 'impressum') {
    return `/${locale}/privacy`
  }
  return `/${parts.join('/')}`
}

function useLocale() {
  const location = useLocation()
  const navigate = useNavigate()
  const pathLocale = location.pathname.split('/')[1]
  const locale: Locale = isSupportedLocale(pathLocale) ? pathLocale : detectLocale()

  useEffect(() => {
    if (!SUPPORTED_LOCALES.includes(pathLocale as Locale)) {
      navigate(`${replaceLocale(location.pathname, locale)}${location.search}${location.hash}`, {
        replace: true,
      })
    }
  }, [locale, location.hash, location.pathname, location.search, navigate, pathLocale])

  useEffect(() => {
    document.documentElement.lang = LOCALE_META[locale].htmlLang
    document.documentElement.dataset.locale = locale
    localStorage.setItem('portfolio-locale', locale)
  }, [locale])

  return { locale, t: dictionary[locale] }
}

type TransitionPhase = 'idle' | 'exiting' | 'entering'
type TransitionValue = { go: (to: string) => void; phase: TransitionPhase; pendingTo: string | null }
const TransitionContext = createContext<TransitionValue>({ go: () => undefined, phase: 'idle', pendingTo: null })

function normalizePath(path: string) {
  return path.replace(/\/$/, '') || '/'
}

function scrollToHashWhenReady(hash: string, immediate = false): () => void {
  let cancelled = false
  let rafId = 0
  let settleTimer: number | null = null
  let attempts = 0

  const tryScroll = () => {
    if (cancelled) return
    let targetEl: HTMLElement | null = null
    try {
      targetEl = document.querySelector<HTMLElement>(hash)
    } catch {
      return
    }

    if (targetEl) {
      getLenis()?.resize()
      smoothScrollTo(targetEl, { immediate })
      settleTimer = window.setTimeout(() => {
        if (cancelled) return
        getLenis()?.resize()
        smoothScrollTo(targetEl!, { immediate })
      }, 220)
      return
    }

    attempts += 1
    if (attempts < 60) {
      rafId = window.requestAnimationFrame(tryScroll)
    }
  }

  rafId = window.requestAnimationFrame(tryScroll)
  return () => {
    cancelled = true
    if (rafId) window.cancelAnimationFrame(rafId)
    if (settleTimer !== null) window.clearTimeout(settleTimer)
  }
}

function PageTransitionProvider({ header, children }: { header: ReactNode; children: ReactNode }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [phase, setPhase] = useState<TransitionPhase>('idle')
  const [pendingTo, setPendingTo] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)
  const [showProgress, setShowProgress] = useState(false)

  const prevPathnameRef = useRef<string>(normalizePath(location.pathname))
  const exitTimerRef = useRef<number | null>(null)
  const enterTimerRef = useRef<number | null>(null)

  const clearTimers = useCallback(() => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current)
      exitTimerRef.current = null
    }
    if (enterTimerRef.current !== null) {
      window.clearTimeout(enterTimerRef.current)
      enterTimerRef.current = null
    }
  }, [])

  const go = useCallback((to: string) => {
    const url = new URL(to, window.location.origin)
    const targetPath = normalizePath(url.pathname)
    const currentPath = normalizePath(location.pathname)
    const fullTarget = `${url.pathname}${url.search}${url.hash}`

    // Same page: smoothly scroll to #hash or top via Lenis without tearing down the page
    if (targetPath === currentPath) {
      setPendingTo(null)
      if (url.hash) {
        if (location.hash !== url.hash) navigate(fullTarget, { replace: true })
        scrollToHashWhenReady(url.hash, false)
      } else {
        if (location.hash) navigate(`${url.pathname}${url.search}`, { replace: true })
        smoothScrollTo(0)
      }
      return
    }

    preloadRouteChunk(targetPath)

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      clearTimers()
      setPendingTo(null)
      setPhase('idle')
      navigate(fullTarget)
      if (url.hash) {
        scrollToHashWhenReady(url.hash, true)
      } else {
        smoothScrollTo(0, { immediate: true })
      }
      syncLenisAfterRouteChange()
      return
    }

    // Interrupt any previous transition immediately so rapid tab clicks never stall
    clearTimers()
    setPendingTo(targetPath)
    setShowProgress(true)
    setProgress(42)
    setPhase('exiting')

    exitTimerRef.current = window.setTimeout(() => {
      exitTimerRef.current = null
      setProgress(80)
      navigate(fullTarget)
      if (!url.hash) smoothScrollTo(0, { immediate: true })
    }, 155)
  }, [clearTimers, location.hash, location.pathname, navigate])

  // Trigger crisp enter stage whenever route pathname changes (including browser Back/Forward)
  useEffect(() => {
    let cancelHashScroll: (() => void) | null = null
    const normalized = normalizePath(location.pathname)
    if (prevPathnameRef.current !== normalized) {
      prevPathnameRef.current = normalized
      setPendingTo(null)
      setProgress(100)
      setPhase('entering')

      if (!location.hash) {
        smoothScrollTo(0, { immediate: true })
      } else {
        cancelHashScroll = scrollToHashWhenReady(location.hash, false)
      }
      syncLenisAfterRouteChange()

      if (enterTimerRef.current !== null) window.clearTimeout(enterTimerRef.current)
      enterTimerRef.current = window.setTimeout(() => {
        enterTimerRef.current = null
        setPhase('idle')
        setShowProgress(false)
        setProgress(0)
        syncLenisAfterRouteChange()
      }, 450)
    }
    return () => {
      cancelHashScroll?.()
    }
  }, [location.hash, location.pathname])

  useEffect(() => {
    if (!location.hash) return
    return scrollToHashWhenReady(location.hash, true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => () => clearTimers(), [clearTimers])

  return (
    <TransitionContext.Provider value={{ go, phase, pendingTo }}>
      <div className={`page-progress-track${showProgress ? ' is-visible' : ''}`} aria-hidden="true">
        <div className="page-progress-fill" style={{ width: `${progress}%` }} />
      </div>
      {header}
      <div
        key={normalizePath(location.pathname)}
        className={`page-transition-stage page-stage-${phase}`}
      >
        {children}
      </div>
    </TransitionContext.Provider>
  )
}

function TransitionLink({ to, className, children, onClick, ariaLabel, ariaCurrent }: { to: string; className?: string; children: ReactNode; onClick?: () => void; ariaLabel?: string; ariaCurrent?: 'page' }) {
  const { go } = useContext(TransitionContext)
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    onClick?.()
    go(to)
  }
  return (
    <a
      href={to}
      className={className}
      onClick={handleClick}
      onMouseEnter={() => preloadRouteChunk(to)}
      onFocus={() => preloadRouteChunk(to)}
      aria-label={ariaLabel}
      aria-current={ariaCurrent}
    >
      {children}
    </a>
  )
}

function usePageSeo(
  routeKey: SeoRouteKey,
  locale: Locale,
  article?: Article,
  legalDoc?: LegalDocumentPayload,
) {
  const { pathname } = useLocation()
  useEffect(() => {
    const seo = resolveSeoForRoute(routeKey, locale, article, legalDoc)
    document.title = seo.title
    document.documentElement.lang = LOCALE_META[locale].htmlLang
    document.documentElement.dataset.locale = locale

    const upsertMeta = (attr: 'name' | 'property', key: string, content: string) => {
      let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
      if (!el) {
        el = document.createElement('meta')
        el.setAttribute(attr, key)
        document.head.appendChild(el)
      }
      el.setAttribute('content', content)
    }

    const removeMeta = (attr: 'name' | 'property', key: string) => {
      document.head.querySelector(`meta[${attr}="${key}"]`)?.remove()
    }

    const upsertLink = (selector: string, attrs: Record<string, string>) => {
      let el = document.head.querySelector<HTMLLinkElement>(selector)
      if (!el) {
        el = document.createElement('link')
        document.head.appendChild(el)
      }
      Object.entries(attrs).forEach(([k, v]) => el!.setAttribute(k, v))
    }

    upsertMeta('name', 'description', seo.description)
    upsertMeta('name', 'robots', seo.robots)
    if (seo.keywords) {
      upsertMeta('name', 'keywords', seo.keywords)
    }

    upsertMeta('property', 'og:type', seo.ogType)
    upsertMeta('property', 'og:site_name', profile.name[locale])
    upsertMeta('property', 'og:locale', seo.ogLocale)
    document.head
      .querySelectorAll('meta[property="og:locale:alternate"]')
      .forEach((el) => el.remove())
    const altLocales =
      'ogAlternateLocales' in seo && Array.isArray((seo as { ogAlternateLocales?: string[] }).ogAlternateLocales)
        ? (seo as { ogAlternateLocales: string[] }).ogAlternateLocales
        : [seo.ogAlternateLocale]
    altLocales.forEach((alt) => {
      const m = document.createElement('meta')
      m.setAttribute('property', 'og:locale:alternate')
      m.setAttribute('content', alt)
      document.head.appendChild(m)
    })
    upsertMeta('property', 'og:url', seo.canonicalUrl)
    upsertMeta('property', 'og:title', seo.title)
    upsertMeta('property', 'og:description', seo.description)
    upsertMeta('property', 'og:image', seo.ogImage)
    upsertMeta('property', 'og:image:alt', seo.ogImageAlt)

    upsertMeta('name', 'twitter:card', 'summary_large_image')
    upsertMeta('name', 'twitter:title', seo.title)
    upsertMeta('name', 'twitter:description', seo.description)
    upsertMeta('name', 'twitter:image', seo.ogImage)
    upsertMeta('name', 'twitter:image:alt', seo.ogImageAlt)

    if (seo.ogType === 'article' && seo.publishedTime) {
      upsertMeta('property', 'article:published_time', seo.publishedTime)
      upsertMeta('property', 'article:author', profile.name[locale])
      if (seo.articleSection) {
        upsertMeta('property', 'article:section', seo.articleSection)
      }
    } else {
      removeMeta('property', 'article:published_time')
      removeMeta('property', 'article:author')
      removeMeta('property', 'article:section')
    }

    upsertLink('link[rel="canonical"]', { rel: 'canonical', href: seo.canonicalUrl })
    if (seo.hreflangs.length === 0) {
      document.head
        .querySelectorAll('link[rel="alternate"][hreflang]')
        .forEach((el) => el.remove())
    } else {
      seo.hreflangs.forEach(({ hreflang, href }) => {
        upsertLink(`link[rel="alternate"][hreflang="${hreflang}"]`, {
          rel: 'alternate',
          hreflang,
          href,
        })
      })
    }

    let jsonLdEl = document.getElementById('seo-jsonld') as HTMLScriptElement | null
    if (!jsonLdEl) {
      jsonLdEl = document.createElement('script')
      jsonLdEl.id = 'seo-jsonld'
      jsonLdEl.type = 'application/ld+json'
      document.head.appendChild(jsonLdEl)
    }
    jsonLdEl.textContent = JSON.stringify(seo.jsonLd)
  }, [article, legalDoc, locale, pathname, routeKey])
}

const useReveal = useBidirectionalReveal

function useSectionLabelActivity() {
  const { pathname } = useLocation()
  useEffect(() => {
    const labels = [...document.querySelectorAll<HTMLElement>('.section-label')]
    const labelsBySection = new Map<Element, HTMLElement[]>()

    labels.forEach((label) => {
      const section = label.closest('section, header') ?? label.parentElement
      if (!section) return
      const sectionLabels = labelsBySection.get(section) ?? []
      sectionLabels.push(label)
      labelsBySection.set(section, sectionLabels)
    })

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        labelsBySection.get(entry.target)?.forEach((label) => label.classList.toggle('is-in-view', entry.isIntersecting))
      })
    }, { rootMargin: '-42% 0px -42% 0px', threshold: 0 })

    labelsBySection.forEach((_, section) => observer.observe(section))
    return () => {
      observer.disconnect()
      labels.forEach((label) => label.classList.remove('is-in-view'))
    }
  }, [pathname])
}

function Header({ locale }: { locale: Locale }) {
  const { t } = useLocale()
  const location = useLocation()
  const { go, pendingTo } = useContext(TransitionContext)
  const headerRef = useRef<HTMLElement | null>(null)
  const brandRef = useRef<HTMLAnchorElement | null>(null)
  const navRef = useRef<HTMLElement | null>(null)
  const actionsRef = useRef<HTMLDivElement | null>(null)
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({})

  const [pillStyle, setPillStyle] = useState<{ left: number; width: number; ready: boolean }>({
    left: 6,
    width: 0,
    ready: false,
  })
  const [hoverStyle, setHoverStyle] = useState<{ left: number; width: number; visible: boolean }>({
    left: 0,
    width: 0,
    visible: false,
  })
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false)
  const langMenuRef = useRef<HTMLDivElement | null>(null)
  const burgerBtnRef = useRef<HTMLButtonElement | null>(null)
  const isMobileMenuOpenRef = useRef(false)
  isMobileMenuOpenRef.current = isMobileMenuOpen
  const scrollStateRef = useRef<{ lastY: number; anchorY: number; lastDir: 1 | -1 | 0 }>({
    lastY: 0,
    anchorY: 0,
    lastDir: 0,
  })

  const currentPath = (pendingTo ?? location.pathname).replace(/\/$/, '') || '/'
  useSpatial3DCards(headerRef)

  // Always expand header & close mobile fullscreen menu cleanly when route changes
  useEffect(() => {
    const y = Math.max(0, window.scrollY)
    scrollStateRef.current = { lastY: y, anchorY: y, lastDir: 0 }
    setIsCollapsed(false)
    setIsMobileMenuOpen(false)
    setIsLangMenuOpen(false)
    setIsScrolled(y > 36)
  }, [location.pathname])

  useEffect(() => {
    if (isCollapsed) setIsLangMenuOpen(false)
  }, [isCollapsed])

  useEffect(() => {
    if (!isLangMenuOpen) return
    const onPointerDown = (event: PointerEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(event.target as Node)) {
        setIsLangMenuOpen(false)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsLangMenuOpen(false)
    }
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isLangMenuOpen])

  // Lock page scroll & handle Escape / viewport resize while mobile fullscreen menu is open
  useEffect(() => {
    if (!isMobileMenuOpen) return

    setIsCollapsed(false)
    getLenis()?.stop()
    const prevBodyOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.classList.add('has-mobile-menu-open')

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false)
        burgerBtnRef.current?.focus()
      }
    }
    const mq = window.matchMedia('(max-width: 980px)')
    const onViewportChange = (event: MediaQueryListEvent) => {
      if (!event.matches) {
        setIsMobileMenuOpen(false)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    mq.addEventListener('change', onViewportChange)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      mq.removeEventListener('change', onViewportChange)
      document.body.style.overflow = prevBodyOverflow
      document.documentElement.classList.remove('has-mobile-menu-open')
      getLenis()?.start()
      const y = Math.max(0, window.scrollY)
      scrollStateRef.current = { lastY: y, anchorY: y, lastDir: 0 }
    }
  }, [isMobileMenuOpen])

  // Measure exact resting layout offsets so Center Nav & Right Actions physically converge into the Left Button
  useEffect(() => {
    const updateMergeVectors = () => {
      const headerEl = headerRef.current
      const brandEl = brandRef.current
      if (!headerEl || !brandEl) return
      const brandLeft = brandEl.offsetLeft
      if (navRef.current && navRef.current.offsetWidth > 0) {
        headerEl.style.setProperty('--nav-merge-x', `${brandLeft - navRef.current.offsetLeft}px`)
      }
      if (actionsRef.current && actionsRef.current.offsetWidth > 0) {
        headerEl.style.setProperty('--actions-merge-x', `${brandLeft - actionsRef.current.offsetLeft}px`)
      }
    }

    updateMergeVectors()
    const raf = window.requestAnimationFrame(updateMergeVectors)
    const ro = headerRef.current ? new ResizeObserver(updateMergeVectors) : null
    if (headerRef.current && ro) ro.observe(headerRef.current)
    window.addEventListener('resize', updateMergeVectors, { passive: true })

    return () => {
      window.cancelAnimationFrame(raf)
      ro?.disconnect()
      window.removeEventListener('resize', updateMergeVectors)
    }
  }, [locale])

  // Hysteresis direction detector: merges into single left button on scroll down (including after manual open!), unfolds on scroll up
  useEffect(() => {
    const initialY = Math.max(0, window.scrollY)
    scrollStateRef.current = { lastY: initialY, anchorY: initialY, lastDir: 0 }

    const onScroll = () => {
      if (isMobileMenuOpenRef.current) return

      const st = scrollStateRef.current
      const y = Math.max(0, window.scrollY)
      const dy = y - st.lastY
      st.lastY = y

      const nextScrolled = y > 36
      setIsScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled))

      const isMobileViewport = window.innerWidth <= 980
      const topResetY = isMobileViewport ? 36 : 48

      if (y <= topResetY) {
        st.anchorY = y
        st.lastDir = 0
        setIsCollapsed((prev) => (prev ? false : prev))
        return
      }

      if (Math.abs(dy) < 0.25) return

      const dir: 1 | -1 = dy > 0 ? 1 : -1
      if (dir !== st.lastDir) {
        st.lastDir = dir
        st.anchorY = y
      }

      const travel = y - st.anchorY
      const hideMinY = isMobileViewport ? 56 : 88
      const hideTravel = isMobileViewport ? 16 : 22
      const showTravel = isMobileViewport ? -6 : -14

      if (dir === 1 && y > hideMinY && travel >= hideTravel) {
        setIsCollapsed((prev) => {
          if (!prev) {
            if (
              headerRef.current &&
              document.activeElement instanceof HTMLElement &&
              headerRef.current.contains(document.activeElement)
            ) {
              document.activeElement.blur()
            }
            return true
          }
          return prev
        })
      } else if (dir === -1 && travel <= showTravel) {
        setIsCollapsed((prev) => (prev ? false : prev))
      }
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  const items = useMemo(
    () =>
      [
        { key: 'home', label: t.nav.home, to: `/${locale}` },
        { key: 'work', label: t.nav.work, to: `/${locale}/work` },
        { key: 'about', label: t.nav.about, to: `/${locale}/about` },
        { key: 'journal', label: t.nav.journal, to: `/${locale}/journal` },
        { key: 'contact', label: t.nav.contact, to: `/${locale}/contact` },
      ] as const,
    [locale, t.nav],
  )

  const activeItem = useMemo(() => {
    return (
      items.find((item) => {
        const target = item.to.replace(/\/$/, '') || '/'
        if (item.key === 'home') return currentPath === target
        return currentPath === target || currentPath.startsWith(`${target}/`)
      }) ?? items[0]
    )
  }, [currentPath, items])

  useEffect(() => {
    const updatePill = () => {
      const el = itemRefs.current[activeItem.key]
      if (el && el.offsetWidth > 0) {
        setPillStyle({
          left: el.offsetLeft,
          width: el.offsetWidth,
          ready: true,
        })
      }
    }

    const scheduleUpdatePill = () => {
      updatePill()
      window.requestAnimationFrame(updatePill)
    }

    scheduleUpdatePill()
    document.fonts?.ready.then(scheduleUpdatePill)
    const resizeObserver = navRef.current ? new ResizeObserver(scheduleUpdatePill) : null
    if (navRef.current && resizeObserver) resizeObserver.observe(navRef.current)
    if (headerRef.current && resizeObserver) resizeObserver.observe(headerRef.current)
    const mq = window.matchMedia('(max-width: 980px)')
    mq.addEventListener('change', scheduleUpdatePill)
    window.addEventListener('resize', scheduleUpdatePill)

    return () => {
      resizeObserver?.disconnect()
      mq.removeEventListener('change', scheduleUpdatePill)
      window.removeEventListener('resize', scheduleUpdatePill)
    }
  }, [activeItem.key, locale])

  const switchLocale = (next: Locale) => {
    setIsLangMenuOpen(false)
    if (next === locale) return
    localStorage.setItem('portfolio-locale', next)
    writePreferredLocaleCookie(next)
    go(`${replaceLocale(location.pathname, next)}${location.search}${location.hash}`)
  }

  const expandNavLabel =
    locale === 'ru'
      ? 'Раскрыть навигацию'
      : locale === 'de'
        ? 'Navigation ausklappen'
        : locale === 'zh'
          ? '展开导航菜单'
          : 'Expand navigation'

  const headerCtaLabel =
    locale === 'ru'
      ? 'Написать в Telegram'
      : locale === 'de'
        ? 'Auf Telegram schreiben'
        : locale === 'zh'
          ? '发送邮件沟通'
          : 'Message on Telegram'

  return (
    <>
      <header
        ref={headerRef}
        className={`site-header${isCollapsed ? ' is-collapsed' : ''}${isScrolled ? ' is-scrolled' : ''}${isMobileMenuOpen ? ' is-menu-open' : ''}`}
        onFocus={(event) => {
          if (event.target instanceof HTMLElement && event.target.matches(':focus-visible')) {
            const y = Math.max(0, window.scrollY)
            scrollStateRef.current = { lastY: y, anchorY: y, lastDir: 0 }
            setIsCollapsed(false)
          }
        }}
      >
        {/* Left: Morphing Brand / Unified Menu Launcher Capsule (Card Border-Glow System) */}
        <a
          ref={brandRef}
          href={`/${locale}`}
          className="header-brand-pill rb-border-glow"
          aria-expanded={!isCollapsed}
          aria-label={isCollapsed ? expandNavLabel : `${profile.name[locale]} · ${t.nav.home}`}
          onClick={(event) => {
            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
            event.preventDefault()
            if (window.innerWidth <= 980) {
              setIsMobileMenuOpen(false)
              if (currentPath === `/${locale}`) {
                smoothScrollTo(0)
              } else {
                go(`/${locale}`)
              }
              return
            }
            if (isCollapsed) {
              const y = Math.max(0, window.scrollY)
              scrollStateRef.current = { lastY: y, anchorY: y, lastDir: 0 }
              setIsCollapsed(false)
            } else {
              go(`/${locale}`)
            }
          }}
        >
          <span className="header-brand-label-wrap">
            <span className="header-brand-text">{profile.name[locale]}</span>
          </span>
          <span className="header-merged-icon-wrap" aria-hidden="true">
            <span className="header-merged-icon">
              <i />
              <i />
            </span>
          </span>
        </a>

        {/* Center: Matte Obsidian Card Pill Capsule with Smooth Gliding Active Indicator */}
        <nav
          ref={navRef}
          className="header-nav-capsule rb-border-glow"
          aria-label="Main navigation"
          aria-hidden={isCollapsed}
          tabIndex={isCollapsed ? -1 : undefined}
          onMouseLeave={() => setHoverStyle((prev) => ({ ...prev, visible: false }))}
        >
          <span
            aria-hidden="true"
            className="header-hover-pill"
            style={{
              transform: `translate3d(${hoverStyle.left}px, 0, 0)`,
              width: `${hoverStyle.width}px`,
              opacity: hoverStyle.visible ? 1 : 0,
            }}
          />
          <span
            aria-hidden="true"
            className={`header-active-pill${pillStyle.ready ? ' is-ready' : ''}`}
            style={{
              transform: `translate3d(${pillStyle.left}px, 0, 0)`,
              width: `${pillStyle.width}px`,
              opacity: pillStyle.ready ? 1 : 0,
            }}
          />
          {items.map((item) => {
            const isActive = item.key === activeItem.key
            return (
              <a
                key={item.key}
                href={item.to}
                tabIndex={isCollapsed ? -1 : undefined}
                ref={(el) => {
                  itemRefs.current[item.key] = el
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`header-nav-item${isActive ? ' is-active' : ''}`}
                onMouseEnter={(event) => {
                  preloadRouteChunk(item.to)
                  const target = event.currentTarget
                  setHoverStyle({
                    left: target.offsetLeft,
                    width: target.offsetWidth,
                    visible: !isActive,
                  })
                }}
                onFocus={() => preloadRouteChunk(item.to)}
                onClick={(event) => {
                  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                  event.preventDefault()
                  setHoverStyle((prev) => ({ ...prev, visible: false }))
                  go(item.to)
                }}
              >
                {item.label}
              </a>
            )
          })}
        </nav>

        {/* Right: Language Dropdown Capsule & Action CTA Card Pill */}
        <div ref={actionsRef} className="header-actions" aria-hidden={isCollapsed}>
          <div
            ref={langMenuRef}
            className={`header-lang-dropdown${isLangMenuOpen ? ' is-open' : ''}`}
          >
            <button
              type="button"
              tabIndex={isCollapsed ? -1 : undefined}
              className="header-lang-trigger rb-border-glow"
              aria-haspopup="menu"
              aria-expanded={isLangMenuOpen}
              aria-label={t.common.language}
              onClick={() => setIsLangMenuOpen((prev) => !prev)}
            >
              <Globe className="header-lang-globe" aria-hidden="true" />
              <span>{LOCALE_META[locale].short}</span>
              <ChevronDown className="header-lang-chevron" aria-hidden="true" />
            </button>

            <div className="header-lang-popover" role="menu" aria-label={t.common.language}>
              {SUPPORTED_LOCALES.map((item) => {
                const meta = LOCALE_META[item]
                const active = item === locale
                return (
                  <button
                    key={item}
                    type="button"
                    role="menuitemradio"
                    aria-checked={active}
                    tabIndex={isLangMenuOpen && !isCollapsed ? 0 : -1}
                    className={`header-lang-option${active ? ' is-active' : ''}`}
                    onClick={() => switchLocale(item)}
                  >
                    <span>{meta.nativeLabel}</span>
                    <code className="header-lang-option-code">{meta.short}</code>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="header-cta-shell rb-border-glow">
            {locale === 'zh' ? (
              <a
                href={profile.emailHref}
                tabIndex={isCollapsed ? -1 : undefined}
                className="header-cta-capsule"
              >
                <span>{headerCtaLabel}</span>
                <ArrowUpRight />
              </a>
            ) : (
              <a
                href={profile.telegram}
                target="_blank"
                rel="noreferrer"
                tabIndex={isCollapsed ? -1 : undefined}
                className="header-cta-capsule"
              >
                <span>{headerCtaLabel}</span>
                <ArrowUpRight />
              </a>
            )}
          </div>
        </div>

        {/* Mobile Classic Burger Button (<= 980px, morphs smoothly into close X) */}
        <button
          ref={burgerBtnRef}
          type="button"
          className={`header-burger-btn rb-border-glow${isMobileMenuOpen ? ' is-open' : ''}`}
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-fullscreen-menu"
          aria-label={isMobileMenuOpen ? t.common.close : t.common.menu}
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
        >
          <span className="header-burger-icon" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </button>
      </header>

      {/* Compact Matte Obsidian Popover Menu under Header (<= 980px) */}
      <div
        id="mobile-fullscreen-menu"
        className={`mobile-menu-overlay${isMobileMenuOpen ? ' is-open' : ''}`}
        aria-hidden={!isMobileMenuOpen}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            setIsMobileMenuOpen(false)
          }
        }}
      >
        <div className="mobile-menu-popover" role="dialog" aria-label={t.common.menu}>
          <nav className="mobile-menu-list" aria-label={t.common.menu}>
            {items.map((item) => {
              const isActive = item.key === activeItem.key
              return (
                <a
                  key={item.key}
                  href={item.to}
                  tabIndex={isMobileMenuOpen ? 0 : -1}
                  aria-current={isActive ? 'page' : undefined}
                  className={`mobile-menu-link${isActive ? ' is-active' : ''}`}
                  onMouseEnter={() => preloadRouteChunk(item.to)}
                  onFocus={() => preloadRouteChunk(item.to)}
                  onClick={(event) => {
                    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                    event.preventDefault()
                    setIsMobileMenuOpen(false)
                    if (currentPath === item.to.replace(/\/$/, '')) {
                      smoothScrollTo(0)
                    } else {
                      go(item.to)
                    }
                  }}
                >
                  <span className="mobile-menu-label">{item.label}</span>
                </a>
              )
            })}
          </nav>

          <div className="mobile-menu-foot">
            <div className="mobile-menu-lang" role="group" aria-label={t.common.language}>
              {SUPPORTED_LOCALES.map((item) => (
                <button
                  key={item}
                  type="button"
                  tabIndex={isMobileMenuOpen ? 0 : -1}
                  className={item === locale ? 'is-active' : ''}
                  onClick={() => {
                    setIsMobileMenuOpen(false)
                    switchLocale(item)
                  }}
                >
                  {LOCALE_META[item].short}
                </button>
              ))}
            </div>

            {locale === 'zh' ? (
              <a
                href={profile.emailHref}
                tabIndex={isMobileMenuOpen ? 0 : -1}
                className="mobile-menu-tg-btn"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <MailIcon />
                <span>发送邮件</span>
              </a>
            ) : (
              <a
                href={profile.telegram}
                target="_blank"
                rel="noreferrer"
                tabIndex={isMobileMenuOpen ? 0 : -1}
                className="mobile-menu-tg-btn"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <TelegramIcon />
                <span>Telegram</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

function SectionLabel({ children, number }: { children: ReactNode; number: string }) {
  return <div className="section-label"><span>{number}</span><p>{children}</p></div>
}

function formatDate(date: string, locale: Locale) {
  const intlTag =
    locale === 'ru'
      ? 'ru-RU'
      : locale === 'de'
        ? 'de-DE'
        : locale === 'zh'
          ? 'zh-CN'
          : 'en-GB'
  return new Intl.DateTimeFormat(intlTag, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${date}T12:00:00`))
}

function JournalPreview({ locale }: { locale: Locale }) {
  const { t } = useLocale()
  const [leadArticle, ...sideArticles] = articles.slice(0, 3)

  return (
    <section className="home-bento-section journal-preview section-pad">
      <div className="home-section-header" data-reveal>
        <div className="home-section-header-top">
          <SectionLabel number="04">{t.journal.label}</SectionLabel>
          <TransitionLink className="bento-header-link" to={`/${locale}/journal`}>
            {t.journal.all}
            <ArrowRight />
          </TransitionLink>
        </div>
        <div className="home-section-header-grid">
          <h2>{t.journal.title}</h2>
          <p>{t.journal.sub}</p>
        </div>
      </div>

      <div className="journal-editorial-grid">
        {/* Left Featured Lead Story (01) */}
        {leadArticle && (
          <TransitionLink
            className="journal-lead-card"
            to={`/${locale}/journal/${leadArticle.slug}`}
          >
            <span className="sys-workbench-rim" aria-hidden="true" />
            <div className="journal-lead-media">
              <img src={leadArticle.cover ?? projects[0].cover} alt={leadArticle.title[locale]} loading="lazy" />
              <span className="journal-lead-index">01</span>
              <span className="web-stagger-corner" aria-hidden="true">
                <ArrowUpRight />
              </span>
            </div>

            <div className="journal-lead-body">
              <div className="journal-meta-bar">
                <div className="bento-eyebrow-row">
                  <span className="bento-pill-badge bento-pill-badge--orange">
                    {leadArticle.category[locale]}
                  </span>
                  <span className="bento-muted-tag">{formatDate(leadArticle.date, locale)}</span>
                </div>
                <code className="journal-read-chip">{leadArticle.readTime[locale]}</code>
              </div>

              <h3>{leadArticle.title[locale]}</h3>
              <p>{leadArticle.excerpt[locale]}</p>

              <div className="journal-card-foot">
                <span>{t.journal.read}</span>
                <ArrowRight />
              </div>
            </div>
          </TransitionLink>
        )}

        {/* Right Stacked Architectural Stories (02 & 03) */}
        <div className="journal-side-stack">
          {sideArticles.map((article, idx) => (
            <TransitionLink
              className="journal-side-card"
              to={`/${locale}/journal/${article.slug}`}
              key={article.slug}
            >
              <span className="sys-workbench-rim" aria-hidden="true" />
              <div className="journal-side-head">
                <div className="bento-eyebrow-row">
                  <span className="dna-kinetic-num">0{idx + 2}</span>
                  <span className="bento-pill-badge bento-pill-badge--accent">
                    {article.category[locale]}
                  </span>
                  <span className="bento-muted-tag">{formatDate(article.date, locale)}</span>
                </div>
                <span className="bento-row-arrow" aria-hidden="true">
                  <ArrowUpRight />
                </span>
              </div>

              <div className="journal-side-copy">
                <h3>{article.title[locale]}</h3>
                <p>{article.excerpt[locale]}</p>
              </div>

              <div className="journal-side-foot">
                <code className="journal-read-chip">{article.readTime[locale]}</code>
                <span>
                  {t.journal.read}
                  <ArrowRight />
                </span>
              </div>
            </TransitionLink>
          ))}
        </div>
      </div>
    </section>
  )
}

function FaqSection({ locale }: { locale: Locale }) {
  const { t } = useLocale()
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <section className="home-bento-section home-faq-section section-pad" id="faq">
      <div className="home-section-header" data-reveal>
        <div className="home-section-header-top">
          <SectionLabel number="05">{t.faq.label}</SectionLabel>
          <TransitionLink className="bento-header-link" to={`/${locale}/contact`}>
            {t.faq.askLink}
            <ArrowRight />
          </TransitionLink>
        </div>
        <div className="home-section-header-grid">
          <h2>{t.faq.title}</h2>
          <p>{t.faq.sub}</p>
        </div>
      </div>

      <div className="home-faq-layout">
        {/* Left: Direct Engineering Communication Card */}
        <aside className="home-faq-aside" data-reveal>
          <span className="sys-workbench-rim" aria-hidden="true" />
          <div className="home-faq-aside-top">
            <span className="home-faq-status">
              <i />
              {t.faq.asideStatus}
            </span>
            <h3>{t.faq.asideTitle}</h3>
            <p>{t.faq.asideText}</p>
          </div>

          <ul className="home-faq-facts">
            {t.faq.asideFacts.map((fact) => (
              <li key={fact}>
                <span>
                  <Check />
                </span>
                {fact}
              </li>
            ))}
          </ul>

          {locale === 'zh' ? (
            <a
              className="button button-accent button--compact home-faq-cta"
              href={profile.emailHref}
            >
              {t.faq.asideCta}
              <ArrowUpRight />
            </a>
          ) : (
            <a
              className="button button-accent button--compact home-faq-cta"
              href={profile.telegram}
              target="_blank"
              rel="noreferrer"
            >
              {t.faq.asideCta}
              <ArrowUpRight />
            </a>
          )}
        </aside>

        {/* Right: Precision Interactive FAQ Accordion */}
        <div className="home-faq-list" data-reveal>
          {t.faq.items.map(([question, answer], index) => {
            const isOpen = openIndex === index
            return (
              <article
                className={`home-faq-item${isOpen ? ' is-open' : ''}`}
                key={question}
              >
                <span className="dna-kinetic-laser" aria-hidden="true" />
                <button
                  type="button"
                  className="home-faq-trigger"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex((prev) => (prev === index ? null : index))}
                >
                  <span className="dna-kinetic-num">0{index + 1}</span>
                  <h3>{question}</h3>
                  <span className="dna-kinetic-disc" aria-hidden="true">
                    +
                  </span>
                </button>

                <div className="home-faq-collapse">
                  <div className="home-faq-answer">
                    <p>{answer}</p>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function ContactBanner({
  locale,
  screenBlend = false,
  sectionRef,
}: {
  locale: Locale
  screenBlend?: boolean
  sectionRef?: RefObject<HTMLElement | null>
}) {
  const { t } = useLocale()
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profile.phone)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      window.location.href = profile.phoneHref
    }
  }

  return (
    <section className="contact-horizon-stage" ref={sectionRef}>
      <ContactHorizonShader screenBlend={screenBlend} />

      <div className="contact-horizon-copy" data-reveal>
        <div className="hero-kicker">
          <span className="live-dot" />
          {t.footer.status}
        </div>

        <h2>
          {t.footer.actionLines.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </h2>

        <p>{t.footer.lead}</p>

        <div className="contact-banner-actions" data-reveal>
          {locale === 'zh' ? (
            <a className="button button-accent" href={profile.emailHref}>
              {t.footer.telegramBtn}
              <ArrowUpRight />
            </a>
          ) : (
            <a
              className="button button-accent"
              href={profile.telegram}
              target="_blank"
              rel="noreferrer"
            >
              {t.footer.telegramBtn}
              <ArrowUpRight />
            </a>
          )}

          <TransitionLink className="button button-light" to={`/${locale}/contact`}>
            {t.footer.briefBtn}
            <ArrowRight />
          </TransitionLink>

          <PhoneCopyPill
            phone={profile.phone}
            copiedLabel={t.footer.copied}
            copied={copied}
            onCopy={handleCopy}
          />
        </div>
      </div>
    </section>
  )
}

function HomePage({ locale }: { locale: Locale }) {
  const { go } = useContext(TransitionContext)
  const horizonSectionRef = useRef<HTMLElement>(null)
  usePageSeo('home', locale)
  useReveal()
  return (
    <HomePageContent
      locale={locale}
      onNavigate={go}
      horizonSectionRef={horizonSectionRef}
      afterSpine={<ContactBanner locale={locale} screenBlend sectionRef={horizonSectionRef} />}
    >
      <JournalPreview locale={locale} />
      <FaqSection locale={locale} />
    </HomePageContent>
  )
}

function WorkPage({ locale }: { locale: Locale }) {
  const { go } = useContext(TransitionContext)
  const horizonSectionRef = useRef<HTMLElement>(null)
  usePageSeo('work', locale)
  useReveal()
  return (
    <WorkPageContent
      locale={locale}
      onNavigate={go}
      horizonSectionRef={horizonSectionRef}
      closingBanner={<ContactBanner locale={locale} screenBlend sectionRef={horizonSectionRef} />}
    />
  )
}

function AboutPage({ locale }: { locale: Locale }) {
  const { t } = useLocale()
  const { go } = useContext(TransitionContext)
  const pageRef = useRef<HTMLElement>(null)
  const toolkitSectionRef = useRef<HTMLElement>(null)
  const horizonSectionRef = useRef<HTMLElement>(null)

  usePageSeo('about', locale)
  useReveal()
  useSpatial3DCards(pageRef)

  const toolkitEditorialTitle =
    locale === 'ru'
      ? 'От фронтенда и шейдеров до мобильных клиентов и Go'
      : locale === 'de'
        ? 'Von Web-Shadern bis zu nativen Clients und Go-Services'
        : locale === 'zh'
          ? '从 Web 着色器到原生客户端与 Go 后端服务'
          : 'From web shaders to native clients and Go services'

  return (
    <main className="inner-page about-page" ref={pageRef}>
      <AboutExperience locale={locale} onNavigate={go} horizonRef={horizonSectionRef}>
        <section
          className="wf-showcase-section about-toolkit-showcase"
          id="about-toolkit"
          ref={toolkitSectionRef}
        >
          <AboutToolkitDeck
            locale={locale}
            sectionRef={toolkitSectionRef}
            sectionLabel={t.about.toolkitLabel}
            sectionTitle={toolkitEditorialTitle}
            groups={t.about.toolGroups}
            onNavigate={go}
          />
        </section>

        <ContactBanner locale={locale} screenBlend sectionRef={horizonSectionRef} />
      </AboutExperience>
    </main>
  )
}

function JournalPage({ locale }: { locale: Locale }) {
  const { go } = useContext(TransitionContext)
  const horizonSectionRef = useRef<HTMLElement>(null)
  usePageSeo('journal', locale)
  useReveal()
  return (
    <JournalPageContent
      locale={locale}
      onNavigate={go}
      horizonSectionRef={horizonSectionRef}
      closingBanner={<ContactBanner locale={locale} screenBlend sectionRef={horizonSectionRef} />}
    />
  )
}

function ArticlePage({ locale }: { locale: Locale }) {
  const { slug } = useParams()
  const article = articles.find((item) => item.slug === slug)
  if (!article) return <NotFound locale={locale} />
  return <ArticleContent article={article} locale={locale} />
}

function ArticleContent({ article, locale }: { article: Article; locale: Locale }) {
  const { go } = useContext(TransitionContext)
  const horizonSectionRef = useRef<HTMLElement>(null)
  usePageSeo('article', locale, article)
  useReveal()
  return (
    <JournalArticlePage
      article={article}
      locale={locale}
      onNavigate={go}
      horizonSectionRef={horizonSectionRef}
      closingBanner={<ContactBanner locale={locale} screenBlend sectionRef={horizonSectionRef} />}
    />
  )
}

function ContactPage({ locale }: { locale: Locale }) {
  const { go } = useContext(TransitionContext)
  usePageSeo('contact', locale)
  useReveal()
  return <ContactPageContent locale={locale} onNavigate={go} />
}

function LegalRoutePage({ locale, slug }: { locale: Locale; slug: LegalDocSlug }) {
  // Regional single-contour legal documents redirect cleanly when accessed under another locale
  if (locale !== 'ru' && slug === 'personal-data') {
    return <Navigate to={`/${locale}/privacy`} replace />
  }
  if (locale !== 'de' && slug === 'impressum') {
    return <Navigate to={`/${locale}/privacy`} replace />
  }
  const doc = getLegalDocument(locale, slug)
  if (!doc) return <NotFound locale={locale} />
  return <LegalPageInner doc={doc} locale={locale} />
}

function LegalPageInner({ doc, locale }: { doc: LegalDocumentPayload; locale: Locale }) {
  const { go } = useContext(TransitionContext)
  usePageSeo('legal', locale, undefined, doc)
  useReveal()
  return <LegalPageContent doc={doc} locale={locale} onNavigate={go} />
}

function NotFound({ locale }: { locale: Locale }) {
  const { t } = useLocale()
  usePageSeo('notFound', locale)
  return <main className="not-found"><span>404</span><h1>{t.common.notFound}</h1><TransitionLink className="button button-light" to={`/${locale}`}>{t.common.home}<ArrowRight /></TransitionLink></main>
}

function CookieConsentMount({ locale }: { locale: Locale }) {
  const { go } = useContext(TransitionContext)
  return <CookieConsentBanner locale={locale} onNavigate={go} />
}

function Footer({ locale }: { locale: Locale }) {
  const { t } = useLocale()
  const navLinks = [
    { label: t.nav.home, to: `/${locale}` },
    { label: t.nav.work, to: `/${locale}/work` },
    { label: t.nav.about, to: `/${locale}/about` },
    { label: t.nav.journal, to: `/${locale}/journal` },
    { label: t.nav.contact, to: `/${locale}/contact` },
  ]

  return (
    <footer className="site-footer section-pad">
      <div className="site-footer-inner">
        <div className="site-footer-grid">
          {/* Column 1: Brand Identity & Location */}
          <div className="site-footer-brand">
            <TransitionLink className="site-footer-logo" to={`/${locale}`}>
              <span className="header-brand-text">{profile.name[locale]}</span>
            </TransitionLink>
            <p>{t.footer.tagline}</p>
            <span className="availability">
              <i />
              {profile.location[locale]}
            </span>
          </div>

          {/* Column 2: Navigation */}
          <nav className="site-footer-col" aria-label={t.footer.navCol}>
            <span className="site-footer-heading">{t.footer.navCol}</span>
            <ul>
              {navLinks.map((item) => (
                <li key={item.to}>
                  <TransitionLink to={item.to}>{item.label}</TransitionLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 3: Selected Work */}
          <div className="site-footer-col">
            <span className="site-footer-heading">{t.footer.workCol}</span>
            <ul>
              <li>
                <TransitionLink to={`/${locale}/work#live-projects`}>
                  {t.footer.webLink}
                  <ArrowRight />
                </TransitionLink>
              </li>
              <li>
                <TransitionLink to={`/${locale}/work#mobile-products`}>
                  {t.footer.mobileLink}
                  <ArrowRight />
                </TransitionLink>
              </li>
            </ul>
          </div>

          {/* Column 4: Direct Connect & Back to Top */}
          <div className="site-footer-col site-footer-col--connect">
            <span className="site-footer-heading">{t.footer.connectCol}</span>

            <div className="footer-social-dock" role="list">
              <a
                href={profile.telegram}
                target="_blank"
                rel="noreferrer"
                className="social-icon-btn"
                aria-label="Telegram"
                title="Telegram"
              >
                <TelegramIcon />
              </a>
              <a
                href={profile.emailHref}
                className="social-icon-btn"
                aria-label="Email"
                title={profile.email}
              >
                <MailIcon />
              </a>
              <a
                href={profile.phoneHref}
                className="social-icon-btn"
                aria-label={
                  locale === 'ru'
                    ? 'Позвонить'
                    : locale === 'de'
                      ? 'Anrufen'
                      : locale === 'zh'
                        ? '拨打电话'
                        : 'Call phone'
                }
                title={profile.phone}
              >
                <PhoneIcon />
              </a>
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
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer"
                className="social-icon-btn"
                aria-label="LinkedIn"
                title="LinkedIn"
              >
                <LinkedinIcon />
              </a>
              <a
                href={profile.habr}
                target="_blank"
                rel="noreferrer"
                className="social-icon-btn"
                aria-label={locale === 'ru' ? 'Хабр' : 'Habr'}
                title={locale === 'ru' ? 'Хабр' : 'Habr'}
              >
                <HabrIcon />
              </a>
              <a
                href={profile.mindflowInstagram}
                target="_blank"
                rel="noreferrer"
                className="social-icon-btn"
                aria-label="MindFlow Instagram"
                title="MindFlow · Instagram"
              >
                <InstagramIcon />
              </a>
            </div>

            <ul>
              <li>
                <TransitionLink to={`/${locale}/contact`}>
                  {t.footer.briefLink}
                  <ArrowRight />
                </TransitionLink>
              </li>
            </ul>

            <button
              type="button"
              className="footer-top-btn"
              onClick={() => smoothScrollTo(0)}
            >
              <span>{t.footer.backToTop}</span>
              <i>
                <ArrowUp />
              </i>
            </button>
          </div>
        </div>

        <div className="site-footer-bottom">
          <nav
            className="site-footer-legal"
            aria-label={
              locale === 'ru'
                ? 'Юридические документы'
                : locale === 'de'
                  ? 'Rechtliches & Datenschutz'
                  : locale === 'zh'
                    ? '法律与隐私条款'
                    : 'Legal & privacy links'
            }
          >
            {getContourLegalLinks(locale).map((item) => (
              <TransitionLink key={item.to} to={item.to} className="site-footer-legal-link">
                {item.label}
              </TransitionLink>
            ))}
            <button
              type="button"
              className="site-footer-cookie-btn"
              onClick={() => openConsentPreferences()}
            >
              {locale === 'ru'
                ? 'Настройки cookie'
                : locale === 'de'
                  ? 'Cookie-Einstellungen'
                  : locale === 'zh'
                    ? 'Cookie 设置'
                    : 'Cookie Preferences'}
            </button>
          </nav>

          <div className="site-footer-copy-group">
            <span>
              © {new Date().getFullYear()}{' '}
              <a
                className="site-footer-author-link"
                href={profile.telegram}
                target="_blank"
                rel="noreferrer"
              >
                {profile.name[locale]}
              </a>
              . {t.footer.rights}
            </span>
            <span className="site-footer-stack-note">
              {locale === 'ru'
                ? 'Дизайн и разработка: '
                : locale === 'de'
                  ? 'Design & Entwicklung: '
                  : locale === 'zh'
                    ? '设计与开发：'
                    : 'Design & development: '}
              <a
                className="site-footer-author-link"
                href={profile.telegram}
                target="_blank"
                rel="noreferrer"
              >
                {profile.name[locale]}
              </a>
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}

function Site() {
  const { locale } = useLocale()
  const location = useLocation()
  useLenisSmoothScroll()
  useArrowFillButtons()
  useSectionLabelActivity()

  useEffect(() => {
    applyConsentRuntime(locale)
  }, [locale])

  useEffect(() => {
    trackSpaPageView(location.pathname, locale)
  }, [locale, location.pathname])

  return (
    <PageTransitionProvider header={<Header locale={locale} />}>
      <Suspense fallback={<div style={{ minHeight: '100svh' }} />}>
        <Routes>
          <Route path="/:lang" element={<HomePage locale={locale} />} />
          <Route path="/:lang/work" element={<WorkPage locale={locale} />} />
          <Route path="/:lang/mobile" element={<Navigate to={`/${locale}/work#mobile-products`} replace />} />
          <Route path="/:lang/about" element={<AboutPage locale={locale} />} />
          <Route path="/:lang/journal" element={<JournalPage locale={locale} />} />
          <Route path="/:lang/journal/:slug" element={<ArticlePage locale={locale} />} />
          <Route path="/:lang/contact" element={<ContactPage locale={locale} />} />
          <Route path="/:lang/impressum" element={<LegalRoutePage locale={locale} slug="impressum" />} />
          <Route path="/:lang/privacy" element={<LegalRoutePage locale={locale} slug="privacy" />} />
          <Route
            path="/:lang/personal-data"
            element={<LegalRoutePage locale={locale} slug="personal-data" />}
          />
          <Route path="/:lang/cookies" element={<LegalRoutePage locale={locale} slug="cookies" />} />
          <Route path="/:lang/*" element={<NotFound locale={locale} />} />
          <Route path="*" element={<Navigate to={`/${locale}`} replace />} />
        </Routes>
      </Suspense>
      <Footer locale={locale} />
      <CookieConsentMount locale={locale} />
    </PageTransitionProvider>
  )
}

export default function App() {
  return (
    <>
      <Site />
      <ParticleClusterCursor />
    </>
  )
}
