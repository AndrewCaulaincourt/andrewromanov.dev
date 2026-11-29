import {
  Camera,
  Geometry,
  Mesh,
  Program,
  Renderer,
  Texture,
  Transform,
  type OGLRenderingContext,
} from 'ogl'
import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
} from 'react'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { profile, type Locale } from './content'
import { InstagramIcon } from './SocialIcons'
import { smoothScrollTo } from './smoothMotion'

type MobileProductItem = {
  readonly code: string
  readonly title: string
  readonly status: string
  readonly role: string
  readonly text: string
  readonly tags: readonly string[]
}

type WorkMobilePhoneShowcaseProps = {
  locale: Locale
  sectionLabel: string
  nextLinkLabel: string
  title: string
  intro: string
  products: readonly MobileProductItem[]
  onNavigate: (to: string) => void
  onActiveChange?: (index: number) => void
}

type GlbAccessor = {
  bufferView: number
  byteOffset?: number
  componentType: number
  count: number
  type: 'SCALAR' | 'VEC2' | 'VEC3' | 'VEC4'
  min?: number[]
  max?: number[]
}

type GlbBufferView = {
  buffer: number
  byteOffset?: number
  byteLength: number
  byteStride?: number
}

type GlbJson = {
  meshes: Array<{
    primitives: Array<{
      attributes: Record<string, number>
      indices?: number
      material?: number
      mode?: number
    }>
  }>
  materials?: Array<{
    pbrMetallicRoughness?: {
      baseColorFactor?: [number, number, number, number]
      baseColorTexture?: { index: number }
      metallicRoughnessTexture?: { index: number }
    }
    emissiveTexture?: { index: number }
    normalTexture?: { index: number }
    occlusionTexture?: { index: number }
  }>
  textures?: Array<{ source: number }>
  images?: Array<{ bufferView: number; mimeType?: string }>
  accessors: GlbAccessor[]
  bufferViews: GlbBufferView[]
}

const CARD_DRUM_RADIUS = 380
const CARD_STEP_DEG = 56
const AUTO_ADVANCE_MS = 4400

type AppScreenSlideDef = {
  id: string
  label: Record<Locale, string>
  imageSrc?: string
  proceduralVariant: number
}

// Declarative multi-screen gallery per product: drop high-res screenshots into public/screens/ and list them here
const APP_SCREEN_GALLERIES: ReadonlyArray<ReadonlyArray<AppScreenSlideDef>> = [
  // 01: MindFlow (7 real app screens)
  [
    {
      id: 'mf-home',
      label: {
        ru: 'Форматы сессий',
        en: 'Session Formats',
        de: 'Sitzungsformate',
        zh: '专注模式',
      },
      imageSrc: '/screens/mindflow-screen.jpg',
      proceduralVariant: 0,
    },
    {
      id: 'mf-catalog',
      label: {
        ru: 'Работа и фокус',
        en: 'Focus & Soundscapes',
        de: 'Fokus & Klangwelten',
        zh: '专注与声景',
      },
      imageSrc: '/screens/mindflow-catalog.jpg',
      proceduralVariant: 0,
    },
    {
      id: 'mf-player',
      label: {
        ru: 'AI-плеер Deep Work',
        en: 'AI Engine · Deep Work',
        de: 'KI-Player · Deep Work',
        zh: 'AI 播放器 · 深度工作',
      },
      imageSrc: '/screens/mindflow-player.jpg',
      proceduralVariant: 0,
    },
    {
      id: 'mf-soundmap',
      label: {
        ru: 'Звуковая карта',
        en: '2D Sound Map',
        de: '2D-Klangkarte',
        zh: '2D 声场地图',
      },
      imageSrc: '/screens/mindflow-soundmap.jpg',
      proceduralVariant: 0,
    },
    {
      id: 'mf-timer',
      label: {
        ru: 'Таймер медитации',
        en: 'Session Timer',
        de: 'Sitzungs-Timer',
        zh: '冥想计时器',
      },
      imageSrc: '/screens/mindflow-timer.jpg',
      proceduralVariant: 0,
    },
    {
      id: 'mf-progress',
      label: {
        ru: 'Цифровая душа',
        en: 'Progress & Digital Soul',
        de: 'Fortschritt & Profil',
        zh: '成长与数字灵魂',
      },
      imageSrc: '/screens/mindflow-progress.jpg',
      proceduralVariant: 0,
    },
    {
      id: 'mf-weekly',
      label: {
        ru: 'Итоги недели',
        en: 'Weekly Insights',
        de: 'Wochenbilanz',
        zh: '每周洞察',
      },
      imageSrc: '/screens/mindflow-weekly.jpg',
      proceduralVariant: 0,
    },
  ],
  // 02: Messenger (7 real app screens)
  [
    {
      id: 'msg-moments',
      label: {
        ru: 'Чаты и моменты',
        en: 'Chats & Moments',
        de: 'Chats & Momente',
        zh: '对话与动态',
      },
      imageSrc: '/screens/messenger-screen.jpg',
      proceduralVariant: 1,
    },
    {
      id: 'msg-chats',
      label: {
        ru: 'Лента диалогов',
        en: 'Encrypted Chats',
        de: 'Verschlüsselte Chats',
        zh: '加密会话列表',
      },
      imageSrc: '/screens/messenger-chats.jpg',
      proceduralVariant: 1,
    },
    {
      id: 'msg-calls',
      label: {
        ru: 'Аудио и видеозвонки',
        en: 'Voice & Video Calls',
        de: 'Sprach- & Videoanrufe',
        zh: '音视频通话',
      },
      imageSrc: '/screens/messenger-calls.jpg',
      proceduralVariant: 1,
    },
    {
      id: 'msg-contacts',
      label: {
        ru: 'Список контактов',
        en: 'Contacts',
        de: 'Kontakte',
        zh: '联系人列表',
      },
      imageSrc: '/screens/messenger-contacts.jpg',
      proceduralVariant: 1,
    },
    {
      id: 'msg-profile',
      label: {
        ru: 'Профиль и канал',
        en: 'Contact Profile',
        de: 'Kontaktprofil',
        zh: '联系人与频道',
      },
      imageSrc: '/screens/messenger-profile.png',
      proceduralVariant: 1,
    },
    {
      id: 'msg-files',
      label: {
        ru: 'Общие файлы',
        en: 'Shared Files',
        de: 'Geteilte Dateien',
        zh: '共享文件',
      },
      imageSrc: '/screens/messenger-files.png',
      proceduralVariant: 1,
    },
    {
      id: 'msg-voice',
      label: {
        ru: 'Голосовые и видео',
        en: 'Voice & Video Notes',
        de: 'Sprach- & Videonotizen',
        zh: '语音与视频消息',
      },
      imageSrc: '/screens/messenger-voice.png',
      proceduralVariant: 1,
    },
  ],
]

function loadRawScreenImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rad = Math.min(r, w * 0.5, h * 0.5)
  ctx.beginPath()
  ctx.moveTo(x + rad, y)
  ctx.arcTo(x + w, y, x + w, y + h, rad)
  ctx.arcTo(x + w, y + h, x, y + h, rad)
  ctx.arcTo(x, y + h, x, y, rad)
  ctx.arcTo(x, y, x + w, y, rad)
  ctx.closePath()
}

function drawIosChrome(ctx: CanvasRenderingContext2D, W: number, H: number) {
  ctx.save()
  ctx.fillStyle = '#f5f6fa'
  ctx.font = '600 30px -apple-system, BlinkMacSystemFont, "Inter", sans-serif'
  ctx.textBaseline = 'middle'
  ctx.fillText('9:41', 78, 74)

  // Cellular bars
  const bx = W - 210
  const by = 84
  for (let i = 0; i < 4; i += 1) {
    const bh = 10 + i * 5
    drawRoundedRect(ctx, bx + i * 11, by - bh, 7, bh, 2.5)
    ctx.fill()
  }

  // Wi-Fi arcs
  ctx.strokeStyle = '#f5f6fa'
  ctx.lineWidth = 4
  ctx.lineCap = 'round'
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath()
    ctx.arc(W - 138, 84, 7 + i * 7.5, -Math.PI * 0.76, -Math.PI * 0.24)
    ctx.stroke()
  }

  // Battery capsule
  ctx.strokeStyle = 'rgba(245, 246, 250, 0.55)'
  ctx.lineWidth = 3
  drawRoundedRect(ctx, W - 104, 61, 52, 25, 8)
  ctx.stroke()
  ctx.fillStyle = '#f5f6fa'
  drawRoundedRect(ctx, W - 99, 66, 38, 15, 4.5)
  ctx.fill()
  drawRoundedRect(ctx, W - 49, 69, 4, 9, 2)
  ctx.fill()

  // Bottom iOS Home Indicator
  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)'
  drawRoundedRect(ctx, (W - 290) * 0.5, H - 36, 290, 10, 5)
  ctx.fill()
  ctx.restore()
}

