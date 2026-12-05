const SUPPORTED = new Set(['ru', 'en', 'de', 'zh'])

const RU_COUNTRIES = new Set(['RU', 'BY', 'KZ', 'KG', 'TJ', 'AM'])
const DE_COUNTRIES = new Set(['DE', 'AT', 'LI'])
const ZH_COUNTRIES = new Set(['CN', 'HK', 'TW', 'MO'])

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

  const ua = (request.headers.get('user-agent') || '').toLowerCase()
  if (ua.includes('yandex')) return 'ru'
  if (ua.includes('baidu') || ua.includes('sogou') || ua.includes('bytespider')) return 'zh'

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

    // Canonicalize http -> https AND www -> apex domain via single-hop 301 redirect
    if (url.protocol === 'http:' || url.hostname === 'www.andrewromanov.dev') {
      url.protocol = 'https:'
      url.hostname = 'andrewromanov.dev'
      return Response.redirect(url.toString(), 301)
    }

    // Geo-route exact root "/" via standard 302 x-default redirect on HTTPS
    if (url.pathname === '/') {
      const locale = resolveLocaleFromEdge(request)
      const target = `https://andrewromanov.dev/${locale}${url.search}`
      return new Response(null, {
        status: 302,
        headers: {
          Location: target,
          'Cache-Control': 'private, no-store',
          'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
          Vary: 'Accept-Language, Cookie, User-Agent',
        },
      })
    }

    return env.ASSETS.fetch(request)
  },
}
