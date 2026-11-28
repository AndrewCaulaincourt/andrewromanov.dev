import Lenis from 'lenis'
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

let lenisInstance: Lenis | null = null

export function getLenis(): Lenis | null {
  return lenisInstance
}

export function smoothScrollTo(
  target: number | string | HTMLElement,
  options?: { immediate?: boolean; offset?: number },
) {
  const immediate = Boolean(options?.immediate) || window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (lenisInstance) {
    lenisInstance.scrollTo(target, {
      immediate,
      offset: options?.offset ?? 0,
      lerp: immediate ? 1 : 0.095,
    })
    return
  }

  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: immediate ? 'instant' : 'smooth' })
  } else if (typeof target === 'string') {
    document.querySelector(target)?.scrollIntoView({ behavior: immediate ? 'instant' : 'smooth' })
  } else {
    target.scrollIntoView({ behavior: immediate ? 'instant' : 'smooth' })
  }
}

export function syncLenisAfterRouteChange() {
  if (!lenisInstance) return
  window.requestAnimationFrame(() => {
    lenisInstance?.resize()
  })
}

export function useLenisSmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.095,
      smoothWheel: true,
      wheelMultiplier: 0.96,
      touchMultiplier: 1.4,
      stopInertiaOnNavigate: true,
      respectReducedMotion: true,
      prevent: (node) =>
        Boolean(node.closest('[data-lenis-prevent], .about-story-drawer-body')),
    })

    lenisInstance = lenis
    document.documentElement.classList.add('lenis', 'lenis-smooth')

    return () => {
      lenis.destroy()
      if (lenisInstance === lenis) lenisInstance = null
      document.documentElement.classList.remove('lenis', 'lenis-smooth')
    }
  }, [])
}

const GROUP_PARENT_SLABS = '.mob-triptych-grid, .dna-kinetic-list, .home-faq-list'
const AUTO_REVEAL_ITEMS = [
  '.mob-product-card',
  '.journal-lead-card',
  '.journal-side-card',
  '.dna-kinetic-item',
  '.home-faq-item',
  '.home-keynote-copy',
].join(', ')

const EXCLUDED_SEQUENCE_ROOTS =
  '.mobile-world-sequence, .mobile-case-sequence, .mobile-process-sequence, .mobile-stack-scene, .about-world-sequence'

