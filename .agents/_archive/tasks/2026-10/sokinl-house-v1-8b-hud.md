# Task: SOKINL HOUSE V1.8b — HUD mobile không cắt nút + cảnh 3D to hơn trên điện thoại

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=15
risk=normal
approved_by=lead
approved_at=2026-10-23T16:38+07:00
resource=normal
depends_on=
subagents=no
write_scope=sokinl-house/**
qc=cd sokinl-house && npm run build
qc=test -f sokinl-house/dist/index.html
qc=bash sokinl-house/scripts/smoke.sh
qc=test -f sokinl-house/out/verify-mobile-390x844.png
-->

## Bối cảnh
V1.8 đã live (login remote). DSH đo bằng Playwright ở 390×844: `scrollWidth=390` nhưng **nút "Tạo lệnh mới" bị cắt mép phải** (visual clip, page không scroll được tới) — header đang nhồi 1 hàng. Cảnh 3D rộng 92% nhưng **thấp** (~20% chiều cao) nên nhìn xa. Chỉ sửa 2 điểm này; không đổi backend/auth/tunnel/desktop view.

## Việc phải làm
1. **HUD mobile ≤768px — không còn phần tử bị cắt**: mọi control trong header phải nằm trọn trong viewport: `rect.left >= 6` và `rect.right <= innerWidth - 6`; ưu tiên 2 hàng (hàng 1: logo icon + "SOKINL HOUSE" nhỏ + tag V1.8 + 2 chip trạng thái rút gọn chỉ dot + chữ "α"/"β"; hàng 2: nút icon+chữ ngắn "Lịch sử"/"Tạo lệnh" hoặc icon-only 44×44 có aria-label). Không dùng overflow ẩn/horizontal-scroll cho control chính. Touch target ≥44px; font ≥13px.
2. **Camera portrait 390×844**: giữ cảnh rộng ≥92% nhưng **tăng chiều cao cảnh**: hạ góc nhìn (elevation 55–62° thay vì ~35–40°) để sàn chiếm **≥32% chiều cao màn hình**, tâm cảnh ở 42–52% chiều cao; vẫn thấy đủ 3 phòng, nhãn đọc được; 844×390 và 1440×900 giữ nguyên như V1.8.
3. Tự kiểm bằng playwright-core (`/tmp/pw/node_modules`, chromium cache) + server local `PORT=7792 SOKINL_PASSWORD=test123`:
   - `out/verify-mobile-390x844.png` sau login; **in ra rect của mọi button trong header** (`JSON: text,x,right`) chứng minh right ≤ 384; in "cảnh chiếm % cao" ước lượng từ ảnh (hoặc đo bằng projection).
   - `out/verify-mobile-844x390.png`, `out/verify-desktop-1440.png` (>80KB) để DSH so sánh.
4. Không sửa auth/tunnel/LaunchAgent; chỉ build dist mới (service tự phục vụ). Dọn process tự chạy.

## Acceptance (đo được)
- [ ] Mọi button header mobile: `right <= 384`, `left >= 6` (số liệu trong báo cáo).
- [ ] Ảnh mobile: cảnh cao ≥32% viewport, nhãn phòng đọc được; desktop không tệ hơn.
- [ ] Build + smoke 19/19 pass; không file ngoài `sokinl-house/**`.

## Báo cáo
JSON schema: files, QC, số đo rect các nút + % cảnh, kết luận ảnh, rủi ro, next.
