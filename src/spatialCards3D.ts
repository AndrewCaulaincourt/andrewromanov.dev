import { useEffect, type RefObject } from 'react'

type GlowCardState = {
  el: HTMLElement
  pointerActive: boolean
  targetX: number
  targetY: number
  targetProx: number
  curX: number
  curY: number
  curProx: number
}

const PSEUDO_GLOW_CARD_SELECTOR = [
  '.header-brand-pill',
  '.header-nav-capsule',
  '.header-lang-capsule',
  '.header-cta-shell',
  '.header-burger-btn',
  '.contact-ledger-cell',
  '.contact-dossier-sheet',
  '.contact-composer-sheet',
  '.contact-format-sheet',
  '.brief-modal-section',
  '.about-product-card',
  '.about-world-stage-card',
  '.journal-search-console',
  '.journal-search-empty',
  '.journal-dossier-sheet',
  '.article-showcase-sheet',
  '.article-mobile-toc',
  '.article-spec-card',
  '.article-finale-sheet',
  '.article-prevnext-card',
  '.article-next-sheet',
  '.work-flagship-sheet',
  '.work-story-sheet',
  '.work-case-dock-sheet',
  '.work-dossier-sheet',
  '.work-arch-workbench',
  '.mobile-world-product-copy',
].join(', ')

const DIRECT_VECTOR_CARD_SELECTOR = [
  '.wf-window-card',
  '.bento-card',
  '.mob-product-card',
  '.mob-stack-dock',
  '.sys-workbench:not(.work-arch-workbench)',
  '.journal-lead-card',
  '.journal-side-card',
  '.home-faq-aside',
  '.about-story-drawer',
].join(', ')

const GLOW_CARD_SELECTOR = `${PSEUDO_GLOW_CARD_SELECTOR}, ${DIRECT_VECTOR_CARD_SELECTOR}`

const OUTER_SENSITIVITY_PX = 128

let activeGlowInstances = 0
let rescanGlobalCards: (() => void) | null = null

