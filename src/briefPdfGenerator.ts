import type { Locale } from './content'
import {
  computeBriefReadiness,
  getBriefSchema,
  resolveBriefLocale,
  type FullBriefValues,
  type SupportedBriefLocale,
} from './briefSchema'

type GenerateBriefPdfOptions = {
  locale: Locale
  values: FullBriefValues
}

const A4_PT_W = 595.28
const A4_PT_H = 841.89
const CANVAS_W = 1654
const CANVAS_H = 2339
const PAD_X = 108
const CONTENT_W = CANVAS_W - PAD_X * 2
const FOOTER_RESERVE = 156

const CJK_RE = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/
const NO_LINE_START_RE = /^[，。！？；：、）》】」』〉》〕〗〙〛‰％℃°·—…,.!?;:)\]}]/
const CJK_SEGMENT_RE =
  /\s+|[（《【「『〈〔〖〘〚([{$¥€£]*[A-Za-z0-9\u00C0-\u024F\u0400-\u04FF@._/+:#%&=~'-]+[，。！？；：、）》】」』〉》〕〗〙〛,.!?;:)\]}]*|[（《【「『〈〔〖〘〚([{$¥€£]*[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff][，。！？；：、）》】」』〉》〕〗〙〛,.!?;:)\]}]*|./gu

function encodeAscii(str: string): Uint8Array {
  const out = new Uint8Array(str.length)
  for (let i = 0; i < str.length; i += 1) {
    out[i] = str.charCodeAt(i) & 0xff
  }
  return out
}

function dataUrlToBytes(dataUrl: string): Uint8Array {
  const commaIdx = dataUrl.indexOf(',')
  const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl
  const bin = window.atob(base64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i)
  }
  return bytes
}

function buildPdfFromJpegPages(pages: Array<{ bytes: Uint8Array; width: number; height: number }>): Blob {
  const chunks: Uint8Array[] = []
  let byteOffset = 0
  const offsets: number[] = [0]

  const pushBytes = (arr: Uint8Array) => {
    chunks.push(arr)
    byteOffset += arr.length
  }
  const pushStr = (str: string) => pushBytes(encodeAscii(str))

  // Binary PDF 1.4 header
  pushBytes(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a, 0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]))

  const pageCount = pages.length
  const kidsRefs: string[] = []
  for (let p = 0; p < pageCount; p += 1) {
    kidsRefs.push(`${3 + p * 3} 0 R`)
  }

  offsets[1] = byteOffset
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n')

  offsets[2] = byteOffset
  pushStr(`2 0 obj\n<< /Type /Pages /Kids [ ${kidsRefs.join(' ')} ] /Count ${pageCount} >>\nendobj\n`)

  for (let p = 0; p < pageCount; p += 1) {
    const pg = pages[p]
    const pageObjId = 3 + p * 3
    const contentObjId = pageObjId + 1
    const imgObjId = pageObjId + 2

    offsets[pageObjId] = byteOffset
    pushStr(
      `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [ 0 0 ${A4_PT_W} ${A4_PT_H} ] /Resources << /XObject << /Im0 ${imgObjId} 0 R >> >> /Contents ${contentObjId} 0 R >>\nendobj\n`,
    )

    const contentCmd = `q\n${A4_PT_W} 0 0 ${A4_PT_H} 0 0 cm\n/Im0 Do\nQ\n`
    const contentBytes = encodeAscii(contentCmd)
    offsets[contentObjId] = byteOffset
    pushStr(`${contentObjId} 0 obj\n<< /Length ${contentBytes.length} >>\nstream\n`)
    pushBytes(contentBytes)
    pushStr('\nendstream\nendobj\n')

    offsets[imgObjId] = byteOffset
    pushStr(
      `${imgObjId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${pg.width} /Height ${pg.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pg.bytes.length} >>\nstream\n`,
    )
    pushBytes(pg.bytes)
    pushStr('\nendstream\nendobj\n')
  }

  const totalObjs = 2 + pageCount * 3
  const xrefStart = byteOffset
  pushStr(`xref\n0 ${totalObjs + 1}\n`)
  pushStr('0000000000 65535 f \r\n')
  for (let id = 1; id <= totalObjs; id += 1) {
    const padded = String(offsets[id]).padStart(10, '0')
    pushStr(`${padded} 00000 n \r\n`)
  }

  pushStr(
    `trailer\n<< /Size ${totalObjs + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`,
  )

  const merged = new Uint8Array(byteOffset)
  let writeCursor = 0
  for (let i = 0; i < chunks.length; i += 1) {
    merged.set(chunks[i], writeCursor)
    writeCursor += chunks[i].length
  }

  return new Blob([merged], { type: 'application/pdf' })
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

function breakOversizedToken(
  ctx: CanvasRenderingContext2D,
  token: string,
  maxWidth: number,
  lines: string[],
): string {
  const chars = Array.from(token)
  let chunk = ''
  for (let c = 0; c < chars.length; c += 1) {
    const ch = chars[c]
    const nextChunk = chunk + ch
    if (ctx.measureText(nextChunk).width > maxWidth && chunk) {
      if (NO_LINE_START_RE.test(ch)) {
        const chunkChars = Array.from(chunk)
        if (chunkChars.length > 1) {
          const carry = chunkChars.pop()!
          lines.push(chunkChars.join(''))
          chunk = carry + ch
          continue
        }
      }
      lines.push(chunk)
      chunk = ch
    } else {
      chunk = nextChunk
    }
  }
  return chunk
}

function wrapTextLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const paragraphs = text.replace(/\r\n/g, '\n').split('\n')
  const lines: string[] = []

  for (let p = 0; p < paragraphs.length; p += 1) {
    const raw = paragraphs[p].trim()
    if (!raw) {
      if (lines.length > 0 && lines[lines.length - 1] !== '') {
        lines.push('')
      }
      continue
    }

    if (CJK_RE.test(raw)) {
      const segments = raw.match(CJK_SEGMENT_RE) ?? Array.from(raw)
      let current = ''

      for (let s = 0; s < segments.length; s += 1) {
        const seg = /^\s+$/.test(segments[s]) ? ' ' : segments[s]
        if (!current && seg === ' ') continue

        const candidate = current + seg
        if (ctx.measureText(candidate).width <= maxWidth) {
          current = candidate
        } else {
          const trimmedCurrent = current.replace(/\s+$/, '')
          const nextSeg = seg.replace(/^\s+/, '')

          if (!nextSeg) {
            if (trimmedCurrent) lines.push(trimmedCurrent)
            current = ''
            continue
          }

          // Kinsoku protection: never start a new line with closing/sentence punctuation
          if (NO_LINE_START_RE.test(nextSeg) && trimmedCurrent) {
            const curChars = Array.from(trimmedCurrent)
            if (curChars.length > 1) {
              const carry = curChars.pop()!
              lines.push(curChars.join('').replace(/\s+$/, ''))
              const carriedToken = carry + nextSeg
              current =
                ctx.measureText(carriedToken).width > maxWidth
                  ? breakOversizedToken(ctx, carriedToken, maxWidth, lines)
                  : carriedToken
              continue
            }
          }

          if (trimmedCurrent) lines.push(trimmedCurrent)
          current =
            ctx.measureText(nextSeg).width > maxWidth
              ? breakOversizedToken(ctx, nextSeg, maxWidth, lines)
              : nextSeg
        }
      }

      const finalLine = current.replace(/\s+$/, '')
      if (finalLine) lines.push(finalLine)
      continue
    }

    const words = raw.split(/\s+/)
    let current = ''
    for (let w = 0; w < words.length; w += 1) {
      const word = words[w]
      const candidate = current ? `${current} ${word}` : word
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate
      } else {
        if (current) lines.push(current)
        current =
          ctx.measureText(word).width > maxWidth
            ? breakOversizedToken(ctx, word, maxWidth, lines)
            : word
      }
    }
    if (current) lines.push(current)
  }

  return lines.length > 0 ? lines : ['-']
}

