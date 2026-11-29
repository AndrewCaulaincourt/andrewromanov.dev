import { useState } from 'react'
import { ArrowRight, Check } from 'lucide-react'
import { type Locale } from './content'

type WorkbenchProps = {
  locale: Locale
  activeStage: number
  onSelectStage: (index: number) => void
}

const swatches = [
  { hex: '#050507', name: 'Space Black', meta: 'BG Base', light: false, accent: false },
  { hex: '#14151C', name: 'Obsidian', meta: 'Surface 01', light: false, accent: false },
  { hex: '#F5F5F7', name: 'Titanium', meta: '15.8:1 AAA', light: true, accent: false },
  { hex: '#FF551A', name: 'Action Orange', meta: 'Primary Accent', light: false, accent: true },
] as const

const vitals: ReadonlyArray<{ score: number; key: string; label: Record<Locale, string> }> = [
  {
    score: 99,
    key: 'performance',
    label: { ru: 'Скорость', en: 'Performance', de: 'Performance', zh: '性能' },
  },
  {
    score: 100,
    key: 'accessibility',
    label: { ru: 'Доступность', en: 'Accessibility', de: 'Barrierefreiheit', zh: '无障碍' },
  },
  {
    score: 100,
    key: 'architecture',
    label: { ru: 'Архитектура', en: 'Best Practices', de: 'Architektur', zh: '工程规范' },
  },
  {
    score: 100,
    key: 'seo',
    label: { ru: 'SEO', en: 'SEO', de: 'SEO', zh: 'SEO' },
  },
]