function buildAppScreenCanvas(appIndex: number, locale: Locale): HTMLCanvasElement {
  const W = 900
  const H = 1952
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  const screenCopy = (
    {
      ru: {
        focusTitle: 'Глубокий фокус',
        stemHeader: '4 СТЕМА · СИНХРОННЫЙ ТРАНСПОРТ',
        msgIn1: 'Go 1.23 WebSocket хаб активен,',
        msgIn2: '23 миграции PostgreSQL 16 в норме.',
        msgOut1: 'Принято. Очередь сообщений без',
        msgOut2: 'дублей и защита экрана работают.',
        inputPlaceholder: 'Зашифрованное сообщение...',
      },
      en: {
        focusTitle: 'Deep Focus Flow',
        stemHeader: '4-STEM FRAME-ACCURATE MIX',
        msgIn1: 'Go 1.23 WebSocket hub online,',
        msgIn2: '23 PostgreSQL 16 migrations synced.',
        msgOut1: 'Verified. Idempotent offline queue',
        msgOut2: '& Swift/Kotlin screen shield active.',
        inputPlaceholder: 'Encrypted message...',
      },
      de: {
        focusTitle: 'Tiefer Fokus-Flow',
        stemHeader: '4-STEM · SYNCHRONER MIX',
        msgIn1: 'Go 1.23 WebSocket-Hub aktiv,',
        msgIn2: '23 PostgreSQL-16-Migrationen synchron.',
        msgOut1: 'Bestätigt. Idempotente Offline-Queue',
        msgOut2: '& Swift/Kotlin-Screenshield aktiv.',
        inputPlaceholder: 'Verschlüsselte Nachricht...',
      },
      zh: {
        focusTitle: '深度专注流',
        stemHeader: '4 轨 FLAC · 帧级同步混音',
        msgIn1: 'Go 1.23 WebSocket 枢纽在线，',
        msgIn2: '23 项 PostgreSQL 16 迁移已同步。',
        msgOut1: '已校验。幂等离线消息队列',
        msgOut2: '与原生防截屏保护均已激活。',
        inputPlaceholder: '输入端到端加密消息...',
      },
    } satisfies Record<
      Locale,
      {
        focusTitle: string
        stemHeader: string
        msgIn1: string
        msgIn2: string
        msgOut1: string
        msgOut2: string
        inputPlaceholder: string
      }
    >
  )[locale]

  // Base OLED obsidian gradient
  const bg = ctx.createLinearGradient(0, 0, 0, H)
  if (appIndex === 0) {
    bg.addColorStop(0, '#100c14')
    bg.addColorStop(0.46, '#090b12')
    bg.addColorStop(1, '#06070b')
  } else if (appIndex === 1) {
    bg.addColorStop(0, '#0a1019')
    bg.addColorStop(0.5, '#080b12')
    bg.addColorStop(1, '#05070b')
  } else {
    bg.addColorStop(0, '#120d11')
    bg.addColorStop(0.5, '#090a10')
    bg.addColorStop(1, '#050609')
  }
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  // Ambient top radial glow tailored per product
  const glow = ctx.createRadialGradient(
    W * 0.5,
    appIndex === 0 ? 580 : 380,
    40,
    W * 0.5,
    appIndex === 0 ? 580 : 420,
    520,
  )
  if (appIndex === 0) {
    glow.addColorStop(0, 'rgba(255, 106, 48, 0.34)')
    glow.addColorStop(0.52, 'rgba(112, 92, 255, 0.14)')
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)')
  } else if (appIndex === 1) {
    glow.addColorStop(0, 'rgba(72, 152, 255, 0.24)')
    glow.addColorStop(0.58, 'rgba(255, 102, 44, 0.11)')
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)')
  } else {
    glow.addColorStop(0, 'rgba(255, 118, 62, 0.28)')
    glow.addColorStop(0.55, 'rgba(77, 219, 168, 0.12)')
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)')
  }
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, H)

  if (appIndex === 0) {
    // =========================================================================
    // SCREEN 01: MINDFLOW (ADAPTIVE 4-STEM AUDIO & SCENEINTENT AI)
    // =========================================================================
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)'
    ctx.font = '600 22px "SF Mono", "Menlo", monospace'
    ctx.fillText('MINDFLOW // DSP', 64, 198)

    drawRoundedRect(ctx, W - 324, 168, 260, 46, 23)
    ctx.fillStyle = 'rgba(255, 106, 48, 0.16)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(255, 126, 74, 0.42)'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.fillStyle = '#ff9d76'
    ctx.font = '600 20px "SF Mono", monospace'
    ctx.fillText('24-BIT · 48 KHZ', W - 296, 198)

    // Acoustic Resonance Orb
    const cx = W * 0.5
    const cy = 595
    const radii = [225, 176, 128, 82]
    radii.forEach((r, idx) => {
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.strokeStyle =
        idx === 0
          ? 'rgba(255, 126, 74, 0.22)'
          : idx === 1
            ? 'rgba(130, 152, 255, 0.30)'
            : idx === 2
              ? 'rgba(255, 118, 62, 0.48)'
              : 'rgba(255, 214, 190, 0.72)'
      ctx.lineWidth = idx === 3 ? 4 : 2.5
      ctx.stroke()
    })

    const coreGrad = ctx.createRadialGradient(cx - 18, cy - 22, 8, cx, cy, 92)
    coreGrad.addColorStop(0, '#ffd8c2')
    coreGrad.addColorStop(0.45, '#ff6830')
    coreGrad.addColorStop(1, 'rgba(255, 82, 28, 0.08)')
    ctx.fillStyle = coreGrad
    ctx.beginPath()
    ctx.arc(cx, cy, 86, 0, Math.PI * 2)
    ctx.fill()

    ctx.textAlign = 'center'
    ctx.fillStyle = '#ffffff'
    ctx.font = '600 48px -apple-system, BlinkMacSystemFont, "PingFang SC", "Inter", sans-serif'
    ctx.fillText(screenCopy.focusTitle, cx, 902)
    ctx.fillStyle = 'rgba(235, 237, 245, 0.64)'
    ctx.font = '500 25px -apple-system, BlinkMacSystemFont, "Inter", sans-serif'
    ctx.fillText('SceneIntent AI · Core ML & LiteRT', cx, 950)
    ctx.textAlign = 'left'

    // 4-Stem Realtime Mixer Card
    drawRoundedRect(ctx, 56, 1018, W - 112, 566, 42)
    ctx.fillStyle = 'rgba(20, 22, 31, 0.88)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)'
    ctx.lineWidth = 2
    ctx.stroke()

    ctx.fillStyle = 'rgba(255, 138, 88, 0.92)'
    ctx.font = '600 21px "SF Mono", "PingFang SC", monospace'
    ctx.fillText(
      screenCopy.stemHeader,
      96,
      1082,
    )

    const stems: Array<[string, number, string]> = [
      ['01  DRONE · SUB HARMONIC', 0.84, '#ff6a30'],
      ['02  PAD · WARM SPACE', 0.72, '#ff9462'],
      ['03  TEXTURE · BINAURAL', 0.51, '#6d9bff'],
      ['04  PULSE · 60 BPM LOCK', 0.64, '#4ddba8'],
    ]
    stems.forEach(([name, val, tint], idx) => {
      const sy = 1148 + idx * 108
      ctx.fillStyle = '#f2f4f8'
      ctx.font = '600 23px "SF Mono", monospace'
      ctx.fillText(name, 96, sy)
      ctx.textAlign = 'right'
      ctx.fillStyle = 'rgba(235, 237, 245, 0.72)'
      ctx.fillText(`${Math.round(val * 100)}%`, W - 96, sy)
      ctx.textAlign = 'left'

      drawRoundedRect(ctx, 96, sy + 22, W - 192, 18, 9)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.09)'
      ctx.fill()

      drawRoundedRect(ctx, 96, sy + 22, (W - 192) * val, 18, 9)
      ctx.fillStyle = tint
      ctx.fill()
    })

    // Bottom Transport Pill
    drawRoundedRect(ctx, 56, 1630, W - 112, 196, 42)
    ctx.fillStyle = 'rgba(18, 20, 28, 0.92)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.10)'
    ctx.stroke()

    ctx.fillStyle = '#ffffff'
    ctx.font = '600 42px "SF Mono", monospace'
    ctx.fillText('24:18', 98, 1724)
    ctx.fillStyle = 'rgba(235, 237, 245, 0.58)'
    ctx.font = '500 23px -apple-system, sans-serif'
    ctx.fillText('AVAudioEngine · AudioTrack DSP', 98, 1772)

    ctx.fillStyle = '#ff5a1f'
    ctx.beginPath()
    ctx.arc(W - 144, 1728, 54, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    drawRoundedRect(ctx, W - 162, 1708, 12, 40, 4)
    ctx.fill()
    drawRoundedRect(ctx, W - 140, 1708, 12, 40, 4)
    ctx.fill()
  } else if (appIndex === 1) {
    // =========================================================================
    // SCREEN 02: MESSENGER (X25519 / AES-256-GCM + GO 1.23 WEBSOCKET)
    // =========================================================================
    drawRoundedRect(ctx, 48, 158, W - 96, 134, 36)
    ctx.fillStyle = 'rgba(20, 24, 34, 0.90)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)'
    ctx.lineWidth = 2
    ctx.stroke()

    ctx.fillStyle = '#ff5a1f'
    ctx.beginPath()
    ctx.arc(118, 225, 40, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.textAlign = 'center'
    ctx.font = '700 28px -apple-system, sans-serif'
    ctx.fillText('AR', 118, 235)
    ctx.textAlign = 'left'

    ctx.fillStyle = '#ffffff'
    ctx.font = '600 32px -apple-system, sans-serif'
    ctx.fillText('Core Engineering', 180, 214)
    ctx.fillStyle = '#4ddba8'
    ctx.font = '600 20px "SF Mono", monospace'
    ctx.fillText('● E2EE · X25519 / AES-256-GCM', 180, 254)

    // Bubble 1 (Incoming)
    drawRoundedRect(ctx, 56, 344, 650, 198, 34)
    ctx.fillStyle = 'rgba(24, 28, 40, 0.94)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)'
    ctx.stroke()
    ctx.fillStyle = '#f2f4f8'
    ctx.font = '400 27px -apple-system, "PingFang SC", sans-serif'
    ctx.fillText(screenCopy.msgIn1, 90, 412)
    ctx.fillText(screenCopy.msgIn2, 90, 454)
    ctx.fillStyle = 'rgba(235, 237, 245, 0.45)'
    ctx.font = '500 20px "SF Mono", monospace'
    ctx.fillText('14:18 · WSS TLS 1.3', 90, 508)

    // Bubble 2 (Outgoing Accent)
    drawRoundedRect(ctx, W - 696, 580, 640, 214, 34)
    const outGrad = ctx.createLinearGradient(W - 696, 580, W - 56, 794)
    outGrad.addColorStop(0, '#e8521c')
    outGrad.addColorStop(1, '#b9380d')
    ctx.fillStyle = outGrad
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.font = '500 27px -apple-system, "PingFang SC", sans-serif'
    ctx.fillText(screenCopy.msgOut1, W - 660, 648)
    ctx.fillText(screenCopy.msgOut2, W - 660, 690)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)'
    ctx.font = '600 20px "SF Mono", monospace'
    ctx.fillText('14:19 · DELIVERED ✓✓', W - 660, 752)

    // Bubble 3 (Encrypted Voice / MinIO S3 Payload)
    drawRoundedRect(ctx, 56, 834, 680, 232, 34)
    ctx.fillStyle = 'rgba(22, 26, 37, 0.95)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(104, 168, 255, 0.25)'
    ctx.stroke()

    ctx.fillStyle = '#68a8ff'
    ctx.beginPath()
    ctx.arc(124, 932, 38, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#06080d'
    ctx.beginPath()
    ctx.moveTo(114, 914)
    ctx.lineTo(142, 932)
    ctx.lineTo(114, 950)
    ctx.closePath()
    ctx.fill()

    const waveHeights = [22, 42, 60, 34, 68, 52, 28, 64, 74, 44, 30, 58, 48, 26, 54, 38, 24, 42]
    waveHeights.forEach((wh, wIdx) => {
      drawRoundedRect(ctx, 190 + wIdx * 26, 932 - wh * 0.5, 12, wh, 6)
      ctx.fillStyle = wIdx < 11 ? '#68a8ff' : 'rgba(255, 255, 255, 0.22)'
      ctx.fill()
    })
    ctx.fillStyle = 'rgba(235, 237, 245, 0.62)'
    ctx.font = '600 20px "SF Mono", monospace'
    ctx.fillText('MinIO S3 · AES-256 Voice · 0:42', 90, 1026)

    // Telemetry Status Card
    drawRoundedRect(ctx, 56, 1110, W - 112, 470, 38)
    ctx.fillStyle = 'rgba(17, 20, 29, 0.90)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.10)'
    ctx.stroke()

    ctx.fillStyle = '#ff9462'
    ctx.font = '600 21px "SF Mono", monospace'
    ctx.fillText('REALTIME CLUSTER TELEMETRY', 96, 1174)

    const rows: Array<[string, string]> = [
      ['Transport', 'Go 1.23 · WebSocket 11 ms'],
      ['Storage', 'PostgreSQL 16 + Redis 7'],
      ['Crypto', 'X25519 + AES-256-GCM'],
      ['Client', 'Flutter / Riverpod · 60 FPS'],
    ]
    rows.forEach(([k, v], rIdx) => {
      const ry = 1248 + rIdx * 82
      ctx.fillStyle = 'rgba(235, 237, 245, 0.56)'
      ctx.font = '500 23px -apple-system, sans-serif'
      ctx.fillText(k, 96, ry)
      ctx.textAlign = 'right'
      ctx.fillStyle = '#ffffff'
      ctx.font = '600 23px "SF Mono", monospace'
      ctx.fillText(v, W - 96, ry)
      ctx.textAlign = 'left'
    })

    // Bottom Secure Input Bar
    drawRoundedRect(ctx, 56, 1636, W - 112, 128, 64)
    ctx.fillStyle = 'rgba(22, 25, 36, 0.95)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)'
    ctx.stroke()
    ctx.fillStyle = 'rgba(235, 237, 245, 0.44)'
    ctx.font = '400 27px -apple-system, "PingFang SC", sans-serif'
    ctx.fillText(screenCopy.inputPlaceholder, 104, 1708)
    ctx.fillStyle = '#ff5a1f'
    ctx.beginPath()
    ctx.arc(W - 124, 1700, 42, 0, Math.PI * 2)
    ctx.fill()
  }

  drawIosChrome(ctx, W, H)
  return canvas
}

