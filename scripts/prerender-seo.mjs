import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT_DIR = path.resolve(__dirname, '..')
const DIST_DIR = path.join(ROOT_DIR, 'dist')
const PUBLIC_DIR = path.join(ROOT_DIR, 'public')

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function htmlLangForLocale(locale) {
  return locale === 'zh' ? 'zh-CN' : locale
}

function buildSemanticSnapshot({
  routeKey,
  locale,
  article,
  legalDoc,
  dictionary,
  articles,
  profile,
  getContourLegalLinks,
}) {
  const t = dictionary[locale]
  const allLocales = ['ru', 'en', 'de', 'zh']
  const navLinks = [
    { href: `/${locale}`, label: t.nav.home },
    { href: `/${locale}/work`, label: t.nav.work },
    { href: `/${locale}/about`, label: t.nav.about },
    { href: `/${locale}/journal`, label: t.nav.journal },
    { href: `/${locale}/contact`, label: t.nav.contact },
  ]

  const webHeadingMap = {
    ru: 'Веб-платформы и 3D WebGL сайты',
    en: 'Web Platforms & 3D WebGL Websites',
    de: 'Webplattformen & 3D-WebGL-Websites',
    zh: 'Web 平台与 3D WebGL 定制网站',
  }
  const mobileHeadingMap = {
    ru: 'Мобильные продукты (Flutter, Swift, Kotlin, Go)',
    en: 'Cross-Platform Mobile Products (Flutter, Swift, Kotlin, Go)',
    de: 'Plattformübergreifende Mobile-Apps (Flutter, Swift, Kotlin, Go)',
    zh: '跨平台移动应用产品（Flutter、Swift、Kotlin、Go）',
  }
  const workH1Map = {
    ru: 'Портфолио веб-проектов и мобильных приложений',
    en: 'Web Platforms & Mobile Applications Portfolio',
    de: 'Portfolio: Webplattformen & Mobile Applikationen',
    zh: '网站平台与移动应用项目作品集',
  }

  let bodyHtml = ''

  if (routeKey === 'home') {
    const heroHeading = t.hero.title.join(' ')
    const webItems = t.work.showcase
      .map(
        (p) =>
          `<li><strong>${escapeHtml(p.title)}</strong> (${escapeHtml(p.type)}) — ${escapeHtml(p.description)}</li>`,
      )
      .join('')
    const mobileItems = t.mobile.cards
      .map(
        (m) =>
          `<li><strong>${escapeHtml(m.title)}</strong> (${escapeHtml(m.type)}) — ${escapeHtml(m.description)}</li>`,
      )
      .join('')
    const serviceItems = t.services.items
      .map(([, name, desc]) => `<li><strong>${escapeHtml(name)}</strong>: ${escapeHtml(desc)}</li>`)
      .join('')
    const faqItems = t.faq.items
      .map(
        ([q, a]) =>
          `<section><h3>${escapeHtml(q)}</h3><p>${escapeHtml(a)}</p></section>`,
      )
      .join('')

    const authorBioMap = {
      ru: 'Андрей Романов (Andrew Romanov) — инженер-разработчик веб-сайтов и мобильных приложений полного цикла (Санкт-Петербург · удалённо по России и всему миру): разработка сайтов под ключ, дизайн-системы, React, TypeScript, 3D WebGL и GLSL-шейдеры, кроссплатформенные iOS/Android приложения на Flutter, нативные мосты Swift/Kotlin и серверная архитектура на Go.',
      en: 'Andrew Romanov (Андрей Романов) — full-cycle web and mobile software engineer: bespoke React & TypeScript web platforms, 3D WebGL & GLSL shaders, cross-platform Flutter mobile apps for iOS & Android, native Swift/Kotlin bridges, and Go backend architecture.',
      de: 'Andrew Romanov — Full-Cycle Software-Ingenieur für maßgeschneiderte Webplattformen (React, TypeScript, 3D WebGL / GLSL) sowie plattformübergreifende iOS- & Android-Apps mit Flutter, Swift/Kotlin und Go-Backends.',
      zh: 'Andrew Romanov — 全栈网站与移动应用研发工程师：专注高端定制 Web 平台（React、TypeScript、3D WebGL / GLSL 着色器）、Flutter 跨平台 iOS/Android 移动应用、Swift/Kotlin 原生桥接与 Go 后端架构。',
    }

    bodyHtml = `
      <h1>${escapeHtml(profile.name[locale])} — ${escapeHtml(heroHeading)}</h1>
      <p>${escapeHtml(authorBioMap[locale])}</p>
      <p>${escapeHtml(t.hero.text)}</p>
      <section>
        <h2>${escapeHtml(webHeadingMap[locale])}</h2>
        <ul>${webItems}</ul>
      </section>
      <section>
        <h2>${escapeHtml(mobileHeadingMap[locale])}</h2>
        <ul>${mobileItems}</ul>
      </section>
      <section>
        <h2>${escapeHtml(t.services.title)}</h2>
        <ul>${serviceItems}</ul>
      </section>
      <section>
        <h2>${escapeHtml(t.faq.title)}</h2>
        ${faqItems}
      </section>
    `
  } else if (routeKey === 'work') {
    const webItems = t.work.showcase
      .map(
        (p) =>
          `<article><h2>${escapeHtml(p.title)}</h2><p>${escapeHtml(p.type)} — ${escapeHtml(p.description)}</p></article>`,
      )
      .join('')
    const mobileItems = t.mobile.cards
      .map(
        (m) =>
          `<article><h2>${escapeHtml(m.title)}</h2><p>${escapeHtml(m.description)}</p></article>`,
      )
      .join('')
    bodyHtml = `
      <h1>${escapeHtml(workH1Map[locale])}</h1>
      <p>${escapeHtml(t.work.intro)}</p>
      <section id="live-projects">${webItems}</section>
      <section id="mobile-products">${mobileItems}</section>
    `
  } else if (routeKey === 'about') {
    const stages = t.about.timeline
      .map(
        ([, period, heading, text]) =>
          `<section><h2>${escapeHtml(period)} — ${escapeHtml(heading)}</h2><p>${escapeHtml(text)}</p></section>`,
      )
      .join('')
    const stack = t.about.toolGroups
      .map(
        (g) =>
          `<section><h2>${escapeHtml(g.title)}</h2><p>${escapeHtml(g.text)} (${escapeHtml(g.items.join(', '))})</p></section>`,
      )
      .join('')
    bodyHtml = `
      <h1>${escapeHtml(t.about.pageTitle)}</h1>
      <p>${escapeHtml(t.about.pageIntro)}</p>
      ${stages}
      ${stack}
    `
  } else if (routeKey === 'journal') {
    const postItems = articles
      .map(
        (a) =>
          `<article><h2><a href="/${locale}/journal/${escapeHtml(a.slug)}">${escapeHtml(a.title[locale])}</a></h2><p>${escapeHtml(a.excerpt[locale])}</p></article>`,
      )
      .join('')
    bodyHtml = `
      <h1>${escapeHtml(t.journal.title)}</h1>
      <p>${escapeHtml(t.journal.sub)}</p>
      ${postItems}
    `
  } else if (routeKey === 'article' && article) {
    const chapters = article.sections
      .map(
        (sec) =>
          `<section><h2>${escapeHtml(sec.title[locale])}</h2><p>${escapeHtml(sec.body[locale])}</p></section>`,
      )
      .join('')
    bodyHtml = `
      <article>
        <h1>${escapeHtml(article.title[locale])}</h1>
        <p>${escapeHtml(article.intro[locale])}</p>
        ${chapters}
      </article>
    `
  } else if (routeKey === 'legal' && legalDoc) {
    const clauses = legalDoc.sections
      .map(
        (sec) =>
          `<section><h2>${escapeHtml(sec.num)}. ${escapeHtml(sec.title)}</h2>${sec.paragraphs
            .map((p) => `<p>${escapeHtml(p)}</p>`)
            .join('')}</section>`,
      )
      .join('')
    bodyHtml = `
      <article>
        <h1>${escapeHtml(legalDoc.title)}</h1>
        <p>${escapeHtml(legalDoc.subtitle)}</p>
        ${clauses}
      </article>
    `
  } else if (routeKey === 'contact') {
    bodyHtml = `
      <h1>${escapeHtml(t.contact.label)} — ${escapeHtml(profile.name[locale])}</h1>
      <p>${escapeHtml(t.contact.intro)}</p>
      <ul>
        <li>Email: <a href="${escapeHtml(profile.emailHref)}">${escapeHtml(profile.email)}</a></li>
        <li>Telegram: <a href="${escapeHtml(profile.telegram)}">${escapeHtml(profile.telegram)}</a></li>
        <li>GitHub: <a href="${escapeHtml(profile.github)}">${escapeHtml(profile.github)}</a></li>
        <li>LinkedIn: <a href="${escapeHtml(profile.linkedin)}">${escapeHtml(profile.linkedin)}</a></li>
      </ul>
    `
  } else {
    bodyHtml = `<h1>404 — ${escapeHtml(t.common.notFound)}</h1><p><a href="/${locale}">${escapeHtml(t.common.home)}</a></p>`
  }

  const navHtml = navLinks
    .map((item) => `<a href="${item.href}">${escapeHtml(item.label)}</a>`)
    .join(' · ')

  const langLinks = allLocales
    .filter((l) => l !== locale)
    .map((l) => {
      const target =
        routeKey === 'article' && article
          ? `/${l}/journal/${article.slug}`
          : routeKey === 'home' || routeKey === 'notFound' || routeKey === 'legal'
            ? `/${l}`
            : `/${l}/${routeKey}`
      return `<a href="${escapeHtml(target)}">${l.toUpperCase()}</a>`
    })
    .join(' · ')

  const legalFooterLinks = getContourLegalLinks
    ? getContourLegalLinks(locale)
        .map((item) => `<a href="${escapeHtml(item.to)}">${escapeHtml(item.label)}</a>`)
        .join(' · ')
    : ''

  return `<div class="seo-static-fallback" style="opacity:0;animation:seoStaticFade .2s .8s forwards;max-width:960px;margin:0 auto;padding:48px 20px;color:#f2f4f7;background:#050507;font-family:system-ui,-apple-system,'PingFang SC','Microsoft YaHei',sans-serif"><style>@keyframes seoStaticFade{to{opacity:1}}</style><header><strong><a href="/${locale}">${escapeHtml(profile.name[locale])}</a></strong> · <nav>${navHtml} · ${langLinks}</nav></header><main>${bodyHtml}</main>${legalFooterLinks ? `<footer>${legalFooterLinks}</footer>` : ''}</div>`
}

