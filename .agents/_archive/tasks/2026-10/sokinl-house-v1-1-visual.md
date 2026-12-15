# Task: SOKINL HOUSE V1.1 — fix khung hình, nhãn, ánh sáng, chatbox

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=25
risk=normal
approved_by=lead
approved_at=2026-10-23T14:52+07:00
resource=normal
depends_on=
subagents=no
write_scope=sokinl-house/**
qc=cd sokinl-house && npm run build
qc=test -f sokinl-house/dist/index.html
qc=node --check sokinl-house/server/index.mjs
qc=node --check sokinl-house/server/agents-state.mjs
qc=bash sokinl-house/scripts/smoke.sh
-->

## Bối cảnh
V1 đã có trong `sokinl-house/` (QC 9/9 pass). DSH mở app 1440×900 và chụp màn hình: có 4 lỗi thị giác cần sửa. KHÔNG đổi kiến trúc, KHÔNG thêm tính năng mới; chỉ sửa hiển thị + camera.

## Vấn đề phải sửa (bằng chứng từ ảnh chụp)
1. **Camera cắt cảnh**: nhãn "PHÒNG GEMINI BETA · CODE & HỆ THỐNG" bị cắt mép phải; phòng Beta tràn khỏi khung; nhãn phòng quá lớn so với cảnh.
2. **Nhãn chữ khổng lồ**: nhãn phòng và nameplate nhân vật chiếm gần nửa màn hình, đè lên đồ vật và chatbox.
3. **Phòng Giám đốc tối/đen**: vách kính + phòng quá tối, không thấy rõ DSH; tổng thể cảnh thiếu sáng, nhân vật chìm vào nền.
4. **Chatbox bong bóng**: bị đẩy sát mép trên (cục mây bị cắt), đè lên nhãn phòng Giám đốc.

## Việc phải làm
1. **Camera fit tự động**: tính bounds cảnh (sàn + 3 phòng) rồi đặt camera perspective (FOV 38–42) theo hướng isometric `(0.75, 0.62, 1)`, target = tâm sàn; tự refit khi resize. Bảo đảm ở **1440×900** và **1280×720**: toàn bộ sàn + 3 nhãn phòng nằm trong khung, chừa ≥40px mép trên/dưới/trái/phải; nhãn Beta không bị cắt.
2. **Thu nhỏ nhãn**: nhãn phòng cao ≈ 0.22–0.3 đơn vị thế giới (so với nhân vật cao 1.7); chỉ billboard nhẹ, không xoay nghiêng; nền plaque tối mờ + chữ viền phát sáng nhẹ. Nameplate nhân vật cao ≈ 0.12–0.16 đơn vị, nhỏ hơn nhãn phòng ≥2×; nameplate đặt trên đầu +1.0, **luôn hiện**, không đè chéo phòng khác. Không còn chữ chiếm >15% chiều cao màn hình.
3. **Ánh sáng + tương phản**: ambient 0.55–0.7; directional mạnh hơn; thêm point light mỗi phòng (alpha teal, beta violet, director amber); vách kính phòng Giám đốc opacity 0.10–0.16 để thấy DSH; sàn tối hơn nền, grid opacity ≤0.18; nhân vật dùng màu áo tương phản + rim light nhẹ (hoặc emissive viền). 5 nhân vật phải nhìn rõ hình người (đầu/thân/tay/chân) ở ảnh 1440×900.
4. **Chatbox bong bóng dạng mây**: neo trước mặt/trên-đầu DSH với offset để hộp chat nằm **trọn trong viewport** ở cả 1440×900 và 1280×720 (cách mép ≥24px), z-index trên canvas dưới HUD; 4–5 cục mây không bị cắt mép; max-height 60vh, nội dung cuộn; bong bóng không đè lên nhãn phòng (nếu cần, ẩn nhãn phòng Giám đốc khi chatbox mở).
5. Giữ nguyên toàn bộ tính năng đã có: HUD, 5 nhân vật, toast "đang giao lệnh", diễn hoạt giao việc, panel chi tiết, SSE, mock fallback.

## Tự kiểm thị giác (bắt buộc — có sẵn tooling)
- Dùng `node` + playwright-core có sẵn: `/tmp/pw/node_modules/playwright-core` (dùng `NODE_PATH=/tmp/pw/node_modules`); chromium: `~/Library/Caches/ms-playwright/chromium-1223/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`.
- Chạy server bản build trên **PORT=7791** (`cd sokinl-house && PORT=7791 node server/index.mjs`), chụp 2 ảnh: `sokinl-house/out/verify-1440.png` (1440×900) và `sokinl-house/out/verify-1280.png` (1280×720) — ảnh phải >80KB; tự xem lại bằng mắt (đọc file ảnh) và ghi trong báo cáo: còn cắt xén hay không.
- Không được kill/chiếm port 7787 (của DSH preview); dọn process server tự chạy.

## Acceptance (đo được)
- [ ] `npm run build` + smoke pass (như qc).
- [ ] `sokinl-house/out/verify-1440.png` và `verify-1280.png` tồn tại, >80KB.
- [ ] Trong báo cáo ghi rõ đã kiểm 4 mục: camera đủ 3 phòng / nhãn nhỏ / phòng Giám đốc sáng / chatbox không cắt.
- [ ] Không sửa file ngoài `sokinl-house/**`.

## Báo cáo
- JSON đúng `.agents/result.schema.json`: files đã ghi, QC + kết quả, kết luận 4 mục thị giác, rủi ro, next.