export function useSpatial3DCards(_containerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches
    if (isCoarsePointer) return

    activeGlowInstances += 1
    if (activeGlowInstances > 1) {
      rescanGlobalCards?.()
      return () => {
        activeGlowInstances = Math.max(0, activeGlowInstances - 1)
      }
    }

    const states = new Map<HTMLElement, GlowCardState>()
    let rafId = 0
    let lastClientX = -9999
    let lastClientY = -9999
    let pointerInWindow = false

    const ensureLoop = () => {
      if (rafId !== 0) return
      rafId = window.requestAnimationFrame(tick)
    }

    const syncCards = () => {
      const found = document.querySelectorAll<HTMLElement>(GLOW_CARD_SELECTOR)
      found.forEach((el) => {
        if (el.matches(PSEUDO_GLOW_CARD_SELECTOR) && !el.classList.contains('rb-border-glow')) {
          el.classList.add('rb-border-glow')
        }

        const legacyRim = el.querySelector(':scope > .rb-glow-rim')
        if (legacyRim) {
          legacyRim.remove()
        }

        if (states.has(el)) return

        states.set(el, {
          el,
          pointerActive: false,
          targetX: -999,
          targetY: -999,
          targetProx: 0,
          curX: -999,
          curY: -999,
          curProx: 0,
        })
      })

      // Prune detached elements (e.g. closed modal)
      states.forEach((_, el) => {
        if (!el.isConnected) states.delete(el)
      })
    }

    const recomputeTargets = () => {
      const vh = window.innerHeight
      const vw = window.innerWidth

      states.forEach((st) => {
        if (!pointerInWindow) {
          st.targetProx = 0
          return
        }

        // Skip merged-out header capsules while header is collapsed into the left button
        if (
          st.el.closest('.site-header.is-collapsed') &&
          !st.el.classList.contains('header-brand-pill')
        ) {
          st.targetProx = 0
          return
        }

        // Skip hidden / non-current 3D drum slots & inactive 3D chapters
        const drumSlot = st.el.closest('.wf-drum-slot')
        if (drumSlot && !drumSlot.classList.contains('is-current')) {
          st.targetProx = 0
          return
        }
        const stageChapter = st.el.closest('.about-world-chapter--stage')
        if (stageChapter && !stageChapter.classList.contains('is-active')) {
          st.targetProx = 0
          return
        }
        const mobileChapter = st.el.closest('.mobile-world-chapter')
        if (mobileChapter && !mobileChapter.classList.contains('is-active')) {
          st.targetProx = 0
          return
        }

        const rect = st.el.getBoundingClientRect()
        if (
          rect.width <= 0 ||
          rect.height <= 0 ||
          rect.bottom < -OUTER_SENSITIVITY_PX ||
          rect.top > vh + OUTER_SENSITIVITY_PX ||
          rect.right < -OUTER_SENSITIVITY_PX ||
          rect.left > vw + OUTER_SENSITIVITY_PX
        ) {
          st.targetProx = 0
          return
        }

        const px = lastClientX - rect.left
        const py = lastClientY - rect.top

        const isInside = px >= 0 && px <= rect.width && py >= 0 && py <= rect.height
        let prox = 0

        if (isInside) {
          const distToNearestEdge = Math.min(px, rect.width - px, py, rect.height - py)
          const innerSpan = Math.min(170, Math.min(rect.width, rect.height) * 0.56)
          const edgeRatio = Math.max(0, 1 - distToNearestEdge / Math.max(1, innerSpan))
          prox = 0.14 + 0.86 * Math.pow(edgeRatio, 1.42)
        } else {
          const cx = Math.max(0, Math.min(rect.width, px))
          const cy = Math.max(0, Math.min(rect.height, py))
          const distOut = Math.hypot(px - cx, py - cy)
          if (distOut < OUTER_SENSITIVITY_PX) {
            prox = Math.pow(1 - distOut / OUTER_SENSITIVITY_PX, 1.55)
          }
        }

        st.targetX = px
        st.targetY = py
        if (!st.pointerActive && prox > 0) {
          st.curX = px
          st.curY = py
          st.pointerActive = true
        }
        st.targetProx = prox
      })
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      lastClientX = e.clientX
      lastClientY = e.clientY
      pointerInWindow = true
      recomputeTargets()
      ensureLoop()
    }

    const onScrollOrResize = () => {
      if (!pointerInWindow) return
      recomputeTargets()
      ensureLoop()
    }

    const onLeaveWindow = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        pointerInWindow = false
        recomputeTargets()
        ensureLoop()
      }
    }

    const onBlur = () => {
      pointerInWindow = false
      recomputeTargets()
      ensureLoop()
    }

    const tick = () => {
      rafId = 0
      let anyAnimating = false

      states.forEach((st) => {
        const posEase = 0.28
        const proxEase = st.targetProx > st.curProx ? 0.22 : 0.14

        st.curX += (st.targetX - st.curX) * posEase
        st.curY += (st.targetY - st.curY) * posEase
        st.curProx += (st.targetProx - st.curProx) * proxEase

        const diff =
          Math.abs(st.targetProx - st.curProx) +
          (st.curProx > 0.01
            ? (Math.abs(st.targetX - st.curX) + Math.abs(st.targetY - st.curY)) * 0.004
            : 0)

        if (diff > 0.003 || st.curProx > 0.004) {
          if (diff > 0.003) anyAnimating = true
          st.el.style.setProperty('--bg-x', `${st.curX.toFixed(1)}px`)
          st.el.style.setProperty('--bg-y', `${st.curY.toFixed(1)}px`)
          st.el.style.setProperty('--bg-prox', st.curProx.toFixed(3))
        } else if (st.pointerActive) {
          st.pointerActive = false
          st.curProx = 0
          st.el.style.setProperty('--bg-prox', '0')
        }
      })

      if (anyAnimating) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    syncCards()
    rescanGlobalCards = syncCards

    const mo = new MutationObserver((mutations) => {
      for (let i = 0; i < mutations.length; i += 1) {
        const m = mutations[i]
        if (m.type === 'childList') {
          syncCards()
    rescanGlobalCards = syncCards
          return
        }
        if (
          m.type === 'attributes' &&
          m.target instanceof HTMLElement &&
          !states.has(m.target) &&
          m.target.matches(GLOW_CARD_SELECTOR)
        ) {
          syncCards()
    rescanGlobalCards = syncCards
          return
        }
      }
    })
    mo.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class'],
    })

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('scroll', onScrollOrResize, { passive: true })
    window.addEventListener('resize', onScrollOrResize, { passive: true })
    window.addEventListener('mouseout', onLeaveWindow, { passive: true })
    window.addEventListener('blur', onBlur, { passive: true })

    return () => {
      activeGlowInstances = Math.max(0, activeGlowInstances - 1)
      rescanGlobalCards = null
      if (rafId !== 0) window.cancelAnimationFrame(rafId)
      mo.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('scroll', onScrollOrResize)
      window.removeEventListener('resize', onScrollOrResize)
      window.removeEventListener('mouseout', onLeaveWindow)
      window.removeEventListener('blur', onBlur)
    }
  }, [])
}