function truncateTextToWidth(ctx: CanvasRenderingContext2D, str: string, maxWidth: number): string {
  if (ctx.measureText(str).width <= maxWidth) return str
  const chars = Array.from(str)
  let out = ''
  for (let i = 0; i < chars.length; i += 1) {
    const next = `${out}${chars[i]}…`
    if (ctx.measureText(next).width > maxWidth) break
    out += chars[i]
  }
  return `${out}…`
}

type PdfLabels = {
  dateLocale: string
  brandName: string
  brandSubtitle: string
  docBadgeSuffix: string
  dateLabel: string
  docTitle: string
  docSubtitle: string
  readinessPrefix: (done: number, pct: number) => string
  ribbonContacts: string
  emptyFallback: string
  contSuffix: string
  footerLine1: string
  footerLine2: string
  formatPageNum: (cur: number, total: number) => string
  fields: {
    s1ContactName: string
    s1Role: string
    s1Company: string
    s1Industry: string
    s1TelegramPhone: string
    s1Email: string
    s1CurrentSite: string
    s1ChannelTimezone: string
    s1DecisionMaker: string

    s2Drivers: string
    s2Model: string
    s2Goals: string
    s2Usp: string
    s2Competitors: string

    s3Audience: string
    s3DevicePriority: string
    s3Geography: string
    s3Languages: string
    s3Conversions: string
    s3Roles: string
    s3Scenarios: string

    s4Track: string
    s4Stage: string
    s4Scale: string
    s4Assets: string
    s4Modules: string
    s4Sitemap: string

    s5BrandState: string
    s5Theme: string
    s5Motion: string
    s5Mood: string
    s5References: string
    s5AntiReferences: string

    s6Platforms: string
    s6Publishing: string
    s6Native: string

    s7Backend: string
    s7Cms: string
    s7Payments: string
    s7Integrations: string
    s7Security: string
    s7ApiNotes: string

    s8Content: string
    s8Seo: string
    s8Analytics: string
    s8Hosting: string

    s9Timeline: string
    s9TargetDate: string
    s9Budget: string
    s9Terms: string

    s10Summary: string
    s10Links: string
    s10Notes: string
  }
}

