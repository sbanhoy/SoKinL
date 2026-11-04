# gsap-gate — Cổng kiểm tra tĩnh GSAP cho studio engine

## 1. Mục đích
Soi tĩnh các file engine (HTML/JS) của studio để phát hiện sớm các anti-pattern render từng frame theo `sokinl-ai/docs/GSAP-CONTRACT.md`.

## 2. Cách chạy
```bash
node tools/gsap-gate/check.mjs --path <dir|file>            # Chạy thường (luôn exit 0)
node tools/gsap-gate/check.mjs --path sokinl-ai/kits --json  # Xuất JSON
node tools/gsap-gate/check.mjs --path <path> --strict       # CI: exit 1 nếu có error
node tools/gsap-gate/self-test.mjs                          # Tự kiểm tra gate

# Ratchet: chốt nợ cũ rồi chỉ chặn vi phạm MỚI (dùng cho lộ trình cảnh báo → chặn)
node tools/gsap-gate/check.mjs --path . --write-baseline tools/gsap-gate/baseline.json
node tools/gsap-gate/check.mjs --path <project> --baseline tools/gsap-gate/baseline.json --strict
```

Lộ trình nâng từ "cảnh báo" lên "chặn": `sokinl-ai/docs/GSAP-GATE-ROADMAP.md`.

## 3. Bảng 16 mã kiểm tra
| Mã | Mức | Mô tả ngắn |
|---|---|---|
| `G-SEEK-01` | error | Cấm `Date.now()`, `performance.now()`, `new Date()` |
| `G-SEEK-02` | error | Cấm `Math.random()` không seed |
| `G-SEEK-03` | error | `gsap.timeline()` bắt buộc có `{ paused: true }` |
| `G-SEEK-04` | error | Project dựng `gsap.timeline(` phải có `window.__timelines`/`renderAt` (xét theo thư mục) |
| `G-SEEK-05` | error | Cấm `setInterval(` trong engine |
| `G-SEEK-06` | warn | `requestAnimationFrame(` chỉ được nằm trong `window.renderAt` |
| `G-SEEK-07` | error | Cấm sửa `gsap.ticker` hoặc `gsap.globalTimeline` |
| `G-TL-01` | warn | Không dùng `delay:` trong tween của timeline; dùng position |
| `G-TL-02` | warn | `fromTo()` ở mốc > 0 thiếu `immediateRender: false` trong toVars |
| `G-COMP-01` | warn | Cấm `@keyframes` hoặc `animation:` trong CSS |
| `G-COMP-02` | warn | Cấm ghi `style.width/height/top/left` trong hàm animate |
| `G-COMP-03` | info | Cảnh báo `will-change` xuất hiện trên > 6 selector |
| `G-PLUG-01` | error | Dùng plugin GSAP mà chưa gọi `gsap.registerPlugin()` |
| `G-UTIL-01` | info | Tự viết `clamp01`/`mapRange`/`easeOutExpo`; nên dùng `gsap.utils.*` |
| `G-PERF-01` | info | Không bật `force3D: true` toàn cục |
| `G-RULE-01` | warn | Comment miễn trừ thiếu lý do sau mã rule |

## 3b. Phạm vi (đọc trước khi tin kết quả)
- Chỉ soi file **gọi API GSAP** (`gsap.timeline(`, `gsap.to(`, `gsap.fromTo(`…). Nhờ vậy bỏ qua script build Node,
  bundle minify, file scene phụ (`window.CP`) — những thứ trước đây báo sai hàng nghìn dòng.
- Bỏ qua: `node_modules`, thư mục ẩn (`.agents`, `.tmp*`), `writings`, `backup`, `examples`, `fixtures`,
  `staging`, `agentvid-kits-2026-10`, `calibration`, `*.min.js`, `*.bak*`, và chính `tools/gsap-gate`.
- Engine **không dùng GSAP** (tự viết `renderAt`, như `tools/house-review`) không bị soi — vẫn phải tự giữ luật S1–S3.
- `--path` trỏ thẳng vào 1 file thì file đó luôn được soi, kể cả nằm trong thư mục bị bỏ qua.

## 4. Cách miễn trừ & thêm rule
- **Miễn trừ:** Thêm comment `// gsap-gate: allow <MÃ> <lý do>` cùng dòng hoặc ngay dòng trước (bắt buộc phải có lý do).
- **Thêm rule:** Khai báo object `{ id, severity, re | test, message, hint }` vào mảng `RULES` trong `tools/gsap-gate/rules.mjs`.
