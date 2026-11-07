# Progress: v12 fix kit-css-vars

- 2026-11-07 10:05 — Chốt spec + plan (brainstorming → writing-plans).
- 2026-11-07 10:10 — Task 1: sửa `insideVarFallback` (tên biến nằm sau dấu ngoặc). Test: chạy 2 lần trên bản sao → diff rỗng.
- 2026-11-07 10:15 — Task 2: bảng alias 10 kit. Chốt map bằng `used-in` thật của từng biến.
- 2026-11-07 10:20 — Task 3: luật `--surface` (chỉ trắng thuần, bỏ qua `color-mix`/gradient) + bridge sinh `--surface/--surface-2/--card`.
- 2026-11-07 10:24 — Ghi thật: 85 tệp, 182 surface, 31 alias. Lần 2 = 0/297 → idempotent.
- 2026-11-07 10:26 — Commit `f87bb3a`, push `HEAD:main` (c44ed0f..f87bb3a).
- Còn lại: 8 kit chưa thấy CSS trong workspace, `product-promo` dùng template tầng đóng băng → chưa map (có chủ ý).
