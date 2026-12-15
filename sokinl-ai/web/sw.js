/* SoKinL Studio — service worker: network-first cho HTML, cache-first cho asset.
   Asset có ?v=<hash> nên cache vĩnh viễn là an toàn; HTML luôn lấy mạng để sửa là thấy ngay. */
const CACHE = "sokinl-shell-v11";

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  const wantsHtml =
    req.mode === "navigate" || (req.headers.get("accept") || "").includes("text/html");

  if (wantsHtml) {
    e.respondWith(
      fetch(req)
        .then((r) => {
          const copy = r.clone();
          caches.open(CACHE).then((c) => c.put("/", copy)).catch(() => {});
          return r;
        })
        .catch(() => caches.match("/").then((hit) => hit || Response.error()))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req)
        .then((r) => {
          if (r.ok) {
            const copy = r.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return r;
        })
        .catch(() => hit || Response.error());
      return hit || net;
    })
  );
});
