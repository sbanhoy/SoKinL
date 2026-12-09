// One shared passcode for going live (Cloudflare tunnel / LAN). Local dev without SOKINL_ACCESS_TOKEN stays open.
import { createHash, timingSafeEqual } from "node:crypto";

// So khớp passcode/cookie/token không lộ thời gian (TC-0961): băm cả hai về cùng độ dài rồi timingSafeEqual.
export function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || !b) return false;
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

const loginHtml = (brand, error = "") => `<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${brand} — đăng nhập</title>
<style>
 body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(900px 600px at 60% 0%,#1c3a32,#070c10 70%);color:#e9f1ee;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
 .card{width:min(420px,92vw);background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);border-radius:18px;padding:26px;box-shadow:0 30px 80px rgba(0,0,0,.5)}
 .mark{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;background:linear-gradient(145deg,#52d6a4,#1f7a5c);color:#04110c;font-weight:800;margin-bottom:14px}
 h1{font-size:19px;margin:0 0 6px} p{color:#8fa3a0;font-size:13px;line-height:1.5;margin:0 0 18px}
 input{width:100%;box-sizing:border-box;background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.14);color:#e9f1ee;border-radius:11px;padding:12px 13px;font-size:15px;letter-spacing:.5px}
 button{width:100%;margin-top:12px;background:#52d6a4;color:#04110c;border:0;border-radius:11px;padding:12px;font-size:14px;font-weight:700;cursor:pointer}
 .err{color:#ff9c9c;font-size:12.5px;margin-top:10px;min-height:18px}
</style></head><body><div class="card"><div class="mark">SK</div><h1>${brand}</h1>
<p>Nhập mã truy cập để dùng studio (một lần trên mỗi thiết bị).</p>
<form method="post" action="/login"><input name="token" type="password" placeholder="Mã truy cập" autofocus/><button type="submit">Vào studio</button></form>
<div class="err">${error}</div></div></body></html>`;

const openHtml = (brand) => `<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<meta http-equiv="refresh" content="0; url=/"/>
<title>${brand} — vào studio</title>
<style>
 body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(900px 600px at 60% 0%,#1c3a32,#070c10 70%);color:#e9f1ee;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
 .card{width:min(420px,92vw);background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);border-radius:18px;padding:26px;box-shadow:0 30px 80px rgba(0,0,0,.5);text-align:center}
 .mark{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;background:linear-gradient(145deg,#52d6a4,#1f7a5c);color:#04110c;font-weight:800;margin:0 auto 14px}
 h1{font-size:19px;margin:0 0 6px} p{color:#8fa3a0;font-size:13px;line-height:1.5;margin:0 0 18px}
 .btn{display:inline-block;box-sizing:border-box;width:100%;margin-top:12px;background:#52d6a4;color:#04110c;border:0;border-radius:11px;padding:12px;font-size:14px;font-weight:700;text-decoration:none;cursor:pointer}
</style></head><body><div class="card"><div class="mark">SK</div><h1>${brand}</h1>
<p>Đang chuyển hướng vào studio...</p>
<a class="btn" href="/">Vào studio</a>
</div></body></html>`;

function parseCookies(header = "") {
  const out = {};
  for (const part of String(header).split(";")) {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  }
  return out;
}

export function makeAccessGate({ token, brand, cookieName = "sokinl" }) {
  return async function accessGate(req, res) {
    if (!token) {
      const url = new URL(req.url, "http://local");
      if (url.pathname === "/login") {
        if (req.method === "HEAD") {
          res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
          res.end();
          return true;
        }
        if (req.method === "GET") {
          res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
          res.end(openHtml(brand));
          return true;
        }
        if (req.method === "POST") {
          res.writeHead(302, { Location: "/" });
          res.end();
          return true;
        }
        res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8", Allow: "GET, HEAD, POST" });
        res.end("Method Not Allowed");
        return true;
      }
      return false; // mọi request khác chạy thẳng, không chặn
    }
    const url = new URL(req.url, "http://local");
    const cookies = parseCookies(req.headers.cookie);
    const isHttps = req.headers["x-forwarded-proto"] === "https" || !!req.socket?.encrypted;
    const cookieAttr = `Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000${isHttps ? "; Secure" : ""}`;

    if (url.pathname === "/login") {
      if (req.method === "HEAD") {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end();
        return true;
      }
      if (req.method === "GET") {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(loginHtml(brand));
        return true;
      }
      if (req.method === "POST") {
        let body = "";
        for await (const chunk of req) body += chunk;
        const submitted = new URLSearchParams(body).get("token") || "";
        if (safeEqual(submitted, token)) {
          res.writeHead(302, {
            Location: "/",
            "Set-Cookie": `${cookieName}=${token}; ${cookieAttr}`,
          });
          res.end();
        } else {
          res.writeHead(401, { "Content-Type": "text/html; charset=utf-8" });
          res.end(loginHtml(brand, "Mã không đúng."));
        }
        return true;
      }
      res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8", Allow: "GET, HEAD, POST" });
      res.end("Method Not Allowed");
      return true;
    }

    if (safeEqual(cookies[cookieName], token)) return false;

    if (safeEqual(url.searchParams.get("token"), token)) {
      const clean = new URL(url);
      clean.searchParams.delete("token");
      const target = (clean.pathname === "/login" ? "/" : clean.pathname) + (clean.search || "");
      res.writeHead(302, {
        Location: target || "/",
        "Set-Cookie": `${cookieName}=${token}; ${cookieAttr}`,
      });
      res.end();
      return true;
    }

    if (url.pathname.startsWith("/api/")) {
      res.writeHead(401, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ error: "unauthorized", login: "/login" }));
      return true;
    }

    if (url.pathname === "/login") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(req.method === "HEAD" ? "" : loginHtml(brand));
      return true;
    }

    res.writeHead(302, { Location: "/login" });
    res.end();
    return true;
  };
}

export function tokenFingerprint(token) {
  return token ? createHash("sha256").update(token).digest("hex").slice(0, 10) : "open";
}
