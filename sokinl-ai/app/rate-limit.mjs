// rate-limit.mjs — token bucket trong RAM, khoá theo IP người dùng.
//
// Vì sao cần: studio dùng MỘT passcode chung, cookie `sokinl_client` xoá được bằng tay,
// nên hạn mức theo cookie không chặn được bot. IP (qua Cloudflare) là thứ duy nhất khó đổi.
// Thuần Node, không dependency, không I/O.

/**
 * IP thật của người dùng. Studio chỉ nhận traffic qua Cloudflare Tunnel nên
 * `cf-connecting-ip` là chân thực; fallback X-Forwarded-For rồi socket.
 * @param {import("node:http").IncomingMessage} req
 * @returns {string}
 */
export function clientIp(req) {
  const cf = req.headers?.["cf-connecting-ip"];
  if (cf) return String(Array.isArray(cf) ? cf[0] : cf).trim();
  const xff = req.headers?.["x-forwarded-for"];
  if (xff) return String(Array.isArray(xff) ? xff[0] : xff).split(",")[0].trim();
  return req.socket?.remoteAddress || "unknown";
}

/**
 * @param {object} [opts]
 * @param {number} [opts.windowMs=60000]   cửa sổ thời gian
 * @param {number} [opts.max=120]          số lượt tối đa trong cửa sổ
 * @param {number} [opts.maxKeys=20000]    chặn Map phình vô hạn
 * @param {() => number} [opts.now]
 */
export function createRateLimiter({ windowMs = 60_000, max = 120, maxKeys = 20_000, now = Date.now } = {}) {
  const buckets = new Map(); // key -> { count, resetAt }

  const sweep = (t) => {
    for (const [k, b] of buckets) if (b.resetAt <= t) buckets.delete(k);
  };

  return {
    /**
     * @param {string} key
     * @param {number} [cost=1]
     * @param {number} [limit] ghi đè max cho route riêng
     * @returns {{ok: boolean, retryAfterSec: number, remaining: number}}
     */
    check(key, cost = 1, limit) {
      const cap = limit ?? max;
      const t = now();
      if (buckets.size >= maxKeys) {
        sweep(t);
        // Vẫn quá trần (nhiều IP trong cùng cửa sổ): bỏ xô cũ nhất — thà reset sớm vài IP
        // còn hơn để Map phình tới khi tràn RAM.
        while (buckets.size >= maxKeys) {
          const oldest = buckets.keys().next().value;
          if (oldest === undefined) break;
          buckets.delete(oldest);
        }
      }
      let b = buckets.get(key);
      if (!b || b.resetAt <= t) {
        b = { count: 0, resetAt: t + windowMs };
        buckets.set(key, b);
      }
      b.count += cost;
      if (b.count > cap) {
        return { ok: false, retryAfterSec: Math.max(1, Math.ceil((b.resetAt - t) / 1000)), remaining: 0 };
      }
      return { ok: true, retryAfterSec: 0, remaining: cap - b.count };
    },
    reset(key) {
      buckets.delete(key);
    },
    get size() {
      return buckets.size;
    },
  };
}

export default createRateLimiter;
