// Chụp trang HTML 1080x1920 nền trong suốt (ffmpeg máy này không có drawtext). Dùng Playwright của machine-skill + Chrome hệ thống.
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
const here = path.dirname(fileURLToPath(import.meta.url))
const { chromium } = createRequire(path.join(here, '..', 'machine-skill', 'node_modules', 'x.js'))('playwright')
const [html, out] = process.argv.slice(2)
const b = await chromium.launch({ channel: 'chrome' })
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } })
await p.goto(pathToFileURL(path.resolve(html)).href); await p.evaluate(() => document.fonts.ready)
await p.screenshot({ path: out, omitBackground: true }); await b.close()