function injectSeoIntoTemplate(templateHtml, seo, snapshotHtml) {
  let html = templateHtml

  // 1. Set exact <html lang="...">
  html = html.replace(
    /<html\s+lang="[^"]*"\s*>/i,
    `<html lang="${htmlLangForLocale(seo.locale)}">`,
  )

  // 2. Replace meta tags & title
  const replaceMeta = (attr, key, value) => {
    const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const re = new RegExp(`<meta\\s+${attr}="${escapedKey}"\\s+content="[\\s\\S]*?"\\s*\\/>`, 'i')
    const tag = `<meta ${attr}="${key}" content="${escapeHtml(value)}" />`
    if (re.test(html)) {
      html = html.replace(re, tag)
    } else {
      html = html.replace('</head>', `    ${tag}\n  </head>`)
    }
  }

  replaceMeta('name', 'robots', seo.robots)
  replaceMeta('name', 'description', seo.description)
  if (seo.keywords) {
    replaceMeta('name', 'keywords', seo.keywords)
  }

  const siteName = seo.locale === 'ru' ? 'Андрей Романов' : 'Andrew Romanov'
  replaceMeta('property', 'og:type', seo.ogType)
  replaceMeta('property', 'og:site_name', siteName)
  replaceMeta('property', 'og:locale', seo.ogLocale)
  replaceMeta('property', 'og:url', seo.canonicalUrl)
  replaceMeta('property', 'og:title', seo.title)
  replaceMeta('property', 'og:description', seo.description)
  replaceMeta('property', 'og:image', seo.ogImage)
  replaceMeta('property', 'og:image:alt', seo.ogImageAlt)

  // Replace og:locale:alternate tags cleanly for all alternate locales
  html = html.replace(/\s*<meta\s+property="og:locale:alternate"\s+content="[^"]*"\s*\/>/gi, '')
  const altLocales = Array.isArray(seo.ogAlternateLocales)
    ? seo.ogAlternateLocales
    : seo.ogAlternateLocale
      ? [seo.ogAlternateLocale]
      : []
  if (altLocales.length > 0) {
    const altTags = altLocales
      .map((loc) => `    <meta property="og:locale:alternate" content="${escapeHtml(loc)}" />`)
      .join('\n')
    html = html.replace(
      /(<meta\s+property="og:locale"\s+content="[^"]*"\s*\/>)/i,
      `$1\n${altTags}`,
    )
  }

  replaceMeta('name', 'twitter:title', seo.title)
  replaceMeta('name', 'twitter:description', seo.description)
  replaceMeta('name', 'twitter:image', seo.ogImage)
  replaceMeta('name', 'twitter:image:alt', seo.ogImageAlt)

  if (seo.ogType === 'article' && seo.publishedTime) {
    replaceMeta('property', 'article:published_time', seo.publishedTime)
    replaceMeta('property', 'article:author', siteName)
    if (seo.articleSection) {
      replaceMeta('property', 'article:section', seo.articleSection)
    }
  }

  // 3. Replace canonical & full regional hreflang cluster
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/i,
    `<link rel="canonical" href="${escapeHtml(seo.canonicalUrl)}" />`,
  )
  html = html.replace(/\s*<link\s+rel="alternate"\s+hreflang="[^"]*"\s+href="[^"]*"\s*\/>/gi, '')
  if (seo.hreflangs && seo.hreflangs.length > 0) {
    const hreflangTags = seo.hreflangs
      .map(
        ({ hreflang, href }) =>
          `    <link rel="alternate" hreflang="${escapeHtml(hreflang)}" href="${escapeHtml(href)}" />`,
      )
      .join('\n')
    html = html.replace(
      /(<link\s+rel="canonical"\s+href="[^"]*"\s*\/>)/i,
      `$1\n${hreflangTags}`,
    )
  }

  // 4. Replace <title>
  html = html.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtml(seo.title)}</title>`,
  )

  // 5. Replace JSON-LD graph
  const jsonLdFormatted = JSON.stringify(seo.jsonLd)
  html = html.replace(
    /<script\s+id="seo-jsonld"\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script id="seo-jsonld" type="application/ld+json">${jsonLdFormatted}</script>`,
  )

  // 6. Inject semantic crawlable snapshot inside #root (cleanly replaced on React mount)
  html = html.replace('<div id="root"></div>', `<div id="root">${snapshotHtml}</div>`)

  return html
}