const PHONE_VERTEX = /* glsl */ `
  precision highp float;
  attribute vec3 position;
  attribute vec3 normal;

  uniform mat4 modelViewMatrix;
  uniform mat4 projectionMatrix;
  uniform mat3 normalMatrix;

  varying vec3 vLocalPos;
  varying vec3 vLocalNormal;
  varying vec3 vViewPos;
  varying vec3 vViewNormal;

  void main() {
    vLocalPos = position;
    vLocalNormal = normal;
    vViewNormal = normalize(normalMatrix * normal);

    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`

const PHONE_FRAGMENT = /* glsl */ `
  precision highp float;

  uniform sampler2D uScreenTex0;
  uniform sampler2D uScreenTex1;
  uniform vec2 uScreenSize0;
  uniform vec2 uScreenSize1;
  uniform float uScreenMix;
  uniform float uModelPx;

  varying vec3 vLocalPos;
  varying vec3 vLocalNormal;
  varying vec3 vViewPos;
  varying vec3 vViewNormal;

  vec3 linearToSrgb(vec3 c) {
    return pow(max(c, vec3(0.0)), vec3(1.0 / 2.2));
  }

  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  // Exact C1-continuous outward 2D gradient of a rounded rectangle in model space
  vec2 gradRoundedBox(vec2 p, vec2 b, float r) {
    vec2 s = vec2(p.x >= 0.0 ? 1.0 : -1.0, p.y >= 0.0 ? 1.0 : -1.0);
    vec2 q = abs(p) - b + r;
    vec2 g = (q.x > 0.0 && q.y > 0.0)
      ? normalize(q)
      : (q.x > q.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0));
    return s * g;
  }

  vec4 cubicWeights(float v) {
    vec4 n = vec4(1.0, 2.0, 3.0, 4.0) - v;
    vec4 s = n * n * n;
    float x = s.x;
    float y = s.y - 4.0 * s.x;
    float z = s.z - 4.0 * s.y + 6.0 * s.x;
    float w = 6.0 - x - y - z;
    return vec4(x, y, z, w) * (1.0 / 6.0);
  }

  // Smooth 4-tap hardware Bicubic B-Spline + bilinear blend (eliminates pixel stair-stepping on curves & text)
  vec3 sampleCrispScreen(sampler2D tex, vec2 uv, vec2 texSize) {
    float srcAspect = texSize.x / max(1.0, texSize.y);
    const float oledAspect = 0.4607;
    vec2 cUv = uv;
    if (srcAspect > oledAspect) {
      float scaleX = oledAspect / srcAspect;
      cUv.x = (uv.x - 0.5) * scaleX + 0.5;
    } else {
      float scaleY = srcAspect / oledAspect;
      cUv.y = (uv.y - 0.5) * scaleY + 0.5;
    }
    cUv = clamp(cUv, 0.0, 1.0);

    vec2 invSize = 1.0 / texSize;
    vec2 coord = cUv * texSize - 0.5;
    vec2 fxy = fract(coord);
    vec2 baseCoord = coord - fxy;

    vec4 xcubic = cubicWeights(fxy.x);
    vec4 ycubic = cubicWeights(fxy.y);

    vec4 c = baseCoord.xxyy + vec2(-0.5, 1.5).xyxy;
    vec4 s = vec4(xcubic.xz + xcubic.yw, ycubic.xz + ycubic.yw);
    vec4 offset = (c + vec4(xcubic.yw, ycubic.yw) / s) * invSize.xxyy;

    vec3 s0 = texture2D(tex, clamp(offset.xz, 0.0, 1.0)).rgb;
    vec3 s1 = texture2D(tex, clamp(offset.yz, 0.0, 1.0)).rgb;
    vec3 s2 = texture2D(tex, clamp(offset.xw, 0.0, 1.0)).rgb;
    vec3 s3 = texture2D(tex, clamp(offset.yw, 0.0, 1.0)).rgb;

    float sx = s.x / (s.x + s.y);
    float sy = s.z / (s.z + s.w);
    vec3 bicubic = mix(mix(s3, s2, sx), mix(s1, s0, sx), sy);
    vec3 bilinear = texture2D(tex, cUv).rgb;
    vec3 base = mix(bilinear, bicubic, 0.56);

    // Gentle halo-free micro-contrast recovery on smooth bicubic neighborhood
    vec3 n = texture2D(tex, clamp(cUv + vec2(0.0, -invSize.y), 0.0, 1.0)).rgb;
    vec3 so = texture2D(tex, clamp(cUv + vec2(0.0, invSize.y), 0.0, 1.0)).rgb;
    vec3 w = texture2D(tex, clamp(cUv + vec2(-invSize.x, 0.0), 0.0, 1.0)).rgb;
    vec3 e = texture2D(tex, clamp(cUv + vec2(invSize.x, 0.0), 0.0, 1.0)).rgb;
    vec3 mn = min(base, min(min(n, so), min(w, e)));
    vec3 mx = max(base, max(max(n, so), max(w, e)));
    vec3 amp = sqrt(clamp(min(mn, 1.0 - mx) / max(mx, vec3(1e-4)), 0.0, 1.0));
    vec3 weight = -amp * 0.085;
    return clamp((base + (n + so + w + e) * weight) / (1.0 + 4.0 * weight), 0.0, 1.0);
  }

  // Analytic studio softbox + warm architectural rim environment for crisp titanium & glass reflections
  vec3 sampleStudioEnv(vec3 R, float rough) {
    float up = clamp(R.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 studioSky = mix(vec3(0.022, 0.026, 0.038), vec3(0.28, 0.32, 0.42), pow(up, 1.45));

    float topSoftbox = smoothstep(0.50 - rough * 0.28, 0.94, R.y) *
      smoothstep(0.86, 0.14, abs(R.x));
    float leftKey = pow(max(0.0, dot(R, normalize(vec3(-0.62, 0.44, 0.65)))), mix(28.0, 4.5, rough));
    float warmRim = pow(max(0.0, dot(R, normalize(vec3(0.78, 0.22, 0.58)))), mix(18.0, 3.5, rough));
    float coolFill = pow(max(0.0, dot(R, normalize(vec3(-0.35, -0.58, 0.73)))), mix(14.0, 3.0, rough));

    float sharpAtten = mix(1.0, 0.30, rough);
    return studioSky +
      vec3(1.16, 1.20, 1.28) * topSoftbox * 0.66 * sharpAtten +
      vec3(1.04, 1.07, 1.15) * leftKey * 0.82 * sharpAtten +
      vec3(1.00, 0.38, 0.14) * warmRim * 0.58 +
      vec3(0.34, 0.56, 0.95) * coolFill * 0.24;
  }

  void main() {
    if (vLocalNormal.z > 0.25) discard;

    vec2 p = vLocalPos.xy;
    float aa = clamp(uModelPx * 0.88, 0.012, 0.070);

    // 1. Concentric CAD-exact rounded-rectangle SDF profile (zero polygon corner steps or UV seams)
    vec2 pOled = p - vec2(0.0, 0.0027);
    float dOled = sdRoundedBox(pOled, vec2(7.9538, 17.2648), 2.046);
    float dIsland = sdRoundedBox(p - vec2(0.0, 16.068), vec2(2.505, 0.688), 0.688);
    float dGlass = sdRoundedBox(p, vec2(8.356, 17.666), 2.448);

    // Main brushed titanium body + precision side buttons (Action, Volume Up/Down, Side Power)
    float dBody = sdRoundedBox(p, vec2(8.624, 17.930), 2.716);
    float dBtnVolDn = sdRoundedBox(p - vec2(8.660, 4.809), vec2(0.102, 1.246), 0.042);
    float dBtnVolUp = sdRoundedBox(p - vec2(8.660, 7.972), vec2(0.102, 1.246), 0.042);
    float dBtnAct   = sdRoundedBox(p - vec2(8.660, 10.957), vec2(0.102, 0.670), 0.042);
    float dBtnPwr   = sdRoundedBox(p - vec2(-8.660, 5.547), vec2(0.099, 1.966), 0.042);
    float dButtons  = min(min(dBtnVolDn, dBtnVolUp), min(dBtnAct, dBtnPwr));
    float dOuter    = min(dBody, dButtons);

    float outerAlpha = smoothstep(aa * 1.05, -aa * 1.05, dOuter);
    if (outerAlpha <= 0.001) discard;

    float oledMask = smoothstep(aa, -aa, dOled) * smoothstep(-aa, aa, dIsland);
    float glassMask = smoothstep(aa, -aa, dGlass);

    // 2. Smooth C1 analytic normals & pure procedural materials (eliminates WebP blockiness & baked blue bezel streaks)
    vec2 gModel = gradRoundedBox(p, vec2(8.356, 17.666), 2.448);
    // Phone rig is rotated Y = PI, so model +X maps to view -X and model -Z maps to view +Z
    vec2 gView = vec2(-gModel.x, gModel.y);

    float tRim = clamp(dGlass / 0.268, 0.0, 1.0);
    float isButton = smoothstep(-aa, aa, dBody);
    float sinTiltBody = mix(0.14, 0.88, smoothstep(0.0, 1.0, tRim));
    vec2 btnDirView = vec2(p.x >= 0.0 ? -1.0 : 1.0, 0.0);
    float tBtn = clamp((abs(p.x) - 8.624) / 0.136, 0.0, 1.0);
    float sinTiltBtn = mix(0.25, 0.90, tBtn);

    vec3 N_tiBody = normalize(vec3(gView * sinTiltBody, sqrt(max(0.05, 1.0 - sinTiltBody * sinTiltBody))));
    vec3 N_tiBtn  = normalize(vec3(btnDirView * sinTiltBtn, sqrt(max(0.05, 1.0 - sinTiltBtn * sinTiltBtn))));
    vec3 N_ti     = normalize(mix(N_tiBody, N_tiBtn, isButton));

    float glassEdgeLip = 0.042 * smoothstep(-0.09, 0.0, dGlass);
    vec3 N_glass = normalize(vec3(gView * glassEdgeLip, 1.0));
    vec3 N = normalize(mix(N_ti, N_glass, glassMask));

    vec3 V = normalize(-vViewPos);

    // Grade 5 Dark Space Titanium vs Obsidian Ceramic Shield Glass
    vec3 tiBase = vec3(0.086, 0.092, 0.106);
    vec3 glassBase = vec3(0.0016, 0.0018, 0.0024);

    // Subtle TrueDepth front camera sapphire lens inside Dynamic Island
    float islandInside = smoothstep(aa, -aa, dIsland);
    if (islandInside > 0.01) {
      float dLens = length(p - vec2(-1.54, 16.068));
      float lensRing = smoothstep(0.30, 0.24, dLens) * smoothstep(0.12, 0.19, dLens);
      float lensCore = smoothstep(0.16, 0.06, dLens);
      glassBase += (vec3(0.008, 0.014, 0.028) * lensRing + vec3(0.004, 0.008, 0.018) * lensCore) * islandInside;
    }

    vec3 baseLin = mix(tiBase, glassBase, glassMask);
    float metal = mix(0.88, 0.02, glassMask);
    float rough = mix(0.25, 0.075, glassMask);

    // Crisp micro-groove shadow right at the machined glass-to-titanium seam
    float seamGroove = mix(0.66, 1.0, smoothstep(0.0, 0.048, abs(dGlass)));
    float btnGroove = mix(1.0, 0.72, smoothstep(0.035, 0.0, abs(dBody)) * isButton);
    float ao = seamGroove * btnGroove;

    float NoV = clamp(dot(N, V), 0.001, 1.0);
    vec3 F0 = mix(vec3(0.042), baseLin, metal);
    vec3 F = F0 + (max(vec3(1.0 - rough), F0) - F0) * pow(1.0 - NoV, 5.0);

    vec3 L1 = normalize(vec3(-0.55, 0.68, 0.72));
    vec3 L2 = normalize(vec3(0.76, 0.24, 0.60));
    vec3 L3 = normalize(vec3(0.0, -0.75, 0.66));

    float diff1 = max(0.0, dot(N, L1));
    float diff2 = max(0.0, dot(N, L2));
    float diff3 = max(0.0, dot(N, L3));

    vec3 H1 = normalize(L1 + V);
    vec3 H2 = normalize(L2 + V);
    float specPow = mix(190.0, 12.0, rough * rough);
    float spec1 = pow(max(0.0, dot(N, H1)), specPow) * mix(1.20, 0.20, rough);
    float spec2 = pow(max(0.0, dot(N, H2)), specPow * 0.75) * mix(0.90, 0.16, rough);

    vec3 kd = (1.0 - F) * (1.0 - metal);
    vec3 directDiffuse = kd * baseLin * (
      diff1 * vec3(1.05, 1.07, 1.12) +
      diff2 * vec3(0.95, 0.46, 0.24) * 0.50 +
      diff3 * vec3(0.28, 0.36, 0.52) * 0.38 +
      vec3(0.10, 0.11, 0.14)
    ) * ao;

    vec3 R = reflect(-V, N);
    vec3 envSpec = sampleStudioEnv(R, rough) * F * mix(0.50, 1.0, ao);
    vec3 directSpec = F * (spec1 * vec3(1.08, 1.10, 1.16) + spec2 * vec3(1.0, 0.45, 0.20)) * ao;

    vec3 colorLin = directDiffuse + envSpec + directSpec;
    colorLin = (colorLin * (2.51 * colorLin + 0.03)) / (colorLin * (2.43 * colorLin + 0.59) + 0.14);
    vec3 finalSrgb = linearToSrgb(colorLin);

    // 3. Linear distortion-free 3D-to-OLED screen projection
    if (oledMask > 0.001) {
      vec2 sUv = vec2(
        clamp((7.9538 - pOled.x) / 15.9076, 0.0, 1.0),
        clamp((17.2648 - pOled.y) / 34.5296, 0.0, 1.0)
      );
      vec3 ui0 = sampleCrispScreen(uScreenTex0, sUv, uScreenSize0);
      vec3 ui1 = sampleCrispScreen(uScreenTex1, sUv, uScreenSize1);
      vec3 screenSrgb = mix(ui0, ui1, uScreenMix);

      vec3 glassSheen = linearToSrgb((envSpec + directSpec) * 0.045) * pow(1.0 - NoV, 3.0);
      finalSrgb = mix(finalSrgb, clamp(screenSrgb + glassSheen, 0.0, 1.0), oledMask);
    }

    gl_FragColor = vec4(finalSrgb * outerAlpha, outerAlpha);
  }
`

