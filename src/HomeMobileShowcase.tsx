import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react'
import { dictionary, profile, type Locale } from './content'
import { InstagramIcon } from './SocialIcons'

type MobileShowcaseProps = {
  locale: Locale
  onNavigate: (to: string) => void
}

const stackIcons = [
  { id: 'flutter', name: 'Flutter', src: '/icons/vscode-flutter.svg', apps: [0, 1] },
  { id: 'dart', name: 'Dart', src: '/icons/vscode-dart.svg', apps: [0, 1] },
  { id: 'swift', name: 'Swift', src: '/icons/vscode-swift.svg', apps: [0, 1] },
  { id: 'kotlin', name: 'Kotlin', src: '/icons/vscode-kotlin.svg', apps: [0, 1] },
  { id: 'go', name: 'Go', src: '/icons/vscode-go.svg', apps: [1] },
  { id: 'python', name: 'Python', src: '/icons/vscode-python.svg', apps: [0] },
] as const

const MAIN_BAR_COUNT = 32

export default function HomeMobileShowcase({ locale, onNavigate }: MobileShowcaseProps) {
  const [hoveredApp, setHoveredApp] = useState<number | null>(null)
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const mainBarsRef = useRef<Array<HTMLSpanElement | null>>([])

  const cards = dictionary[locale].mobile.cards

  // True stochastic audio transient simulator (fast attack, smooth release, non-repeating chaotic peaks)
  useEffect(() => {
    const root = wrapRef.current
    if (!root) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const current = new Float32Array(MAIN_BAR_COUNT)
    const target = new Float32Array(MAIN_BAR_COUNT)
    const nextSwitch = new Float64Array(MAIN_BAR_COUNT)

    for (let i = 0; i < MAIN_BAR_COUNT; i++) {
      current[i] = 18 + Math.random() * 65
      target[i] = current[i]
    }

    let visible = true
    let raf = 0

    const tick = (now: number) => {
      raf = 0
      if (!visible) return

      for (let i = 0; i < MAIN_BAR_COUNT; i++) {
        if (now >= nextSwitch[i]) {
          // Envelope tapers slightly near outer edges so waveform looks grounded, while interior is chaotic
          const edgeNorm = Math.abs((i / (MAIN_BAR_COUNT - 1)) * 2 - 1)
          const envelope = 1 - edgeNorm * 0.42
          const burst = Math.random() < 0.28 ? 0.85 + Math.random() * 0.15 : 0.14 + Math.random() * 0.72
          target[i] = Math.max(12, Math.min(100, burst * envelope * 100))
          nextSwitch[i] = now + 70 + Math.random() * 210
        }

        const diff = target[i] - current[i]
        // Fast transient attack upward, natural acoustic release downward
        current[i] += diff * (diff > 0 ? 0.26 : 0.11)

        const bar = mainBarsRef.current[i]
        if (bar) {
          bar.style.height = `${current[i].toFixed(1)}%`
          bar.style.opacity = `${(0.48 + (current[i] / 100) * 0.52).toFixed(2)}`
        }
      }

      raf = window.requestAnimationFrame(tick)
    }

    const start = () => {
      visible = true
      if (!raf) raf = window.requestAnimationFrame(tick)
    }
    const stop = () => {
      visible = false
      if (raf) window.cancelAnimationFrame(raf)
      raf = 0
    }

    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()), {
      rootMargin: '160px 0px',
    })
    io.observe(root)
    start()

    return () => {
      stop()
      io.disconnect()
    }
  }, [])

  const copy = (
    {
      ru: {
        specOverline: 'Инженерный контур',
        specTitle: 'Один стек для iOS, Android, Desktop и Web',
        specHintIdle: 'Наведите на продукт выше, чтобы подсветить задействованные языки',
        specHintActive: (title: string) => `Активный контур продукта: ${title}`,
        cta: 'Подробнее в разделе Работы',
        metrics: [
          ['60 FPS', 'Плавность интерфейса'],
          ['6 технологий', 'Клиент, натив, ML и Go'],
          ['2 продукта', 'Собственная разработка'],
          ['Full-cycle', 'От идеи до релиза'],
        ],
        mindflowStems: ['4 стема FLAC', 'Сон 7ч 40м', 'LPF · Reverb'],
        msgBubbleIn: 'Ключи устройств сверены',
        msgBubbleOut: 'WebSocket · Go 1.23 без потерь',
      },
      en: {
        specOverline: 'Engineering stack',
        specTitle: 'One unified stack for iOS, Android, Desktop & Web',
        specHintIdle: 'Hover a product card above to highlight its active language stack',
        specHintActive: (title: string) => `Active stack for: ${title}`,
        cta: 'View in Work portfolio',
        metrics: [
          ['60 FPS', 'Fluid motion budget'],
          ['6 core tools', 'Client, Native, ML & Go'],
          ['2 products', 'Independent R&D'],
          ['Full-cycle', 'Concept to launch'],
        ],
        mindflowStems: ['4 FLAC Stems', 'Sleep 7h 40m', 'LPF · Reverb'],
        msgBubbleIn: 'Device keys verified',
        msgBubbleOut: 'WebSocket · Go 1.23 zero-drop',
      },
      de: {
        specOverline: 'Engineering-Stack',
        specTitle: 'Ein einheitlicher Stack für iOS, Android, Desktop & Web',
        specHintIdle: 'Fahren Sie über ein Produkt oben, um die aktiven Sprachen hervorzuheben',
        specHintActive: (title: string) => `Aktiver Stack für: ${title}`,
        cta: 'Im Portfolio ansehen',
        metrics: [
          ['60 FPS', 'Flüssige Oberfläche'],
          ['6 Kerntools', 'Client, Native, ML & Go'],
          ['2 Produkte', 'Eigenes R&D'],
          ['Full-Cycle', 'Konzept bis Release'],
        ],
        mindflowStems: ['4 FLAC-Stems', 'Schlaf 7h 40m', 'LPF · Reverb'],
        msgBubbleIn: 'Geräteschlüssel geprüft',
        msgBubbleOut: 'WebSocket · Go 1.23 verlustfrei',
      },
      zh: {
        specOverline: '工程技术栈',
        specTitle: '一套统一技术栈贯通 iOS、Android、桌面端与 Web',
        specHintIdle: '悬停上方产品卡片，高亮查看其所采用的编程语言栈',
        specHintActive: (title: string) => `当前激活产品栈：${title}`,
        cta: '在作品集中查看',
        metrics: [
          ['60 FPS', '满帧流畅预算'],
          ['6 项核心技术', '客户端·原生·ML·Go'],
          ['2 款自研产品', '独立研发 R&D'],
          ['全周期交付', '从构想到上线'],
        ],
        mindflowStems: ['4 轨 FLAC', '睡眠 7h 40m', 'LPF · Reverb'],
        msgBubbleIn: '设备密钥已校验',
        msgBubbleOut: 'WebSocket · Go 1.23 零丢包',
      },
    } satisfies Record<
      Locale,
      {
        specOverline: string
        specTitle: string
        specHintIdle: string
        specHintActive: (title: string) => string
        cta: string
        metrics: Array<[string, string]>
        mindflowStems: string[]
        msgBubbleIn: string
        msgBubbleOut: string
      }
    >
  )[locale]

  const handleNav = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    onNavigate(`/${locale}/work#mobile-products`)
  }

  const handleCardActivate = (event: MouseEvent<HTMLElement>) => {
    if (event.target instanceof Element && event.target.closest('a, button')) return
    onNavigate(`/${locale}/work#mobile-products`)
  }

  return (
    <div className="mob-showcase-wrap" ref={wrapRef}>
      {/* 2-Column Product Showcase */}
      <div className="mob-triptych-grid" data-reveal onMouseLeave={() => setHoveredApp(null)}>
        {cards.map((card, index) => {
          const isFocused = hoveredApp === index
          return (
            <article
              key={card.title}
              onClick={handleCardActivate}
              onMouseEnter={() => setHoveredApp(index)}
              onFocus={() => setHoveredApp(index)}
              onBlur={() => setHoveredApp(null)}
              className={`mob-product-card${isFocused ? ' is-focused' : ''}`}
            >
              <span className="sys-workbench-rim" aria-hidden="true" />

              {/* Bespoke Product Live Telemetry Viewport */}
              <div className="mob-preview-stage" aria-hidden="true">
                <div className="sys-workbench-dots-bg" />

                {index === 0 && (
                  <div className="mob-telemetry mob-telemetry--mindflow">
                    <div className="mob-telemetry-bar">
                      <code>SCENE INTENT AI</code>
                      <em>48 kHz · Core ML / LiteRT</em>
                    </div>

                    <div className="mob-eq-bars">
                      {Array.from({ length: MAIN_BAR_COUNT }, (_, i) => (
                        <span
                          key={i}
                          ref={(el) => {
                            mainBarsRef.current[i] = el
                          }}
                          style={{ height: `${28 + ((i * 19) % 58)}%` }}
                        />
                      ))}
                    </div>

                    <div className="mob-stem-row">
                      {copy.mindflowStems.map((stem) => (
                        <span key={stem}>{stem}</span>
                      ))}
                    </div>
                  </div>
                )}

                {index === 1 && (
                  <div className="mob-telemetry mob-telemetry--messenger">
                    <div className="mob-telemetry-bar">
                      <code>WSS / GO 1.23 HUB</code>
                      <em className="is-green">RTT 11 ms</em>
                    </div>

                    <div className="mob-chat-stream">
                      <div className="mob-bubble mob-bubble--in">
                        <span>{copy.msgBubbleIn}</span>
                        <code>X25519</code>
                      </div>
                      <div className="mob-bubble mob-bubble--out">
                        <span>{copy.msgBubbleOut}</span>
                        <Check />
                      </div>
                    </div>

                    <div className="mob-node-route">
                      <span>Flutter</span>
                      <i />
                      <span>Go</span>
                      <i />
                      <span>PostgreSQL & Redis</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Card Editorial Body */}
              <div className="mob-product-body">
                <div className="mob-product-head">
                  <div className="bento-eyebrow-row">
                    <span className="dna-kinetic-num">0{index + 1}</span>
                    <span className="mob-product-type">{card.type}</span>
                  </div>
                  <div className="mob-product-head-actions">
                    {index === 0 && (
                      <a
                        href={profile.mindflowInstagram}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => e.stopPropagation()}
                        className="social-icon-btn social-icon-btn--sm"
                        aria-label="MindFlow Instagram"
                        title="MindFlow · Instagram"
                      >
                        <InstagramIcon />
                      </a>
                    )}
                    <span className="bento-row-arrow" aria-hidden="true">
                      <ArrowUpRight />
                    </span>
                  </div>
                </div>

                <div className="mob-product-title-row">
                  <h3>
                    <a
                      href={`/${locale}/work#mobile-products`}
                      onClick={handleNav}
                      style={{ color: 'inherit', textDecoration: 'none' }}
                    >
                      {card.title}
                    </a>
                  </h3>
                  <span className="bento-status-pill">
                    <i />
                    {card.status}
                  </span>
                </div>

                <p>{card.description}</p>

                <div className="bento-tag-row">
                  {card.tags.slice(0, 5).map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </div>
            </article>
          )
        })}
      </div>

      {/* Unified Horizontal Engineering Stack & Telemetry Dock */}
      <div className="mob-stack-dock" data-reveal>
        <span className="sys-workbench-rim" aria-hidden="true" />

        <div className="mob-stack-dock-top">
          <div className="mob-stack-dock-copy">
            <span className="bento-spec-overline">{copy.specOverline}</span>
            <h3>{copy.specTitle}</h3>
            <p>
              {hoveredApp !== null
                ? copy.specHintActive(cards[hoveredApp].title)
                : copy.specHintIdle}
            </p>
          </div>

          <div className="mob-stack-chips">
            {stackIcons.map((icon) => {
              const isHighlighted =
                hoveredApp === null || (icon.apps as readonly number[]).includes(hoveredApp)
              const isSpotlight =
                hoveredApp !== null && (icon.apps as readonly number[]).includes(hoveredApp)
              return (
                <div
                  key={icon.id}
                  className={`mob-lang-chip${isSpotlight ? ' is-spotlight' : ''}${
                    !isHighlighted ? ' is-dimmed' : ''
                  }`}
                >
                  <img src={icon.src} alt={icon.name} loading="lazy" />
                  <span>{icon.name}</span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="mob-stack-dock-bottom">
          <div className="mob-dock-metrics">
            {copy.metrics.map(([val, label]) => (
              <div key={val}>
                <strong>{val}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>

          <a
            href={`/${locale}/work#mobile-products`}
            onClick={handleNav}
            className="button button-accent button--compact"
          >
            {copy.cta}
            <ArrowRight />
          </a>
        </div>
      </div>
    </div>
  )
}
