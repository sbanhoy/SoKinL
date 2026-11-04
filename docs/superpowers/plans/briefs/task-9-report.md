# Task 9 report — PWA + polish di động

**Status:** DONE  
**Commit:** `625497e` — `feat(web): installable PWA with offline shell` (branch `main`, chưa push)  
**Tests:** root 57/57 passed · `npm run build` xanh · `check_pwa.py` exit 0 · `verify_ui.py` exit 0 (45 assert, `mobile_no_h_overflow: true`)

## Đã làm

| File | Thay đổi |
|---|---|
| `package.json` | Cài đặt `vite-plugin-pwa` devDependency qua `--cache ./.npm-cache`. |
| `vite.config.ts` | Thêm plugin `VitePWA` với manifest tiếng Việt ("Việc"), theme/background color `#f2f1ec`, 3 icons (192, 512, maskable 512), workbox fallback `/index.html`, denylist `/^\/api\//`, precache thêm `icons/*.png`. |
| `src/vite-env.d.ts` | Thêm `/// <reference types="vite-plugin-pwa/client" />`. |
| `src/lib/pwa.ts` (mới) | `registerPwa()` đăng ký Service Worker qua `virtual:pwa-register` (guard `import.meta.env.PROD`), `isStandalone()` kiểm tra display-mode standalone. |
| `src/main.tsx` | Gọi `registerPwa()` khi khởi động ứng dụng. |
| `scripts/make_icons.py` (mới) | Playwright script kết xuất SVG favicon hiện có (`#3b5bfd`, tick trắng) bo góc 22% ra `icon-192.png`, `icon-512.png` (`omit_background=True`) và `maskable-512.png` (nền phủ kín canvas, tick nằm trong safe zone 80%). |
| `scripts/check_pwa.py` (mới) | Tự bật `vite preview` cổng 4183 nếu chưa mở, kiểm tra `GET /manifest.webmanifest` (200, standalone, Việc, 3 icons), kiểm tra `<link rel="manifest">`, poll Service Worker registration ≤10s, chụp viewport 390×844 ra `screenshots/pwa-390x844.png`, assert nút thêm việc trong viewport và font-size input ≥ 16px. |
| `src/styles.css` | `html, body { height: 100dvh; overscroll-behavior-y: contain; -webkit-tap-highlight-color: transparent; }`; `@media (display-mode: standalone)` thêm safe-area insets cho masthead và shell; `button, input, textarea { font-size: 16px }` và `touch-action: manipulation`; bọc toàn bộ `:hover` trong `@media (hover: hover)`; vùng chạm checkbox / expand chevron / nút xoá ≥ 44×44px qua padding trong suốt và căn lề âm, giữ nguyên kích thước icon hiển thị. |
| `src/App.tsx` | Chip trạng thái offline: theo dõi `navigator.onLine` và `engine.pending()`. Khi `!navigator.onLine || pending > 0` hiển thị `offline` hoặc `offline · N thay đổi chờ`, giữ nguyên chip sync khi online. |
| `index.html` | Cập nhật `theme-color` `#f2f1ec`, thêm meta Apple / mobile web app capable, link manifest và apple-touch-icon. |

## Output `scripts/check_pwa.py`

```
OK GET /manifest.webmanifest -> 200, display=standalone, name=Việc, 3 icons
OK HTML has <link rel='manifest' href='/manifest.webmanifest'>
OK navigator.serviceWorker.getRegistration() is non-null
OK screenshot saved at /Users/luongthanhvanlong/VScode/Content Creater/react-todo/screenshots/pwa-390x844.png
OK nút thêm việc có bounding_box nằm trong viewport: x=297.8, y=212.0, w=63.2, h=32.0
OK input font-size >= 16px (16.0px)
ALL PWA CHECKS PASSED (exit 0)
```

## Kiểm tra kích thước icon bằng struct

- `public/icons/icon-192.png`: `(192, 192)`
- `public/icons/icon-512.png`: `(512, 512)`
- `public/icons/maskable-512.png`: `(512, 512)`

## QC Checks

1. `npm test --silent` -> 57/57 tests pass.
2. `npm run build` -> build thành công, tạo `dist/manifest.webmanifest` và `dist/sw.js`.
3. `test -f dist/manifest.webmanifest` -> file tồn tại.
4. `python3 scripts/check_pwa.py` -> exit 0.
5. `python3 scripts/verify_ui.py` -> exit 0 (45 assert, không lỗi trang, không tràn ngang ở 390px).

## Lo ngại còn lại

- Service worker chỉ cache tài nguyên phía web và các assets tĩnh; các request `/api/*` bị denylist khỏi navigateFallback đúng theo thiết kế để cookie HttpOnly và API worker Cloudflare xử lý. Không có rủi ro chặn tiến độ.
