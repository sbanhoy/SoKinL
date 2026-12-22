# HANDOFF tiep31 lượt i (22/12/2026 06:10, session-cc-fcd96201)

Khoá `sokinl-ai` + `kits` do session-cc-fcd96201 giữ (anh Long cho gỡ khoá cũ). Chat «Handoff seek2mp4 studio» đang chờ hai khoá này. Không commit, không push, không tắt hyperframes check.

## Đã làm (chưa commit)
- `sokinl-ai/app/tools/viral-kits-engine.mjs`: trộn đủ trường preset; preset chợ thứ bảy khớp đáp án; 2 preset Đà Lạt không số, có ảnh + credit; bỏ preset lạm phát của big-canvas. Test `viral-kits-engine.test.mjs`.
- `sokinl-ai/app/tools/big-canvas-map.mjs` + test (mới): dàn ý → lời + bản đồ; nối ở `framejam-bridge.mjs`; `server.mjs` dừng job khi không điền được.
- `kits/kit-travel-spot`: 7 ảnh Đà Lạt, `media.json`, CTA theo giọng đọc. `kits/kit-english-listening/scripts/lib/schedule-voice-lines.mjs`: cảnh cuối không còn đè giọng câu đố.
- `map/cong-cu/viet-kich-ban-studio.md`. Test toàn sokinl-ai: 356/369, 13 đỏ đều thuộc 5 nhóm có sẵn.
- Bản cũ các file: `/tmp/tiep31-i/`.

## Đang chạy nền
travel-spot → english-listening → big-canvas (review thật). Log `/tmp/doi-video-mau.log`, dòng cuối «luot-i: XONG HANG DOI».
Bản english-listening dựng 06:02 QC PASS nhưng HỎNG (câu đố hiện 0,5 s, hai giọng đè nhau): không chép.

## Còn lại
1. Soi từng bản: grid + text + `on/off` trong `data/timeline.json` không chồng → `finish.sh <kit>`. travel-spot: chép credit vào `out/g3-samples/travel-spot/CREDIT.tsv` (nguồn `tmp/doi-video-mau/anh/travel-spot/CREDIT-kit.tsv`).
2. Mở Chrome :4317 bằng `tools/browse.mjs`, xem 3 kit phát đúng bản mới.
3. `BAO-CAO.md` mục «Lượt i», dọn như mục «Cuối việc» của lượt g (không đụng `build/review`), trả khoá, báo anh ≤ 12 dòng.

## Giữ bản cũ
- english-learning, explainer: `review:true` để script tự đóng dấu cổng A trong khi danh mục duyệt đòi tra từ điển, kiểm nguồn; explainer còn 1 lỗi cổng A (outro.credit). Cần người duyệt thật.
- option-compare (khung đen ở kit đóng băng, tên cụt «XE»), life-problem (engine chỉ đọc kịch bản metro), product-promo, profile-intro (cần dữ liệu thật): như lượt f, g.

## Việc riêng, chưa làm
- 46 kit khác trong `kits/` còn đoạn mốc cảnh cũ có thể đè giọng (đã quét project hiện có: bản đã chép không dính).
- travel-spot với nơi khác Ninh Bình/Đà Lạt vẫn hiện ảnh Tràng An; english-listening đề lạ ra câu chung.

## KẾT 22/12 trưa: XONG, 26/41, đã trả khoá
- Đã chép travel-spot, english-listening, big-canvas; bấm phát trên Studio :4317 đúng bản mới. Các mục «Đang chạy nền» và «Còn lại» ở trên đã xong.
- Sửa thêm: `kit-playbooks-styles.mjs` (big-canvas nền giấy kem), `big-canvas-map.mjs` (chặn mở đầu đứng hình), 6 ảnh `sokinl-ai/web/thumbs/sm`, `finish.sh` tự làm ảnh `sm`.
- Bản mã trước khi sửa: `tmp/doi-video-mau/ma-cu/`. Báo cáo: `tmp/doi-video-mau/BAO-CAO.md` mục «Lượt i».
