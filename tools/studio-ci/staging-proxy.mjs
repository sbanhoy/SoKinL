#!/usr/bin/env node
// staging-proxy.mjs — reverse proxy tối giản bằng node:http cho bản thử studio.
//   node tools/studio-ci/staging-proxy.mjs --port 4399 --target http://127.0.0.1:4317 --home /studio-next.html
// "/" (và "/?…") → <home>; mọi đường khác chuyển nguyên (POST, upload, SSE, Range). Chỉ nghe 127.0.0.1.
// In PID khi sẵn sàng; SIGTERM/SIGINT thoát sạch.
import http from "node:http";
import { URL } from "node:url";

const arg = (n, d = null) => {
  const i = process.argv.indexOf(`--${n}`);
  return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : d;
};
const PORT = Number(arg("port", 4399));
const TARGET = new URL(arg("target", "http://127.0.0.1:4317"));
const HOME = "/" + String(arg("home", "/studio-next.html")).replace(/^\/+/, "");
const HOP = new Set(["connection", "keep-alive", "proxy-connection", "transfer-encoding", "upgrade", "host"]);

const server = http.createServer((req, res) => {
  let p = req.url || "/";
  if (p === "/" || p.startsWith("/?")) p = HOME + p.slice(1);
  const headers = {};
  for (const [k, v] of Object.entries(req.headers)) if (!HOP.has(k)) headers[k] = v;
  headers.host = TARGET.host;

  const up = http.request(
    { protocol: TARGET.protocol, hostname: TARGET.hostname, port: TARGET.port, method: req.method, path: p, headers },
    (upRes) => {
      const out = {};
      for (const [k, v] of Object.entries(upRes.headers)) if (k !== "transfer-encoding" && k !== "connection") out[k] = v;
      res.writeHead(upRes.statusCode || 502, out);
      upRes.pipe(res);
    },
  );
  up.on("error", (e) => {
    if (res.headersSent) return res.end();
    res.writeHead(502, { "content-type": "text/plain; charset=utf-8" });
    res.end(`staging-proxy: không nối được ${TARGET.href}: ${e.message}`);
  });
  req.on("aborted", () => up.destroy());
  req.pipe(up);
});

server.on("error", (e) => {
  console.error(`staging-proxy: ${e.message}`);
  process.exit(1);
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`staging-proxy PID ${process.pid}  http://127.0.0.1:${PORT}  → ${TARGET.href}  home ${HOME}`);
});

function stop(sig) {
  console.log(`staging-proxy nhận ${sig}, đóng cổng ${PORT}`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 3000).unref();
}
process.on("SIGTERM", () => stop("SIGTERM"));
process.on("SIGINT", () => stop("SIGINT"));