const PDF_LABELS: Record<SupportedBriefLocale, PdfLabels> = {
  ru: {
    dateLocale: 'ru-RU',
    brandName: 'АНДРЕЙ РОМАНОВ',
    brandSubtitle: 'Дизайн-системы, 3D WebGL, Flutter и full-cycle разработка',
    docBadgeSuffix: 'ENGINEERING BRIEF',
    dateLabel: 'Дата',
    docTitle: 'ТЕХНИЧЕСКИЙ БРИФ НА РАЗРАБОТКУ ПРОДУКТА',
    docSubtitle:
      'Полная спецификация бизнес-задач, структуры, UX/UI, интеграций и этапов для расчёта архитектуры и сметы.',
    readinessPrefix: (done, pct) => `ЗАПОЛНЕНО РАЗДЕЛОВ: ${done} / 10 (${pct}%)`,
    ribbonContacts: 't.me/Andrew_Romanov_SPB  ·  andrewhaskov@gmail.com',
    emptyFallback: 'Не заполнено (уточняется при обсуждении)',
    contSuffix: 'ПРОДОЛЖЕНИЕ',
    footerLine1:
      'Андрей Романов, прямая связь с разработчиком: t.me/Andrew_Romanov_SPB  ·  andrewhaskov@gmail.com',
    footerLine2:
      'Направьте этот PDF-файл в Telegram или на почту andrewhaskov@gmail.com — оценю архитектуру и сроки в течение дня.',
    formatPageNum: (cur, total) => `Стр. ${cur} / ${total}`,
    fields: {
      s1ContactName: 'Контактное лицо',
      s1Role: 'Должность / Роль',
      s1Company: 'Компания / Бренд / Проект',
      s1Industry: 'Сфера бизнеса / Индустрия',
      s1TelegramPhone: 'Telegram / Телефон',
      s1Email: 'Рабочий Email',
      s1CurrentSite: 'Текущий сайт / Соцсети',
      s1ChannelTimezone: 'Формат связи и город / часовой пояс',
      s1DecisionMaker: 'Принятие финальных решений по проекту (ЛПР)',

      s2Drivers: 'Предпосылки и причины запуска',
      s2Model: 'Модель монетизации / тип конверсии',
      s2Goals: 'Главные бизнес-цели и измеримые KPI релиза',
      s2Usp: 'Продукт, ключевой оффер и УТП',
      s2Competitors: 'Прямые и косвенные конкуренты',

      s3Audience: 'Сегменты целевой аудитории',
      s3DevicePriority: 'Приоритет устройств аудитории',
      s3Geography: 'География работы продукта',
      s3Languages: 'Языковые версии интерфейса',
      s3Conversions: 'Ключевые целевые действия пользователя',
      s3Roles: 'Роли пользователей в системе',
      s3Scenarios: 'Основные пользовательские сценарии (User Flow)',

      s4Track: 'Тип продукта / направление',
      s4Stage: 'Текущая стадия проекта',
      s4Scale: 'Ориентировочный масштаб (страницы / экраны)',
      s4Assets: 'Уже готовые артефакты и материалы',
      s4Modules: 'Необходимые функциональные модули',
      s4Sitemap: 'Структура разделов, экранов и логика работы',

      s5BrandState: 'Состояние фирменного стиля',
      s5Theme: 'Предпочтительная цветовая тема',
      s5Motion: 'Уровень интерактивности, анимации и 3D / WebGL',
      s5Mood: 'Характер визуальной подачи и настроение',
      s5References: 'Визуальные референсы (что нравится)',
      s5AntiReferences: 'Анти-референсы и ограничения (чего избегать)',

      s6Platforms: 'Целевые мобильные / десктоп-платформы',
      s6Publishing: 'Публикация в App Store и Google Play',
      s6Native: 'Нативные возможности устройства и ОС',

      s7Backend: 'Архитектура серверной части (Backend)',
      s7Cms: 'Управление контентом (Админ-панель / CMS)',
      s7Payments: 'Платёжные системы и эквайринг',
      s7Integrations: 'Интеграции с CRM, ERP и внешними API',
      s7Security: 'Требования к нагрузке и информационной безопасности',
      s7ApiNotes: 'Уточнения по API и обмену данными',

      s8Content: 'Готовность текстового и медиаконтента',
      s8Seo: 'Техническое SEO и поисковая оптимизация',
      s8Analytics: 'Системы веб- и продуктовой аналитики',
      s8Hosting: 'Домен, серверная инфраструктура и CI/CD деплой',

      s9Timeline: 'Целевые сроки запуска',
      s9TargetDate: 'Желаемая дата релиза / событие',
      s9Budget: 'Планируемый бюджет проекта',
      s9Terms: 'Формат договора, оплата и передача прав',

      s10Summary: 'Резюме задачи и ожидаемый результат',
      s10Links: 'Ссылки на ТЗ, Figma, презентации и материалы',
      s10Notes: 'Особые пожелания, риски и вопросы',
    },
  },

  en: {
    dateLocale: 'en-GB',
    brandName: 'ANDREW ROMANOV',
    brandSubtitle: 'Design Systems, 3D WebGL, Flutter & Full-Cycle Engineering',
    docBadgeSuffix: 'ENGINEERING BRIEF',
    dateLabel: 'Date',
    docTitle: 'PRODUCT & ARCHITECTURE ENGINEERING BRIEF',
    docSubtitle:
      'Comprehensive specification of business goals, architecture, UX/UI, integrations, and milestones.',
    readinessPrefix: (done, pct) => `SECTIONS COMPLETED: ${done} / 10 (${pct}%)`,
    ribbonContacts: 't.me/Andrew_Romanov_SPB  ·  andrewhaskov@gmail.com',
    emptyFallback: 'Not specified (to be aligned during discovery)',
    contSuffix: 'CONT.',
    footerLine1:
      'Andrew Romanov, Direct Engineer Line: t.me/Andrew_Romanov_SPB  ·  andrewhaskov@gmail.com',
    footerLine2:
      'Send this PDF via Telegram or email andrewhaskov@gmail.com for a same-day architectural proposal and estimate.',
    formatPageNum: (cur, total) => `Page ${cur} / ${total}`,
    fields: {
      s1ContactName: 'Contact Name',
      s1Role: 'Role / Title',
      s1Company: 'Company / Brand / Project',
      s1Industry: 'Industry / Vertical',
      s1TelegramPhone: 'Telegram / Phone',
      s1Email: 'Business Email',
      s1CurrentSite: 'Current Website / Socials',
      s1ChannelTimezone: 'Preferred Channel & Timezone',
      s1DecisionMaker: 'Decision-Making Process',

      s2Drivers: 'Project Drivers & Launch Reasons',
      s2Model: 'Business & Conversion Model',
      s2Goals: 'Core Business Goals & Measurable KPIs',
      s2Usp: 'Core Product Offer & USP',
      s2Competitors: 'Direct & Indirect Competitors',

      s3Audience: 'Target Audience Segments',
      s3DevicePriority: 'Target Device Priority',
      s3Geography: 'Target Geography & Markets',
      s3Languages: 'Interface Languages',
      s3Conversions: 'Primary User Conversion Actions',
      s3Roles: 'User Roles & Access Levels',
      s3Scenarios: 'Core User Journeys & Scenarios',

      s4Track: 'Product Track / Direction',
      s4Stage: 'Current Project Stage',
      s4Scale: 'Estimated Screen / Page Scale',
      s4Assets: 'Existing Project Assets',
      s4Modules: 'Required Functional Modules & Capabilities',
      s4Sitemap: 'Sitemap, Screens & Functional Logic',

      s5BrandState: 'Brand Identity Status',
      s5Theme: 'Visual Theme Preference',
      s5Motion: 'Motion Choreography & 3D WebGL Level',
      s5Mood: 'Visual Mood & Aesthetic Direction',
      s5References: 'Visual Benchmarks & References',
      s5AntiReferences: 'Anti-References (What to Avoid)',

      s6Platforms: 'Target Mobile / Desktop Platforms',
      s6Publishing: 'App Store & Google Play Publishing',
      s6Native: 'Native Device & OS Capabilities',

      s7Backend: 'Backend Architecture',
      s7Cms: 'Content Management (CMS / Admin)',
      s7Payments: 'Payment Gateways & Billing',
      s7Integrations: 'CRM, ERP & Third-Party API Integrations',
      s7Security: 'Scalability, Compliance & Security',
      s7ApiNotes: 'Custom API & Data Sync Notes',

      s8Content: 'Copywriting & Media Readiness',
      s8Seo: 'Technical SEO & Performance',
      s8Analytics: 'Analytics & Attribution',
      s8Hosting: 'Hosting, Cloud Infrastructure & CI/CD',

      s9Timeline: 'Target Launch Window',
      s9TargetDate: 'Specific Target Date / Milestone Event',
      s9Budget: 'Estimated Project Budget',
      s9Terms: 'Contract, Milestone Billing & IP Transfer',

      s10Summary: 'Executive Summary & Expected Outcome',
      s10Links: 'Links to Specs, Figma, Decks & Assets',
      s10Notes: 'Additional Context, Constraints & Questions',
    },
  },

  de: {
    dateLocale: 'de-DE',
    brandName: 'ANDREW ROMANOV',
    brandSubtitle: 'Design-Systeme, 3D WebGL, Flutter & Full-Cycle-Engineering',
    docBadgeSuffix: 'PROJEKTBRIEFING',
    dateLabel: 'Datum',
    docTitle: 'TECHNISCHES PRODUKT- & ARCHITEKTUR-BRIEFING',
    docSubtitle:
      'Vollständige Spezifikation von Geschäftszielen, Systemarchitektur, UX/UI, Integrationen und Meilensteinen.',
    readinessPrefix: (done, pct) => `AUSGEFÜLLTE ABSCHNITTE: ${done} / 10 (${pct}%)`,
    ribbonContacts: 't.me/Andrew_Romanov_SPB  ·  andrewhaskov@gmail.com',
    emptyFallback: 'Nicht angegeben (wird im Erstgespräch abgestimmt)',
    contSuffix: 'FORTS.',
    footerLine1:
      'Andrew Romanov · Direkter Entwicklerkontakt: t.me/Andrew_Romanov_SPB  ·  andrewhaskov@gmail.com',
    footerLine2:
      'Senden Sie dieses PDF per Telegram oder E-Mail an andrewhaskov@gmail.com – Sie erhalten am selben Werktag eine Einschätzung.',
    formatPageNum: (cur, total) => `Seite ${cur} / ${total}`,
    fields: {
      s1ContactName: 'Ansprechpartner',
      s1Role: 'Position / Rolle',
      s1Company: 'Unternehmen / Marke / Projekt',
      s1Industry: 'Branche / Geschäftsfeld',
      s1TelegramPhone: 'Telegram / Telefon',
      s1Email: 'Geschäftliche E-Mail',
      s1CurrentSite: 'Aktuelle Website / Profile',
      s1ChannelTimezone: 'Bevorzugter Kanal & Zeitzone',
      s1DecisionMaker: 'Entscheidungsstruktur im Projekt',

      s2Drivers: 'Projektanlass & Hintergründe',
      s2Model: 'Geschäfts- & Conversion-Modell',
      s2Goals: 'Kernziele & messbare KPIs',
      s2Usp: 'Kernangebot & Alleinstellungsmerkmal (USP)',
      s2Competitors: 'Direkte & indirekte Wettbewerber',

      s3Audience: 'Zielgruppensegmente',
      s3DevicePriority: 'Endgeräte-Priorität',
      s3Geography: 'Zielmärkte & Regionen',
      s3Languages: 'Sprachversionen der Oberfläche',
      s3Conversions: 'Primäre Zielaktionen (Conversions)',
      s3Roles: 'Nutzerrollen & Berechtigungen',
      s3Scenarios: 'Zentrale User Journeys & Abläufe',

      s4Track: 'Produkttyp / Ausrichtung',
      s4Stage: 'Aktuelle Projektphase',
      s4Scale: 'Geschätzter Seiten- / Screen-Umfang',
      s4Assets: 'Bereits vorhandene Projektunterlagen',
      s4Modules: 'Benötigte Funktionsmodule & Features',
      s4Sitemap: 'Seitenstruktur, Screens & Geschäftslogik',

      s5BrandState: 'Status des Corporate Designs',
      s5Theme: 'Bevorzugtes Farbschema',
      s5Motion: 'Motion-Choreografie & 3D-WebGL-Tiefe',
      s5Mood: 'Visuelle Tonalität & Markenwirkung',
      s5References: 'Visuelle Referenzen (Vorbilder)',
      s5AntiReferences: 'Anti-Referenzen (was vermieden werden soll)',

      s6Platforms: 'Zielplattformen (Mobile & Desktop)',
      s6Publishing: 'App-Store- & Google-Play-Release',
      s6Native: 'Native Geräte- & Betriebssystemfunktionen',

      s7Backend: 'Backend-Architektur',
      s7Cms: 'Content-Management (CMS / Admin-Panel)',
      s7Payments: 'Zahlungsanbieter & Abrechnung',
      s7Integrations: 'CRM-, ERP- & Drittanbieter-APIs',
      s7Security: 'Skalierbarkeit, DSGVO & Sicherheit',
      s7ApiNotes: 'Technische Hinweise zu bestehenden APIs',

      s8Content: 'Text- & Medienbereitschaft',
      s8Seo: 'Technisches SEO & Ladezeiten',
      s8Analytics: 'Webanalyse & Conversion-Tracking',
      s8Hosting: 'Domain, Cloud-Hosting & CI/CD-Deployment',

      s9Timeline: 'Gewünschter Zeitrahmen',
      s9TargetDate: 'Konkreter Zieltermin / Meilenstein-Event',
      s9Budget: 'Geplanter Budgetrahmen',
      s9Terms: 'Vertragsmodell, Abrechnung & IP-Übertragung',

      s10Summary: 'Management-Summary & erwartetes Ergebnis',
      s10Links: 'Links zu Lastenheft, Figma, Decks & Assets',
      s10Notes: 'Ergänzende Hinweise, Rahmenbedingungen & Fragen',
    },
  },

  zh: {
    dateLocale: 'zh-CN',
    brandName: 'ANDREW ROMANOV',
    brandSubtitle: '设计系统、3D WebGL、Flutter 跨平台与全栈产品研发',
    docBadgeSuffix: '技术需求简报',
    dateLabel: '日期',
    docTitle: '数字产品与系统架构技术需求简报',
    docSubtitle:
      '涵盖业务目标、信息架构、UX/UI 视觉交互、API 集成与交付里程碑的完整工程规格说明。',
    readinessPrefix: (done, pct) => `已完成模块：${done} / 10 (${pct}%)`,
    ribbonContacts: 'andrewhaskov@gmail.com  ·  t.me/Andrew_Romanov_SPB',
    emptyFallback: '未填写（将在需求沟通阶段共同确认）',
    contSuffix: '续',
    footerLine1:
      'Andrew Romanov · 工程师直连：andrewhaskov@gmail.com  ·  t.me/Andrew_Romanov_SPB',
    footerLine2:
      '请将此 PDF 发送至商务邮箱 andrewhaskov@gmail.com 或 Telegram，我将在 1 个工作日内回复架构方案与排期评估。',
    formatPageNum: (cur, total) => `第 ${cur} / ${total} 页`,
    fields: {
      s1ContactName: '联系人姓名',
      s1Role: '职位 / 项目角色',
      s1Company: '公司 / 品牌 / 项目名称',
      s1Industry: '所属行业领域',
      s1TelegramPhone: '联系邮箱 / 微信 / 电话 / Telegram',
      s1Email: '商务电子邮箱',
      s1CurrentSite: '现有网站 / 社交媒体主页',
      s1ChannelTimezone: '偏好沟通渠道与所在时区',
      s1DecisionMaker: '项目最终决策机制',

      s2Drivers: '项目启动背景与核心动因',
      s2Model: '商业变现与转化模式',
      s2Goals: '核心业务目标与可量化 KPI',
      s2Usp: '核心产品/服务与差异化卖点 (USP)',
      s2Competitors: '直接与间接竞品参考',

      s3Audience: '目标受众细分群体',
      s3DevicePriority: '用户访问终端优先级',
      s3Geography: '目标市场与运营区域',
      s3Languages: '界面语言版本规划',
      s3Conversions: '用户核心转化行为',
      s3Roles: '系统用户角色与权限划分',
      s3Scenarios: '核心用户路径与使用场景 (User Flow)',

      s4Track: '产品形态与技术方向',
      s4Stage: '当前项目所处阶段',
      s4Scale: '预估页面 / 独立屏幕规模',
      s4Assets: '已备妥的项目资料与设计资产',
      s4Modules: '所需核心功能模块清单',
      s4Sitemap: '页面结构规划与定制业务逻辑',

      s5BrandState: '品牌视觉识别 (VI) 现状',
      s5Theme: '界面色彩主题偏好',
      s5Motion: '交互动效与 3D WebGL 视觉层级',
      s5Mood: '整体视觉气质与品牌调性',
      s5References: '欣赏的视觉参考案例及原因',
      s5AntiReferences: '需避免的视觉风格与设计禁忌',

      s6Platforms: '目标移动端与桌面端平台',
      s6Publishing: 'App Store 与 Google Play 上架需求',
      s6Native: '所需原生设备硬件与系统能力',

      s7Backend: '服务端架构选型 (Backend)',
      s7Cms: '内容管理与运营后台 (CMS / Admin)',
      s7Payments: '支付网关与账单结算体系',
      s7Integrations: 'CRM、ERP 及第三方 API 对接',
      s7Security: '数据合规、高并发承载与安全防护',
      s7ApiNotes: '现有接口、数据库或内部系统对接说明',

      s8Content: '文案与多媒体素材准备情况',
      s8Seo: '技术 SEO 与加载性能要求',
      s8Analytics: '数据埋点、统计分析与渠道归因',
      s8Hosting: '域名、云服务器架构与 CI/CD 部署',

      s9Timeline: '期望开发与上线周期',
      s9TargetDate: '明确目标上线日期 / 市场活动节点',
      s9Budget: '项目预估预算区间',
      s9Terms: '合同签署、分阶段付款、NDA 与 100% 源码交付',

      s10Summary: '项目核心需求摘要与预期成果',
      s10Links: 'PRD 文档、Figma 设计稿及参考资料链接',
      s10Notes: '补充说明、特殊限制或技术咨询问题',
    },
  },
}

