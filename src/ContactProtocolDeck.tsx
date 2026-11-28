import { useEffect, useRef, useState, type RefObject } from 'react'
import { ArrowUpRight, CheckCircle2, Code2, FileCode2, GitBranch, Globe, Layers, Search, ShieldCheck } from 'lucide-react'
import { profile, type Locale } from './content'
import { smoothScrollTo } from './smoothMotion'

type WorkflowItem = {
  num: string
  title: string
  text: string
  chips: string[]
}

type ContactProtocolDeckProps = {
  locale: Locale
  sectionRef: RefObject<HTMLElement | null>
  items: WorkflowItem[]
  sectionTitle: string
  activeStage: number
  onSelectStage: (index: number) => void
}

const CYLINDER_RADIUS = 420
const STEP_DEGREES = 61

export default function ContactProtocolDeck({
  locale,
  sectionRef,
  items,
  sectionTitle,
  activeStage,
  onSelectStage,
}: ContactProtocolDeckProps) {
  const isRu = locale === 'ru'
  const cardSlotRefs = useRef<Array<HTMLDivElement | null>>([])
  const activeStageRef = useRef(activeStage)
  activeStageRef.current = activeStage
  const syncImmediateRef = useRef<((idx: number) => void) | null>(null)

  // Interactive micro-states inside each of the 4 showcase cards (like Draft / Summary / Routines on rbp-genai)
  const [selectedScope, setSelectedScope] = useState(1)
  const [selectedViewport, setSelectedViewport] = useState(0)
  const [handoverChecks, setHandoverChecks] = useState<[boolean, boolean, boolean]>([true, true, true])

  // Continuous 3D drum rotation driven by sticky scroll on desktop + click targets on all devices
  useEffect(() => {
    const drumState = {
      curPos: activeStageRef.current,
      targetPos: activeStageRef.current,
      scrollNudge: 0,
      rafId: 0,
      lastTs: performance.now(),
    }

    const applyCardTransforms = (pos: number) => {
      const compact = window.innerWidth <= 980
      for (let i = 0; i < 4; i++) {
        const el = cardSlotRefs.current[i]
        if (!el) continue

        if (compact) {
          const isCur = Math.round(pos) === i
          el.style.visibility = isCur ? 'visible' : 'hidden'
          el.style.opacity = isCur ? '1' : '0'
          el.style.transform = 'none'
          el.style.pointerEvents = isCur ? 'auto' : 'none'
          continue
        }

        const delta = pos - i // +1 = card above, 0 = active center, -1 = card below
        const absD = Math.abs(delta)

        if (absD > 1.32) {
          el.style.visibility = 'hidden'
          el.style.opacity = '0'
          el.style.pointerEvents = 'none'
          continue
        }

        el.style.visibility = 'visible'
        const turnDeg = delta * STEP_DEGREES

        if (absD < 0.0025) {
          // Exact 0.00deg orthogonal rasterization when settled -> 100% crisp borders & text!
          el.style.transform = 'none'
          el.style.opacity = '1'
          el.style.pointerEvents = 'auto'
        } else {
          el.style.transform = `translate3d(0, 0, -${CYLINDER_RADIUS}px) rotateX(${turnDeg.toFixed(2)}deg) translate3d(0, 0, ${CYLINDER_RADIUS}px)`
          const alpha = Math.max(0, 1 - absD * 0.62)
          el.style.opacity = alpha.toFixed(3)
          el.style.pointerEvents = absD < 0.35 ? 'auto' : 'none'
        }
      }
    }

    const tick = (now: number) => {
      drumState.rafId = 0
      const dt = Math.min(0.04, Math.max(0.001, (now - drumState.lastTs) * 0.001))
      drumState.lastTs = now

      // Decay scroll nudge smoothly so card always settles to exact 0.00deg when scroll stops
      drumState.scrollNudge *= Math.exp(-9.5 * dt)
      if (Math.abs(drumState.scrollNudge) < 0.001) drumState.scrollNudge = 0

      const goal = drumState.targetPos + drumState.scrollNudge
      const ease = 1 - Math.exp(-10.5 * dt)
      drumState.curPos += (goal - drumState.curPos) * ease

      if (Math.abs(goal - drumState.curPos) < 0.0012 && drumState.scrollNudge === 0) {
        drumState.curPos = drumState.targetPos
        applyCardTransforms(drumState.curPos)
        return
      }

      applyCardTransforms(drumState.curPos)
      drumState.rafId = window.requestAnimationFrame(tick)
    }

    const ensureLoop = () => {
      if (drumState.rafId !== 0) return
      drumState.lastTs = performance.now()
      drumState.rafId = window.requestAnimationFrame(tick)
    }

    const syncFromScroll = () => {
      const sec = sectionRef.current
      if (!sec) return
      const isDesktopSticky = window.innerWidth > 980
      if (!isDesktopSticky) return

      const rect = sec.getBoundingClientRect()
      const travel = sec.offsetHeight - window.innerHeight
      if (travel <= 40) return

      // Only drive from scroll while inside or entering/exiting the sticky range
      if (rect.bottom < 0 || rect.top > window.innerHeight) return

      const raw = (-rect.top / travel) * 3
      const clamped = Math.max(0, Math.min(3, raw))
      const snapped = Math.round(clamped)

      drumState.targetPos = snapped
      drumState.scrollNudge = (clamped - snapped) * 0.38

      if (snapped !== activeStageRef.current) {
        onSelectStage(snapped)
      }
      ensureLoop()
    }

    applyCardTransforms(drumState.curPos)
    syncFromScroll()

    window.addEventListener('scroll', syncFromScroll, { passive: true })
    window.addEventListener('resize', syncFromScroll, { passive: true })

    // Also respond when activeStage prop changes via click
    const syncProp = () => {
      if (drumState.targetPos !== activeStageRef.current) {
        drumState.targetPos = activeStageRef.current
        if (window.innerWidth <= 980) {
          drumState.curPos = activeStageRef.current
          drumState.scrollNudge = 0
          applyCardTransforms(drumState.curPos)
        } else {
          ensureLoop()
        }
      }
    }
    syncImmediateRef.current = (idx: number) => {
      drumState.targetPos = idx
      if (window.innerWidth <= 980) {
        drumState.curPos = idx
        drumState.scrollNudge = 0
        applyCardTransforms(idx)
      } else {
        ensureLoop()
      }
    }
    const propTimer = window.setInterval(syncProp, 40)

    return () => {
      syncImmediateRef.current = null
      if (drumState.rafId !== 0) window.cancelAnimationFrame(drumState.rafId)
      window.clearInterval(propTimer)
      window.removeEventListener('scroll', syncFromScroll)
      window.removeEventListener('resize', syncFromScroll)
    }
  }, [onSelectStage, sectionRef])

  const handleStepClick = (idx: number) => {
    activeStageRef.current = idx
    onSelectStage(idx)
    syncImmediateRef.current?.(idx)
    const sec = sectionRef.current
    if (sec && window.innerWidth > 980) {
      const secTop = sec.getBoundingClientRect().top + window.scrollY
      const travel = Math.max(0, sec.offsetHeight - window.innerHeight)
      const targetY = secTop + (idx / 3) * travel
      smoothScrollTo(targetY)
    }
  }

  const toggleHandover = (idx: 0 | 1 | 2) => {
    setHandoverChecks((prev) => {
      const next: [boolean, boolean, boolean] = [...prev]
      next[idx] = !next[idx]
      return next
    })
  }

  const windowTitles = isRu
    ? [
        '01 Первичный разбор',
        '02 Архитектура и смета',
        '03 Дизайн, код и стенд',
        '04 Релиз и передача кода',
      ]
    : [
        '01 Discovery & Context',
        '02 Scope & Roadmap',
        '03 Live Staging Build',
        '04 Launch & Ownership',
      ]

  const scopeFiles = isRu
    ? [
        { icon: Layers, file: 'product-sitemap.spec', meta: 'Карта страниц и экранов' },
        { icon: FileCode2, file: 'architecture-stack.md', meta: 'React / Flutter / Go' },
        { icon: GitBranch, file: 'milestone-budget.pdf', meta: 'Поэтапная смета' },
      ]
    : [
        { icon: Layers, file: 'product-sitemap.spec', meta: 'Screen & flow topology' },
        { icon: FileCode2, file: 'architecture-stack.md', meta: 'React / Flutter / Go' },
        { icon: GitBranch, file: 'milestone-budget.pdf', meta: 'Milestone breakdown' },
      ]

  const scopeTracks = isRu
    ? [
        ['1', 'Имиджевый сайт или лендинг', '2-3 недели'],
        ['2', 'Многостраничная веб-платформа', '4-6 недель'],
        ['3', 'Flutter-приложение / Full-cycle', 'По этапам'],
      ]
    : [
        ['1', 'Expressive landing or brand site', '2-3 weeks'],
        ['2', 'Multi-page web platform', '4-6 weeks'],
        ['3', 'Flutter mobile / Full-cycle', 'Per milestone'],
      ]

  const viewportPreviews = isRu
    ? [
        {
          pill: 'Desktop 4K',
          heading: 'Живой staging-стенд на каждом этапе работы',
          body: 'Вы открываете закрытую рабочую ссылку на своём ноутбуке и смартфоне: проверяете реальную типографику, WebGL-сцены, адаптив и плавность 60 FPS до финального релиза.',
        },
        {
          pill: 'iOS / Android',
          heading: 'Проверка на реальных мобильных экранах 320px+',
          body: 'Нативная отзывчивость касаний, выверенная сетка без горизонтального скролла и оптимизированные шейдеры с бережным расходом батареи.',
        },
        {
          pill: '60 FPS QA',
          heading: 'Дизайн и production-код в одних руках',
          body: 'Никаких потерь смысла между макетом и вёрсткой: единая дизайн-система, чистый TypeScript / Dart-код и мгновенное внесение правок по вашей обратной связи.',
        },
      ]
    : [
        {
          pill: 'Desktop 4K',
          heading: 'Interactive staging URL at every milestone',
          body: 'Open a private live link directly on your laptop and phone to verify real optical typography, custom WebGL scenes, and locked 60 FPS motion before launch.',
        },
        {
          pill: 'iOS / Android',
          heading: 'Verified on physical mobile viewports 320px+',
          body: 'Tactile touch responsiveness, fluid responsive grids with zero horizontal overflow, and GPU-budgeted shaders.',
        },
        {
          pill: '60 FPS QA',
          heading: 'Design & production engineering in one pair of hands',
          body: 'Zero translation loss between Figma and production code: cohesive visual system, strict TypeScript / Dart architecture, and fast iteration cycles.',
        },
      ]

  const handoverRows = isRu
    ? [
        {
          icon: Code2,
          title: 'Передача 100% исходного кода',
          sub: 'Git-репозиторий, сборка, домен и все ключи доступа',
        },
        {
          icon: Search,
          title: 'Техническое SEO и аналитика',
          sub: 'Индексация, мета-разметка, Core Web Vitals и формы',
        },
        {
          icon: ShieldCheck,
          title: 'Поддержка и развитие после релиза',
          sub: 'Остаюсь на прямой связи для обновлений и новых задач',
        },
      ]
    : [
        {
          icon: Code2,
          title: '100% source code & repo transfer',
          sub: 'Full Git repository, build pipeline, domain & credentials',
        },
        {
          icon: Search,
          title: 'Technical SEO & Core Web Vitals',
          sub: 'Indexing, OpenGraph metadata, analytics & form delivery',
        },
        {
          icon: ShieldCheck,
          title: 'Post-launch support & scaling',
          sub: 'Direct engineer access for updates and new features',
        },
      ]

  return (
    <div className="wf-showcase-sticky section-pad">
      <div className="wf-showcase-grid">
        {/* LEFT COLUMN — Clean Frameless Editorial Title & 1..4 Step List */}
        <div className="wf-editorial-col">
          <div className="wf-eyebrow">
            <span>02</span>
            <p>{isRu ? 'Протокол работы' : 'Collaboration workflow'}</p>
          </div>

          <h2 className="wf-editorial-title">{sectionTitle}</h2>

          <ol className="wf-step-list">
            {items.map((item, idx) => {
              const isActive = activeStage === idx
              return (
                <li key={item.num} className="wf-step-li">
                  <button
                    type="button"
                    className={`wf-step-btn${isActive ? ' is-active' : ''}`}
                    aria-current={isActive ? 'step' : undefined}
                    onClick={() => handleStepClick(idx)}
                  >
                    <span className="wf-step-head">
                      <span className="wf-step-num">{idx + 1}</span>
                      <span className="wf-step-name">{item.title}</span>
                    </span>

                    <span className={`wf-step-collapse${isActive ? ' is-open' : ''}`}>
                      <span className="wf-step-collapse-inner">
                        <span className="wf-step-desc">{item.text}</span>
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>

        {/* RIGHT COLUMN — 3D Cylinder Card Drum (R = 420px, perspective = 1100px) */}
        <div className="wf-drum-viewport">
          {[0, 1, 2, 3].map((cardIdx) => {
            const isCurrent = activeStage === cardIdx
            return (
              <div
                key={cardIdx}
                ref={(el) => {
                  cardSlotRefs.current[cardIdx] = el
                }}
                className={`wf-drum-slot${isCurrent ? ' is-current' : ''}`}
                aria-hidden={!isCurrent}
              >
                <article className="wf-window-card">
                  <span aria-hidden="true" className="wf-window-topline" />

                  {/* Minimalist Monochrome App Window Bar */}
                  <div className="wf-window-bar">
                    <span className="wf-window-dot" aria-hidden="true" />
                    <span className="wf-window-dot" aria-hidden="true" />
                    <span className="wf-window-dot" aria-hidden="true" />
                    <span className="wf-window-title">{windowTitles[cardIdx]}</span>
                  </div>

                  {/* Card 1: Direct Engineer Dialogue (Answers-style clean chat UI) */}
                  {cardIdx === 0 && (
                    <div className="wf-window-body wf-window-body--chat">
                      <div className="wf-chat-bubble wf-chat-bubble--client">
                        {isRu
                          ? 'Нужен современный сайт с 3D-сценой и RU/EN версией. Формального ТЗ пока нет, есть идея и пара референсов.'
                          : 'We need an expressive web platform with custom 3D motion and EN/RU support. No formal spec yet, just goals and references.'}
                      </div>

                      <div className="wf-chat-bubble wf-chat-bubble--engineer">
                        <p>
                          {isRu
                            ? 'Отлично, ТЗ на старте не обязательно. Изучу референсы сегодня и предложу структуру страниц, стек и ориентир по срокам напрямую в чате.'
                            : 'No formal spec needed upfront. I’ll review your references today and outline the page architecture, stack, and timeline directly.'}
                        </p>
                        <ul className="wf-chat-chips">
                          {items[0]?.chips.slice(0, 3).map((chip, cIdx) => (
                            <li key={chip}>
                              <span>{cIdx + 1}</span>
                              {chip}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* Card 2: Architecture & Milestone Scope (Summary-style clean spec rows) */}
                  {cardIdx === 1 && (
                    <div className="wf-window-body wf-window-body--summary">
                      <ul className="wf-file-list">
                        {scopeFiles.map((f) => {
                          const Icon = f.icon
                          return (
                            <li key={f.file} className="wf-file-row">
                              <span className="wf-file-left">
                                <Icon />
                                <strong>{f.file}</strong>
                              </span>
                              <span className="wf-file-meta">{f.meta}</span>
                            </li>
                          )
                        })}
                      </ul>

                      <div className="wf-tracks-box">
                        {scopeTracks.map(([num, label, dur], tIdx) => (
                          <button
                            key={label}
                            type="button"
                            className={`wf-track-row${selectedScope === tIdx ? ' is-selected' : ''}`}
                            onClick={() => setSelectedScope(tIdx)}
                          >
                            <span className="wf-track-badge">{num}</span>
                            <span className="wf-track-label">{label}</span>
                            <span className="wf-track-dur">{dur}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Card 3: Live Staging & 60 FPS QA (Draft-style preview & pill switcher) */}
                  {cardIdx === 2 && (
                    <div className="wf-window-body wf-window-body--staging">
                      <div className="wf-url-pill">
                        <span className="wf-url-left">
                          <Globe />
                          <span>staging.andrewromanov.dev/preview-v3</span>
                        </span>
                        <a
                          href={profile.telegram}
                          target="_blank"
                          rel="noreferrer"
                          className="wf-url-action"
                          aria-label={isRu ? 'Написать в Telegram' : 'Open Telegram'}
                        >
                          <ArrowUpRight />
                        </a>
                      </div>

                      <div className="wf-preview-well">
                        <div className="wf-preview-status">
                          <CheckCircle2 />
                          <span>60 FPS Live Preview</span>
                        </div>
                        <h3>{viewportPreviews[selectedViewport].heading}</h3>
                        <p>{viewportPreviews[selectedViewport].body}</p>
                      </div>

                      <div className="wf-pill-group" role="group" aria-label="Preview mode">
                        {viewportPreviews.map((vp, vIdx) => (
                          <button
                            key={vp.pill}
                            type="button"
                            className={`wf-tone-pill${selectedViewport === vIdx ? ' is-active' : ''}`}
                            onClick={() => setSelectedViewport(vIdx)}
                          >
                            {vp.pill}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Card 4: Production Launch & 100% Code Handover (Routines-style switch rows) */}
                  {cardIdx === 3 && (
                    <div className="wf-window-body wf-window-body--routines">
                      <ul className="wf-routine-list">
                        {handoverRows.map((row, rIdx) => {
                          const Icon = row.icon
                          const checked = handoverChecks[rIdx as 0 | 1 | 2]
                          return (
                            <li key={row.title} className="wf-routine-row">
                              <span className={`wf-routine-icon${checked ? ' is-on' : ''}`}>
                                <Icon />
                              </span>
                              <div className="wf-routine-copy">
                                <strong>{row.title}</strong>
                                <span>{row.sub}</span>
                              </div>
                              <button
                                type="button"
                                role="switch"
                                aria-checked={checked}
                                aria-label={row.title}
                                className={`wf-switch${checked ? ' is-on' : ''}`}
                                onClick={() => toggleHandover(rIdx as 0 | 1 | 2)}
                              >
                                <span className="wf-switch-thumb" />
                              </button>
                            </li>
                          )
                        })}
                      </ul>
                    </div>
                  )}
                </article>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
