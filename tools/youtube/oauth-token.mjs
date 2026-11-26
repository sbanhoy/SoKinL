// Đổi refresh token lấy access token cho YouTube Data API (chỉ đọc).
// Tách từ tools/youtube/upload.mjs (hàm getAccessToken) để pull dùng mà không chạy CLI.
// Bí mật KHÔNG BAO GIỜ được đưa vào thông điệp lỗi hay URL.

import fs from 'node:fs';

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const TIMEOUT_MS = 15000;
const REQUIRED = ['YOUTUBE_CLIENT_ID', 'YOUTUBE_CLIENT_SECRET', 'YOUTUBE_REFRESH_TOKEN'];

/** Đọc file env dạng KEY=value. Thiếu file → object rỗng. Không ném. */
export function readEnvFile(file) {
  const out = {};
  let text = '';
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch {
    return out;
  }
  for (const line of text.split('\n')) {
    const m = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line);
    if (!m) continue;
    let v = m[2];
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    out[m[1]] = v;
  }
  return out;
}

/** Đủ 3 biến bắt buộc chưa? Trả tên biến thiếu (không trả giá trị). */
export function missingEnv(env) {
  return REQUIRED.filter((k) => !String(env?.[k] ?? '').trim());
}

/**
 * Đổi refresh token lấy access token.
 * @param {object} env  object từ readEnvFile
 * @param {Function} [fetchImpl]  để test; mặc định fetch của Node
 * @returns {Promise<string>} access token
 */
export async function getAccessToken(env, fetchImpl = fetch) {
  if (!String(env?.YOUTUBE_REFRESH_TOKEN ?? '').trim()) {
    throw new Error('refresh token lỗi: thiếu YOUTUBE_REFRESH_TOKEN');
  }
  let res;
  try {
    res = await fetchImpl(TOKEN_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: env.YOUTUBE_CLIENT_ID,
        client_secret: env.YOUTUBE_CLIENT_SECRET,
        refresh_token: env.YOUTUBE_REFRESH_TOKEN,
        grant_type: 'refresh_token',
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new Error('refresh token lỗi: không gọi được oauth2');
  }
  let j = null;
  try {
    j = await res.json();
  } catch {
    j = null;
  }
  if (!j || !j.access_token) {
    const why = String(j?.error ?? '').slice(0, 60) || `HTTP ${res.status}`;
    throw new Error(`refresh token lỗi: ${why}`);
  }
  return String(j.access_token);
}

export { REQUIRED as TOKEN_ENV_KEYS };