const SLUG_TRANSLIT_MAP: Record<string, string> = {
  // Russian Cyrillic
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'zh', з: 'z', и: 'i', й: 'y',
  к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f',
  х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
  // German umlauts & Eszett
  ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss',
  // Common European diacritics
  á: 'a', à: 'a', â: 'a', ã: 'a', å: 'a',
  é: 'e', è: 'e', ê: 'e', ë: 'e',
  í: 'i', ì: 'i', î: 'i', ï: 'i',
  ó: 'o', ò: 'o', ô: 'o', õ: 'o', ø: 'o',
  ú: 'u', ù: 'u', û: 'u',
  ñ: 'n', ç: 'c', ý: 'y', ÿ: 'y',
}

function buildBriefPdfFilename(values: FullBriefValues, isoDate: string): string {
  const rawName = (values.company.trim() || values.name.trim()).normalize('NFC').toLowerCase()
  const transliterated = Array.from(rawName)
    .map((ch) => (ch in SLUG_TRANSLIT_MAP ? SLUG_TRANSLIT_MAP[ch] : ch))
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 28)
    .replace(/-+$/g, '')

  if (!transliterated) {
    return `project-brief-andrew-romanov-${isoDate}.pdf`
  }
  return `project-brief-andrew-romanov-${transliterated}-${isoDate}.pdf`
}