export function useBidirectionalReveal() {
  const { pathname } = useLocation()

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
        el.dataset.revealState = 'visible'
      })
      return
    }

    const tracked = new WeakSet<HTMLElement>()
    const trackedList: HTMLElement[] = []
    const cascadeNextAt = new WeakMap<Element, number>()
    const SLOT_CASCADE_SELECTOR =
      '.contact-format-sheet, .journal-dossier-sheet, .about-product-card, .work-story-sheet, .work-dossier-sheet, .work-mobile-left, .work-mobile-right'
    const HORIZONTAL_SLOT_SELECTOR = [
      '.contact-banner-actions',
      '.contact-ledger-strip',
      '.contact-format-sheet',
      '.journal-dossier-sheet',
      '.work-story-sheet',
      '.work-dossier-sheet',
      '.work-mobile-left',
      '.work-mobile-right',
    ].join(', ')
    const SLOT_CASCADE_STEP_MS = 230

    const getRequiredBottomInset = (el: HTMLElement, vh: number): number => {
      const docHeight = document.documentElement.scrollHeight
      if (window.scrollY + vh >= docHeight - 36) {
        return 12
      }

      if (
        el.matches(
          '.contact-format-sheet, .work-story-sheet, .work-dossier-sheet, .work-mobile-left, .work-mobile-right',
        )
      ) {
        if (window.innerWidth > 980 && el.parentElement) {
          const cards = Array.from(el.parentElement.children)
          const idx = cards.indexOf(el)
          // Left card (01, 03) triggers first; right card / 3D phone (02, 04) triggers ~110px deeper on scroll
          if (idx % 2 === 1) {
            return Math.min(225, Math.round(vh * 0.26))
          }
        }
        return Math.min(115, Math.round(vh * 0.135))
      }

      if (el.matches('.journal-dossier-sheet')) {
        return Math.min(180, Math.round(vh * 0.21))
      }

      if (el.matches('.contact-ledger-strip')) {
        return Math.min(96, Math.round(vh * 0.115))
      }

      return 12
    }

    const canRevealAtRect = (el: HTMLElement, rect: DOMRect, vh: number): boolean => {
      const bottomInset = getRequiredBottomInset(el, vh)
      return rect.top < vh - bottomInset && rect.bottom > 12
    }

    const scheduleCascadeDelay = (el: HTMLElement, now: number) => {
      const parent = el.parentElement
      if (!parent) return
      const prevNext = cascadeNextAt.get(parent) ?? 0
      const startAt = Math.max(now, prevNext)
      const delayMs = Math.round(startAt - now)
      el.style.setProperty('--reveal-delay', `${delayMs}ms`)
      cascadeNextAt.set(parent, startAt + SLOT_CASCADE_STEP_MS)
    }

    const resetElementState = (el: HTMLElement, state: 'above' | 'below') => {
      if (el.dataset.revealState === state) return
      el.dataset.revealState = state
      if (el.matches(SLOT_CASCADE_SELECTOR)) {
        el.style.setProperty('--reveal-delay', '0ms')
      }
    }

    const revealElement = (el: HTMLElement, now: number) => {
      if (el.dataset.revealState === 'visible') return
      if (el.matches(SLOT_CASCADE_SELECTOR)) {
        scheduleCascadeDelay(el, now)
      }
      if (el.matches(HORIZONTAL_SLOT_SELECTOR)) {
        // Ensure staged off-right pose is committed before starting CSS transition
        void el.offsetWidth
      }
      el.dataset.revealState = 'visible'
    }

    // 1. Enter observer: crisp trigger respecting per-card progressive scroll thresholds
    const enterObserver = new IntersectionObserver(
      (entries) => {
        const vh = window.innerHeight || 800
        const intersecting = entries
          .filter(
            (entry) =>
              entry.isIntersecting &&
              canRevealAtRect(entry.target as HTMLElement, entry.boundingClientRect, vh),
          )
          .map((entry) => entry.target as HTMLElement)

        if (intersecting.length === 0) return

        // Preserve strict DOM order (01 -> 02 -> 03 -> 04) when multiple cards enter in the same tick
        intersecting.sort((a, b) => {
          if (a === b) return 0
          return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
        })

        const now = performance.now()
        for (let i = 0; i < intersecting.length; i += 1) {
          revealElement(intersecting[i], now)
        }
      },
      {
        threshold: 0.01,
        rootMargin: '0px 0px -12px 0px',
      },
    )

    // 2A. Standard hysteresis exit observer for vertical-translate elements (>= 26px outside viewport)
    const exitObserver = new IntersectionObserver(
      (entries) => {
        for (let i = 0; i < entries.length; i += 1) {
          const entry = entries[i]
          if (!entry.isIntersecting) {
            const el = entry.target as HTMLElement
            resetElementState(el, entry.boundingClientRect.top < 0 ? 'above' : 'below')
          }
        }
      },
      {
        threshold: 0,
        rootMargin: '26px 0px 26px 0px',
      },
    )

    // 2B. Zero-margin exit observer for horizontal-slotting rows/cards (no vertical translate jitter,
    //     so scrolling even 1px offscreen immediately Rearms the 1 -> 2 -> 3 slotting animation!)
    const slotExitObserver = new IntersectionObserver(
      (entries) => {
        for (let i = 0; i < entries.length; i += 1) {
          const entry = entries[i]
          if (!entry.isIntersecting) {
            const el = entry.target as HTMLElement
            resetElementState(el, entry.boundingClientRect.top < 0 ? 'above' : 'below')
          }
        }
      },
      {
        threshold: 0,
        rootMargin: '0px 0px 0px 0px',
      },
    )

    const computeStaggerDelay = (el: HTMLElement): number => {
      if (el.dataset.revealDelay) return Number(el.dataset.revealDelay) || 0
      const parent = el.parentElement
      if (!parent) return 0
      // Stagger direct reveal siblings inside grids, stacks, and lists
      const siblings = Array.from(parent.children).filter((child) =>
        child.hasAttribute('data-reveal'),
      )
      if (siblings.length <= 1) {
        if (el.classList.contains('journal-side-card')) return 80
        return 0
      }
      const idx = siblings.indexOf(el)
      if (idx <= 0) return 0
      // Gentle rhythmic cascade capped at 260ms so large lists never feel sluggish
      return Math.min(idx * 65, 260)
    }

    const registerElement = (el: HTMLElement, vh: number) => {
      if (tracked.has(el)) return
      if (el.closest(EXCLUDED_SEQUENCE_ROOTS)) return
      tracked.add(el)
      trackedList.push(el)

      if (!el.hasAttribute('data-reveal')) {
        el.setAttribute('data-reveal', '')
      }

      const delayMs = computeStaggerDelay(el)
      if (delayMs > 0) {
        el.style.setProperty('--reveal-delay', `${delayMs}ms`)
      }

      const rect = el.getBoundingClientRect()
      if (canRevealAtRect(el, rect, vh)) {
        if (el.matches(SLOT_CASCADE_SELECTOR)) {
          scheduleCascadeDelay(el, performance.now())
        }
        el.dataset.revealState = 'visible'
      } else if (rect.bottom <= 0) {
        el.dataset.revealState = 'above'
      } else {
        el.dataset.revealState = 'below'
      }

      enterObserver.observe(el)
      if (el.matches(HORIZONTAL_SLOT_SELECTOR)) {
        slotExitObserver.observe(el)
      } else {
        exitObserver.observe(el)
      }
    }

    // Deterministic rAF scroll/layout sync in strict forward DOM order (01 -> 02 -> 03 -> 04)
    let syncRaf = 0
    const syncViewportStates = () => {
      syncRaf = 0
      const vh = window.innerHeight || 800
      const now = performance.now()

      for (let i = trackedList.length - 1; i >= 0; i -= 1) {
        if (!trackedList[i].isConnected) {
          trackedList.splice(i, 1)
        }
      }

      for (let i = 0; i < trackedList.length; i += 1) {
        const el = trackedList[i]
        const rect = el.getBoundingClientRect()
        const isHorizontalSlot = el.matches(HORIZONTAL_SLOT_SELECTOR)
        const outPad = isHorizontalSlot ? 2 : 26

        if (rect.top >= vh + outPad) {
          resetElementState(el, 'below')
        } else if (rect.bottom <= -outPad) {
          resetElementState(el, 'above')
        } else if (canRevealAtRect(el, rect, vh)) {
          if (el.dataset.revealState !== 'visible') {
            revealElement(el, now)
          }
        }
      }
    }

    const requestSync = () => {
      if (syncRaf !== 0) return
      syncRaf = window.requestAnimationFrame(syncViewportStates)
    }

    const scan = () => {
      const vh = window.innerHeight || 800

      // Unwrap slab containers whose individual cards we animate directly
      document.querySelectorAll<HTMLElement>(GROUP_PARENT_SLABS).forEach((slab) => {
        if (slab.hasAttribute('data-reveal')) {
          slab.removeAttribute('data-reveal')
          delete slab.dataset.revealState
        }
      })

      // Auto-tag granular cards, accordion items, and hero copy
      document.querySelectorAll<HTMLElement>(AUTO_REVEAL_ITEMS).forEach((item) => {
        if (!item.closest(EXCLUDED_SEQUENCE_ROOTS) && !item.hasAttribute('data-reveal')) {
          item.setAttribute('data-reveal', '')
        }
      })

      document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
        registerElement(el, vh)
      })
    }

    scan()
    const settleTimer1 = window.setTimeout(requestSync, 180)
    const settleTimer2 = window.setTimeout(requestSync, 500)
    window.addEventListener('scroll', requestSync, { passive: true })
    window.addEventListener('resize', requestSync, { passive: true })

    const mo = new MutationObserver(() => {
      scan()
      requestSync()
    })
    mo.observe(document.body, { childList: true, subtree: true })

    return () => {
      if (syncRaf !== 0) window.cancelAnimationFrame(syncRaf)
      window.clearTimeout(settleTimer1)
      window.clearTimeout(settleTimer2)
      window.removeEventListener('scroll', requestSync)
      window.removeEventListener('resize', requestSync)
      mo.disconnect()
      enterObserver.disconnect()
      exitObserver.disconnect()
      slotExitObserver.disconnect()
    }
  }, [pathname])
}
