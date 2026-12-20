// Quay trang HTML từng khung, tất định: đồng hồ giả của Playwright (Date, setTimeout, requestAnimationFrame,
// performance.now) chỉ chạy khi script bước nó, nên khung nào cũng đủ dù máy chậm. Dùng cho anatomy, anima, tinycharts.
// Pro dựng 19/12/2026 (anh Long cho phép sửa sokinl-ai lượt này).
// node film.mjs <page.html> <out.mp4> [--secs 20] [--size 540x960] [--scale 2] [--fps 30] [--hash "#x"]
//      [--setup "js"] [--schedule shots.json] [--crf 18] [--stills 1,5.5,12 --stills-dir dir]  (chỉ chụp PNG để soi)
// schedule: [{ "t": giây, "js": "..." }] chạy khi đồng hồ film tới t (như record.mjs của factory-skill).
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')
const args = process.argv.slice(2)
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d }
const pos = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')))
const [page, out] = pos
if (!page || !out) { console.error('dùng: node film.mjs <page.html> <out.mp4> [--secs s] [--size WxH] [--scale n] [--fps n]'); process.exit(2) }
const [W, H] = opt('--size', '540x960').split('x').map(Number)
const SCALE = Number(opt('--scale', 2)), FPS = Number(opt('--fps', 30)), SECS = Number(opt('--secs', 20))
const sched = opt('--schedule') ? JSON.parse(fs.readFileSync(opt('--schedule'), 'utf8')).sort((a, b) => a.t - b.t) : []
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || 'chrome', headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu-rasterization'] })
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE, reducedMotion: 'no-preference' })
const p = await ctx.newPage()
p.on('pageerror', (e) => console.log('pageerror', e.message.split('\n')[0]))
p.on('console', (m) => { if (m.type() === 'error') console.log('console', m.text().slice(0, 200)) })
await p.clock.install({ time: new Date('2026-12-19T09:00:00') })
// requestAnimationFrame do film.mjs giữ: mỗi khung gọi đúng một lượt, mốc giờ = giờ film (ms).
// (rAF giả của Playwright chạy nhiều lượt mỗi khung và đưa mốc giờ thật, trang tính dt sai khi chụp chậm.)
await p.addInitScript(() => {
  let q = [], id = 0
  window.requestAnimationFrame = (cb) => { q.push([++id, cb]); return id }
  window.cancelAnimationFrame = (k) => { q = q.filter(([i]) => i !== k) }
  window.__filmFlush = (T) => { const run = q; q = []; for (const [, cb] of run) { try { cb(T) } catch (e) { console.error(e) } } }
})
await p.goto(pathToFileURL(path.resolve(page)).href + (opt('--hash') || ''), { waitUntil: 'load', timeout: 300000 })
await p.evaluate(() => document.fonts.ready)
if (opt('--setup')) await p.evaluate(opt('--setup'))
const STILLS = opt('--stills') ? opt('--stills').split(',').map(Number) : null, SD = opt('--stills-dir', 'stills')
if (STILLS) fs.mkdirSync(SD, { recursive: true })
const ff = STILLS ? null : spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', 'pipe:0',
  '-vf', `scale=${W * SCALE}:${H * SCALE}:flags=lanczos,format=yuv420p`, '-c:v', 'libx264', '-preset', 'medium', '-crf', opt('--crf', '18'), '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] })
const N = STILLS ? Math.round(Math.max(...STILLS) * FPS) + 1 : Math.round(SECS * FPS)
let si = 0
const t0 = Date.now()
for (let i = 0; i < N; i++) {
  const t = i / FPS
  while (si < sched.length && sched[si].t <= t + 1e-6) { await p.evaluate(sched[si].js); si++ }
  if (i > 0) await p.clock.runFor(1000 / FPS)
  // một lượt rAF với giờ film, rồi hoạt ảnh CSS (keyframes, transition) đặt tay theo giờ film
  await p.evaluate((T) => { window.__filmFlush(T + 1000); for (const a of document.getAnimations()) { if (a.__t0 === undefined) { a.__t0 = T - (a.currentTime || 0); a.pause() } a.currentTime = T - a.__t0 } }, (i * 1000) / FPS)
  if (STILLS) { const k = STILLS.findIndex((s) => Math.round(s * FPS) === i); if (k >= 0) await p.screenshot({ path: `${SD}/s${String(k).padStart(2, '0')}.png` }); continue }
  const png = await p.screenshot({ type: 'png', timeout: 300000 })
  if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once('drain', r))
  if (i % 60 === 0) console.log(`khung ${i}/${N} ${((Date.now() - t0) / 1000).toFixed(0)} s`)
}
if (ff) { ff.stdin.end(); await new Promise((r) => ff.on('close', r)) }
await browser.close()
console.log('đã ghi', out)
