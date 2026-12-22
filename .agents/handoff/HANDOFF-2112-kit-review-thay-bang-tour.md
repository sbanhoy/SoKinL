# Handoff 21/12/2026 22:30: THAY kit Studio «Review nhà» bằng quy trình tour Diamond Sky (chat f0ad1ea4 → chat mới)

Đọc trước: file này → `HANDOFF-2112-diamond-sky.md` → `~/.claude/skills/learned/tour-can-ho-dung-hinh-nhan.md` + `remotion-chu-doc-khung-toan-cuc.md`.

## Lệnh anh Long (21/12 22:20, nguyên ý)
«Đóng gói quy trình em học được. Studio đã có 1 kit làm việc này nhưng kit đó XẤU TỆ, KHÔNG phải để học, em nên THAY THẾ nó. Cái gì hay mới giữ. Có thể dùng video v2 (hoặc v3 nếu muốn cải thiện) để thay video mẫu trên Studio.» Anh chọn kit thay = **`review` (Review nhà)** trong `sokinl-ai/app/kits.mjs` (dòng ~470, skillName `sokinl-house-review-9x16`, engine `tools/house-review/`, template `skills/sokinl-house-review-9x16/template/`). Đây là lệnh anh → đã duyệt đổi UI công khai của kit này.

## Việc
1. **Đóng gói kit mới (Opus làm mã gốc):** tách `work/2026-12-18-bylucus-kit/remotion/src/diamond/DiamondSky.tsx` thành engine dữ liệu: `project.json` = footage + danh sách cảnh `{a, play, hold, tieuDe?, whip?, nhan[{so,ten,vx,vy,x,y}], kinh?}` + hook + thẻ kết (danh sách tick, CTA, tên + SĐT) + nhạc. Remotion project riêng của kit (không đụng `src/tap50`, khoá `pro-dot2`), chép token/thành phần cần từ `he-thong.tsx`. Script `grid.py` tự cắt lưới 1 fps có nhãn giây + ảnh tĩnh có lưới toạ độ ở mốc dừng (PIL; ffmpeg máy KHÔNG có drawtext).
2. **Giữ từ kit cũ (cái hay):** bố cục giấy kem báo chí (đã trùng hệ tap50), luật «mỗi số có nguồn + ngày», «giá tham khảo + tháng». Cảnh bản đồ OSRM / số liệu / giá → thành cảnh TUỲ CHỌN cuối video, chỉ chiếu khi có nguồn. Bỏ phần còn lại (anh chê xấu).
3. **Kit Studio:** sửa mục `review` trong `kits.mjs` (subtitle, inputs: footage tour dọc + SĐT; steps: grid → draft still → render; notes luật sự thật); SKILL.md của kit viết lại theo quy trình mới; bản cũ sao lưu `*.bak-2112-tour`. `theme-gate.mjs --strict` PASS, không `--skip-check`.
4. **Video mẫu:** dùng `work/2026-12-21-diamond-sky/out/diamond-sky.v2.mp4` (hoặc v3 nếu cải thiện: hook mạnh hơn, xen kiểu dừng, bớt click). Cách thay video mẫu: xem `HANDOFF-2112-tiep31-luot-g.md` (pipeline `tmp/doi-video-mau/`, `install.sh <kit>` + `finish.sh <kit>`, CREDIT/sources.tsv). Footage của anh gửi → hỏi anh có được đăng công khai làm mẫu không (R3 — video mẫu Studio là public).
5. **Nghiệm thu §15:** `node tools/browse.mjs` mở Studio, chọn kit Review nhà, xem video mẫu chạy, ảnh `tmp/eyes/`. Render qua phiếu DSH (Opus không tự render). Gem chấm v2/v3 trước khi đưa lên.