function make4LocaleHreflangs(siteUrl, subPath) {
  const ruUrl = `${siteUrl}/ru${subPath}`
  const enUrl = `${siteUrl}/en${subPath}`
  const deUrl = `${siteUrl}/de${subPath}`
  const zhUrl = `${siteUrl}/zh${subPath}`
  const xDefault = subPath === '' ? `${siteUrl}/` : enUrl
  return [
    { hreflang: 'ru', href: ruUrl },
    { hreflang: 'ru-RU', href: ruUrl },
    { hreflang: 'en', href: enUrl },
    { hreflang: 'en-US', href: enUrl },
    { hreflang: 'en-GB', href: enUrl },
    { hreflang: 'de', href: deUrl },
    { hreflang: 'de-DE', href: deUrl },
    { hreflang: 'de-AT', href: deUrl },
    { hreflang: 'de-CH', href: deUrl },
    { hreflang: 'zh', href: zhUrl },
    { hreflang: 'zh-Hans', href: zhUrl },
    { hreflang: 'zh-CN', href: zhUrl },
    { hreflang: 'zh-SG', href: zhUrl },
    { hreflang: 'x-default', href: xDefault },
  ]
}

function buildSitemapXml({ articles, siteUrl }) {
  const today = new Date().toISOString().slice(0, 10)
  const sharedRoutes = [
    { sub: '', changefreq: 'weekly', priority: '1.0', lastmod: today },
    { sub: '/work', changefreq: 'monthly', priority: '0.9', lastmod: today },
    { sub: '/about', changefreq: 'monthly', priority: '0.8', lastmod: today },
    { sub: '/journal', changefreq: 'weekly', priority: '0.9', lastmod: today },
    { sub: '/contact', changefreq: 'monthly', priority: '0.8', lastmod: today },
    { sub: '/privacy', changefreq: 'yearly', priority: '0.4', lastmod: today },
    { sub: '/cookies', changefreq: 'yearly', priority: '0.4', lastmod: today },
    ...articles.map((a) => ({
      sub: `/journal/${a.slug}`,
      changefreq: 'monthly',
      priority: '0.7',
      lastmod: a.date,
    })),
  ]

  const locales = ['ru', 'en', 'de', 'zh']
  const blocks = []

  for (const r of sharedRoutes) {
    const hreflangs = make4LocaleHreflangs(siteUrl, r.sub)
      .map(
        (h) =>
          `    <xhtml:link rel="alternate" hreflang="${h.hreflang}" href="${h.href}" />`,
      )
      .join('\n')

    for (const locale of locales) {
      const loc = `${siteUrl}/${locale}${r.sub}`
      blocks.push(`  <url>
    <loc>${loc}</loc>
    <lastmod>${r.lastmod}</lastmod>
${hreflangs}
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`)
    }
  }

  // Single-contour regional legal pages (/ru/personal-data for 152-FZ, /de/impressum for § 5 DDG)
  blocks.push(`  <url>
    <loc>${siteUrl}/ru/personal-data</loc>
    <lastmod>${today}</lastmod>
    <xhtml:link rel="alternate" hreflang="ru" href="${siteUrl}/ru/personal-data" />
    <xhtml:link rel="alternate" hreflang="ru-RU" href="${siteUrl}/ru/personal-data" />
    <changefreq>yearly</changefreq>
    <priority>0.4</priority>
  </url>`)

  blocks.push(`  <url>
    <loc>${siteUrl}/de/impressum</loc>
    <lastmod>${today}</lastmod>
    <xhtml:link rel="alternate" hreflang="de" href="${siteUrl}/de/impressum" />
    <xhtml:link rel="alternate" hreflang="de-DE" href="${siteUrl}/de/impressum" />
    <xhtml:link rel="alternate" hreflang="de-AT" href="${siteUrl}/de/impressum" />
    <xhtml:link rel="alternate" hreflang="de-CH" href="${siteUrl}/de/impressum" />
    <changefreq>yearly</changefreq>
    <priority>0.4</priority>
  </url>`)

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:xhtml="http://www.w3.org/1999/xhtml"
>
${blocks.join('\n\n')}
</urlset>
`
}

async function main() {
  const templateHtml = await fs.readFile(path.join(DIST_DIR, 'index.html'), 'utf8')

  const vite = await createServer({
    root: ROOT_DIR,
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  })

  try {
    const { resolveSeoForRoute } = await vite.ssrLoadModule('/src/seoConfig.ts')
    const { articles, dictionary, profile } = await vite.ssrLoadModule('/src/content.ts')
    const { getLegalDocument, getContourLegalLinks } = await vite.ssrLoadModule(
      '/src/legalContent.ts',
    )

    const locales = ['ru', 'en', 'de', 'zh']
    const staticRoutes = ['home', 'work', 'about', 'journal', 'contact']
    const legalSlugsByLocale = {
      ru: ['privacy', 'personal-data', 'cookies'],
      en: ['privacy', 'cookies'],
      de: ['impressum', 'privacy', 'cookies'],
      zh: ['privacy', 'cookies'],
    }
    let generatedCount = 0

    for (const locale of locales) {
      for (const routeKey of staticRoutes) {
        const seo = resolveSeoForRoute(routeKey, locale)
        const snapshot = buildSemanticSnapshot({
          routeKey,
          locale,
          dictionary,
          articles,
          profile,
          getContourLegalLinks,
        })
        const outHtml = injectSeoIntoTemplate(templateHtml, seo, snapshot)
        const relDir = routeKey === 'home' ? locale : path.join(locale, routeKey)
        const outFile = path.join(DIST_DIR, relDir, 'index.html')
        await fs.mkdir(path.dirname(outFile), { recursive: true })
        await fs.writeFile(outFile, outHtml, 'utf8')
        generatedCount += 1
      }

      for (const article of articles) {
        const seo = resolveSeoForRoute('article', locale, article)
        const snapshot = buildSemanticSnapshot({
          routeKey: 'article',
          locale,
          article,
          dictionary,
          articles,
          profile,
          getContourLegalLinks,
        })
        const outHtml = injectSeoIntoTemplate(templateHtml, seo, snapshot)
        const outFile = path.join(DIST_DIR, locale, 'journal', article.slug, 'index.html')
        await fs.mkdir(path.dirname(outFile), { recursive: true })
        await fs.writeFile(outFile, outHtml, 'utf8')
        generatedCount += 1
      }

      for (const legalSlug of legalSlugsByLocale[locale] || []) {
        const legalDoc = getLegalDocument(locale, legalSlug)
        if (!legalDoc) continue
        const seo = resolveSeoForRoute('legal', locale, undefined, legalDoc)
        const snapshot = buildSemanticSnapshot({
          routeKey: 'legal',
          locale,
          legalDoc,
          dictionary,
          articles,
          profile,
          getContourLegalLinks,
        })
        const outHtml = injectSeoIntoTemplate(templateHtml, seo, snapshot)
        const outFile = path.join(DIST_DIR, locale, legalSlug, 'index.html')
        await fs.mkdir(path.dirname(outFile), { recursive: true })
        await fs.writeFile(outFile, outHtml, 'utf8')
        generatedCount += 1
      }
    }

    // Upgrade root dist/index.html (self-canonical x-default gateway)
    const rootSeo = {
      ...resolveSeoForRoute('home', 'en'),
      canonicalUrl: `${profile.siteUrl}/`,
    }
    const rootSnapshot = buildSemanticSnapshot({
      routeKey: 'home',
      locale: 'en',
      dictionary,
      articles,
      profile,
      getContourLegalLinks,
    })
    await fs.writeFile(
      path.join(DIST_DIR, 'index.html'),
      injectSeoIntoTemplate(templateHtml, rootSeo, rootSnapshot),
      'utf8',
    )

    // Dedicated 404.html with noindex, nofollow
    const notFoundSeo = resolveSeoForRoute('notFound', 'en')
    const notFoundSnapshot = buildSemanticSnapshot({
      routeKey: 'notFound',
      locale: 'en',
      dictionary,
      articles,
      profile,
      getContourLegalLinks,
    })
    await fs.writeFile(
      path.join(DIST_DIR, '404.html'),
      injectSeoIntoTemplate(templateHtml, notFoundSeo, notFoundSnapshot),
      'utf8',
    )

    // Sync public/sitemap.xml & dist/sitemap.xml from content source of truth
    const sitemapXml = buildSitemapXml({
      articles,
      siteUrl: profile.siteUrl,
    })
    await fs.writeFile(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8')
    await fs.writeFile(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8')

    console.log(`✓ Pre-rendered ${generatedCount} localized route HTML files + 404.html + sitemap.xml`)
  } finally {
    await vite.close()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
