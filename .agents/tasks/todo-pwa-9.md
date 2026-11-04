# Task: react-todo PWA + polish di động (Task 9 của plan sync)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=50
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-11-02T17:05+07:00
write_scope=react-todo/**
qc=cd react-todo && npm test --silent
qc=cd react-todo && npm run build
qc=cd react-todo && test -f dist/manifest.webmanifest
qc=cd react-todo && python3 scripts/check_pwa.py
qc=cd react-todo && python3 scripts/verify_ui.py
-->

## Mục tiêu

Mở trên iPhone, "Thêm vào màn hình chính", chạy full-screen, boot được khi offline. Có icon, manifest, service worker, CSS mobile-native, chip offline. Test cũ phải vẫn xanh.

Repo: `/Users/luongthanhvanlong/VScode/Content Creater/react-todo` (nhánh `main`, cây đang sạch).
Đọc brief gốc: `../docs/superpowers/plans/briefs/task-9-brief.md` (đường dẫn từ gốc workspace: `docs/superpowers/plans/briefs/task-9-brief.md`) TRƯỚC khi code. File này ghi các quyết định ĐÈ lên brief gốc khi mâu thuẫn.

## Việc phải làm

1. `npm i -D vite-plugin-pwa --cache ./.npm-cache` (BẮT BUỘC có `--cache ./.npm-cache`, cache `~/.npm` không ghi được).
2. `vite.config.ts`: thêm `VitePWA({...})` đúng cấu hình trong brief gốc, **trừ màu**: dùng `background_color` và `theme_color` = `#f2f1ec` (khớp `--bg` light của app, KHÔNG dùng `#0f0f10`). Workbox `navigateFallback: "/index.html"`, `navigateFallbackDenylist: [/^\/api\//]`, `globPatterns` mặc định + `icons/*.png`.
3. `src/lib/pwa.ts`: `registerPwa()` (dùng `virtual:pwa-register` → `registerSW({ immediate: true })`, guard `import.meta.env.PROD`) và `isStandalone()` (`matchMedia("(display-mode: standalone)")`). Khai type `vite-plugin-pwa/client` trong `src/vite-env.d.ts`. Gọi `registerPwa()` một lần ở `src/main.tsx`.
4. `scripts/make_icons.py` (Playwright python, chromium đã cài): render HTML inline chứa SVG tái dùng đúng icon favicon hiện có trong `index.html` (nền `#3b5bfd`, dấu tick trắng), bo góc 22%, chụp ra `public/icons/icon-192.png`, `icon-512.png`, `maskable-512.png` (bản maskable: nền phủ kín canvas, glyph nằm trong safe zone 80%, `omit_background=False`; 2 bản kia `omit_background=True`). Chạy lại được nhiều lần, không cần mạng.
5. `scripts/check_pwa.py`: tự bật `npx vite preview --port 4183` nếu cổng chưa mở (dùng subprocess, chờ HTTP 200, tự kill khi xong), rồi assert:
   - `GET /manifest.webmanifest` → 200, JSON `display=="standalone"`, `name=="Việc"`, đúng 3 icon.
   - HTML có `<link rel="manifest">`; poll ≤10s cho `navigator.serviceWorker.getRegistration()` khác null.
   - Screenshot `screenshots/pwa-390x844.png` viewport 390×844; nút thêm việc có `bounding_box` nằm trong viewport; `input` `font-size` ≥ 16px.
   - In `OK ...` cho từng assert, exit 0/1.
6. CSS trong `src/styles.css`: `html, body { height: 100dvh; overscroll-behavior-y: contain; }`; `-webkit-tap-highlight-color: transparent`; `padding-top: env(safe-area-inset-top)` cho header + `padding-bottom: env(safe-area-inset-bottom)` cho đáy shell **chỉ khi standalone** (`@media (display-mode: standalone)`); `input, textarea, button { font-size: 16px }` (không phá scale hiện có, dùng đúng chỗ); mọi `:hover` bọc `@media (hover: hover)`; `touch-action: manipulation` cho nút; vùng chạm checkbox / nút xoá / chevron ≥ 44×44 (dùng padding trong suốt, KHÔNG phóng to icon).
7. Chip offline: `src/App.tsx` — khi `!navigator.onLine || pending > 0` hiện `offline` hoặc `offline · N thay đổi chờ` (N từ `engine.pending()`, cập nhật sau mỗi `shot()`/online-offline event, và khi mount). Không chặn thao tác. Giữ nguyên chip trạng thái sync hiện có cho trường hợp online (`data-status` vẫn còn để test cũ không vỡ).
8. `index.html`: `<link rel="manifest" href="/manifest.webmanifest">`, `<link rel="apple-touch-icon" href="/icons/icon-192.png">`, `<meta name="apple-mobile-web-app-capable" content="yes">`, `<meta name="mobile-web-app-capable" content="yes">`, `<meta name="apple-mobile-web-app-status-bar-style" content="default">`, đổi `theme-color` thành `#f2f1ec`.

## Acceptance

- [ ] `npm test` xanh (57 test cũ, không sửa test để pass).
- [ ] `npm run build` xanh, `dist/manifest.webmanifest` + `dist/sw.js` tồn tại.
- [ ] 3 icon PNG đúng kích thước thật (`python3 -c` kiểm bằng `struct` hoặc Playwright).
- [ ] `scripts/check_pwa.py` exit 0 (dán output vào report).
- [ ] `scripts/verify_ui.py` vẫn exit 0 (45 assert).
- [ ] Không đụng file ngoài `react-todo/`; không sửa `worker/`.

## Báo cáo

`docs/superpowers/plans/briefs/task-9-report.md` + commit `feat(web): installable PWA with offline shell`.
Trả lời cuối: status, commit hash, 1 dòng test summary, lo ngại.
