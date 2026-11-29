import { useEffect, useRef, useState, type RefObject } from 'react'
import {
  ArrowUpRight,
  CheckCircle2,
  Code2,
  Cpu,
  FileCode2,
  GitBranch,
  Globe,
  Layers,
  Search,
  Sparkles,
} from 'lucide-react'
import type { Locale } from './content'
import { smoothScrollTo } from './smoothMotion'

type ToolGroupItem = {
  readonly code: string
  readonly title: string
  readonly text: string
  readonly items: readonly string[]
}

type AboutToolkitDeckProps = {
  locale: Locale
  sectionRef: RefObject<HTMLElement | null>
  sectionLabel: string
  sectionTitle: string
  groups: readonly ToolGroupItem[]
  onNavigate: (to: string) => void
}

const CYLINDER_RADIUS = 420
const STEP_DEGREES = 61

export default function AboutToolkitDeck({
  locale,
  sectionRef,
  sectionLabel,
  sectionTitle,
  groups,
  onNavigate,
}: AboutToolkitDeckProps) {
  const [activeStage, setActiveStage] = useState(0)
  const cardSlotRefs = useRef<Array<HTMLDivElement | null>>([])
  const activeStageRef = useRef(activeStage)
  activeStageRef.current = activeStage
  const syncImmediateRef = useRef<((idx: number) => void) | null>(null)

  // Interactive micro-states inside each of the 4 engineering showcase windows
  const [selectedWebMode, setSelectedWebMode] = useState(0)
  const [selectedMobileTarget, setSelectedMobileTarget] = useState(0)
  const [launchChecks, setLaunchChecks] = useState<[boolean, boolean, boolean]>([true, true, true])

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
      for (let i = 0; i < 4; i += 1) {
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

        const delta = pos - i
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
      if (window.innerWidth <= 980) return

      const rect = sec.getBoundingClientRect()
      const travel = sec.offsetHeight - window.innerHeight
      if (travel <= 40) return
      if (rect.bottom < 0 || rect.top > window.innerHeight) return

      const raw = (-rect.top / travel) * 3
      const clamped = Math.max(0, Math.min(3, raw))
      const snapped = Math.round(clamped)

      drumState.targetPos = snapped
      drumState.scrollNudge = (clamped - snapped) * 0.38

      if (snapped !== activeStageRef.current) {
        setActiveStage(snapped)
      }
      ensureLoop()
    }

    applyCardTransforms(drumState.curPos)
    syncFromScroll()

    window.addEventListener('scroll', syncFromScroll, { passive: true })
    window.addEventListener('resize', syncFromScroll, { passive: true })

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
  }, [sectionRef])

  const handleStepClick = (idx: number) => {
    activeStageRef.current = idx
    setActiveStage(idx)
    syncImmediateRef.current?.(idx)
    const sec = sectionRef.current
    if (sec && window.innerWidth > 980) {
      const secTop = sec.getBoundingClientRect().top + window.scrollY
      const travel = Math.max(0, sec.offsetHeight - window.innerHeight)
      const targetY = secTop + (idx / 3) * travel
      smoothScrollTo(targetY)
    }
  }

  const toggleLaunchCheck = (idx: 0 | 1 | 2) => {
    setLaunchChecks((prev) => {
      const next: [boolean, boolean, boolean] = [...prev]
      next[idx] = !next[idx]
      return next
    })
  }

  const windowTitles = groups.map(
    (g, idx) => `0${idx + 1} · ${g.code}`,
  )

  const deckCopy = (
    {
      ru: {
        exploreWebAria: 'Смотреть веб-проекты',
        webLayerGroupAria: 'Слой веб-стека',
        webModes: [
          {
            pill: 'TypeScript / React',
            heading: 'Быстрые многостраничные веб-платформы',
            body: 'Чистая компонентная архитектура на TypeScript и React, семантический HTML5 / CSS3, мгновенная мультиязычная маршрутизация и отзывчивая сетка на любых экранах.',
          },
          {
            pill: 'WebGL / GLSL',
            heading: 'Кастомные 3D-сцены и процедурные шейдеры',
            body: 'Собственные GLSL-шейдеры, физика частиц и интерактивные 3D-объекты на OGL с контролем нагрузки на GPU и стабильной частотой 60 FPS.',
          },
          {
            pill: 'Web Audio · 60 FPS',
            heading: 'Живой звук и выверенная микродинамика',
            body: 'Интеграция Web Audio API, плавные переходы между маршрутами и тактильный отклик каждого элемента интерфейса без просадок кадров.',
          },
        ],
        mobileTargets: [
          ['1', 'iOS & macOS · Swift / Core ML', 'AVAudioEngine 48 кГц'],
          ['2', 'Android · Kotlin / LiteRT', 'PCM DSP и FLAG_SECURE'],
          ['3', 'Desktop & Security · Flutter / Crypto', 'X25519 и защищённый кеш'],
        ],
        backendBody:
          'Предсказуемые контракты REST API и живой двунаправленный обмен по WebSocket поверх PostgreSQL 16, Redis 7 и объектного хранилища MinIO S3 в Docker.',
        launchRows: [
          {
            icon: Sparkles,
            title: 'UX/UI и дизайн-системы',
            sub: 'Figma, интерактивные прототипы и единые дизайн-токены',
          },
          {
            icon: Search,
            title: 'Техническое SEO и аналитика',
            sub: 'Core Web Vitals, мета-разметка, индексация и метрики',
          },
          {
            icon: GitBranch,
            title: 'Git / CI и прямой хендовер',
            sub: 'Передача 100% репозитория, сборки, домена и доступов',
          },
        ],
      },
      en: {
        exploreWebAria: 'Explore web projects',
        webLayerGroupAria: 'Web stack layer',
        webModes: [
          {
            pill: 'TypeScript / React',
            heading: 'Fast multi-page web architectures',
            body: 'Strict TypeScript & React component architecture, semantic HTML5 / CSS3, instant multilingual routing, and fluid responsive layouts across every viewport.',
          },
          {
            pill: 'WebGL / GLSL',
            heading: 'Bespoke 3D stages & procedural shaders',
            body: 'Custom GLSL shaders, GPU particle physics, and interactive OGL 3D scenes engineered for smooth, battery-conscious 60 FPS rendering.',
          },
          {
            pill: 'Web Audio · 60 FPS',
            heading: 'Realtime audio & tactile interface motion',
            body: 'Custom Web Audio pipelines, seamless route choreography, and responsive micro-interactions with zero layout shift.',
          },
        ],
        mobileTargets: [
          ['1', 'iOS & macOS · Swift / Core ML', '48 kHz AVAudioEngine'],
          ['2', 'Android · Kotlin / LiteRT', 'PCM DSP & FLAG_SECURE'],
          ['3', 'Desktop & Security · Flutter / Crypto', 'X25519 & encrypted cache'],
        ],
        backendBody:
          'Predictable REST contracts and low-latency bidirectional WebSocket streams backed by PostgreSQL 16, Redis 7, and containerized MinIO S3 storage.',
        launchRows: [
          {
            icon: Sparkles,
            title: 'UX/UI & design systems',
            sub: 'Figma, interactive prototypes, and unified design tokens',
          },
          {
            icon: Search,
            title: 'Technical SEO & analytics',
            sub: 'Core Web Vitals, structured metadata, and indexing',
          },
          {
            icon: GitBranch,
            title: 'Git / CI & direct handover',
            sub: '100% repository ownership, build pipeline, and credentials',
          },
        ],
      },
      de: {
        exploreWebAria: 'Webprojekte ansehen',
        webLayerGroupAria: 'Web-Stack-Ebene',
        webModes: [
          {
            pill: 'TypeScript / React',
            heading: 'Schnelle mehrseitige Web-Architekturen',
            body: 'Saubere TypeScript- & React-Komponentenarchitektur, semantisches HTML5 / CSS3, direktes mehrsprachiges Routing und flüssige Layouts auf allen Viewports.',
          },
          {
            pill: 'WebGL / GLSL',
            heading: 'Maßgeschneiderte 3D-Szenen & Shader',
            body: 'Eigene GLSL-Shader, GPU-Partikelphysik und interaktive OGL-3D-Welten – optimiert für konstante, ressourcenschonende 60 FPS.',
          },
          {
            pill: 'Web Audio · 60 FPS',
            heading: 'Echtzeit-Audio & präzise Mikrointeraktion',
            body: 'Eigene Web-Audio-Pipelines, nahtlose Seitenübergänge und unmittelbares Feedback ohne Layout-Shifts.',
          },
        ],
        mobileTargets: [
          ['1', 'iOS & macOS · Swift / Core ML', '48 kHz AVAudioEngine'],
          ['2', 'Android · Kotlin / LiteRT', 'PCM DSP & FLAG_SECURE'],
          ['3', 'Desktop & Security · Flutter / Crypto', 'X25519 & verschlüsselter Cache'],
        ],
        backendBody:
          'Klare REST-Verträge und bidirektionale Echtzeit-WebSockets auf Basis von PostgreSQL 16, Redis 7 und containerisiertem MinIO-S3-Speicher.',
        launchRows: [
          {
            icon: Sparkles,
            title: 'UX/UI & Design-Systeme',
            sub: 'Figma, interaktive Prototypen und einheitliche Design-Tokens',
          },
          {
            icon: Search,
            title: 'Technisches SEO & Analytics',
            sub: 'Core Web Vitals, strukturierte Metadaten und Indexierung',
          },
          {
            icon: GitBranch,
            title: 'Git / CI & direkte Übergabe',
            sub: '100 % Repository-Eigentum, Build-Pipeline und Zugänge',
          },
        ],
      },
      zh: {
        exploreWebAria: '浏览 Web 项目',
        webLayerGroupAria: 'Web 技术栈层级',
        webModes: [
          {
            pill: 'TypeScript / React',
            heading: '高性能多页面 Web 架构',
            body: '严谨的 TypeScript 与 React 组件化设计、语义化 HTML5 / CSS3、秒级多语言路由切换，以及适配全尺寸视口的流体网格。',
          },
          {
            pill: 'WebGL / GLSL',
            heading: '定制 3D 舞台与程序化着色器',
            body: '自研 GLSL 着色器、GPU 粒子物理与 OGL 交互式 3D 场景，兼顾设备能耗控制与稳定的 60 FPS 满帧渲染。',
          },
          {
            pill: 'Web Audio · 60 FPS',
            heading: '实时音频引擎与细腻微交互',
            body: '定制 Web Audio 音频管线、顺滑的页面过渡编排与零布局偏移的触感反馈。',
          },
        ],
        mobileTargets: [
          ['1', 'iOS & macOS · Swift / Core ML', '48 kHz AVAudioEngine'],
          ['2', 'Android · Kotlin / LiteRT', 'PCM DSP 与防截屏保护'],
          ['3', 'Desktop & Security · Flutter / Crypto', 'X25519 与加密缓存'],
        ],
        backendBody:
          '清晰的 REST API 契约与低延迟双向 WebSocket 通信，底层由 PostgreSQL 16、Redis 7 及 Docker 化的 MinIO S3 对象存储驱动。',
        launchRows: [
          {
            icon: Sparkles,
            title: 'UX/UI 与设计系统',
            sub: 'Figma 交互式原型与全局统一的设计令牌',
          },
          {
            icon: Search,
            title: '技术 SEO 与数据分析',
            sub: 'Core Web Vitals 优化、结构化元数据与收录监控',
          },
          {
            icon: GitBranch,
            title: 'Git / CI 与源码完整移交',
            sub: '100% 源码仓库所有权、构建流水线与基础设施权限移交',
          },
        ],
      },
    } satisfies Record<
      Locale,
      {
        exploreWebAria: string
        webLayerGroupAria: string
        webModes: Array<{ pill: string; heading: string; body: string }>
        mobileTargets: Array<[string, string, string]>
        backendBody: string
        launchRows: Array<{ icon: typeof Sparkles; title: string; sub: string }>
      }
    >
  )[locale]

  const { webModes, mobileTargets, launchRows } = deckCopy

  const mobileFiles = [
    { icon: Layers, file: 'feature-first-app.dart', meta: 'Flutter 3.38+ / Dart 3.10+' },
    { icon: Cpu, file: 'audio-coreml-bridge.swift', meta: 'Swift / AVAudioEngine · Core ML' },
    { icon: FileCode2, file: 'pcm-dsp-litert.kt', meta: 'Kotlin / AudioTrack · LiteRT' },
  ]

  const backendChips = groups[2]?.items ?? [
    'Go 1.23 / REST API',
    'WebSocket Realtime',
    'PostgreSQL 16 / Redis 7',
    'MinIO S3 / Docker',
  ]

  return (
    <div className="wf-showcase-sticky section-pad">
      <div className="wf-showcase-grid">
        {/* LEFT COLUMN: Editorial Title & Interactive 1..4 Engineering Contours */}
        <div className="wf-editorial-col">
          <div className="wf-eyebrow">
            <span>02</span>
            <p>{sectionLabel}</p>
          </div>

          <h2 className="wf-editorial-title">{sectionTitle}</h2>

          <ol className="wf-step-list">
            {groups.map((group, idx) => {
              const isActive = activeStage === idx
              return (
                <li key={group.code} className="wf-step-li">
                  <button
                    type="button"
                    className={`wf-step-btn${isActive ? ' is-active' : ''}`}
                    aria-current={isActive ? 'step' : undefined}
                    onClick={() => handleStepClick(idx)}
                  >
                    <span className="wf-step-head">
                      <span className="wf-step-num">{idx + 1}</span>
                      <span className="wf-step-name">{group.title}</span>
                    </span>

                    <span className={`wf-step-collapse${isActive ? ' is-open' : ''}`}>
                      <span className="wf-step-collapse-inner">
                        <span className="wf-step-desc">{group.text}</span>
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>

        {/* RIGHT COLUMN: 3D Cylinder Card Drum (R = 420px, perspective = 1100px) */}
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

                  <div className="wf-window-bar">
                    <span className="wf-window-dot" aria-hidden="true" />
                    <span className="wf-window-dot" aria-hidden="true" />
                    <span className="wf-window-dot" aria-hidden="true" />
                    <span className="wf-window-title">{windowTitles[cardIdx]}</span>
                  </div>

                  {/* Card 01: WEB & SHADERS: Interactive WebGL / Frontend Preview */}
                  {cardIdx === 0 && (
                    <div className="wf-window-body wf-window-body--staging">
                      <div className="wf-url-pill">
                        <span className="wf-url-left">
                          <Globe />
                          <span>andrewromanov.dev // 60fps-webgl</span>
                        </span>
                        <a
                          href={`/${locale}/work`}
                          className="wf-url-action"
                          aria-label={deckCopy.exploreWebAria}
                          onClick={(e) => {
                            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                            e.preventDefault()
                            onNavigate(`/${locale}/work`)
                          }}
                        >
                          <ArrowUpRight />
                        </a>
                      </div>

                      <div className="wf-preview-well">
                        <div className="wf-preview-status">
                          <CheckCircle2 />
                          <span>HTML5 · CSS3 · GLSL Shaders</span>
                        </div>
                        <h3>{webModes[selectedWebMode].heading}</h3>
                        <p>{webModes[selectedWebMode].body}</p>
                      </div>

                      <div className="wf-pill-group" role="group" aria-label={deckCopy.webLayerGroupAria}>
                        {webModes.map((mode, mIdx) => (
                          <button
                            key={mode.pill}
                            type="button"
                            className={`wf-tone-pill${selectedWebMode === mIdx ? ' is-active' : ''}`}
                            onClick={() => setSelectedWebMode(mIdx)}
                          >
                            {mode.pill}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Card 02: MOBILE & NATIVE: Cross-Platform Architecture & Targets */}
                  {cardIdx === 1 && (
                    <div className="wf-window-body wf-window-body--summary">
                      <ul className="wf-file-list">
                        {mobileFiles.map((f) => {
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
                        {mobileTargets.map(([num, label, dur], tIdx) => (
                          <button
                            key={label}
                            type="button"
                            className={`wf-track-row${selectedMobileTarget === tIdx ? ' is-selected' : ''}`}
                            onClick={() => setSelectedMobileTarget(tIdx)}
                          >
                            <span className="wf-track-badge">{num}</span>
                            <span className="wf-track-label">{label}</span>
                            <span className="wf-track-dur">{dur}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Card 03: BACKEND & DATA: Go 1.23, WebSocket, PostgreSQL & Docker */}
                  {cardIdx === 2 && (
                    <div className="wf-window-body wf-window-body--chat">
                      <div className="wf-chat-bubble wf-chat-bubble--client">
                        <span className="about-wf-inline-code">
                          <Code2 />
                          <span>Client ⇄ Go 1.23 API &amp; WebSocket Bus</span>
                        </span>
                      </div>

                      <div className="wf-chat-bubble wf-chat-bubble--engineer">
                        <p>{deckCopy.backendBody}</p>
                        <ul className="wf-chat-chips">
                          {backendChips.map((chip, cIdx) => (
                            <li key={chip}>
                              <span>{cIdx + 1}</span>
                              {chip}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* Card 04: PRODUCT & LAUNCH: UX/UI, SEO & 100% Ownership Switches */}
                  {cardIdx === 3 && (
                    <div className="wf-window-body wf-window-body--routines">
                      <ul className="wf-routine-list">
                        {launchRows.map((row, rIdx) => {
                          const Icon = row.icon
                          const checked = launchChecks[rIdx as 0 | 1 | 2]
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
                                onClick={() => toggleLaunchCheck(rIdx as 0 | 1 | 2)}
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