export function downloadProjectBriefPdf({ locale, values }: GenerateBriefPdfOptions): void {
  const loc = resolveBriefLocale(locale)
  const L = PDF_LABELS[loc]
  const f = L.fields
  const schema = getBriefSchema(locale)
  const { completedSections, fullPercent } = computeBriefReadiness(values)
  const readinessPct = fullPercent

  const cjkFallback = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei"'
  const sans = `"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, ${cjkFallback}, sans-serif`
  const mono = `"JetBrains Mono", "SF Mono", Menlo, Consolas, ${cjkFallback}, monospace`

  const now = new Date()
  const dateStr = new Intl.DateTimeFormat(L.dateLocale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(now)
  const isoDate = now.toISOString().slice(0, 10)
  const docCode = `SPEC-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate(),
  ).padStart(2, '0')}`

  const fallback = L.emptyFallback

  const pageCanvases: HTMLCanvasElement[] = []
  let curCtx!: CanvasRenderingContext2D
  let y = 0

  const startNewPage = (isFirstPage: boolean) => {
    const canvas = document.createElement('canvas')
    canvas.width = CANVAS_W
    canvas.height = CANVAS_H
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H)

    // Flagship top rule
    ctx.fillStyle = '#FF551A'
    ctx.fillRect(0, 0, CANVAS_W, 11)

    const topY = 66
    drawRoundedRect(ctx, PAD_X, topY, 54, 54, 15)
    ctx.fillStyle = '#FF551A'
    ctx.fill()
    ctx.fillStyle = '#FFFFFF'
    ctx.font = `700 20px ${sans}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('AR', PAD_X + 27, topY + 28)

    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
    ctx.fillStyle = '#0B0D13'
    ctx.font = `700 23px ${sans}`
    ctx.fillText(L.brandName, PAD_X + 74, topY + 24)

    ctx.fillStyle = '#5B6270'
    ctx.font = `500 17px ${sans}`
    ctx.fillText(L.brandSubtitle, PAD_X + 74, topY + 48)

    const boxW = 446
    const boxX = CANVAS_W - PAD_X - boxW
    drawRoundedRect(ctx, boxX, topY - 4, boxW, 64, 13)
    ctx.fillStyle = '#F6F7FA'
    ctx.fill()
    ctx.strokeStyle = '#E2E6EE'
    ctx.lineWidth = 2
    ctx.stroke()

    ctx.fillStyle = '#FF551A'
    ctx.font = `600 15px ${mono}`
    ctx.fillText(`${docCode} / ${L.docBadgeSuffix}`, boxX + 20, topY + 21)

    ctx.fillStyle = '#4B5260'
    ctx.font = `500 15px ${mono}`
    ctx.fillText(`${L.dateLabel}: ${dateStr}  |  andrewromanov.dev`, boxX + 20, topY + 44)

    let nextY = topY + 94

    if (isFirstPage) {
      ctx.fillStyle = '#0B0D13'
      ctx.font = `700 38px ${sans}`
      ctx.fillText(L.docTitle, PAD_X, nextY + 32)
      nextY += 50

      ctx.fillStyle = '#5B6270'
      ctx.font = `400 18.5px ${sans}`
      ctx.fillText(L.docSubtitle, PAD_X, nextY + 17)
      nextY += 38

      // Dark summary status ribbon
      drawRoundedRect(ctx, PAD_X, nextY, CONTENT_W, 54, 13)
      ctx.fillStyle = '#0F1219'
      ctx.fill()

      const readinessStr = L.readinessPrefix(completedSections, readinessPct)
      ctx.fillStyle = '#FF7A45'
      ctx.font = `600 15.5px ${mono}`
      ctx.fillText(readinessStr, PAD_X + 22, nextY + 33)

      const readinessTextW = ctx.measureText(readinessStr).width
      const barW = 210
      const barX = Math.max(PAD_X + 415, PAD_X + 22 + readinessTextW + 22)
      drawRoundedRect(ctx, barX, nextY + 22, barW, 9, 4.5)
      ctx.fillStyle = 'rgba(255,255,255,0.14)'
      ctx.fill()

      drawRoundedRect(ctx, barX, nextY + 22, Math.max(14, barW * (readinessPct / 100)), 9, 4.5)
      ctx.fillStyle = '#FF551A'
      ctx.fill()

      ctx.fillStyle = '#D5DAE4'
      ctx.font = `500 15.5px ${sans}`
      ctx.textAlign = 'right'
      ctx.fillText(L.ribbonContacts, CANVAS_W - PAD_X - 22, nextY + 33)
      ctx.textAlign = 'left'
      nextY += 80
    } else {
      ctx.strokeStyle = '#E4E7EE'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(PAD_X, nextY - 8)
      ctx.lineTo(CANVAS_W - PAD_X, nextY - 8)
      ctx.stroke()
      nextY += 20
    }

    pageCanvases.push(canvas)
    curCtx = ctx
    y = nextY
  }

  const ensureSpace = (neededH: number) => {
    if (y + neededH > CANVAS_H - FOOTER_RESERVE) {
      startNewPage(false)
    }
  }

  const drawSectionHeader = (num: string, title: string) => {
    // Reserve enough space for header + at least the first row so headings are never orphaned at page bottom
    ensureSpace(175)
    y += 10
    curCtx.fillStyle = '#FF551A'
    curCtx.font = `700 16.5px ${mono}`
    curCtx.fillText(`${num} //`, PAD_X, y + 20)

    curCtx.fillStyle = '#0B0D13'
    curCtx.font = `700 21px ${sans}`
    curCtx.fillText(title, PAD_X + 68, y + 20)

    curCtx.strokeStyle = '#E2E6EE'
    curCtx.lineWidth = 2
    curCtx.beginPath()
    curCtx.moveTo(PAD_X, y + 33)
    curCtx.lineTo(CANVAS_W - PAD_X, y + 33)
    curCtx.stroke()

    y += 50
  }

  const drawPairRow = (
    leftLabel: string,
    leftVal: string,
    rightLabel: string,
    rightVal: string,
  ) => {
    const gap = 22
    const colW = (CONTENT_W - gap) * 0.5
    curCtx.font = `500 18.5px ${sans}`
    const lLines = wrapTextLines(curCtx, leftVal.trim() || fallback, colW - 36).slice(0, 4)
    const rLines = wrapTextLines(curCtx, rightVal.trim() || fallback, colW - 36).slice(0, 4)
    const maxLines = Math.max(lLines.length, rLines.length)
    const boxH = 54 + maxLines * 26

    ensureSpace(boxH + 14)

    const renderCell = (x: number, label: string, lines: string[], isFilled: boolean) => {
      drawRoundedRect(curCtx, x, y, colW, boxH, 12)
      curCtx.fillStyle = '#F8F9FB'
      curCtx.fill()
      curCtx.strokeStyle = '#E4E7EE'
      curCtx.lineWidth = 1.8
      curCtx.stroke()

      curCtx.fillStyle = '#687082'
      curCtx.font = `600 13.5px ${mono}`
      curCtx.fillText(truncateTextToWidth(curCtx, label.toUpperCase(), colW - 32), x + 18, y + 25)

      curCtx.fillStyle = isFilled ? '#0B0D13' : '#9AA2B2'
      curCtx.font = isFilled ? `600 18.5px ${sans}` : `400 17px ${sans}`
      lines.forEach((ln, idx) => {
        curCtx.fillText(ln, x + 18, y + 54 + idx * 26)
      })
    }

    renderCell(PAD_X, leftLabel, lLines, Boolean(leftVal.trim()))
    renderCell(PAD_X + colW + gap, rightLabel, rLines, Boolean(rightVal.trim()))
    y += boxH + 14
  }

  const drawWideRow = (label: string, val: string, maxLinesCap = 14) => {
    const isFilled = Boolean(val.trim())
    curCtx.font = isFilled ? `400 18.5px ${sans}` : `400 17px ${sans}`
    const allLines = wrapTextLines(curCtx, val.trim() || fallback, CONTENT_W - 40).slice(
      0,
      maxLinesCap,
    )

    let cursor = 0
    let isCont = false
    while (cursor < allLines.length) {
      const availPx = CANVAS_H - FOOTER_RESERVE - y - 20
      const canFitLines = Math.floor((availPx - 58) / 26)
      if (canFitLines < 2) {
        startNewPage(false)
        continue
      }
      const chunk = allLines.slice(cursor, cursor + canFitLines)
      const boxH = 54 + chunk.length * 26

      drawRoundedRect(curCtx, PAD_X, y, CONTENT_W, boxH, 12)
      curCtx.fillStyle = '#F8F9FB'
      curCtx.fill()
      curCtx.strokeStyle = '#E4E7EE'
      curCtx.lineWidth = 1.8
      curCtx.stroke()

      curCtx.fillStyle = '#687082'
      curCtx.font = `600 13.5px ${mono}`
      const headLabel = isCont
        ? `${label.toUpperCase()} (${L.contSuffix})`
        : label.toUpperCase()
      curCtx.fillText(headLabel, PAD_X + 20, y + 25)

      curCtx.fillStyle = isFilled ? '#0B0D13' : '#9AA2B2'
      curCtx.font = isFilled ? `400 18.5px ${sans}` : `400 17px ${sans}`
      chunk.forEach((ln, idx) => {
        curCtx.fillText(ln, PAD_X + 20, y + 54 + idx * 26)
      })

      y += boxH + 14
      cursor += chunk.length
      isCont = true
    }
  }

  const drawChecklistBlock = (label: string, selected: string[], allOptions: string[]) => {
    // Show all options with checkmarks so both completed briefs and printable blank questionnaires are crystal-clear
    const selectedSet = new Set(selected)
    const items = Array.from(new Set([...allOptions, ...selected]))
    if (items.length === 0) return

    ensureSpace(110)
    curCtx.fillStyle = '#687082'
    curCtx.font = `600 13.5px ${mono}`
    curCtx.fillText(label.toUpperCase(), PAD_X + 4, y + 16)
    y += 26

    const pillH = 38
    const gapX = 10
    const gapY = 10
    let curX = PAD_X

    curCtx.font = `500 16px ${sans}`
    items.forEach((item) => {
      const active = selectedSet.has(item)
      curCtx.font = active ? `600 16px ${sans}` : `500 16px ${sans}`
      const displayItem = truncateTextToWidth(curCtx, item, CONTENT_W - 56)
      const textW = curCtx.measureText(displayItem).width
      const pillW = Math.min(CONTENT_W, textW + 52)

      if (curX + pillW > CANVAS_W - PAD_X) {
        curX = PAD_X
        y += pillH + gapY
      }
      if (y + pillH > CANVAS_H - FOOTER_RESERVE) {
        startNewPage(false)
        curX = PAD_X
      }

      drawRoundedRect(curCtx, curX, y, pillW, pillH, 19)
      curCtx.fillStyle = active ? '#FFF2EC' : '#F6F7FA'
      curCtx.fill()
      curCtx.strokeStyle = active ? '#FF551A' : '#DFE3EC'
      curCtx.lineWidth = active ? 2.2 : 1.5
      curCtx.stroke()

      curCtx.beginPath()
      curCtx.arc(curX + 20, y + pillH * 0.5, 7.5, 0, Math.PI * 2)
      if (active) {
        curCtx.fillStyle = '#FF551A'
        curCtx.fill()
        curCtx.strokeStyle = '#FFFFFF'
        curCtx.lineWidth = 2
        curCtx.beginPath()
        curCtx.moveTo(curX + 16.5, y + pillH * 0.5)
        curCtx.lineTo(curX + 19.2, y + pillH * 0.5 + 3)
        curCtx.lineTo(curX + 24, y + pillH * 0.5 - 3)
        curCtx.stroke()
      } else {
        curCtx.strokeStyle = '#B8C0D0'
        curCtx.lineWidth = 1.8
        curCtx.stroke()
      }

      curCtx.fillStyle = active ? '#0B0D13' : '#6A7282'
      curCtx.font = active ? `600 16px ${sans}` : `500 16px ${sans}`
      curCtx.fillText(displayItem, curX + 35, y + 24.5)

      curX += pillW + gapX
    })

    y += pillH + 18
  }

  const listJoinSep = loc === 'zh' ? '、' : ', '

  // ==================== BUILD ALL 10 SECTIONS ====================
  startNewPage(true)

  // 01 // Client & Stakeholders
  drawSectionHeader('01', schema.sectionsNav[0].title)
  drawPairRow(f.s1ContactName, values.name, f.s1Role, values.role)
  drawPairRow(f.s1Company, values.company, f.s1Industry, values.industry)
  drawPairRow(f.s1TelegramPhone, values.contact, f.s1Email, values.email)
  drawPairRow(
    f.s1CurrentSite,
    values.currentSite,
    f.s1ChannelTimezone,
    [values.preferredChannel.trim(), values.timezoneCity.trim()].filter(Boolean).join(listJoinSep),
  )
  drawWideRow(f.s1DecisionMaker, values.decisionMaker, 3)

  // 02 // Business Context & KPIs
  drawSectionHeader('02', schema.sectionsNav[1].title)
  drawChecklistBlock(f.s2Drivers, values.launchReason, schema.launchReasons)
  drawChecklistBlock(f.s2Model, values.monetizationModel, schema.monetizationModels)
  drawWideRow(f.s2Goals, values.businessGoals, 8)
  drawPairRow(f.s2Usp, values.uspAndOffer, f.s2Competitors, values.competitors)

  // 03 // Target Audience & User Journeys
  drawSectionHeader('03', schema.sectionsNav[2].title)
  drawPairRow(f.s3Audience, values.audienceSegments, f.s3DevicePriority, values.devicePriority)
  drawPairRow(
    f.s3Geography,
    values.geography.join(listJoinSep),
    f.s3Languages,
    values.languages.join(listJoinSep),
  )
  drawChecklistBlock(f.s3Conversions, values.primaryConversionAction, schema.conversionActions)
  drawChecklistBlock(f.s3Roles, values.userRoles, schema.userRoleOptions)
  drawWideRow(f.s3Scenarios, values.keyUserScenarios, 8)

  // 04 // Product Type, Sitemap & Functional Modules
  drawSectionHeader('04', schema.sectionsNav[3].title)
  drawPairRow(f.s4Track, values.type, f.s4Stage, values.stage)
  drawWideRow(f.s4Scale, values.screenScale, 2)
  drawChecklistBlock(f.s4Assets, values.ExistingAssets, schema.existingAssetsOptions)
  drawChecklistBlock(f.s4Modules, values.modules, schema.modulePresets)
  drawWideRow(f.s4Sitemap, values.sitemapDetails, 12)

  // 05 // Visual System, UX/UI, 3D & Motion
  drawSectionHeader('05', schema.sectionsNav[4].title)
  drawPairRow(f.s5BrandState, values.brandIdentityState, f.s5Theme, values.visualTheme)
  drawWideRow(f.s5Motion, values.motionAnd3dLevel, 3)
  drawChecklistBlock(f.s5Mood, values.designMood, schema.designMoods)
  drawPairRow(f.s5References, values.designReferences, f.s5AntiReferences, values.designAntiReferences)

  // 06 // Mobile & Cross-Platform Engineering
  drawSectionHeader('06', schema.sectionsNav[5].title)
  drawPairRow(f.s6Platforms, values.mobilePlatforms, f.s6Publishing, values.storePublishing)
  drawChecklistBlock(f.s6Native, values.nativeCapabilities, schema.nativeCapabilityOptions)

  // 07 // Backend, Database, Payments & Integrations
  drawSectionHeader('07', schema.sectionsNav[6].title)
  drawPairRow(f.s7Backend, values.backendArchitecture, f.s7Cms, values.cmsPreference)
  drawChecklistBlock(f.s7Payments, values.paymentSystems, schema.paymentOptions)
  drawChecklistBlock(f.s7Integrations, values.externalIntegrations, schema.integrationOptions)
  drawChecklistBlock(f.s7Security, values.securityAndLoad, schema.securityOptions)
  if (values.integrationNotes.trim()) {
    drawWideRow(f.s7ApiNotes, values.integrationNotes, 6)
  }

  // 08 // Content, SEO, Analytics & Hosting
  drawSectionHeader('08', schema.sectionsNav[7].title)
  drawChecklistBlock(f.s8Content, values.contentReadiness, schema.contentOptions)
  drawChecklistBlock(f.s8Seo, values.seoAndMarketing, schema.seoOptions)
  drawChecklistBlock(f.s8Analytics, values.analyticsTools, schema.analyticsOptions)
  drawWideRow(f.s8Hosting, values.hostingAndDeployment, 3)

  // 09 // Timeline, Budget & Legal
  drawSectionHeader('09', schema.sectionsNav[8].title)
  drawPairRow(f.s9Timeline, values.timeline, f.s9TargetDate, values.targetLaunchDate)
  drawWideRow(f.s9Budget, values.budget, 2)
  drawChecklistBlock(f.s9Terms, values.terms, schema.termPresets)

  // 10 // Executive Summary, Links & Additional Notes
  drawSectionHeader('10', schema.sectionsNav[9].title)
  drawWideRow(f.s10Summary, values.message, 20)
  drawWideRow(f.s10Links, values.materialsLinks, 6)
  if (values.additionalNotes.trim()) {
    drawWideRow(f.s10Notes, values.additionalNotes, 10)
  }

  // Draw crisp editorial footer on every generated A4 page
  const totalPages = pageCanvases.length
  pageCanvases.forEach((canvasEl, idx) => {
    const fCtx = canvasEl.getContext('2d')!
    const footY = CANVAS_H - 114

    fCtx.strokeStyle = '#E2E6EE'
    fCtx.lineWidth = 2
    fCtx.beginPath()
    fCtx.moveTo(PAD_X, footY)
    fCtx.lineTo(CANVAS_W - PAD_X, footY)
    fCtx.stroke()

    fCtx.fillStyle = '#0B0D13'
    fCtx.font = `600 16.5px ${sans}`
    fCtx.fillText(L.footerLine1, PAD_X, footY + 34)

    fCtx.fillStyle = '#6B7384'
    fCtx.font = `400 15.5px ${sans}`
    fCtx.fillText(L.footerLine2, PAD_X, footY + 60)

    fCtx.fillStyle = '#6B7384'
    fCtx.font = `600 16px ${mono}`
    fCtx.textAlign = 'right'
    fCtx.fillText(L.formatPageNum(idx + 1, totalPages), CANVAS_W - PAD_X, footY + 34)
    fCtx.textAlign = 'left'
  })

  const jpegPages = pageCanvases.map((c) => ({
    bytes: dataUrlToBytes(c.toDataURL('image/jpeg', 0.92)),
    width: c.width,
    height: c.height,
  }))

  const pdfBlob = buildPdfFromJpegPages(jpegPages)
  const url = URL.createObjectURL(pdfBlob)
  const fileName = buildBriefPdfFilename(values, isoDate)

  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.setTimeout(() => URL.revokeObjectURL(url), 10000)
}
