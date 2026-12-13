/**
 * DeepSeek Connect — xác thực.
 *
 * Ba loại bí mật, ba cách xử lý khác nhau:
 *   1. Mật khẩu chủ      → scrypt + salt, so sánh hằng thời gian.
 *   2. Token (agent/MCP) → chỉ lưu SHA-256; token thật hiện đúng MỘT lần lúc phát.
 *   3. Cookie phiên chủ  → HMAC-SHA256 trên secret sinh ngẫu nhiên mỗi cài đặt.
 *
 * Không thư viện ngoài: chỉ node:crypto.
 */

import {
  createHash, createHmac, randomBytes, scryptSync, timingSafeEqual,
} from 'node:crypto'
import { chmodSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export function sha256(value) {
  return createHash('sha256').update(value).digest('hex')
}

export function randomToken(bytes = 32) {
  return randomBytes(bytes).toString('base64url')
}

/** Mật khẩu: scrypt(N=16384, r=8, p=1) — đủ chậm cho một chủ, không cần native build. */
export function hashPassword(password) {
  const salt = randomBytes(16)
  const derived = scryptSync(String(password), salt, 64, { N: 16384, r: 8, p: 1 })
  return `scrypt$16384$8$1$${salt.toString('base64url')}$${derived.toString('base64url')}`
}

export function verifyPassword(password, stored) {
  try {
    const parts = String(stored).split('$')
    if (parts.length !== 6 || parts[0] !== 'scrypt') return false
    const [, N, r, p, salt, expected] = parts
    const derived = scryptSync(String(password), Buffer.from(salt, 'base64url'), 64, {
      N: Number(N), r: Number(r), p: Number(p),
    })
    const want = Buffer.from(expected, 'base64url')
    return derived.length === want.length && timingSafeEqual(derived, want)
  } catch {
    return false
  }
}

/** Secret ký cookie, sinh một lần, quyền 0600. */
export function loadSecret(dataDir) {
  const path = join(dataDir, 'secret.key')
  if (existsSync(path)) return readFileSync(path, 'utf8').trim()
  const secret = randomBytes(32).toString('base64url')
  writeFileSync(path, `${secret}\n`, { mode: 0o600 })
  try { chmodSync(path, 0o600) } catch { /* FS không hỗ trợ mode */ }
  return secret
}

export function signSession(secret, payload, ttlMs = 12 * 3600_000) {
  const body = { ...payload, exp: Date.now() + ttlMs }
  const raw = Buffer.from(JSON.stringify(body), 'utf8').toString('base64url')
  const mac = createHmac('sha256', secret).update(raw).digest('base64url')
  return `${raw}.${mac}`
}

export function readSession(secret, cookie) {
  try {
    const [raw, mac] = String(cookie || '').split('.')
    if (!raw || !mac) return null
    const want = createHmac('sha256', secret).update(raw).digest('base64url')
    const a = Buffer.from(mac)
    const b = Buffer.from(want)
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null
    const body = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8'))
    if (!body?.exp || body.exp < Date.now()) return null
    return body
  } catch {
    return null
  }
}

/** PKCE S256: BASE64URL(SHA256(verifier)) === challenge. */
export function verifyPkce(verifier, challenge) {
  if (!verifier || !challenge) return false
  if (!/^[A-Za-z0-9\-._~]{43,128}$/.test(String(verifier))) return false
  const computed = createHash('sha256').update(String(verifier)).digest('base64url')
  const a = Buffer.from(computed)
  const b = Buffer.from(String(challenge))
  return a.length === b.length && timingSafeEqual(a, b)
}

export function parseCookies(header) {
  const out = {}
  for (const part of String(header || '').split(';')) {
    const index = part.indexOf('=')
    if (index < 0) continue
    out[part.slice(0, index).trim()] = decodeURIComponent(part.slice(index + 1).trim())
  }
  return out
}

export function bearerOf(headers) {
  const raw = headers?.get?.('authorization') || headers?.authorization || ''
  const match = /^Bearer\s+(.+)$/i.exec(String(raw).trim())
  return match ? match[1].trim() : ''
}
