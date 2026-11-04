# Task 9: PWA + polish di động

**Repo:** `/Users/luongthanhvanlong/VScode/Content Creater/react-todo`

Mục tiêu: mở trên iPhone, "Thêm vào màn hình chính", mở lên là chạy full-screen và boot được khi không có mạng.

**Files:**
- Create: `public/manifest.webmanifest` (hoặc để plugin sinh từ config), `public/icons/icon-192.png`,
  `icon-512.png`, `maskable-512.png`, `scripts/make_icons.py`, `scripts/check_pwa.py`, `src/lib/pwa.ts`
- Modify: `vite.config.ts`, `index.html`, `src/main.tsx`, `src/styles.css`, `src/App.tsx`, `package.json`

**Interfaces:**

```ts
// src/lib/pwa.ts
export function registerPwa(): void;           // gọi 1 lần trong main.tsx, guard theo import.meta.env.PROD
export function isStandalone(): boolean;       // matchMedia("(display-mode: standalone)")
```

**Cấu hình:** `VitePWA({ registerType: "autoUpdate", includeAssets: ["icons/*.png"], manifest: { name: "Việc",
short_name: "Việc", description: "Việc hằng ngày, đồng bộ giữa máy và điện thoại.", lang: "vi", start_url: "/",
scope: "/", display: "standalone", orientation: "portrait", background_color: "#0f0f10", theme_color: "#0f0f10",
icons: [{src:"/icons/icon-192.png",sizes:"192x192",type:"image/png"},{src:"/icons/icon-512.png",sizes:"512x512",type:"image/png"},
{src:"/icons/maskable-512.png",sizes:"512x512",type:"image/png",purpose:"maskable"}] } })`.
Workbox: `navigateFallback: "/index.html"`, `navigateFallbackDenylist: [/^\/api\//]` — API không bao giờ được
trả `index.html`.

**Icon:** `scripts/make_icons.py` dùng Playwright có sẵn (python) để render một HTML inline chứa SVG
(nền `#0f0f10`, chữ "V" màu accent hiện có, bo góc 22%) và chụp ra 3 file PNG
(`omit_background=True`, viewport 192 và 512; bản maskable 512 có safe zone 80%). Không cần thư viện ảnh nào khác.

**`scripts/check_pwa.py`** (Playwright, chạy sau `npm run build && npx vite preview --port 4183 &`):
- `GET /manifest.webmanifest` → 200, JSON có `display === "standalone"`, `name === "Việc"`, 3 icons.
- Trang có `<link rel="manifest">` và đăng ký service worker (`navigator.serviceWorker.getRegistration()` không null).
- Screenshot `screenshots/pwa-390x844.png` ở viewport 390×844; assert nút thêm việc nằm trong viewport
  (`bounding_box` không tràn), và input có `font-size >= 16px`.

**CSS bắt buộc (mobile-native):**
- `padding-bottom: env(safe-area-inset-bottom)` cho footer/thanh dưới; `padding-top: env(safe-area-inset-top)` cho header khi standalone.
- `html, body { height: 100dvh; overscroll-behavior-y: contain; }`
- `input, textarea, button { font-size: 16px; }` (dưới 16px Safari iOS sẽ zoom khi focus).
- `-webkit-tap-highlight-color: transparent;` và mọi `:hover` style bọc trong `@media (hover: hover)`.
- Vùng chạm của checkbox, nút xoá, chevron ≥ 44×44px.
- `touch-action: manipulation` trên nút.

**Offline chip:** trong header, hiện khi `!navigator.onLine || pending > 0`, chữ `offline · N thay đổi chờ`
(`N = 0` thì `offline`). Dùng engine từ Task 6; không chặn thao tác.

**Steps:** implement → `npm test` xanh → `python3 scripts/make_icons.py` sinh 3 icon → `npm run build` →
`python3 scripts/check_pwa.py` xanh → `python3 scripts/verify_ui.py` vẫn xanh → commit
`feat(web): installable PWA with offline shell`.

**Báo cáo:** ghi vào `docs/superpowers/plans/briefs/task-9-report.md` (kèm output check_pwa). Trả lời cuối:
status, commit hash, 1 dòng test summary, lo ngại.
