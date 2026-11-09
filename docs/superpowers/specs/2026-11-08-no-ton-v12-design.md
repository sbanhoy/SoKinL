# Design: xử lý nợ Big Update v12 (2026-11-08)

Chat: `session-9b9e5f2b-…` · Lead: DSH · Anh Long duyệt scope 15:47 08/11.

## Ý định

Đóng 2 việc tồn **làm được ngay** sau QC v12 (`sokinl-ai/docs/QC-BIGUPDATE-V12-2026-11-08.md`).
Hai mục còn lại anh Long quyết gác: 70 findings design-slop (đợt riêng), 3 kit NO-EFFECT
(giữ ngoại lệ theo `KIT-STYLE-EXCEPTIONS.md`).

## Mục tiêu

1. `--lint` của cổng contrast: BLIND-TEXT **6/52 → 0/52**, và con số này là đo thật.
2. 2 mẫu G3 `property`, `review`: **720×1280 → 1080×1920**, `theme-gate --strict` vẫn exit 0.
3. Không đổi giao diện kit nào (0 thay đổi pixel) trừ khi cổng đo ra vi phạm WCAG thật.

## Không làm

- Không thiết kế lại 3 kit NO-EFFECT, không sửa 70 findings design-slop.
- Không sửa `kits/**` để chiều cổng (color-mix là chủ ý để ăn theo palette Style).
- Không commit (`git add -A`) — cây làm việc đang bẩn vì chat khác.

## Cách làm (đã chọn)

### Việc 1 — cổng đo màu chữ

Ba cách đã cân:

- **A. Sửa phép đo** (chọn): trong chính lượt mở Chrome sẵn có, đọc `getComputedStyle(el).color`
  cho phần tử có chữ, tự tính WCAG (4.5 / 3.0 cho chữ lớn ≥24px hoặc ≥18.66px bold), ghép nền
  hiệu dụng gần nhất. `color-mix()` serialize thành `color(srgb …)` chỉ làm mù đường
  `hyperframes validate`, không làm mù `getComputedStyle`.
- B. Dọn 6 khai báo `color-mix()` trong `kits/`: **loại** — mất khả năng ăn theo palette Style,
  và 401 chỗ `color-mix()` là hệ thống, không phải 6 chỗ lẻ.
- C. Làm cả A và B: **loại** — B không cần thiết khi A đã đo được.

Điều kiện: số dòng PASS cũ (94 PASS / 104 dòng) là **mốc so sánh**, không được tụt mà không
giải thích. Kit nào đo ra vi phạm thật thì ghi vào RESULT, **không tự sửa kit** (task sau).

### Việc 2 — mẫu G3 1080×1920

- `property`: dựng lại **native** 1080×1920 từ project `out/map-video/property-vanquan`
  (hiện `tools/map-video/build.mjs` hardcode `"720","1280"`; thêm `CFG.width/CFG.height`
  mặc định 720×1280 để baseline cũ byte-identical, rồi render với 1080×1920).
- `review`: master gốc chỉ có 720×1280, không dựng lại native → dùng `VF_UPSCALE` (lanczos)
  có sẵn trong `tools/g3-render.sh`; ghi rõ trong báo cáo là **upscale**, không phải native.
- Cả hai: sinh lại `poster.jpg` + `qc.json` bằng chính `g3-render.sh`, rồi `theme-gate --strict`.

## Ràng buộc kỹ thuật

- Sandbox không ghi `~/.claude/skills/`, `npx` EPERM ở `~/.npm/_cacache` →
  `npm_config_cache=<workspace>/tmp/npmcache`, `MAPVIDEO_CHROME_NO_SANDBOX=1`.
- Quét contrast đầy đủ `--both-styles` ≈ 39 phút, pixel ≈ 12 phút: chạy `nohup`, không chặn.
- Render lock: chỉ 1 render/lúc; kiểm tra `pgrep ffmpeg` trước khi render.
- Không agent nào chạy `scope-claim` (Lead đã giữ `tools`, `out/g3-samples`, `docs/superpowers`).

## Còn để builder tự quyết

- Cấu trúc hàm đo chữ (gộp vào pass Chrome sẵn có hay pass riêng), ngưỡng chữ lớn, cách xử lý
  nền gradient/ảnh (đánh `UNMEASURED` chứ không PASS).
- Có dựng native được `review` trong ≤10 phút không (nếu có thì native, không thì upscale).
