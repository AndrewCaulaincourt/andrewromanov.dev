const SUPPORTED = new Set(['ru', 'en', 'de', 'zh'])

const RU_COUNTRIES = new Set(['RU', 'BY', 'KZ', 'KG', 'TJ', 'AM'])
const DE_COUNTRIES = new Set(['DE', 'AT', 'LI'])
const ZH_COUNTRIES = new Set(['CN', 'HK', 'TW', 'MO'])

const BOT_UA_RE =
  /bot|crawl|spider|slurp|yandex|baidu|yeti|bingpreview|duckduckbot|applebot|telegrambot|twitterbot|linkedinbot|facebookexternalhit|whatsapp|discordbot|slackbot|wechat|micromessenger|oai-searchbot|gptbot|perplexitybot|claudebot|lighthouse|pagespeed/i

function parseCookieLocale(cookieHeader) {
  if (!cookieHeader) return null
  const match = cookieHeader.match(/(?:^|;\s*)ar_locale=([a-z]{2})(?:;|$)/i)
  if (!match) return null
  const code = match[1].toLowerCase()
  return SUPPORTED.has(code) ? code : null
}

function parseAcceptLanguagePrimary(acceptLang) {
  if (!acceptLang) return null
  const tags = acceptLang
    .split(',')
    .map((part) => part.split(';')[0].trim().toLowerCase())
    .filter(Boolean)
  for (const tag of tags) {
    if (tag.startsWith('ru')) return 'ru'
    if (tag.startsWith('de')) return 'de'
    if (tag.startsWith('zh')) return 'zh'
    if (tag.startsWith('en')) return 'en'
  }
  return null
}

function resolveLocaleFromEdge(request) {
  const cookieLocale = parseCookieLocale(request.headers.get('cookie'))
  if (cookieLocale) return cookieLocale

  const country = String(request.cf?.country || '').toUpperCase()
  const acceptPrimary = parseAcceptLanguagePrimary(request.headers.get('accept-language'))

  if (RU_COUNTRIES.has(country)) return 'ru'
  if (DE_COUNTRIES.has(country)) return 'de'
  if (country === 'CH') {
    return acceptPrimary && acceptPrimary !== 'de' ? acceptPrimary : 'de'
  }
  if (ZH_COUNTRIES.has(country)) return 'zh'
  if (country === 'SG' || country === 'MY') {
    return acceptPrimary === 'zh' ? 'zh' : 'en'
  }

  return acceptPrimary || 'en'
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)

    // Canonicalize www -> apex domain (301) for clean SEO across Google, Yandex, Bing & Baidu
    if (url.hostname === 'www.andrewromanov.dev') {
      url.hostname = 'andrewromanov.dev'
      return Response.redirect(url.toString(), 301)
    }

    // Only geo-route exact root "/" (and let search/social crawlers inspect root x-default HTML directly)
    if (url.pathname === '/') {
      const ua = request.headers.get('user-agent') || ''
      if (BOT_UA_RE.test(ua)) {
        return env.ASSETS.fetch(request)
      }

      const locale = resolveLocaleFromEdge(request)
      const target = new URL(`/${locale}${url.search}`, url.origin)
      return new Response(null, {
        status: 302,
        headers: {
          Location: target.toString(),
          'Cache-Control': 'private, no-store',
          Vary: 'Accept-Language, Cookie',
        },
      })
    }

    return env.ASSETS.fetch(request)
  },
}
