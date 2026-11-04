# Task: SOKINL HOUSE V1.8 — mobile polish (HUD + camera portrait + safe-area)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=20
risk=normal
approved_by=lead
approved_at=2026-10-23T16:12+07:00
resource=normal
depends_on=
subagents=no
write_scope=sokinl-house/**
qc=cd sokinl-house && npm run build
qc=test -f sokinl-house/dist/index.html
qc=bash sokinl-house/scripts/smoke.sh
qc=test -f sokinl-house/out/verify-mobile-390x844.png
qc=test $(stat -f%z sokinl-house/out/verify-mobile-390x844.png) -gt 80000
qc=test $(stat -f%z sokinl-house/out/verify-mobile-844x390.png) -gt 80000
-->

## Bối cảnh
V1.7 đã live tại `https://house.kimminso.com` (login mật khẩu). DSH kiểm tra bằng Playwright 390×844: **cảnh 3D hiện nhưng rất nhỏ**, **HUD tràn ngang** (chip "Alpha · Đang..." bị cắt, logo row rộng quá 390px), hint bar chiếm chỗ. Desktop 1440×900 ổn — KHÔNG được làm xấu desktop. Không đổi backend/auth/tunnel.

## Việc phải làm
1. **HUD mobile ≤768px**: gọn trong 390px không tràn ngang (`document.documentElement.scrollWidth ≤ innerWidth`); logo = icon + "SOKINL HOUSE" cỡ nhỏ; cụm status 2 chip xếp gọn (wrap hoặc rút gọn nhãn "Alpha"/"Beta"), nút "Lịch sử" / "Tạo lệnh mới" vẫn thấy đủ (icon + text ngắn hoặc icon-only có tooltip), touch target ≥40px; hint bar thu gọn 1 dòng, có thể vuốt/collapse; font ≥13px.
2. **Camera portrait**: với 390×844, mặc định cảnh chiếm **88–96% chiều rộng**, tâm cảnh ở **38–55% chiều cao màn hình** (không dồn xuống đáy), vẫn thấy đủ 3 phòng + nhãn đọc được; 844×390 (landscape) cảnh chiếm ≥80% chiều rộng; 1440×900 giữ nguyên như V1.7 (81.5% rộng / 67% cao ±3%).
3. **Chat bottom-sheet**: khi mở, sheet 92vw / max 72vh, ô nhập + nút Gửi cách đáy ≥ `env(safe-area-inset-bottom)`; bong bóng không bị che; scene vẫn thấy phần trên (không bị sheet phủ kín toàn màn hình ở màn 844px).
4. Đổi nhãn hướng dẫn/version: tag "V1.8 Mobile", hint text đúng luồng V1.5 ("Tạo nháp → Duyệt & giao"), không còn ghi "V1.5" trong hint.
5. **Tự kiểm thị giác** (bắt buộc): dùng playwright-core `/tmp/pw/node_modules` + chromium `~/Library/Caches/ms-playwright/chromium-1223/...`; chạy server local `PORT=7792 SOKINL_PASSWORD=test123 node server/index.mjs`; chụp sau khi login (POST /api/login hoặc điền form): `out/verify-mobile-390x844.png`, `out/verify-mobile-844x390.png` (>80KB); tự xem ảnh, ghi kết luận vào báo cáo. Dọn process tự chạy.
6. Không sửa auth/tunnel/LaunchAgent; không restart service của V1.7 (chỉ build dist mới, service tự phục vụ).

## Acceptance (đo được)
- [ ] Build + smoke pass; 2 ảnh mobile mới >80KB, ảnh 390×844: HUD không tràn, cảnh chiếm ≥88% rộng.
- [ ] 1440×900 không tệ hơn V1.7 (chụp `out/verify-desktop-1440.png`).
- [ ] Không file ngoài `sokinl-house/**` bị sửa.

## Báo cáo
JSON đúng schema: files ghi, QC, số đo diện tích cảnh (%) từng viewport, kết luận ảnh, rủi ro, next.
