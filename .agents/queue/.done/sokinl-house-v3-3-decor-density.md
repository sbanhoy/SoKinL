# Task: SOKINL HOUSE V3.3 — Tăng mật độ decor văn phòng

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=40
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-10-26T12:40+07:00
write_scope=sokinl-house/src/scene-v3/FurnitureV3.jsx
write_scope=sokinl-house/src/scene-v3/SectorV3.jsx
write_scope=sokinl-house/src/scene-v3/CampusV3.jsx
write_scope=sokinl-house/src/scene-v3/OfficeSceneV3.jsx
write_scope=sokinl-house/src/scene-v3/WingsV3.jsx
write_scope=sokinl-house/src/scene-v3/SignsV3.jsx
write_scope=sokinl-house/src/v3.css
write_scope=sokinl-house/scripts/shot-v3.mjs
write_scope=sokinl-house/scripts/test-decor.mjs
write_scope=sokinl-house/DESIGN-V3.md
write_scope=sokinl-house/dist/**
write_scope=.agents/reports/**
qc=cd sokinl-house && npm run build
qc=test -f sokinl-house/dist/v3.html
qc=cd sokinl-house && node scripts/test-decor.mjs
qc=cd sokinl-house && node scripts/shot-v3.mjs
qc=test -s .agents/reports/v3-decor-desktop.png
qc=test -s .agents/reports/v3-decor-p1.png
qc=test -s .agents/reports/v3-decor-p2.png
qc=test -s .agents/reports/v3-decor-p3.png
qc=test -s .agents/reports/v3-decor-p4.png
qc=test -s .agents/reports/v3-decor-corridor.png
qc=test -s .agents/reports/v3-decor-mobile.png
-->

## Mục tiêu
Anh Long duyệt V3.2 nhưng yêu cầu **mật độ decor dày hơn**: máy in, kệ tủ, giấy tờ, tranh ảnh, cây xanh… để campus trông như văn phòng thật, đông đủ, không trống trải. Giữ nguyên kiến trúc vòng tròn 6 khu + 13 nhân sự + hành lang đi bộ. Có số đo + ảnh kiểm chứng để duyệt.

## Input
- `sokinl-house/src/scene-v3/` (FurnitureV3.jsx 921 dòng có WorkDesk/CeoRoomFurniture/PantryFurniture/MeetingRoomFurniture/P1Decor..P4Decor/PottedTree; SectorV3.jsx; CampusV3.jsx; OfficeSceneV3.jsx)
- `sokinl-house/roster.v3.json` (layout, màu, nhân sự)
- `sokinl-house/scripts/shot-v3.mjs` (mẫu đăng nhập + playwright core + chrome path)
- Live local: `http://127.0.0.1:7787` (launchd `com.sokinl.house` đang phục vụ `dist/`; KHÔNG restart, build xong là web tự nhận file mới)

## Việc phải làm
1. Đọc các file trên, giữ nguyên bố cục 6 khu + CEO + hành lang + nhân vật.
2. Thêm **bộ component decor tái dùng** trong `FurnitureV3.jsx` (low-poly, box/cylinder, không asset/texture ngoài): `Printer`, `Copier`, `FilingCabinet` (tủ hồ sơ nhiều ngăn có tay nắm), `ShelfUnit` (kệ + binder/sách), `PaperStack` (chồng giấy/tài liệu/kẹp file), `WallArt` (khung tranh, nội dung trừu tượng khác nhau theo seed), `PottedPlantS/M/L` (3 dáng), `Whiteboard` (có note), `WaterDispenser`, `CoffeeMachine`, `ServerRack`, `ThreeDPrinter`, `FilamentSpool`, `PackingBox`, `NoticeBoard`, `Clock`, `TrashBin`, `DeskLamp`, `Laptop`, `Monitor`, `PhotoFrame`, `Mug`.
3. Bố trí dày tối thiểu:
   - **Mỗi phòng P1..P4:** ≥1 máy in, ≥2 kệ/tủ hồ sơ, ≥3 cụm giấy tờ, ≥2 tranh treo tường, ≥3 cây xanh (≥2 cỡ); giữ đồ đặc thù cũ (P1 ring light/camera/moodboard; P2 CRM screen/trophy/board; P3 máy in 3D/cuộn nhựa/thùng hàng; P4 server/bảo mật).
   - **CEO:** ≥1 kệ sách, ≥2 tranh, ≥3 cây, tài liệu trên bàn. **Phòng họp:** bảng trắng có ghi chú, máy chiếu + màn, laptop/giấy, cây, tranh. **Trà nước:** máy cà phê, tủ chén, cây, báo/tạp chí.
   - **Hành lang tròn + vành ngoài:** ≥8 cây cỡ lớn, ≥4 tranh/panel tường, ≥2 ghế băng, 1 bảng thông báo, tiểu cảnh/bồn cây ngoài trời.
   - **Mỗi bàn làm việc:** thêm 2–3 món (màn hình, laptop, cốc, chồng giấy, ảnh, đèn bàn) nhưng không chặn lối đi/nhân vật.
4. Xuất thống kê phục vụ QC: sau khi scene mount ~1.5s, gán `window.__V3_STATS = { decor_total, by_type:{printer,cabinet,paper,art,plant,whiteboard,server,3dprinter,box,...}, by_area:{p1,p2,p3,p4,ceo,meeting,pantry,corridor,outdoor}, render:{calls,triangles} }` (đọc `gl.info.render`; đặt trong CampusV3.jsx/OfficeSceneV3.jsx). Đếm thật từ dữ liệu bố trí, không hardcode.
5. Mở rộng `scripts/shot-v3.mjs` → 8 ảnh `>120KB` trong `.agents/reports/`: `v3-decor-desktop.png` (1440×900), `v3-decor-p1..p4.png` (cận cảnh từng phòng qua `?cam=p1..p4`), `v3-decor-corridor.png` (`?cam=corridor`), `v3-decor-mobile.png` (390×844). Thêm preset camera tương ứng trong `OfficeSceneV3.jsx`.
6. Tạo `scripts/test-decor.mjs` (đăng nhập bằng `.agents/state/web-password`, mở `/v3.html`, đợi `window.__V3_STATS`) assert: `decor_total ≥ 200`; mỗi P1..P4 `printer≥1, cabinet≥2, paper≥3, art≥2, plant≥3`; corridor `plant≥8, art≥4`; `render.calls ≤ 1600`; in PASS/FAIL từng mục, exit 1 nếu fail.
7. `DESIGN-V3.md`: thêm mục ngắn "V3.3 — mật độ decor".

## Acceptance (đo được)
- [ ] `npm run build` pass; `dist/v3.html` mới.
- [ ] `node scripts/test-decor.mjs` exit 0 (in đủ ngưỡng đạt).
- [ ] 8 ảnh decor tồn tại, mỗi ảnh > 120KB.
- [ ] Không sửa file ngoài `write_scope`; không sửa `server/`; không restart service.
- [ ] JSON result đúng schema; tóm tắt ≤600 ký tự.

## Ràng buộc
- Song song với task backend (`sokinl-house/server/**`) — không đụng `server/`, không `npm install`, không đổi `vite.config.js`.
- Không phá test cũ (`node scripts/test-v3-team.mjs` nếu có thể chạy nhanh thì chạy).
- Thời gian tối đa 40 phút. Ưu tiên cảnh đẹp + số đo thật hơn là chi tiết cầu kỳ.

## Báo cáo cần có
Tóm tắt; file đã ghi; số decor theo khu; render calls/triangles; QC (lệnh + kết quả); ảnh; rủi ro; next.
