import { useEffect } from 'react'

type ArrowDir = 'right' | 'upright' | 'down' | 'up' | 'left'
type ArrowSide = 'right' | 'left'

const TARGET_BUTTON_SELECTOR = [
  '.button',
  '.header-cta-capsule',
  '.bento-header-link',
  '.contact-mini-btn--accent',
  '.contact-fullbrief-open-btn',
  '.contact-format-select-btn',
  '.footer-top-btn',
  '.work-arch-live-link',
  '.work-arch-article-link',
  '.journal-card-action-btn',
  '.about-world-intro-actions button',
  '.about-world-intro-actions a',
  '.about-world-read-btn',
  '.about-world-next',
  '.mobile-world-next',
  '.mobile-stack-scene-controls > button',
  '.mobile-process-controls > button',
  '.mobile-case-controls > button',
].join(', ')

const ARROW_SVG_SELECTOR = [
  'svg.lucide-arrow-right',
  'svg.lucide-arrow-up-right',
  'svg.lucide-arrow-down',
  'svg.lucide-arrow-up',
  'svg.lucide-arrow-left',
  'svg.lucide-download',
  'svg.lucide-maximize-2',
  'svg.lucide-copy',
  'svg.lucide-check',
].join(', ')

function detectArrowDir(svg: SVGElement): ArrowDir {
  const cls = svg.getAttribute('class') || ''
  if (cls.includes('lucide-arrow-up-right') || cls.includes('lucide-maximize-2')) return 'upright'
  if (cls.includes('lucide-arrow-down') || cls.includes('lucide-download')) return 'down'
  if (cls.includes('lucide-arrow-up') || cls.includes('lucide-copy') || cls.includes('lucide-check')) return 'up'
  if (cls.includes('lucide-arrow-left')) return 'left'
  return 'right'
}

function findOriginalArrowSvg(btn: HTMLElement): SVGElement | null {
  const svgs = btn.querySelectorAll<SVGElement>(ARROW_SVG_SELECTOR)
  for (let i = 0; i < svgs.length; i += 1) {
    const candidate = svgs[i]
    if (!candidate.closest('[data-af-ui]')) {
      return candidate
    }
  }
  return null
}

function detectArrowSide(btn: HTMLElement, arrowHost: Element, dir: ArrowDir): ArrowSide {
  if (dir !== 'left') return 'right'
  // Check if arrow appears before the first non-empty text content
  const nodes = Array.from(btn.childNodes)
  for (let i = 0; i < nodes.length; i += 1) {
    const n = nodes[i]
    if (n === arrowHost || (n instanceof Element && n.contains(arrowHost))) {
      return 'left'
    }
    if (n instanceof Element && n.hasAttribute('data-af-ui')) continue
    if ((n.textContent || '').trim().length > 0) {
      return 'right'
    }
  }
  return 'left'
}

function syncArrowButton(btn: HTMLElement) {
  const arrowSvg = findOriginalArrowSvg(btn)
  if (!arrowSvg) return

  const dir = detectArrowDir(arrowSvg)
  // For `.footer-top-btn > i > svg`, hide the wrapper `<i>` so it doesn't reserve extra flex width
  const arrowHost =
    arrowSvg.parentElement &&
    arrowSvg.parentElement !== btn &&
    arrowSvg.parentElement.tagName === 'I'
      ? arrowSvg.parentElement
      : arrowSvg

  const side = detectArrowSide(btn, arrowHost, dir)

  // Collect label fragment HTML / text signature (excluding arrowHost and our injected [data-af-ui])
  const contentClones: Node[] = []
  let labelSig = ''
  const childNodes = btn.childNodes
  for (let i = 0; i < childNodes.length; i += 1) {
    const node = childNodes[i]
    if (node === arrowHost) continue
    if (node instanceof Element && node.hasAttribute('data-af-ui')) continue
    if (node.nodeType === Node.TEXT_NODE) {
      const txt = node.textContent || ''
      if (!txt.trim()) continue
      labelSig += `T:${txt}|`
      const span = document.createElement('span')
      span.className = 'af-text-frag'
      span.textContent = txt.trim()
      contentClones.push(span)
    } else if (node instanceof Element) {
      labelSig += `E:${node.outerHTML}|`
      const cloned = node.cloneNode(true) as HTMLElement
      cloned.removeAttribute('id')
      contentClones.push(cloned)
    }
  }

  const iconCls = arrowSvg.getAttribute('class') || ''
  const nextSig = `${dir}::${side}::${iconCls}::${labelSig}`
  if (btn.dataset.afSig === nextSig && btn.querySelector(':scope > [data-af-ui="true"]')) {
    return
  }

  // Mark original arrow host so CSS collapses its flex footprint cleanly without detaching from React Fiber
  if (!arrowHost.hasAttribute('data-af-orig-arrow')) {
    arrowHost.setAttribute('data-af-orig-arrow', 'true')
  }

  btn.classList.add('af-btn')
  btn.dataset.afDir = dir
  btn.dataset.afSide = side
  btn.dataset.afSig = nextSig

  let uiRoot = btn.querySelector<HTMLSpanElement>(':scope > [data-af-ui="true"]')
  if (!uiRoot) {
    uiRoot = document.createElement('span')
    uiRoot.className = 'af-ui'
    uiRoot.setAttribute('data-af-ui', 'true')
    uiRoot.setAttribute('aria-hidden', 'true')
    btn.appendChild(uiRoot)
  } else if (btn.lastElementChild !== uiRoot) {
    btn.appendChild(uiRoot)
  }

  // Build 3 synchronized layers: expanding pill fill + clipped color-wipe label + dual-arrow circle
  const fillEl = document.createElement('span')
  fillEl.className = 'af-fill'

  const clipLabelEl = document.createElement('span')
  clipLabelEl.className = 'af-clip-label'
  for (let i = 0; i < contentClones.length; i += 1) {
    clipLabelEl.appendChild(contentClones[i])
  }

  const circleEl = document.createElement('span')
  circleEl.className = 'af-circle'

  const makeCleanArrowClone = (roleClass: string) => {
    const clone = arrowSvg.cloneNode(true) as SVGElement
    clone.removeAttribute('data-af-orig-arrow')
    clone.setAttribute('aria-hidden', 'true')
    clone.setAttribute('class', `af-svg ${roleClass}`)
    return clone
  }

  circleEl.appendChild(makeCleanArrowClone('af-svg-out'))
  circleEl.appendChild(makeCleanArrowClone('af-svg-in'))

  uiRoot.replaceChildren(fillEl, clipLabelEl, circleEl)
}

export function useArrowFillButtons() {
  useEffect(() => {
    let scheduled = false

    const scanAll = () => {
      scheduled = false
      const candidates = document.querySelectorAll<HTMLElement>(TARGET_BUTTON_SELECTOR)
      for (let i = 0; i < candidates.length; i += 1) {
        syncArrowButton(candidates[i])
      }
    }

    const scheduleScan = () => {
      if (scheduled) return
      scheduled = true
      window.requestAnimationFrame(scanAll)
    }

    scanAll()

    const observer = new MutationObserver((mutations) => {
      for (let i = 0; i < mutations.length; i += 1) {
        const m = mutations[i]
        if (m.target instanceof Element && m.target.closest('[data-af-ui="true"]')) {
          continue
        }
        scheduleScan()
        break
      }
    })

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    })

    return () => {
      observer.disconnect()
    }
  }, [])
}
