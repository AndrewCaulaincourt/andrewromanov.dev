import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SITEMAP_PATH = path.resolve(__dirname, '../public/sitemap.xml')

const HOST = 'andrewromanov.dev'
const KEY = '8f4a9c2e6b1d7035a4e8c91b2d6f3078'
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`

const ENDPOINTS = [
  'https://api.indexnow.org/indexnow',
  'https://yandex.com/indexnow',
  'https://www.bing.com/indexnow',
]

async function main() {
  const xml = await fs.readFile(SITEMAP_PATH, 'utf8')
  const urlList = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), (m) => m[1].trim())
  console.log(`Submitting ${urlList.length} URLs via IndexNow...`)

  const payload = JSON.stringify({
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList,
  })

  for (const endpoint of ENDPOINTS) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: payload,
      })
      const text = await res.text()
      console.log(`${endpoint} -> HTTP ${res.status} ${text ? `(${text.slice(0, 140)})` : ''}`)
    } catch (err) {
      console.error(`${endpoint} -> ERROR:`, err.message)
    }
  }
}

main()
