import type { Locale } from './content'
import { computeBriefReadiness, getBriefSchema, type FullBriefValues } from './briefSchema'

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

    const words = raw.split(/\s+/)
    let current = ''
    for (let w = 0; w < words.length; w += 1) {
      const word = words[w]
      const candidate = current ? `${current} ${word}` : word
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate
      } else {
        if (current) lines.push(current)
        if (ctx.measureText(word).width > maxWidth) {
          let chunk = ''
          for (let c = 0; c < word.length; c += 1) {
            const nextChunk = chunk + word[c]
            if (ctx.measureText(nextChunk).width > maxWidth && chunk) {
              lines.push(chunk)
              chunk = word[c]
            } else {
              chunk = nextChunk
            }
          }
          current = chunk
        } else {
          current = word
        }
      }
    }
    if (current) lines.push(current)
  }

  return lines.length > 0 ? lines : ['-']
}

export function downloadProjectBriefPdf({ locale, values }: GenerateBriefPdfOptions): void {
  const isRu = locale === 'ru'
  const schema = getBriefSchema(locale)
  const { completedSections, fullPercent } = computeBriefReadiness(values)
  const readinessPct = fullPercent

  const sans = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  const mono = '"JetBrains Mono", "SF Mono", Menlo, Consolas, monospace'

  const now = new Date()
  const dateStr = new Intl.DateTimeFormat(isRu ? 'ru-RU' : 'en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(now)
  const isoDate = now.toISOString().slice(0, 10)
  const docCode = `SPEC-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate(),
  ).padStart(2, '0')}`

  const fallback = isRu
    ? 'Не заполнено (уточняется при обсуждении)'
    : 'Not specified (to be aligned during discovery)'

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
    ctx.fillText(isRu ? 'АНДРЕЙ РОМАНОВ' : 'ANDREW ROMANOV', PAD_X + 74, topY + 24)

    ctx.fillStyle = '#5B6270'
    ctx.font = `500 17px ${sans}`
    ctx.fillText(
      isRu
        ? 'Дизайн-системы, 3D WebGL, Flutter и full-cycle разработка'
        : 'Design Systems, 3D WebGL, Flutter & Full-Cycle Engineering',
      PAD_X + 74,
      topY + 48,
    )

    const boxW = 438
    const boxX = CANVAS_W - PAD_X - boxW
    drawRoundedRect(ctx, boxX, topY - 4, boxW, 64, 13)
    ctx.fillStyle = '#F6F7FA'
    ctx.fill()
    ctx.strokeStyle = '#E2E6EE'
    ctx.lineWidth = 2
    ctx.stroke()

    ctx.fillStyle = '#FF551A'
    ctx.font = `600 15px ${mono}`
    ctx.fillText(`${docCode} / ENGINEERING BRIEF`, boxX + 20, topY + 21)

    ctx.fillStyle = '#4B5260'
    ctx.font = `500 15px ${mono}`
    ctx.fillText(
      `${isRu ? 'Дата' : 'Date'}: ${dateStr}  |  andrewromanov.dev`,
      boxX + 20,
      topY + 44,
    )

    let nextY = topY + 94

    if (isFirstPage) {
      ctx.fillStyle = '#0B0D13'
      ctx.font = `700 40px ${sans}`
      ctx.fillText(
        isRu
          ? 'ТЕХНИЧЕСКИЙ БРИФ НА РАЗРАБОТКУ ПРОДУКТА'
          : 'PRODUCT & ARCHITECTURE ENGINEERING BRIEF',
        PAD_X,
        nextY + 32,
      )
      nextY += 50

      ctx.fillStyle = '#5B6270'
      ctx.font = `400 18.5px ${sans}`
      ctx.fillText(
        isRu
          ? 'Полная спецификация бизнес-задач, структуры, UX/UI, интеграций и этапов для расчёта архитектуры и сметы.'
          : 'Comprehensive specification of business goals, architecture, UX/UI, integrations, and milestones.',
        PAD_X,
        nextY + 17,
      )
      nextY += 38

      // Dark summary status ribbon
      drawRoundedRect(ctx, PAD_X, nextY, CONTENT_W, 54, 13)
      ctx.fillStyle = '#0F1219'
      ctx.fill()

      ctx.fillStyle = '#FF7A45'
      ctx.font = `600 16px ${mono}`
      ctx.fillText(
        isRu
          ? `ЗАПОЛНЕНО РАЗДЕЛОВ: ${completedSections} / 10 (${readinessPct}%)`
          : `SECTIONS COMPLETED: ${completedSections} / 10 (${readinessPct}%)`,
        PAD_X + 22,
        nextY + 33,
      )

      const barW = 240
      const barX = PAD_X + 430
      drawRoundedRect(ctx, barX, nextY + 22, barW, 9, 4.5)
      ctx.fillStyle = 'rgba(255,255,255,0.14)'
      ctx.fill()

      drawRoundedRect(ctx, barX, nextY + 22, Math.max(14, barW * (readinessPct / 100)), 9, 4.5)
      ctx.fillStyle = '#FF551A'
      ctx.fill()

      ctx.fillStyle = '#D5DAE4'
      ctx.font = `500 16px ${sans}`
      ctx.textAlign = 'right'
      ctx.fillText('t.me/Andrew_Romanov_SPB  ·  andrewhaskov@gmail.com', CANVAS_W - PAD_X - 22, nextY + 33)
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
      curCtx.fillText(label.toUpperCase(), x + 18, y + 25)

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
        ? `${label.toUpperCase()} (${isRu ? 'ПРОДОЛЖЕНИЕ' : 'CONT.'})`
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
    // Show all options with checkmarks so both completed briefs and printable blank questionnaires are crystal-clear!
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
      const textW = curCtx.measureText(item).width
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
      curCtx.fillText(item, curX + 35, y + 24.5)

      curX += pillW + gapX
    })

    y += pillH + 18
  }

  // ==================== BUILD ALL 10 SECTIONS ====================
  startNewPage(true)

  // 01 // Client & Stakeholders
  drawSectionHeader('01', schema.sectionsNav[0].title)
  drawPairRow(
    isRu ? 'Контактное лицо' : 'Contact Name',
    values.name,
    isRu ? 'Должность / Роль' : 'Role / Title',
    values.role,
  )
  drawPairRow(
    isRu ? 'Компания / Бренд / Проект' : 'Company / Brand / Project',
    values.company,
    isRu ? 'Сфера бизнеса / Индустрия' : 'Industry / Vertical',
    values.industry,
  )
  drawPairRow(
    isRu ? 'Telegram / Телефон' : 'Telegram / Phone',
    values.contact,
    isRu ? 'Рабочий Email' : 'Business Email',
    values.email,
  )
  drawPairRow(
    isRu ? 'Текущий сайт / Соцсети' : 'Current Website / Socials',
    values.currentSite,
    isRu ? 'Формат связи и город / часовой пояс' : 'Preferred Channel & Timezone',
    [values.preferredChannel.trim(), values.timezoneCity.trim()].filter(Boolean).join(', '),
  )
  drawWideRow(
    isRu ? 'Принятие финальных решений по проекту (ЛПР)' : 'Decision-Making Process',
    values.decisionMaker,
    3,
  )

  // 02 // Business Context & KPIs
  drawSectionHeader('02', schema.sectionsNav[1].title)
  drawChecklistBlock(
    isRu ? 'Предпосылки и причины запуска' : 'Project Drivers & Launch Reasons',
    values.launchReason,
    schema.launchReasons,
  )
  drawChecklistBlock(
    isRu ? 'Модель монетизации / тип конверсии' : 'Business & Conversion Model',
    values.monetizationModel,
    schema.monetizationModels,
  )
  drawWideRow(
    isRu ? 'Главные бизнес-цели и измеримые KPI релиза' : 'Core Business Goals & Measurable KPIs',
    values.businessGoals,
    8,
  )
  drawPairRow(
    isRu ? 'Продукт, ключевой оффер и УТП' : 'Core Product Offer & USP',
    values.uspAndOffer,
    isRu ? 'Прямые и косвенные конкуренты' : 'Direct & Indirect Competitors',
    values.competitors,
  )

  // 03 // Target Audience & User Journeys
  drawSectionHeader('03', schema.sectionsNav[2].title)
  drawPairRow(
    isRu ? 'Сегменты целевой аудитории' : 'Target Audience Segments',
    values.audienceSegments,
    isRu ? 'Приоритет устройств аудитории' : 'Target Device Priority',
    values.devicePriority,
  )
  drawPairRow(
    isRu ? 'География работы продукта' : 'Target Geography & Markets',
    values.geography.join(', '),
    isRu ? 'Языковые версии интерфейса' : 'Interface Languages',
    values.languages.join(', '),
  )
  drawChecklistBlock(
    isRu ? 'Ключевые целевые действия пользователя' : 'Primary User Conversion Actions',
    values.primaryConversionAction,
    schema.conversionActions,
  )
  drawChecklistBlock(
    isRu ? 'Роли пользователей в системе' : 'User Roles & Access Levels',
    values.userRoles,
    schema.userRoleOptions,
  )
  drawWideRow(
    isRu ? 'Основные пользовательские сценарии (User Flow)' : 'Core User Journeys & Scenarios',
    values.keyUserScenarios,
    8,
  )

  // 04 // Product Type, Sitemap & Functional Modules
  drawSectionHeader('04', schema.sectionsNav[3].title)
  drawPairRow(
    isRu ? 'Тип продукта / направление' : 'Product Track / Direction',
    values.type,
    isRu ? 'Текущая стадия проекта' : 'Current Project Stage',
    values.stage,
  )
  drawWideRow(
    isRu ? 'Ориентировочный масштаб (страницы / экраны)' : 'Estimated Screen / Page Scale',
    values.screenScale,
    2,
  )
  drawChecklistBlock(
    isRu ? 'Уже готовые артефакты и материалы' : 'Existing Project Assets',
    values.ExistingAssets,
    schema.existingAssetsOptions,
  )
  drawChecklistBlock(
    isRu ? 'Необходимые функциональные модули' : 'Required Functional Modules & Capabilities',
    values.modules,
    schema.modulePresets,
  )
  drawWideRow(
    isRu ? 'Структура разделов, экранов и логика работы' : 'Sitemap, Screens & Functional Logic',
    values.sitemapDetails,
    12,
  )

  // 05 // Visual System, UX/UI, 3D & Motion
  drawSectionHeader('05', schema.sectionsNav[4].title)
  drawPairRow(
    isRu ? 'Состояние фирменного стиля' : 'Brand Identity Status',
    values.brandIdentityState,
    isRu ? 'Предпочтительная цветовая тема' : 'Visual Theme Preference',
    values.visualTheme,
  )
  drawWideRow(
    isRu ? 'Уровень интерактивности, анимации и 3D / WebGL' : 'Motion Choreography & 3D WebGL Level',
    values.motionAnd3dLevel,
    3,
  )
  drawChecklistBlock(
    isRu ? 'Характер визуальной подачи и настроение' : 'Visual Mood & Aesthetic Direction',
    values.designMood,
    schema.designMoods,
  )
  drawPairRow(
    isRu ? 'Визуальные референсы (что нравится)' : 'Visual Benchmarks & References',
    values.designReferences,
    isRu ? 'Анти-референсы и ограничения (чего избегать)' : 'Anti-References (What to Avoid)',
    values.designAntiReferences,
  )

  // 06 // Mobile & Cross-Platform Engineering
  drawSectionHeader('06', schema.sectionsNav[5].title)
  drawPairRow(
    isRu ? 'Целевые мобильные / десктоп-платформы' : 'Target Mobile / Desktop Platforms',
    values.mobilePlatforms,
    isRu ? 'Публикация в App Store и Google Play' : 'App Store & Google Play Publishing',
    values.storePublishing,
  )
  drawChecklistBlock(
    isRu ? 'Нативные возможности устройства и ОС' : 'Native Device & OS Capabilities',
    values.nativeCapabilities,
    schema.nativeCapabilityOptions,
  )

  // 07 // Backend, Database, Payments & Integrations
  drawSectionHeader('07', schema.sectionsNav[6].title)
  drawPairRow(
    isRu ? 'Архитектура серверной части (Backend)' : 'Backend Architecture',
    values.backendArchitecture,
    isRu ? 'Управление контентом (Админ-панель / CMS)' : 'Content Management (CMS / Admin)',
    values.cmsPreference,
  )
  drawChecklistBlock(
    isRu ? 'Платёжные системы и эквайринг' : 'Payment Gateways & Billing',
    values.paymentSystems,
    schema.paymentOptions,
  )
  drawChecklistBlock(
    isRu ? 'Интеграции с CRM, ERP и внешними API' : 'CRM, ERP & Third-Party API Integrations',
    values.externalIntegrations,
    schema.integrationOptions,
  )
  drawChecklistBlock(
    isRu ? 'Требования к нагрузке и информационной безопасности' : 'Scalability, Compliance & Security',
    values.securityAndLoad,
    schema.securityOptions,
  )
  if (values.integrationNotes.trim()) {
    drawWideRow(
      isRu ? 'Уточнения по API и обмену данными' : 'Custom API & Data Sync Notes',
      values.integrationNotes,
      6,
    )
  }

  // 08 // Content, SEO, Analytics & Hosting
  drawSectionHeader('08', schema.sectionsNav[7].title)
  drawChecklistBlock(
    isRu ? 'Готовность текстового и медиаконтента' : 'Copywriting & Media Readiness',
    values.contentReadiness,
    schema.contentOptions,
  )
  drawChecklistBlock(
    isRu ? 'Техническое SEO и поисковая оптимизация' : 'Technical SEO & Performance',
    values.seoAndMarketing,
    schema.seoOptions,
  )
  drawChecklistBlock(
    isRu ? 'Системы веб- и продуктовой аналитики' : 'Analytics & Attribution',
    values.analyticsTools,
    schema.analyticsOptions,
  )
  drawWideRow(
    isRu ? 'Домен, серверная инфраструктура и CI/CD деплой' : 'Hosting, Cloud Infrastructure & CI/CD',
    values.hostingAndDeployment,
    3,
  )

  // 09 // Timeline, Budget & Legal
  drawSectionHeader('09', schema.sectionsNav[8].title)
  drawPairRow(
    isRu ? 'Целевые сроки запуска' : 'Target Launch Window',
    values.timeline,
    isRu ? 'Желаемая дата релиза / событие' : 'Specific Target Date / Milestone Event',
    values.targetLaunchDate,
  )
  drawWideRow(isRu ? 'Планируемый бюджет проекта' : 'Estimated Project Budget', values.budget, 2)
  drawChecklistBlock(
    isRu ? 'Формат договора, оплата и передача прав' : 'Contract, Milestone Billing & IP Transfer',
    values.terms,
    schema.termPresets,
  )

  // 10 // Executive Summary, Links & Additional Notes
  drawSectionHeader('10', schema.sectionsNav[9].title)
  drawWideRow(
    isRu ? 'Резюме задачи и ожидаемый результат' : 'Executive Summary & Expected Outcome',
    values.message,
    20,
  )
  drawWideRow(
    isRu ? 'Ссылки на ТЗ, Figma, презентации и материалы' : 'Links to Specs, Figma, Decks & Assets',
    values.materialsLinks,
    6,
  )
  if (values.additionalNotes.trim()) {
    drawWideRow(
      isRu ? 'Особые пожелания, риски и вопросы' : 'Additional Context, Constraints & Questions',
      values.additionalNotes,
      10,
    )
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
    fCtx.fillText(
      isRu
        ? 'Андрей Романов, прямая связь с разработчиком: t.me/Andrew_Romanov_SPB  ·  andrewhaskov@gmail.com'
        : 'Andrew Romanov, Direct Engineer Line: t.me/Andrew_Romanov_SPB  ·  andrewhaskov@gmail.com',
      PAD_X,
      footY + 34,
    )

    fCtx.fillStyle = '#6B7384'
    fCtx.font = `400 15.5px ${sans}`
    fCtx.fillText(
      isRu
        ? 'Направьте этот PDF-файл в Telegram или на почту andrewhaskov@gmail.com — оценю архитектуру и сроки в течение дня.'
        : 'Send this PDF via Telegram or email andrewhaskov@gmail.com for a same-day architectural proposal and estimate.',
      PAD_X,
      footY + 60,
    )

    fCtx.fillStyle = '#6B7384'
    fCtx.font = `600 16px ${mono}`
    fCtx.textAlign = 'right'
    fCtx.fillText(
      `${isRu ? 'Стр.' : 'Page'} ${idx + 1} / ${totalPages}`,
      CANVAS_W - PAD_X,
      footY + 34,
    )
    fCtx.textAlign = 'left'
  })

  const jpegPages = pageCanvases.map((c) => ({
    bytes: dataUrlToBytes(c.toDataURL('image/jpeg', 0.92)),
    width: c.width,
    height: c.height,
  }))

  const pdfBlob = buildPdfFromJpegPages(jpegPages)
  const url = URL.createObjectURL(pdfBlob)
  const cyrMap: Record<string, string> = {
    а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'zh', з: 'z', и: 'i', й: 'y',
    к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f',
    х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
  }
  const slugName = values.company.trim() || values.name.trim()
  const transliterated = Array.from(slugName.toLowerCase())
    .map((ch) => (ch in cyrMap ? cyrMap[ch] : ch))
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 28)
    .replace(/-+$/g, '')
  const safeSlug = transliterated ? `-${transliterated}` : ''
  const fileName = `${isRu ? 'full-brief-andrew-romanov' : 'engineering-brief-andrew-romanov'}${safeSlug}-${isoDate}.pdf`

  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.setTimeout(() => URL.revokeObjectURL(url), 10000)
}
