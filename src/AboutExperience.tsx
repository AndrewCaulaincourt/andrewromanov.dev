import {
  type CSSProperties,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react'
import { dictionary, type Locale } from './content'
import AboutMorphWorld from './AboutMorphWorld'
import { getLenis, smoothScrollTo, useBidirectionalReveal } from './smoothMotion'

type AboutExperienceProps = {
  locale: Locale
  onNavigate: (to: string) => void
  horizonRef?: RefObject<HTMLElement | null>
  children?: ReactNode
}

const stageAccents = ['#ff7a45', '#68a8ff', '#4ddba8', '#ff6a35'] as const

function smoothRange(e0: number, e1: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - e0) / Math.max(0.0001, e1 - e0)))
  return t * t * (3 - 2 * t)
}

export default function AboutExperience({
  locale,
  onNavigate,
  horizonRef,
  children,
}: AboutExperienceProps) {
  const about = dictionary[locale].about
  const sceneCopy = about.scene
  const timeline = about.timeline
  const mobileHeroCopy = (
    {
      ru: {
        kicker: 'Web & Mobile разработка полного цикла',
        intro:
          'Проектирую и разрабатываю цифровые продукты полного цикла: от архитектуры смыслов и дизайн-системы до чистого кода на React, Flutter и Go.',
      },
      en: {
        kicker: 'Full-cycle Web & Mobile engineering',
        intro:
          'I design and engineer full-cycle digital products, from content architecture and visual systems to clean code in React, Flutter, and Go.',
      },
      de: {
        kicker: 'Full-Cycle Web & Mobile Engineering',
        intro:
          'Ich konzipiere und entwickle digitale Produkte im Full-Cycle: von Inhaltsarchitektur und Design-System bis zu sauberem Code in React, Flutter und Go.',
      },
      zh: {
        kicker: '全周期 Web 与移动端研发',
        intro:
          '独立负责数字产品的全周期设计与工程研发：从内容架构、设计系统到 React、Flutter 与 Go 生产级代码。',
      },
    } satisfies Record<Locale, { kicker: string; intro: string }>
  )[locale]
  const unifiedStageRef = useRef<HTMLDivElement>(null)
  const sequenceRef = useRef<HTMLElement>(null)
  useBidirectionalReveal()
  const introSectionRef = useRef<HTMLElement>(null)
  const introKickerRef = useRef<HTMLDivElement>(null)
  const introLineRefs = useRef<Array<HTMLSpanElement | null>>([])
  const introLeadRef = useRef<HTMLParagraphElement>(null)
  const introTileRefs = useRef<Array<HTMLButtonElement | null>>([])
  const introActionsRef = useRef<HTMLDivElement>(null)
  const stageSlotRefs = useRef<Array<HTMLElement | null>>([])

  const [activeStage, setActiveStage] = useState(0)
  const [storyStage, setStoryStage] = useState<number | null>(null)
  const [isSceneVisible, setIsSceneVisible] = useState(false)
  const storyBodyRef = useRef<HTMLDivElement>(null)
  const activeStageRef = useRef(activeStage)
  activeStageRef.current = activeStage

  const handleStageChange = useCallback((stage: number) => {
    setActiveStage(stage)
    if (stage === 0) {
      setStoryStage(null)
    }
  }, [])

  useEffect(() => {
    if (storyStage === null) return
    storyBodyRef.current?.scrollTo({ top: 0 })
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setStoryStage(null)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [storyStage])

  // Continuous 60fps 3D helical-orbital card switching synced to scroll & stage buttons
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const initialTarget = activeStageRef.current === 0 ? -1.18 : activeStageRef.current - 1
    const initialIntroMix = activeStageRef.current === 0 ? 0 : 1

    const deckState = {
      curPos: initialTarget,
      targetPos: initialTarget,
      curIntroMix: initialIntroMix,
      targetIntroMix: initialIntroMix,
      scrollNudge: 0,
      velocity: 0,
      rafId: 0,
      lastTs: performance.now(),
    }

    const applyIntroTransforms = (m: number) => {
      const sec = introSectionRef.current
      if (!sec) return

      if (reducedMotion) {
        const isHero = activeStageRef.current === 0
        sec.style.visibility = isHero ? 'visible' : 'hidden'
        sec.style.opacity = isHero ? '1' : '0'
        sec.style.pointerEvents = isHero ? '' : 'none'
        return
      }

      if (m <= 0.0015) {
        sec.style.visibility = 'visible'
        sec.style.opacity = '1'
        sec.style.pointerEvents = ''

        if (introKickerRef.current) {
          introKickerRef.current.style.transform = 'none'
          introKickerRef.current.style.opacity = '1'
        }
        for (let i = 0; i < introLineRefs.current.length; i += 1) {
          const lineEl = introLineRefs.current[i]
          if (!lineEl) continue
          lineEl.style.transform = 'none'
          lineEl.style.opacity = '1'
        }
        if (introLeadRef.current) {
          introLeadRef.current.style.transform = 'none'
          introLeadRef.current.style.opacity = '1'
        }
        for (let q = 0; q < introTileRefs.current.length; q += 1) {
          const tileEl = introTileRefs.current[q]
          if (!tileEl) continue
          tileEl.style.transform = 'none'
          tileEl.style.opacity = '1'
          tileEl.style.setProperty('--tile-launch', '0')
        }
        if (introActionsRef.current) {
          introActionsRef.current.style.transform = 'none'
          introActionsRef.current.style.opacity = '1'
          introActionsRef.current.style.pointerEvents = 'auto'
        }
        return
      }

      if (m >= 0.996) {
        sec.style.visibility = 'hidden'
        sec.style.opacity = '0'
        sec.style.pointerEvents = 'none'
        return
      }

      const isCompact = window.innerWidth <= 650
      sec.style.visibility = 'visible'
      sec.style.opacity = '1'
      sec.style.pointerEvents = m < 0.34 ? '' : 'none'

      // 1. Kicker pill leads upward 3D peel
      if (introKickerRef.current) {
        const tK = smoothRange(0.0, 0.52, m)
        introKickerRef.current.style.transform = isCompact
          ? `translate3d(0, ${(-tK * 26).toFixed(1)}px, ${(-tK * 60).toFixed(1)}px) rotateX(${(tK * 22).toFixed(2)}deg)`
          : `translate3d(${(-tK * 14).toFixed(1)}px, ${(-tK * 38).toFixed(1)}px, ${(-tK * 95).toFixed(1)}px) rotateX(${(tK * 26).toFixed(2)}deg)`
        introKickerRef.current.style.opacity = Math.max(0, 1 - tK).toFixed(3)
      }

      // 2. Monumental 3-line H1 cascades upward & tilts into 3D space line-by-line
      for (let i = 0; i < introLineRefs.current.length; i += 1) {
        const lineEl = introLineRefs.current[i]
        if (!lineEl) continue
        const tL = smoothRange(i * 0.075, 0.66 + i * 0.11, m)
        const dx = isCompact ? -tL * (10 + i * 6) : -tL * (22 + i * 14)
        const dy = isCompact ? -tL * (30 + i * 12) : -tL * (48 + i * 18)
        const dz = isCompact ? -tL * (80 + i * 24) : -tL * (135 + i * 40)
        const rx = tL * (isCompact ? 28 : 36)
        const ry = isCompact ? 0 : -tL * 11
        const sc = 1 - tL * 0.065
        lineEl.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, ${dz.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${sc.toFixed(3)})`
        lineEl.style.opacity = Math.pow(Math.max(0, 1 - tL), 1.25).toFixed(3)
      }

      // 3. Lead paragraph recedes smoothly into depth
      if (introLeadRef.current) {
        const tP = smoothRange(0.08, 0.68, m)
        introLeadRef.current.style.transform = isCompact
          ? `translate3d(0, ${(-tP * 14).toFixed(1)}px, ${(-tP * 75).toFixed(1)}px) rotateX(${(tP * 14).toFixed(2)}deg)`
          : `translate3d(${(-tP * 20).toFixed(1)}px, ${(-tP * 18).toFixed(1)}px, ${(-tP * 115).toFixed(1)}px) rotateX(${(tP * 18).toFixed(2)}deg)`
        introLeadRef.current.style.opacity = Math.pow(Math.max(0, 1 - tP), 1.3).toFixed(3)
      }

      // 4. Quick-stage 01..04 capsules execute a sequential 3D domino launch
      for (let q = 0; q < introTileRefs.current.length; q += 1) {
        const tileEl = introTileRefs.current[q]
        if (!tileEl) continue
        const tQ = smoothRange(0.06 + q * 0.06, 0.58 + q * 0.075, m)
        const fanX = isCompact ? 0 : tQ * (q - 1.5) * 10
        const dy = tQ * (isCompact ? 20 : 28)
        const dz = -tQ * (isCompact ? 75 : 110)
        const rx = -tQ * (isCompact ? 30 : 42)
        const sc = 1 - tQ * 0.08
        const flash = Math.sin(tQ * Math.PI)
        tileEl.style.transform = `translate3d(${fanX.toFixed(1)}px, ${dy.toFixed(1)}px, ${dz.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) scale(${sc.toFixed(3)})`
        tileEl.style.opacity = Math.pow(Math.max(0, 1 - tQ), 1.25).toFixed(3)
        tileEl.style.setProperty('--tile-launch', flash.toFixed(3))
        tileEl.style.pointerEvents = m < 0.32 ? 'auto' : 'none'
      }

      // 5. CTA row parts downward into Z-space, opening the 3D aperture for Stage Card 01
      if (introActionsRef.current) {
        const tA = smoothRange(0.10, 0.66, m)
        introActionsRef.current.style.transform = `translate3d(0, ${(tA * (isCompact ? 26 : 38)).toFixed(1)}px, ${(-tA * (isCompact ? 65 : 95)).toFixed(1)}px) rotateX(${(-tA * 22).toFixed(2)}deg) scale(${(1 - tA * 0.06).toFixed(3)})`
        introActionsRef.current.style.opacity = Math.pow(Math.max(0, 1 - tA), 1.3).toFixed(3)
        introActionsRef.current.style.pointerEvents = m < 0.32 ? 'auto' : 'none'
      }
    }

    const applyStageTransforms = (pos: number, vel: number) => {
      const isCompact = window.innerWidth <= 650

      for (let i = 0; i < 4; i += 1) {
        const el = stageSlotRefs.current[i]
        if (!el) continue

        const delta = pos - i // 0 = active card, +1 = outgoing upper card, -1 = incoming lower card
        const absD = Math.abs(delta)

        if (reducedMotion) {
          const isCur = activeStageRef.current === i + 1
          el.style.visibility = isCur ? 'visible' : 'hidden'
          el.style.opacity = isCur ? '1' : '0'
          el.style.transform = 'none'
          el.style.pointerEvents = isCur ? 'auto' : 'none'
          el.style.setProperty('--stage-motion', '0')
          el.style.setProperty('--stage-glint', '50%')
          continue
        }

        if (absD > 1.26) {
          el.style.visibility = 'hidden'
          el.style.opacity = '0'
          el.style.pointerEvents = 'none'
          el.style.setProperty('--stage-motion', '0')
          continue
        }

        el.style.visibility = 'visible'

        if (absD < 0.0025 && Math.abs(vel) < 0.02) {
          // Exact 0.00deg orthogonal rasterization when settled -> 100% crisp subpixel text & borders
          el.style.transform = 'none'
          el.style.opacity = '1'
          el.style.pointerEvents = 'auto'
          el.style.zIndex = '4'
          el.style.setProperty('--stage-motion', '0')
          el.style.setProperty('--stage-glint', '50%')
          continue
        }

        const R = isCompact ? 260 : 410
        const pitchDeg = delta * (isCompact ? 46 : 58)
        const yawDeg = isCompact ? 0 : delta * -16
        const rollDeg = isCompact ? 0 : delta * -2.6
        const shiftX = isCompact ? 0 : -Math.pow(absD, 1.12) * 30
        const scale = Math.max(0.86, 1 - absD * (isCompact ? 0.065 : 0.085))

        el.style.transform = isCompact
          ? `translate3d(0, 0, -${R}px) rotateX(${pitchDeg.toFixed(2)}deg) translate3d(0, 0, ${R}px) scale(${scale.toFixed(3)})`
          : `translate3d(${shiftX.toFixed(1)}px, 0, -${R}px) rotateX(${pitchDeg.toFixed(2)}deg) rotateY(${yawDeg.toFixed(2)}deg) rotateZ(${rollDeg.toFixed(2)}deg) translate3d(0, 0, ${R}px) scale(${scale.toFixed(3)})`

        const alpha = Math.pow(Math.max(0, 1 - absD / 1.12), 1.35)
        const motionGlow =
          Math.min(1, absD * 1.45 + Math.min(1, Math.abs(vel) * 0.28)) *
          Math.max(0, 1 - absD * 0.82)
        const glintPct = Math.max(0, Math.min(100, 50 + delta * 62))

        el.style.opacity = alpha.toFixed(3)
        el.style.pointerEvents = absD < 0.36 ? 'auto' : 'none'
        el.style.zIndex = absD < 0.5 ? '3' : '1'
        el.style.setProperty('--stage-motion', motionGlow.toFixed(3))
        el.style.setProperty('--stage-glint', `${glintPct.toFixed(1)}%`)
      }
    }

    const tick = (now: number) => {
      deckState.rafId = 0
      const dt = Math.min(0.25, Math.max(0.001, (now - deckState.lastTs) * 0.001))
      deckState.lastTs = now

      deckState.scrollNudge *= Math.exp(-8.8 * dt)
      if (Math.abs(deckState.scrollNudge) < 0.001) deckState.scrollNudge = 0

      const goal = deckState.targetPos + deckState.scrollNudge
      const prevPos = deckState.curPos
      const ease = 1 - Math.exp(-9.8 * dt)
      const introEase = 1 - Math.exp(-12.5 * dt)
      deckState.curPos += (goal - deckState.curPos) * ease
      deckState.curIntroMix += (deckState.targetIntroMix - deckState.curIntroMix) * introEase
      deckState.velocity = (deckState.curPos - prevPos) / dt

      const deckSettled = Math.abs(goal - deckState.curPos) < 0.0014 && deckState.scrollNudge === 0
      const introSettled = Math.abs(deckState.targetIntroMix - deckState.curIntroMix) < 0.0012

      if (deckSettled && introSettled) {
        deckState.curPos = deckState.targetPos
        deckState.curIntroMix = deckState.targetIntroMix
        deckState.velocity = 0
        applyIntroTransforms(deckState.curIntroMix)
        applyStageTransforms(deckState.curPos, 0)
        return
      }

      applyIntroTransforms(deckState.curIntroMix)
      applyStageTransforms(deckState.curPos, deckState.velocity)
      deckState.rafId = window.requestAnimationFrame(tick)
    }

    const ensureLoop = () => {
      if (reducedMotion) {
        applyIntroTransforms(deckState.targetIntroMix)
        applyStageTransforms(deckState.targetPos, 0)
        return
      }
      if (deckState.rafId !== 0) return
      deckState.lastTs = performance.now()
      deckState.rafId = window.requestAnimationFrame(tick)
    }

    const syncFromScroll = () => {
      const seq = sequenceRef.current
      if (!seq) return
      const bounds = seq.getBoundingClientRect()
      if (bounds.bottom < -120 || bounds.top > window.innerHeight + 120) return

      const distance = Math.max(1, bounds.height - window.innerHeight)
      const scrolled = Math.max(0, -bounds.top)
      const progress = Math.min(1, Math.max(0, scrolled / distance))
      const stageFloat = progress * 4
      const snappedStage = Math.min(4, Math.max(0, Math.round(stageFloat)))

      deckState.targetIntroMix = Math.min(1, Math.max(0, stageFloat / 0.66))

      if (snappedStage === 0) {
        deckState.targetPos = -1.18
        deckState.scrollNudge = Math.max(0, stageFloat - 0.14) * 0.72
      } else {
        deckState.targetPos = snappedStage - 1
        deckState.scrollNudge = (stageFloat - snappedStage) * 0.42
      }

      ensureLoop()
    }

    const syncStageProp = () => {
      const desired = activeStageRef.current === 0 ? -1.18 : activeStageRef.current - 1
      const desiredIntro = activeStageRef.current === 0 ? 0 : 1
      if (
        Math.abs(deckState.targetPos - desired) > 0.01 ||
        (reducedMotion && Math.abs(deckState.targetIntroMix - desiredIntro) > 0.01)
      ) {
        deckState.targetPos = desired
        if (reducedMotion) deckState.targetIntroMix = desiredIntro
        ensureLoop()
      }
    }

    applyIntroTransforms(deckState.curIntroMix)
    applyStageTransforms(deckState.curPos, 0)
    syncFromScroll()

    window.addEventListener('scroll', syncFromScroll, { passive: true })
    window.addEventListener('resize', syncFromScroll, { passive: true })
    const propTimer = window.setInterval(syncStageProp, 40)

    return () => {
      if (deckState.rafId !== 0) window.cancelAnimationFrame(deckState.rafId)
      window.clearInterval(propTimer)
      window.removeEventListener('scroll', syncFromScroll)
      window.removeEventListener('resize', syncFromScroll)
    }
  }, [])

  useEffect(() => {
    const sequence = sequenceRef.current
    if (!sequence) return
    const observer = new IntersectionObserver(
      ([entry]) => setIsSceneVisible(entry.isIntersecting),
      { threshold: 0.01 },
    )
    observer.observe(sequence)
    return () => observer.disconnect()
  }, [])

  const jumpTo = (stage: number) => {
    const sequence = sequenceRef.current
    if (!sequence) return
    const top = window.scrollY + sequence.getBoundingClientRect().top
    const range = Math.max(0, sequence.offsetHeight - window.innerHeight)
    smoothScrollTo(top + range * (stage / 4))
  }

  const jumpToProducts = () => {
    getLenis()?.resize()
    const toolkit = document.getElementById('about-toolkit')
    if (toolkit) {
      const targetTop = window.scrollY + toolkit.getBoundingClientRect().top
      smoothScrollTo(Math.max(0, targetTop - 16))
      return
    }
    const sequence = sequenceRef.current
    if (sequence) {
      smoothScrollTo(window.scrollY + sequence.getBoundingClientRect().bottom)
    }
  }

  const selectStoryStage = (idx: number) => {
    const clamped = Math.max(0, Math.min(timeline.length - 1, idx))
    setStoryStage(clamped)
    if (activeStage !== clamped + 1) {
      jumpTo(clamped + 1)
    }
  }

  const activeStoryTuple = storyStage !== null ? timeline[storyStage] : null
  const activeStoryMeta = storyStage !== null ? sceneCopy.stages[storyStage] : null

  return (
    <div className="work-unified-stage about-unified-stage" ref={unifiedStageRef}>
      <div className="work-stage-sticky about-unified-sticky" aria-hidden="true">
        <AboutMorphWorld
          key="about-morph-v7"
          locale={locale}
          onStageChange={handleStageChange}
          storyOpen={storyStage !== null}
          sequenceRef={sequenceRef}
          unifiedStageRef={unifiedStageRef}
          horizonRef={horizonRef}
        />
      </div>

      <div className="work-stage-content">
        <section
          className={`about-world-sequence${isSceneVisible ? ' is-visible' : ''}`}
          ref={sequenceRef}
          data-stage={activeStage}
        >
          <div className="about-world-sticky">
            <div className="about-world-vignette" aria-hidden="true" />

            <div
              className={`about-story-overlay${storyStage !== null ? ' is-open' : ''}`}
              aria-hidden={storyStage === null}
              onClick={(event) => {
                if (event.target === event.currentTarget) {
                  setStoryStage(null)
                }
              }}
            >
              <aside
                className="about-story-drawer rb-border-glow"
                role="dialog"
                aria-modal="true"
                aria-label={activeStoryTuple ? activeStoryTuple[2] : about.timelineLabel}
              >
                {activeStoryTuple && activeStoryMeta && storyStage !== null && (
                  <>
                    <header className="about-story-drawer-head">
                      <div>
                        <span>
                          {activeStoryTuple[0]} · {activeStoryTuple[1]}
                        </span>
                        <small>{activeStoryMeta.systemTag}</small>
                      </div>
                      <button
                        type="button"
                        className="about-story-close"
                        onClick={() => setStoryStage(null)}
                      >
                        <span>{sceneCopy.closePanel}</span>
                        <X />
                      </button>
                    </header>

                    <div
                      className="about-story-drawer-body"
                      ref={storyBodyRef}
                      data-lenis-prevent
                    >
                      <span className="about-story-form-badge">
                        <i aria-hidden="true" />
                        {activeStoryMeta.formState}
                      </span>
                      <h3>{activeStoryTuple[2]}</h3>
                      <div className="about-story-paragraphs">
                        {activeStoryTuple[3].split('\n\n').map((paragraph, pIdx) => (
                          <p key={pIdx}>{paragraph}</p>
                        ))}
                      </div>
                    </div>

                    <footer className="about-story-drawer-foot">
                      <button
                        type="button"
                        disabled={storyStage === 0}
                        onClick={() => selectStoryStage(storyStage - 1)}
                      >
                        <ArrowLeft />
                        <span>{sceneCopy.prevStory}</span>
                      </button>

                      <div className="about-story-dots">
                        {timeline.map(([num], dIdx) => (
                          <button
                            key={num}
                            type="button"
                            className={storyStage === dIdx ? 'is-active' : ''}
                            aria-label={`${sceneCopy.stageWord} ${dIdx + 1}`}
                            onClick={() => selectStoryStage(dIdx)}
                          >
                            {num}
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        disabled={storyStage === timeline.length - 1}
                        onClick={() => selectStoryStage(storyStage + 1)}
                      >
                        <span>{sceneCopy.nextStory}</span>
                        <ArrowRight />
                      </button>
                    </footer>
                  </>
                )}
              </aside>
            </div>

            <div className="about-world-shell section-pad">
              <div className="about-world-rail">
                <div className="about-world-chapters">
                  <section
                    ref={introSectionRef}
                    className={`about-world-chapter about-world-chapter--intro${activeStage === 0 ? ' is-active' : ''}`}
                    aria-hidden={activeStage !== 0}
                  >
                    <div className="hero-kicker about-hero-kicker" ref={introKickerRef}>
                      <span className="live-dot" />
                      <span className="about-kicker-desktop">{sceneCopy.heroOverline}</span>
                      <span className="about-kicker-mobile">{mobileHeroCopy.kicker}</span>
                    </div>
                    <h1>
                      {sceneCopy.heroTitle.map((line, lIdx) => (
                        <span
                          key={line}
                          className="about-hero-line"
                          ref={(el) => {
                            introLineRefs.current[lIdx] = el
                          }}
                        >
                          {line}
                        </span>
                      ))}
                    </h1>

                    <div className="about-world-intro-foot">
                      <p ref={introLeadRef}>
                        <span className="about-intro-desktop">{about.pageIntro}</span>
                        <span className="about-intro-mobile">{mobileHeroCopy.intro}</span>
                      </p>

                      <div className="about-world-quick-stages" role="navigation" aria-label={about.timelineLabel}>
                        {timeline.map(([number, period], index) => (
                          <button
                            type="button"
                            key={number}
                            ref={(el) => {
                              introTileRefs.current[index] = el
                            }}
                            onClick={() => jumpTo(index + 1)}
                          >
                            <span>{number}</span>
                            <small>{period}</small>
                          </button>
                        ))}
                      </div>

                      <div className="about-world-intro-actions" ref={introActionsRef}>
                        <button type="button" className="button button-accent" onClick={() => jumpTo(1)}>
                          {sceneCopy.heroPrimary}
                          <ArrowDown />
                        </button>
                        <a
                          className="button button-ghost"
                          href={`/${locale}/contact`}
                          onClick={(event) => {
                            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                            event.preventDefault()
                            onNavigate(`/${locale}/contact`)
                          }}
                        >
                          {sceneCopy.heroSecondary}
                          <ArrowUpRight />
                        </a>
                      </div>
                    </div>
                  </section>

                  <div className="about-stage-deck" aria-hidden={activeStage === 0}>
                    <div className="about-stage-deck-stack">
                      {timeline.map(([number, period, title], index) => {
                        const stageMeta = sceneCopy.stages[index]
                        const isActive = activeStage === index + 1
                        const accent = stageAccents[index]
                        return (
                          <section
                            ref={(el) => {
                              stageSlotRefs.current[index] = el
                            }}
                            className={`about-stage-slot about-world-chapter--stage${isActive ? ' is-active' : ''}`}
                            aria-hidden={!isActive}
                            key={number}
                            style={{ '--about-stage-accent': accent } as CSSProperties}
                          >
                            <article className="about-world-stage-card apple-glass-card">
                              <span aria-hidden="true" className="about-stage-topline" />
                              <span aria-hidden="true" className="about-stage-glint" />

                              <div className="about-world-stage-meta">
                                <div className="about-world-stage-meta-left">
                                  <span className="contact-format-num">{number}</span>
                                  <code className="contact-format-code">{period}</code>
                                </div>
                                <small><i />{stageMeta.formState}</small>
                              </div>

                              <div className="about-world-stage-body">
                                <span className="bento-spec-overline about-world-stage-tag">{stageMeta.systemTag}</span>
                                <h2>{title}</h2>
                                <p>{stageMeta.thesis}</p>
                              </div>

                              <ul className="about-world-stage-platter apple-glass-platter">
                                {stageMeta.highlights.map((item, hIdx) => (
                                  <li key={item}>
                                    <span>0{hIdx + 1}</span>
                                    {item}
                                  </li>
                                ))}
                              </ul>

                              <div className="about-world-stage-foot">
                                <button
                                  type="button"
                                  className="button about-world-read-btn"
                                  onClick={() => setStoryStage(index)}
                                >
                                  <span>{sceneCopy.readFull}</span>
                                  <ArrowRight />
                                </button>
                              </div>
                            </article>
                          </section>
                        )
                      })}
                    </div>
                  </div>
                </div>

                <div className="about-world-controls">
                  <span className="about-world-stage-count">0{activeStage + 1} / 05</span>
                  <div className="about-world-stage-nav">
                    {[0, 1, 2, 3, 4].map((stage) => (
                      <button
                        type="button"
                        className={activeStage === stage ? 'is-active' : ''}
                        onClick={() => jumpTo(stage)}
                        aria-label={`${sceneCopy.stageWord} ${stage + 1}`}
                        key={stage}
                      >
                        <i />
                      </button>
                    ))}
                  </div>
                  <button
                    className="about-world-next"
                    type="button"
                    onClick={() => (activeStage === 4 ? jumpToProducts() : jumpTo(activeStage + 1))}
                  >
                    {activeStage === 0
                      ? sceneCopy.exploreAction
                      : activeStage === 4
                        ? sceneCopy.toProducts
                        : sceneCopy.nextStage}
                    {activeStage === 4 ? <ArrowDown /> : <ArrowRight />}
                  </button>
                </div>

                <div className="about-world-scroll">
                  <span>{sceneCopy.scrollHint}</span>
                  <i />
                  <ArrowDown />
                </div>
              </div>
            </div>
          </div>
        </section>

        {children}
      </div>
    </div>
  )
}