export default function HomeSystemWorkbench({
  locale,
  activeStage,
  onSelectStage,
}: WorkbenchProps) {
  const [demoState, setDemoState] = useState<'default' | 'hover' | 'focus'>('hover')

  const stageFiles = [
    'system / 01-art-direction.spec',
    'system / 02-design-tokens.cad',
    'system / 03-motion-engine.tsx',
    'system / 04-production-vitals.live',
  ]

  const copy = (
    {
      ru: {
        tabsAriaLabel: 'Этапы системы',
        stageStatus: [
          'Визуальная система активна',
          'Токены синхронизированы',
          'Сборка без просадок 60 FPS',
          'Готово к боевому трафику',
        ],
        h1Sample: 'ИНЖЕНЕРНЫЙ ХАРАКТЕР',
        h2Sample: 'ЕДИНАЯ СИСТЕМА ПРОДУКТА',
        bodySample: 'Оптический баланс пропорций, света и модульной сетки.',
        cadTitle: 'Интерактивный чертёж компонента',
        states: [
          ['default', 'Покой'],
          ['hover', 'Наведение'],
          ['focus', 'Фокус'],
        ] as const,
        btnPrimary: 'Запустить проект',
        tokens: [
          ['--hairline', '0.5px Retina'],
          ['--radius-pill', '9999px'],
          ['--grid-unit', '8pt модуль'],
          ['--surface', '#14151C'],
        ],
        codeBadge: 'Strict TS / ESNext',
        motionLabel: 'cubic-bezier(0.16, 1, 0.3, 1)',
        fpsBadge: '60.0 FPS (16.6 мс)',
        metrics: [
          ['TTFB', '34 мс'],
          ['FCP', '0.38 с'],
          ['LCP', '0.68 с'],
          ['CLS', '0.00'],
        ],
        checks: [
          ['Мультиязычная маршрутизация и микроразметка SEO', 'Indexed'],
          ['Сжатие ассетов, кеширование и мгновенный отклик страниц', 'Edge Ready'],
          ['События аналитики, валидация форм и связка с Telegram', 'Active'],
        ],
      },
      en: {
        tabsAriaLabel: 'System stages',
        stageStatus: [
          'Visual direction locked',
          'Design tokens synced',
          'Zero-jank 60 FPS build',
          'Production ready',
        ],
        h1Sample: 'ENGINEERED CHARACTER',
        h2Sample: 'UNIFIED PRODUCT SYSTEM',
        bodySample: 'Optical balance of proportion, contrast, and Swiss grid.',
        cadTitle: 'Interactive component CAD spec',
        states: [
          ['default', 'Default'],
          ['hover', 'Hover'],
          ['focus', 'Focus'],
        ] as const,
        btnPrimary: 'Launch project',
        tokens: [
          ['--hairline', '0.5px Retina'],
          ['--radius-pill', '9999px'],
          ['--grid-unit', '8pt scale'],
          ['--surface', '#14151C'],
        ],
        codeBadge: 'Strict TS / ESNext',
        motionLabel: 'cubic-bezier(0.16, 1, 0.3, 1)',
        fpsBadge: '60.0 FPS (16.6 ms)',
        metrics: [
          ['TTFB', '34 ms'],
          ['FCP', '0.38 s'],
          ['LCP', '0.68 s'],
          ['CLS', '0.00'],
        ],
        checks: [
          ['Multilingual canonical routing & structured SEO metadata', 'Indexed'],
          ['Optimized bundles, caching & sub-second page transitions', 'Edge Ready'],
          ['Analytics events, form validation & Telegram brief sync', 'Active'],
        ],
      },
      de: {
        tabsAriaLabel: 'Systemphasen',
        stageStatus: [
          'Visuelles System aktiv',
          'Design-Tokens synchron',
          'Stabile 60-FPS-Architektur',
          'Produktionsbereit',
        ],
        h1Sample: 'INGENIEUR-CHARAKTER',
        h2Sample: 'EINHEITLICHES PRODUKTSYSTEM',
        bodySample: 'Optische Balance aus Proportion, Kontrast und Schweizer Raster.',
        cadTitle: 'Komponenten-CAD-Spezifikation',
        states: [
          ['default', 'Ruhe'],
          ['hover', 'Hover'],
          ['focus', 'Fokus'],
        ] as const,
        btnPrimary: 'Projekt starten',
        tokens: [
          ['--hairline', '0.5px Retina'],
          ['--radius-pill', '9999px'],
          ['--grid-unit', '8pt Raster'],
          ['--surface', '#14151C'],
        ],
        codeBadge: 'Strict TS / ESNext',
        motionLabel: 'cubic-bezier(0.16, 1, 0.3, 1)',
        fpsBadge: '60.0 FPS (16.6 ms)',
        metrics: [
          ['TTFB', '34 ms'],
          ['FCP', '0.38 s'],
          ['LCP', '0.68 s'],
          ['CLS', '0.00'],
        ],
        checks: [
          ['Mehrsprachiges Routing & strukturierte SEO-Metadaten', 'Indexed'],
          ['Optimierte Bundles, Edge-Caching & schnelle Seitenwechsel', 'Edge Ready'],
          ['Analytics-Events, Formularvalidierung & Direkt-Briefing', 'Active'],
        ],
      },
      zh: {
        tabsAriaLabel: '系统阶段',
        stageStatus: [
          '视觉规范已锁定',
          '设计令牌已同步',
          '60 FPS 零卡顿构建',
          '生产环境就绪',
        ],
        h1Sample: '工程级产品质感',
        h2Sample: '一体化数字产品系统',
        bodySample: '比例、光影对比与瑞士模块化网格的光学平衡。',
        cadTitle: '交互式组件 CAD 规范',
        states: [
          ['default', '默认'],
          ['hover', '悬停'],
          ['focus', '聚焦'],
        ] as const,
        btnPrimary: '启动项目',
        tokens: [
          ['--hairline', '0.5px Retina'],
          ['--radius-pill', '9999px'],
          ['--grid-unit', '8pt 模数'],
          ['--surface', '#14151C'],
        ],
        codeBadge: 'Strict TS / ESNext',
        motionLabel: 'cubic-bezier(0.16, 1, 0.3, 1)',
        fpsBadge: '60.0 FPS (16.6 ms)',
        metrics: [
          ['TTFB', '34 ms'],
          ['FCP', '0.38 s'],
          ['LCP', '0.68 s'],
          ['CLS', '0.00'],
        ],
        checks: [
          ['四语规范化路由与结构化 SEO 元数据', 'Indexed'],
          ['资源极致压缩、边缘缓存与亚秒级页面切换', 'Edge Ready'],
          ['数据分析埋点、表单校验与邮件 / PDF 需求同步', 'Active'],
        ],
      },
    } satisfies Record<
      Locale,
      {
        tabsAriaLabel: string
        stageStatus: string[]
        h1Sample: string
        h2Sample: string
        bodySample: string
        cadTitle: string
        states: ReadonlyArray<readonly ['default' | 'hover' | 'focus', string]>
        btnPrimary: string
        tokens: Array<[string, string]>
        codeBadge: string
        motionLabel: string
        fpsBadge: string
        metrics: Array<[string, string]>
        checks: Array<[string, string]>
      }
    >
  )[locale]

  const radius = 25
  const circumference = 2 * Math.PI * radius

  return (
    <div className="sys-workbench" data-stage={activeStage}>
      <span className="sys-workbench-rim" aria-hidden="true" />
      <div className="sys-workbench-dots-bg" aria-hidden="true" />

      {/* Locked Top Hardware/Studio Header */}
      <header className="sys-workbench-bar">
        <div className="sys-workbench-file">
          <span className="sys-window-lights" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <code>{stageFiles[activeStage]}</code>
        </div>

        <div className="sys-workbench-tabs" role="tablist" aria-label={copy.tabsAriaLabel}>
          <span
            className="sys-tab-glider"
            style={{ transform: `translateX(${activeStage * 100}%)` }}
            aria-hidden="true"
          />
          {[0, 1, 2, 3].map((idx) => (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={activeStage === idx}
              className={activeStage === idx ? 'is-active' : undefined}
              onClick={() => onSelectStage(idx)}
            >
              0{idx + 1}
            </button>
          ))}
        </div>
      </header>

      {/* Strictly Fixed-Dimension Viewport (Zero Height Shift) */}
      <div className="sys-workbench-viewport">
        {/* ===============================================================
            PANEL 01 — ART DIRECTION, OPTICAL TYPOGRAPHY & MATERIAL PALETTE
           =============================================================== */}
        <div className={`sys-panel${activeStage === 0 ? ' is-active' : ''}`} aria-hidden={activeStage !== 0}>
          <div className="sys-type-stage">
            <div className="sys-type-glyph-box">
              <span className="sys-cap-tag">CAP 72</span>
              <span className="sys-guide-line sys-guide-line--top" />
              <span className="sys-guide-line sys-guide-line--x" />
              <span className="sys-type-glyph">Aa</span>
              <span className="sys-guide-line sys-guide-line--bottom" />
              <span className="sys-base-tag">BASE 0.0</span>
            </div>

            <div className="sys-type-ladder">
              <div className="sys-ladder-row">
                <code>H1 88 / 300</code>
                <strong className="sys-sample-h1">{copy.h1Sample}</strong>
              </div>
              <div className="sys-ladder-row">
                <code>H2 58 / 400</code>
                <strong className="sys-sample-h2">{copy.h2Sample}</strong>
              </div>
              <div className="sys-ladder-row">
                <code>P 16 / 400</code>
                <span className="sys-sample-body">{copy.bodySample}</span>
              </div>
            </div>
          </div>

          <div className="sys-swatch-grid">
            {swatches.map((swatch) => (
              <div
                key={swatch.hex}
                className={`sys-swatch${swatch.accent ? ' is-accent' : ''}`}
              >
                <div
                  className="sys-swatch-chip"
                  style={{
                    background: swatch.hex,
                    borderColor: swatch.light ? 'transparent' : 'rgba(255,255,255,0.12)',
                  }}
                >
                  <span className="sys-swatch-sheen" />
                </div>
                <div className="sys-swatch-info">
                  <strong>{swatch.name}</strong>
                  <code>{swatch.hex}</code>
                  <small>{swatch.meta}</small>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ===============================================================
            PANEL 02 — UX/UI CAD ANATOMY & INTERACTIVE STATE TOKENS
           =============================================================== */}
        <div className={`sys-panel${activeStage === 1 ? ' is-active' : ''}`} aria-hidden={activeStage !== 1}>
          <div className="sys-cad-canvas">
            <div className="sys-cad-toolbar">
              <span>{copy.cadTitle}</span>
              <div className="sys-state-pills">
                {copy.states.map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    className={demoState === key ? 'is-active' : undefined}
                    onMouseEnter={() => setDemoState(key)}
                    onClick={() => setDemoState(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="sys-cad-stage">
              <span className="sys-cad-cross sys-cad-cross--tl" aria-hidden="true" />
              <span className="sys-cad-cross sys-cad-cross--tr" aria-hidden="true" />
              <span className="sys-cad-cross sys-cad-cross--bl" aria-hidden="true" />
              <span className="sys-cad-cross sys-cad-cross--br" aria-hidden="true" />

              <div className="sys-cad-measure-v" aria-hidden="true">
                <i />
                <code>46px</code>
                <i />
              </div>

              <div className={`sys-cad-button is-${demoState}`}>
                <span className="sys-cad-pad-guide" aria-hidden="true">
                  22px
                </span>
                <strong>{copy.btnPrimary}</strong>
                <span className="sys-cad-disc">
                  <ArrowRight />
                </span>
                <span className="sys-cad-radius-tag" aria-hidden="true">
                  r = 999px, disc 30px
                </span>
              </div>
            </div>
          </div>

          <div className="sys-token-ledger">
            {copy.tokens.map(([token, val]) => (
              <div className="sys-token-cell" key={token}>
                <code>{token}</code>
                <strong>{val}</strong>
              </div>
            ))}
          </div>
        </div>

        {/* ===============================================================
            PANEL 03 — PRODUCTION TYPESCRIPT & 60 FPS SPRING OSCILLOSCOPE
           =============================================================== */}
        <div className={`sys-panel${activeStage === 2 ? ' is-active' : ''}`} aria-hidden={activeStage !== 2}>
          <div className="sys-ide-card">
            <div className="sys-ide-head">
              <span>motion-engine.tsx</span>
              <em>{copy.codeBadge}</em>
            </div>
            <div className="sys-ide-lines">
              <div>
                <span className="ln">01</span>
                <span>
                  <i className="kw">const</i> spring = <i className="fn">cubicBezier</i>(
                  <i className="num">0.16, 1, 0.3, 1</i>)
                </span>
              </div>
              <div className="is-highlight">
                <span className="ln">02</span>
                <span>
                  <i className="kw">export const</i> transition = {'{'} duration:{' '}
                  <i className="num">440</i>, ease: spring {'}'}
                </span>
              </div>
              <div>
                <span className="ln">03</span>
                <span>
                  <i className="kw">export function</i> <i className="fn">StageView</i>({'{'}{' '}
                  active {'}'}) {'{'}
                </span>
              </div>
              <div>
                <span className="ln">04</span>
                <span>
                  {'  '}
                  <i className="kw">return</i> &lt;<i className="tag">MotionLayer</i> config=
                  {'{'}transition{'}'} gpu /&gt;
                </span>
              </div>
              <div>
                <span className="ln">05</span>
                <span>{'}'}</span>
              </div>
            </div>
          </div>

          <div className="sys-scope-card">
            <div className="sys-motion-head">
              <code>{copy.motionLabel}</code>
              <em>{copy.fpsBadge}</em>
            </div>

            <svg className="sys-scope-svg" viewBox="0 0 400 108" fill="none" aria-hidden="true">
              <defs>
                <linearGradient id="sysCurveFill" x1="0" y1="14" x2="0" y2="94" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FF551A" stopOpacity="0.26" />
                  <stop offset="100%" stopColor="#FF551A" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="sysCurveStroke" x1="20" y1="90" x2="380" y2="18" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FF551A" />
                  <stop offset="65%" stopColor="#FF7A45" />
                  <stop offset="100%" stopColor="#FFFFFF" />
                </linearGradient>
              </defs>

              {/* Coordinate Grid */}
              <line x1="24" y1="90" x2="376" y2="90" stroke="rgba(255,255,255,0.08)" strokeWidth="0.75" />
              <line x1="24" y1="54" x2="376" y2="54" stroke="rgba(255,255,255,0.04)" strokeDasharray="2 4" strokeWidth="0.75" />
              <line x1="24" y1="18" x2="376" y2="18" stroke="rgba(255,255,255,0.07)" strokeDasharray="3 4" strokeWidth="0.75" />
              <line x1="112" y1="14" x2="112" y2="92" stroke="rgba(255,255,255,0.04)" strokeWidth="0.75" />
              <line x1="200" y1="14" x2="200" y2="92" stroke="rgba(255,255,255,0.04)" strokeWidth="0.75" />
              <line x1="288" y1="14" x2="288" y2="92" stroke="rgba(255,255,255,0.04)" strokeWidth="0.75" />

              {/* Control Handle Vector P0 -> P1 */}
              <line x1="24" y1="90" x2="80" y2="18" stroke="rgba(255,122,69,0.45)" strokeDasharray="3 3" strokeWidth="1" />

              {/* Area Fill + Main Spring Curve */}
              <path d="M 24 90 C 80 18, 130 18, 376 18 L 376 90 Z" fill="url(#sysCurveFill)" />
              <path
                d="M 24 90 C 80 18, 130 18, 376 18"
                stroke="url(#sysCurveStroke)"
                strokeWidth="2.2"
                strokeLinecap="round"
              />

              {/* Anchor & Control Nodes */}
              <circle cx="80" cy="18" r="3.5" fill="#090A0E" stroke="#FF7A45" strokeWidth="1.5" />
              <text x="90" y="13" fill="rgba(255,122,69,0.85)" fontSize="9.5" fontFamily="monospace">
                P1(0.16, 1.0)
              </text>
              <circle cx="24" cy="90" r="3.5" fill="#F5F5F7" />
              <circle cx="376" cy="18" r="4" fill="#FF551A" />
            </svg>

            <div className="sys-motion-track" aria-hidden="true">
              <span className="sys-motion-puck" />
            </div>
          </div>
        </div>

        {/* ===============================================================
            PANEL 04 — CORE WEB VITALS, TIMING TELEMETRY & INFRASTRUCTURE
           =============================================================== */}
        <div className={`sys-panel${activeStage === 3 ? ' is-active' : ''}`} aria-hidden={activeStage !== 3}>
          <div className="sys-vitals-grid">
            {vitals.map((item, idx) => {
              const offset =
                activeStage === 3
                  ? circumference * (1 - item.score / 100)
                  : circumference * 0.72
              return (
                <div className="sys-vital-card" key={item.key}>
                  <div className="sys-vital-ring">
                    <svg viewBox="0 0 64 64" aria-hidden="true">
                      <defs>
                        <linearGradient id={`vitalGrad${idx}`} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#FF551A" />
                          <stop offset="100%" stopColor="#FF9466" />
                        </linearGradient>
                      </defs>
                      <circle
                        cx="32"
                        cy="32"
                        r={radius}
                        fill="none"
                        stroke="rgba(255,255,255,0.07)"
                        strokeWidth="3"
                      />
                      <circle
                        cx="32"
                        cy="32"
                        r={radius}
                        fill="none"
                        stroke={`url(#vitalGrad${idx})`}
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                        transform="rotate(-90 32 32)"
                        style={{
                          transition: `stroke-dashoffset ${0.7 + idx * 0.08}s cubic-bezier(0.16, 1, 0.3, 1)`,
                        }}
                      />
                    </svg>
                    <strong>{item.score}</strong>
                  </div>
                  <span>{item.label[locale]}</span>
                </div>
              )
            })}
          </div>

          <div className="sys-metrics-strip">
            {copy.metrics.map(([metric, val]) => (
              <div className="sys-metric-pill" key={metric}>
                <code>{metric}</code>
                <strong>{val}</strong>
              </div>
            ))}
          </div>

          <div className="sys-launch-checks">
            {copy.checks.map(([label, status]) => (
              <div className="sys-launch-row" key={label}>
                <span className="sys-check-icon">
                  <Check />
                </span>
                <p>{label}</p>
                <em>{status}</em>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Locked Bottom Telemetry Footer */}
      <footer className="sys-workbench-foot">
        <div className="sys-foot-status">
          <i />
          <span>{copy.stageStatus[activeStage]}</span>
        </div>
        <div className="sys-foot-progress" aria-hidden="true">
          <span style={{ transform: `scaleX(${(activeStage + 1) * 0.25})` }} />
        </div>
        <code>0{activeStage + 1} / 04</code>
      </footer>
    </div>
  )
}