## Khoá
`sokinl-ai` + `kits` đang ghi `session-cc-95e3e996` (chat đổi video mẫu lượt h; nền của nó XONG 22:08). Kiểm chat đó còn sống không trước khi `rm` khoá; chỉ một agent ghi `sokinl-ai/**`. Claim `skills/sokinl-house-review-9x16` + `tools/house-review` + thư mục kit mới.

## Không làm
Không commit/push khi anh chưa bảo. Không sửa tầng đóng băng (`sokinl-motion-*`, `sokinl-brand/`, bộ kiểm).

## Kết quả 21/12 ~23:10 (chat session-cc-5c78eeda)
- Engine `tools/house-review/tour/` (Remotion 4.0.550, npm đã cài): `scripts/tour.mjs grid|kiem|still|render|qc`, `scripts/grid.py`, `scripts/kiem.mjs` (+ `test/kiem.test.mjs` 7/7), `mau/project.json` = Diamond Sky. Cảnh tuỳ chọn `viTri` (OSRM) + `soLieu` (nguồn + ngày, giá «tham khảo» + tháng) đã soát ảnh tĩnh.
- Render thử qua DSH `tour-kit-render-thu-2112`: verify 4/4, 1249 khung, LUFS −16, lưới khớp v2. File `work/2026-12-21-tour-kit/thu/out/diamond-sky.v1.mp4`.
- Skill: `SKILL.md` + `template/` mới (không kèm footage, `ket.lienHe` null); cũ `SKILL.md.bak-2112-tour`, `template.bak-2112-tour/`.
- Studio: `kits.mjs` mục review (requiredAssets clip, bước grid/draft/render), `board-specs` review (điền hook/ket vào data/storyboard.json), `google-flow-router` review imageMode none, `web/studio-next.js` + `studio-3d-live.js` (chữ thẻ + hướng dẫn). Kickstart 22:50. theme-gate 48/48 PASS, impeccable PASS. Ảnh `tmp/eyes/review-tour-3.png`.
- Test cũ đỏ sẵn (đếm 41 kit, nay 48): qc-criteria e-kits/g-web/b-mcp/f-pipeline, không do việc này.
- CHỜ ANH (R3): đăng footage + SĐT của anh làm video mẫu công khai? Gói sẵn `work/2026-12-21-tour-kit/mau-studio/` (master-9x16.mp4, poster, qc.json). Gật → chép vào `tmp/doi-video-mau/build/review/` rồi `bash tmp/doi-video-mau/finish.sh review`. Gem chấm: phiếu `PHIEU-GEM-71`.
- Khoá đã trả. Chưa commit.

## 22/12 ~13:10: anh gật, ĐÃ THAY video mẫu (Gem 71: 86/100)
- `finish.sh review` xong 21/12 22:47; bản cũ `out/g3-samples/review/history/master-9x16.truoc-tour-2112.mp4`.
- Sửa: template có `"mau": true` → footage khách tự chia cảnh, KHÔNG nhãn mẫu (`scripts/tu-chia.mjs`, test 14/14); chữ còn «Diamond Sky» thì chặn render. Thử ở `work/2026-12-21-tour-kit/khach/` (ảnh tĩnh). Chưa thử trọn luồng quickstart trên Studio.
- LỠ ghi `web/studio-next.js`, `studio-3d-live.js`, `viral-kits-engine.mjs` lúc 13:04 khi khoá sokinl-ai của 4c8e3b7f; đã nhắn chat đó, không đè.
- CÒN: `node tools/studio-ci/stamp-versions.mjs sokinl-ai/web/studio-next.html` (cần khoá) + kickstart khi không có job → chữ mới mới tới khách.
- v3 «luxury» theo Gem 71 mục 5: chưa làm.

## Đóng phiên 22/12 (anh Long)
- v3 premium: **Pro đang làm**, chat khác không làm trùng.
- Việc treo duy nhất: đóng dấu `?v=` studio-next.html + kickstart (đã nhắn chat «Đưa seek2mp4 vào Studio», chưa thấy trả lời).