function extractAccessorFloat32(
  binChunk: ArrayBuffer,
  binOffset: number,
  accessor: GlbAccessor,
  bufferViews: GlbBufferView[],
  components: number,
): Float32Array {
  const bv = bufferViews[accessor.bufferView]
  const start = binOffset + (bv.byteOffset ?? 0) + (accessor.byteOffset ?? 0)
  const stride = bv.byteStride ?? components * 4
  const count = accessor.count
  const out = new Float32Array(count * components)
  const dv = new DataView(binChunk)

  for (let i = 0; i < count; i += 1) {
    const base = start + i * stride
    for (let c = 0; c < components; c += 1) {
      out[i * components + c] = dv.getFloat32(base + c * 4, true)
    }
  }
  return out
}

async function loadIphoneGlb(gl: OGLRenderingContext, url: string) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Failed to fetch GLB: ${res.status}`)
  const buffer = await res.arrayBuffer()
  const dv = new DataView(buffer)

  const magic = dv.getUint32(0, true)
  if (magic !== 0x46546c67) throw new Error('Invalid GLB header')

  const jsonLen = dv.getUint32(12, true)
  const jsonBytes = new Uint8Array(buffer, 20, jsonLen)
  const gltf = JSON.parse(new TextDecoder().decode(jsonBytes)) as GlbJson

  const binOffset = 20 + jsonLen + 8
  const prim = gltf.meshes[0].primitives[0]
  const accessors = gltf.accessors
  const bufferViews = gltf.bufferViews

  const posAcc = accessors[prim.attributes.POSITION]
  const normAcc = accessors[prim.attributes.NORMAL]

  const positions = extractAccessorFloat32(buffer, binOffset, posAcc, bufferViews, 3)
  const normals = extractAccessorFloat32(buffer, binOffset, normAcc, bufferViews, 3)

  let indexData: Uint16Array | Uint32Array | undefined
  if (prim.indices !== undefined) {
    const idxAcc = accessors[prim.indices]
    const idxBv = bufferViews[idxAcc.bufferView]
    const idxStart = binOffset + (idxBv.byteOffset ?? 0) + (idxAcc.byteOffset ?? 0)
    indexData =
      idxAcc.componentType === 5125
        ? new Uint32Array(buffer.slice(idxStart, idxStart + idxAcc.count * 4))
        : new Uint16Array(buffer.slice(idxStart, idxStart + idxAcc.count * 2))
  }

  const min = posAcc.min ?? [-8.77, -17.95, -0.89]
  const max = posAcc.max ?? [8.78, 17.95, 1.85]
  const center: [number, number, number] = [
    (min[0] + max[0]) * 0.5,
    (min[1] + max[1]) * 0.5,
    (min[2] + max[2]) * 0.5,
  ]
  const height = Math.max(0.001, max[1] - min[1])

  const geometry = new Geometry(gl, {
    position: { size: 3, data: positions },
    normal: { size: 3, data: normals },
    ...(indexData ? { index: { data: indexData } } : {}),
  })

  return {
    geometry,
    mode: prim.mode === 5 ? gl.TRIANGLE_STRIP : gl.TRIANGLES,
    center,
    height,
  }
}

export default function WorkMobilePhoneShowcase({
  locale,
  sectionLabel,
  nextLinkLabel,
  title,
  intro,
  products,
  onNavigate,
  onActiveChange,
}: WorkMobilePhoneShowcaseProps) {
  const uiCopy = (
    {
      ru: {
        mindflowBlog: 'Архитектурный разбор в блоге',
        messengerBlog: 'Разбор Flutter + Go в блоге',
        phoneModelAria: 'Интерактивная 3D-модель смартфона',
        screensGroupAria: 'Экраны приложения',
        prevScreenAria: 'Предыдущий экран',
        nextScreenAria: 'Следующий экран',
      },
      en: {
        mindflowBlog: 'Architecture breakdown',
        messengerBlog: 'Flutter + Go breakdown',
        phoneModelAria: 'Interactive 3D phone model',
        screensGroupAria: 'Application screens',
        prevScreenAria: 'Previous screen',
        nextScreenAria: 'Next screen',
      },
      de: {
        mindflowBlog: 'Architektur-Analyse im Journal',
        messengerBlog: 'Flutter + Go Analyse',
        phoneModelAria: 'Interaktives 3D-Smartphone-Modell',
        screensGroupAria: 'App-Ansichten',
        prevScreenAria: 'Vorherige Ansicht',
        nextScreenAria: 'Nächste Ansicht',
      },
      zh: {
        mindflowBlog: '阅读架构深度解析',
        messengerBlog: 'Flutter + Go 架构解析',
        phoneModelAria: '交互式 3D 手机模型',
        screensGroupAria: '应用界面预览',
        prevScreenAria: '上一张界面',
        nextScreenAria: '下一张界面',
      },
    } satisfies Record<
      Locale,
      {
        mindflowBlog: string
        messengerBlog: string
        phoneModelAria: string
        screensGroupAria: string
        prevScreenAria: string
        nextScreenAria: string
      }
    >
  )[locale]
  const sequenceRef = useRef<HTMLDivElement | null>(null)
  const canvasWrapRef = useRef<HTMLDivElement | null>(null)
  const cardSlotRefs = useRef<Array<HTMLDivElement | null>>([])
  const [activeIndex, setActiveIndex] = useState(0)
  const [slideIndices, setSlideIndices] = useState<number[]>(() =>
    APP_SCREEN_GALLERIES.map(() => 0),
  )
  const [slideTickKey, setSlideTickKey] = useState(0)
  const [isHoverPaused, setIsHoverPaused] = useState(false)
  const [isStageInView, setIsStageInView] = useState(false)
  const [modelReady, setModelReady] = useState(false)

  const activeIndexRef = useRef(0)
  activeIndexRef.current = activeIndex
  const ensureTickRef = useRef<(() => void) | null>(null)
  const slideIndicesRef = useRef<number[]>(slideIndices)
  slideIndicesRef.current = slideIndices
  const onActiveChangeRef = useRef(onActiveChange)
  onActiveChangeRef.current = onActiveChange

  // Shared 60fps scroll/step state read by both the left card drum and right 3D iPhone stage
  const motionRef = useRef({
    curPos: 0,
    targetPos: 0,
    scrollNudge: 0,
    entryMix: 1,
    pointerX: 0,
    pointerY: 0,
    dragYaw: 0,
    dragPitch: 0,
    slideKickYaw: 0,
    isDragging: false,
    lastDragX: 0,
    lastDragY: 0,
  })

  const selectSlide = (appIdx: number, nextSlideIdx: number, dir = 1) => {
    const gallery = APP_SCREEN_GALLERIES[appIdx] ?? APP_SCREEN_GALLERIES[0]
    const total = Math.max(1, gallery.length)
    const wrapped = ((nextSlideIdx % total) + total) % total
    setSlideIndices((prev) => {
      if ((prev[appIdx] ?? 0) === wrapped) return prev
      const copy = [...prev]
      copy[appIdx] = wrapped
      slideIndicesRef.current = copy
      return copy
    })
    motionRef.current.slideKickYaw = dir * 0.045
    setSlideTickKey((k) => k + 1)
  }

  // Auto-advance screens inside the active 3D phone every 4.4s (pauses on hover or when offscreen)
  useEffect(() => {
    const gallery = APP_SCREEN_GALLERIES[activeIndex] ?? APP_SCREEN_GALLERIES[0]
    if (!isStageInView || isHoverPaused || gallery.length <= 1) return
    const timer = window.setTimeout(() => {
      selectSlide(activeIndex, slideIndicesRef.current[activeIndex] + 1, 1)
    }, AUTO_ADVANCE_MS)
    return () => window.clearTimeout(timer)
  }, [activeIndex, isHoverPaused, isStageInView, slideIndices, slideTickKey])

  const handleNavClick = (event: MouseEvent<HTMLAnchorElement>, to: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    onNavigate(to)
  }

  const jumpToProduct = (idx: number) => {
    const clamped = Math.max(0, Math.min(products.length - 1, idx))
    activeIndexRef.current = clamped
    setActiveIndex(clamped)
    motionRef.current.targetPos = clamped
    motionRef.current.scrollNudge = 0
    if (window.innerWidth <= 980) {
      motionRef.current.curPos = clamped
    }
    onActiveChangeRef.current?.(clamped)
    ensureTickRef.current?.()

    const seq = sequenceRef.current
    if (!seq || window.innerWidth <= 980) return
    const travel = Math.max(0, seq.offsetHeight - window.innerHeight)
    if (travel <= 20) return
    const seqTop = window.scrollY + seq.getBoundingClientRect().top
    const denom = Math.max(1, products.length - 1)
    smoothScrollTo(seqTop + travel * (clamped / denom))
  }

  // 1. Scroll-driven card drum synchronization
  useEffect(() => {
    const count = products.length
    const maxIdx = Math.max(0, count - 1)
    let rafId = 0
    let lastTs = performance.now()

    const applyCardDrum = (pos: number) => {
      const compact = window.innerWidth <= 980
      for (let i = 0; i < count; i += 1) {
        const el = cardSlotRefs.current[i]
        if (!el) continue

        if (compact) {
          const isCur = Math.round(pos) === i
          el.style.visibility = isCur ? 'visible' : 'hidden'
          el.style.position = isCur ? 'relative' : 'absolute'
          el.style.opacity = isCur ? '1' : '0'
          el.style.transform = 'none'
          el.style.pointerEvents = isCur ? 'auto' : 'none'
          continue
        }

        el.style.position = i === 0 ? 'relative' : 'absolute'
        const delta = pos - i
        const absD = Math.abs(delta)

        if (absD > 1.28) {
          el.style.visibility = 'hidden'
          el.style.opacity = '0'
          el.style.pointerEvents = 'none'
          continue
        }

        el.style.visibility = 'visible'
        if (absD < 0.0025) {
          el.style.transform = 'none'
          el.style.opacity = '1'
          el.style.pointerEvents = 'auto'
          el.style.zIndex = '3'
        } else {
          const turnDeg = delta * CARD_STEP_DEG
          const scale = Math.max(0.9, 1 - absD * 0.065)
          el.style.transform = `translate3d(0, 0, -${CARD_DRUM_RADIUS}px) rotateX(${turnDeg.toFixed(2)}deg) translate3d(0, 0, ${CARD_DRUM_RADIUS}px) scale(${scale.toFixed(3)})`
          el.style.opacity = Math.pow(Math.max(0, 1 - absD / 1.15), 1.35).toFixed(3)
          el.style.pointerEvents = absD < 0.36 ? 'auto' : 'none'
          el.style.zIndex = absD < 0.5 ? '2' : '1'
        }
      }
    }

    const tick = (now: number) => {
      rafId = 0
      const st = motionRef.current
      const dt = Math.min(0.25, Math.max(0.001, (now - lastTs) * 0.001))
      lastTs = now

      st.scrollNudge *= Math.exp(-9.5 * dt)
      if (Math.abs(st.scrollNudge) < 0.001) st.scrollNudge = 0

      const goal = st.targetPos + st.scrollNudge
      const ease = 1 - Math.exp(-10.5 * dt)
      st.curPos += (goal - st.curPos) * ease

      if (Math.abs(goal - st.curPos) < 0.0014 && st.scrollNudge === 0) {
        st.curPos = st.targetPos
        applyCardDrum(st.curPos)
        return
      }

      applyCardDrum(st.curPos)
      rafId = window.requestAnimationFrame(tick)
    }

    const ensureTick = () => {
      if (rafId !== 0) return
      lastTs = performance.now()
      rafId = window.requestAnimationFrame(tick)
    }
    ensureTickRef.current = ensureTick

    const syncFromScroll = () => {
      const seq = sequenceRef.current
      if (!seq) return
      const rect = seq.getBoundingClientRect()
      const vh = window.innerHeight

      // Entry progress as the sticky showcase enters the viewport
      const rawEntry = (vh - rect.top) / Math.max(1, vh * 0.85)
      motionRef.current.entryMix = Math.max(0, Math.min(1, rawEntry))

      if (window.innerWidth <= 980) {
        motionRef.current.targetPos = activeIndexRef.current
        motionRef.current.scrollNudge = 0
        ensureTick()
        return
      }

      const travel = seq.offsetHeight - vh
      if (travel <= 40) return
      if (rect.bottom < -120 || rect.top > vh + 120) return

      const raw = Math.max(0, Math.min(maxIdx, (-rect.top / travel) * maxIdx))
      const snapped = Math.round(raw)

      motionRef.current.targetPos = snapped
      motionRef.current.scrollNudge = (raw - snapped) * 0.42

      if (snapped !== activeIndexRef.current) {
        activeIndexRef.current = snapped
        setActiveIndex(snapped)
        onActiveChangeRef.current?.(snapped)
      }

      ensureTick()
    }

    applyCardDrum(motionRef.current.curPos)
    syncFromScroll()

    window.addEventListener('scroll', syncFromScroll, { passive: true })
    window.addEventListener('resize', syncFromScroll, { passive: true })
    return () => {
      ensureTickRef.current = null
      if (rafId !== 0) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', syncFromScroll)
      window.removeEventListener('resize', syncFromScroll)
    }
  }, [products.length])

  // 2. WebGL 3D iPhone (.glb) Stage with Custom App OLED Screens
  useEffect(() => {
    const container = canvasWrapRef.current
    if (!container) return

    let disposed = false
    let inViewport = true
    let tabVisible = !document.hidden
    let rafId = 0
    let lastTime = performance.now()

    const targetDpr = () => Math.max(2, Math.min(window.devicePixelRatio || 1, 3))

    const renderer = new Renderer({
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
      dpr: targetDpr(),
      powerPreference: 'high-performance',
    })
    const gl = renderer.gl
    gl.clearColor(0, 0, 0, 0)
    container.appendChild(gl.canvas)

    const camera = new Camera(gl, { fov: 29.5, near: 0.1, far: 40 })
    camera.position.set(0, 0.01, 6.72)

    const scene = new Transform()
    const phoneRig = new Transform()
    phoneRig.setParent(scene)

    // Build multi-screen texture slots per product (Mip-0 LINEAR + native dimensions for CAS)
    type SlideSlot = { tex: Texture; size: [number, number] }
    const gallerySlots: SlideSlot[][] = APP_SCREEN_GALLERIES.map((gallery) =>
      gallery.map((slide) => {
        const c = buildAppScreenCanvas(slide.proceduralVariant, locale)
        const slot: SlideSlot = {
          tex: new Texture(gl, {
            image: c,
            flipY: false,
            generateMipmaps: false,
            minFilter: gl.LINEAR,
            magFilter: gl.LINEAR,
            wrapS: gl.CLAMP_TO_EDGE,
            wrapT: gl.CLAMP_TO_EDGE,
          }),
          size: [900, 1952],
        }
        if (slide.imageSrc) {
          void loadRawScreenImage(slide.imageSrc)
            .then((img) => {
              if (disposed) return
              slot.size = [Math.max(1, img.naturalWidth), Math.max(1, img.naturalHeight)]
              slot.tex.image = img
              slot.tex.needsUpdate = true
              if (program && phoneMesh && !inViewport && tabVisible) {
                renderer.render({ scene, camera })
              }
            })
            .catch(() => undefined)
        }
        return slot
      }),
    )

    let program: Program | null = null
    let phoneMesh: Mesh | null = null
    let modelNormScale = 3.12 / 35.8933
    const frustumWorldH = 2 * 6.72 * Math.tan((29.5 * Math.PI) / 360)

    const computeModelPx = () => {
      const pxH = Math.max(1, gl.canvas.height)
      return frustumWorldH / pxH / modelNormScale
    }

    const resize = () => {
      if (disposed || !container) return
      const w = Math.max(1, container.clientWidth)
      const h = Math.max(1, container.clientHeight)
      renderer.dpr = targetDpr()
      renderer.setSize(w, h)
      camera.perspective({ aspect: w / h })
      if (program) {
        program.uniforms.uModelPx.value = computeModelPx()
      }
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(container)

    // Strictly orthogonal frontal orientation (yaw = Math.PI, pitch = 0, roll = 0) — zero tilt or diagonal aliasing
    let smoothScreenPos = 0

    // Intra-app slide crossfade state when capsule switches screens on a settled app
    let settledApp = 0
    let settledSlide = 0
    let fromSlideSlot = gallerySlots[0][0]
    let toSlideSlot = gallerySlots[0][0]
    let slideFade = 1

    const renderFrame = (now: number) => {
      rafId = 0
      if (disposed || !inViewport || !tabVisible) return

      const dt = Math.min(0.25, Math.max(0.001, (now - lastTime) * 0.001))
      lastTime = now
      const st = motionRef.current

      const maxAppIdx = Math.max(0, gallerySlots.length - 1)
      const pos = Math.max(0, Math.min(maxAppIdx, st.curPos))
      smoothScreenPos += (pos - smoothScreenPos) * (1 - Math.exp(-11 * dt))

      // Subtle tilt-free depth & vertical settle synced with card drum transitions
      const stepFrac = smoothScreenPos - Math.floor(smoothScreenPos)
      const stepArc = Math.sin(Math.min(1, Math.max(0, stepFrac)) * Math.PI)
      phoneRig.rotation.set(0, Math.PI, 0)
      phoneRig.position.set(0, -stepArc * 0.032, -stepArc * 0.16)

      if (program && phoneMesh) {
        const slides = slideIndicesRef.current
        const nearestApp = Math.min(maxAppIdx, Math.max(0, Math.round(smoothScreenPos)))
        const isScrollingBetweenApps = Math.abs(smoothScreenPos - nearestApp) > 0.035

        if (isScrollingBetweenApps) {
          const sIdx0 = Math.min(maxAppIdx, Math.max(0, Math.floor(smoothScreenPos)))
          const sIdx1 = Math.min(maxAppIdx, sIdx0 + 1)
          const sMix = Math.max(0, Math.min(1, smoothScreenPos - sIdx0))
          const slotA = gallerySlots[sIdx0][slides[sIdx0]] ?? gallerySlots[sIdx0][0]
          const slotB = gallerySlots[sIdx1][slides[sIdx1]] ?? gallerySlots[sIdx1][0]

          settledApp = nearestApp
          settledSlide = slides[nearestApp] ?? 0
          fromSlideSlot = gallerySlots[settledApp][settledSlide] ?? gallerySlots[0][0]
          toSlideSlot = fromSlideSlot
          slideFade = 1

          program.uniforms.uScreenTex0.value = slotA.tex
          program.uniforms.uScreenTex1.value = slotB.tex
          program.uniforms.uScreenSize0.value = slotA.size
          program.uniforms.uScreenSize1.value = slotB.size
          program.uniforms.uScreenMix.value = sMix * sMix * (3 - 2 * sMix)
        } else {
          const desiredSlide = slides[nearestApp] ?? 0
          const desiredSlot = gallerySlots[nearestApp][desiredSlide] ?? gallerySlots[nearestApp][0]

          if (nearestApp !== settledApp || desiredSlide !== settledSlide) {
            fromSlideSlot = slideFade < 0.5 ? fromSlideSlot : toSlideSlot
            toSlideSlot = desiredSlot
            settledApp = nearestApp
            settledSlide = desiredSlide
            slideFade = 0
          }

          if (slideFade < 1) {
            slideFade = Math.min(1, slideFade + dt * 2.85)
          }
          const easedSlide = slideFade * slideFade * (3 - 2 * slideFade)

          program.uniforms.uScreenTex0.value = fromSlideSlot.tex
          program.uniforms.uScreenTex1.value = toSlideSlot.tex
          program.uniforms.uScreenSize0.value = fromSlideSlot.size
          program.uniforms.uScreenSize1.value = toSlideSlot.size
          program.uniforms.uScreenMix.value = easedSlide
        }

        renderer.render({ scene, camera })
        gl.canvas.dataset.renderedApp = String(nearestApp)
        gl.canvas.dataset.renderedSlide = String(settledSlide)
        gl.canvas.dataset.screenPos = smoothScreenPos.toFixed(3)
      }

      rafId = window.requestAnimationFrame(renderFrame)
    }

    const startLoop = () => {
      if (disposed || rafId !== 0 || !inViewport || !tabVisible) return
      lastTime = performance.now()
      rafId = window.requestAnimationFrame(renderFrame)
    }

    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
    }

    void loadIphoneGlb(gl, '/models/iphone-pro.glb')
      .then((asset) => {
        if (disposed) return

        const normScale = 3.12 / asset.height
        modelNormScale = normScale

        program = new Program(gl, {
          vertex: PHONE_VERTEX,
          fragment: PHONE_FRAGMENT,
          uniforms: {
            uScreenTex0: { value: gallerySlots[0][0].tex },
            uScreenTex1: { value: gallerySlots[0][0].tex },
            uScreenSize0: { value: gallerySlots[0][0].size },
            uScreenSize1: { value: gallerySlots[0][0].size },
            uScreenMix: { value: 0 },
            uModelPx: { value: computeModelPx() },
          },
          transparent: true,
          depthTest: true,
          depthWrite: true,
          cullFace: gl.BACK,
        })

        phoneMesh = new Mesh(gl, {
          geometry: asset.geometry,
          program,
          mode: asset.mode,
        })
        phoneMesh.scale.set(normScale, normScale, normScale)
        phoneMesh.position.set(
          -asset.center[0] * normScale,
          -asset.center[1] * normScale,
          -asset.center[2] * normScale,
        )
        phoneMesh.setParent(phoneRig)

        // Pre-render initial frame so the 3D phone is warm before scrolling into view
        phoneRig.rotation.set(0, Math.PI, 0)
        renderer.render({ scene, camera })

        setModelReady(true)
        startLoop()
      })
      .catch((err) => {
        console.error('Failed to load iPhone GLB:', err)
      })

    const io = new IntersectionObserver(
      ([entry]) => {
        inViewport = entry.isIntersecting
        setIsStageInView(entry.isIntersecting)
        if (inViewport) startLoop()
        else stopLoop()
      },
      { rootMargin: '520px 0px' },
    )
    io.observe(container)

    const onVis = () => {
      tabVisible = !document.hidden
      if (tabVisible) startLoop()
      else stopLoop()
    }
    document.addEventListener('visibilitychange', onVis)

    // Subtle pointer parallax & interactive drag-to-orbit on the 3D phone
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1
      const st = motionRef.current
      st.pointerX = Math.max(-1, Math.min(1, nx))
      st.pointerY = Math.max(-1, Math.min(1, ny))

      if (st.isDragging) {
        const dx = e.clientX - st.lastDragX
        const dy = e.clientY - st.lastDragY
        st.lastDragX = e.clientX
        st.lastDragY = e.clientY
        st.dragYaw = Math.max(-2.6, Math.min(2.6, st.dragYaw + dx * 0.009))
        st.dragPitch = Math.max(-0.55, Math.min(0.55, st.dragPitch + dy * 0.006))
      }
    }

    const onPointerDown = (e: PointerEvent) => {
      const st = motionRef.current
      st.isDragging = true
      st.lastDragX = e.clientX
      st.lastDragY = e.clientY
      container.setPointerCapture?.(e.pointerId)
    }

    const onPointerUp = (e: PointerEvent) => {
      motionRef.current.isDragging = false
      container.releasePointerCapture?.(e.pointerId)
    }

    const onPointerLeave = () => {
      motionRef.current.pointerX = 0
      motionRef.current.pointerY = 0
      motionRef.current.isDragging = false
    }

    container.addEventListener('pointermove', onPointerMove, { passive: true })
    container.addEventListener('pointerdown', onPointerDown)
    container.addEventListener('pointerup', onPointerUp)
    container.addEventListener('pointercancel', onPointerUp)
    container.addEventListener('pointerleave', onPointerLeave)

    return () => {
      disposed = true
      stopLoop()
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      container.removeEventListener('pointermove', onPointerMove)
      container.removeEventListener('pointerdown', onPointerDown)
      container.removeEventListener('pointerup', onPointerUp)
      container.removeEventListener('pointercancel', onPointerUp)
      container.removeEventListener('pointerleave', onPointerLeave)
      if (gl.canvas.parentNode === container) {
        container.removeChild(gl.canvas)
      }
    }
  }, [locale])

  return (
    <section className="work-mobile-showcase-section" id="mobile-products">
      {/* Editorial Section Header */}
      <div className="home-bento-section section-pad work-mobile-header-wrap">
        <div className="home-section-header" data-reveal>
          <div className="home-section-header-top">
            <div className="section-label">
              <span>02</span>
              <p>{sectionLabel}</p>
            </div>
            <a
              className="bento-header-link"
              href="#tech-stack"
              onClick={(event) => {
                event.preventDefault()
                smoothScrollTo('#tech-stack')
              }}
            >
              {nextLinkLabel}
              <ArrowDown />
            </a>
          </div>
          <div className="home-section-header-grid">
            <h2>{title}</h2>
            <p>{intro}</p>
          </div>
        </div>
      </div>

      {/* Scroll-Driven Split Stage: Project Card Left + 3D iPhone Model Right */}
      <div className="work-mobile-sequence" ref={sequenceRef}>
        <div className="work-mobile-sticky section-pad">
          <div className="work-mobile-stage-grid">
            {/* LEFT: Project Card Drum (Exact Card Design) + Quick Step Switcher */}
            <div className="work-mobile-left" data-reveal>
              <div
                className="work-mobile-step-bar"
                role="tablist"
                aria-label={sectionLabel}
              >
                <div className="work-mobile-step-pills">
                  {products.map((prod, idx) => {
                    const shortName = prod.title.split('·')[0].trim()
                    const isActive = activeIndex === idx
                    return (
                      <button
                        key={prod.title}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        className={`work-mobile-step-pill${isActive ? ' is-active' : ''}`}
                        onClick={() => jumpToProduct(idx)}
                      >
                        <span>0{idx + 1}</span>
                        <strong>{shortName}</strong>
                      </button>
                    )
                  })}
                </div>
                <span className="work-mobile-step-counter">
                  0{activeIndex + 1} / 0{products.length}
                </span>
              </div>

              <div className="work-mobile-card-drum">
                {products.map((product, index) => {
                  const productJournalTo =
                    index === 0
                      ? `/${locale}/journal/mindflow-adaptive-audio-architecture`
                      : index === 1
                        ? `/${locale}/journal/architecture-that-survives-growth#chapter-3`
                        : undefined
                  const productJournalLabel =
                    index === 0 ? uiCopy.mindflowBlog : uiCopy.messengerBlog
                  const isCurrent = activeIndex === index

                  return (
                    <div
                      key={product.title}
                      ref={(el) => {
                        cardSlotRefs.current[index] = el
                      }}
                      className={`work-mobile-card-slot${isCurrent ? ' is-current' : ''}`}
                      aria-hidden={!isCurrent}
                    >
                      <article className="about-product-card work-mobile-product-card apple-glass-card rb-border-glow">
                        <div className="product-card-head">
                          <div className="bento-eyebrow-row">
                            <span className="contact-format-num">0{index + 1}</span>
                            <code className="contact-format-code">{product.code}</code>
                          </div>
                          <span className="contact-eyebrow-tag">
                            <i aria-hidden="true" />
                            {product.status}
                          </span>
                        </div>

                        <div className="about-product-body">
                          <h3>
                            {productJournalTo ? (
                              <a
                                href={productJournalTo}
                                onClick={(e) => handleNavClick(e, productJournalTo)}
                              >
                                {product.title}
                                <ArrowUpRight />
                              </a>
                            ) : (
                              product.title
                            )}
                          </h3>
                          <span className="bento-spec-overline about-product-role">
                            {product.role}
                          </span>
                          <p>{product.text}</p>
                        </div>

                        <ul className="about-product-specs apple-glass-platter">
                          {product.tags.map((tag) => (
                            <li key={tag}>
                              <Check />
                              <span>{tag}</span>
                            </li>
                          ))}
                        </ul>

                        {(productJournalTo || index === 0) && (
                          <footer className="work-dossier-foot">
                            {productJournalTo && (
                              <a
                                className="work-dossier-case-link"
                                href={productJournalTo}
                                onClick={(e) => handleNavClick(e, productJournalTo)}
                              >
                                <span>{productJournalLabel}</span>
                                <ArrowRight />
                              </a>
                            )}
                            {index === 0 && (
                              <a
                                href={profile.mindflowInstagram}
                                target="_blank"
                                rel="noreferrer"
                                className="social-icon-btn social-icon-btn--sm"
                                aria-label="MindFlow Instagram"
                                title="MindFlow · Instagram"
                              >
                                <InstagramIcon />
                              </a>
                            )}
                          </footer>
                        )}
                      </article>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* RIGHT: Interactive 3D Titanium iPhone Model (.glb) + Screen Switcher Capsule */}
            <div
              className="work-mobile-right"
              data-reveal
              onMouseEnter={() => setIsHoverPaused(true)}
              onMouseLeave={() => setIsHoverPaused(false)}
            >
              <div className="work-mobile-phone-stage">
                <div className="work-mobile-phone-halo" aria-hidden="true" />
                <div
                  ref={canvasWrapRef}
                  className={`work-mobile-phone-canvas${modelReady ? ' is-ready' : ''}`}
                  aria-label={uiCopy.phoneModelAria}
                />
              </div>

              {(() => {
                const currentGallery = APP_SCREEN_GALLERIES[activeIndex] ?? APP_SCREEN_GALLERIES[0]
                const totalSlides = currentGallery.length
                const curSlideIdx = Math.min(totalSlides - 1, slideIndices[activeIndex] ?? 0)
                const activeSlide = currentGallery[curSlideIdx] ?? currentGallery[0]
                const pad2 = (n: number) => String(n).padStart(2, '0')

                return (
                  <div
                    className={`work-mobile-screen-dock${isHoverPaused ? ' is-paused' : ''}`}
                    role="group"
                    aria-label={uiCopy.screensGroupAria}
                  >
                    {totalSlides > 1 && (
                      <button
                        type="button"
                        className="work-mobile-screen-arrow"
                        aria-label={uiCopy.prevScreenAria}
                        onClick={() => selectSlide(activeIndex, curSlideIdx - 1, -1)}
                      >
                        <ChevronLeft />
                      </button>
                    )}

                    <div className="work-mobile-screen-readout">
                      <span className="work-mobile-screen-count">
                        {pad2(curSlideIdx + 1)} / {pad2(totalSlides)}
                      </span>
                      <strong className="work-mobile-screen-title">
                        {activeSlide.label[locale]}
                      </strong>
                    </div>

                    {totalSlides > 1 && (
                      <div className="work-mobile-screen-dots" role="tablist">
                        {currentGallery.map((slide, sIdx) => {
                          const isCurSlide = curSlideIdx === sIdx
                          return (
                            <button
                              key={slide.id}
                              type="button"
                              role="tab"
                              aria-selected={isCurSlide}
                              aria-label={`${pad2(sIdx + 1)}: ${slide.label[locale]}`}
                              title={slide.label[locale]}
                              className={`work-mobile-screen-dot${isCurSlide ? ' is-active' : ''}`}
                              onClick={() =>
                                selectSlide(activeIndex, sIdx, sIdx >= curSlideIdx ? 1 : -1)
                              }
                            >
                              {isCurSlide && (
                                <span
                                  key={`${activeIndex}-${sIdx}-${slideTickKey}`}
                                  className="work-mobile-screen-progress"
                                  aria-hidden="true"
                                />
                              )}
                            </button>
                          )
                        })}
                      </div>
                    )}

                    {totalSlides > 1 && (
                      <button
                        type="button"
                        className="work-mobile-screen-arrow"
                        aria-label={uiCopy.nextScreenAria}
                        onClick={() => selectSlide(activeIndex, curSlideIdx + 1, 1)}
                      >
                        <ChevronRight />
                      </button>
                    )}
                  </div>
                )
              })()}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
