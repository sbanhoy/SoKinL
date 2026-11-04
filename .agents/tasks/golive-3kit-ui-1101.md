# Task: Golive 3 kit đã đăng ký lên mặt tiền studio (TYPES + GUIDE + panel + thumb)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=45
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-11-01T22:58+07:00
write_scope=sokinl-ai/web/studio-3d-live.js
write_scope=sokinl-ai/web/studio-3d-live.html
write_scope=sokinl-ai/web/thumbs/**
qc=node --check sokinl-ai/web/studio-3d-live.js
qc=test -f sokinl-ai/web/thumbs/life-problem.jpg -a -f sokinl-ai/web/thumbs/property.jpg -a -f sokinl-ai/web/thumbs/review.jpg
qc=grep -c 'id:"life-problem"\|id:"property"\|id:"review"' sokinl-ai/web/studio-3d-live.js | awk '$1>=3{exit 0}{exit 1}'
-->

## Mục tiêu
`life-problem`, `property`, `review` **đã có entry trong `sokinl-ai/app/kits.mjs`** (chạy được, có steps thật) nhưng **chưa có thẻ trên trang chủ studio** → người dùng không thấy. Thêm 3 thẻ này vào màn chọn kiểu, đúng khuôn 9 thẻ đang có.

## Bối cảnh kỹ thuật (đọc trước khi sửa)
- Trang chủ: `sokinl-ai/web/studio-3d-live.html` → `/` của server.
- `web/studio-3d-live.js` có 3 khối cần thêm: `TYPES` (~line 5–72), `GUIDE` (~line 98–200), hàm `controlsByType(t)` (~line 991) với `switch (t.layout)`, và `STATE` (~line 30–90).
- `layout` là khoá chọn panel điều khiển bên trái; **mỗi kit phải có layout riêng** (đừng dùng lại layout của kit khác, panel sẽ hiện sai nhãn).
- Panel dùng các class CSS có sẵn (`lay-notes`, `lay-photos`, `lay-cols`, `lay-steps`, `lay-strip`, `lay-wide`) — **kiểm bằng `grep -o 'las-[a-z-]*\|lay-[a-z-]*' web/studio-3d-live.css`**, chỉ dùng class thật sự tồn tại.
- Thông tin kit (để viết copy đúng): đọc entry `life-problem`, `property`, `review` trong `sokinl-ai/app/kits.mjs` (inputs, outputLength, styleDefault, steps).

## Việc phải làm
1. **TYPES**: thêm 3 entry theo đúng khuôn 9 entry cũ (mọi field: `id,name,cat,tags,sub,art,layout,meshName,canDo,need,result,forWho,ideas,example`).
   - `life-problem` — cat `edu`, tags `["60s","cần 2 số liệu có nguồn"]`, layout `"lp-steps"`.
   - `property` — cat `sell`, tags `["35s","2–4 ảnh + toạ độ"]`, layout `"map-photos"`.
   - `review` — cat `sell`, tags `["36s","số liệu + bản đồ"]`, layout `"review-cols"`.
   - Copy (sub/canDo/need/result/forWho/ideas/example) viết tiếng Việt cùng giọng 9 thẻ cũ, **đúng năng lực thật** của kit: life-problem = giải thích 1 vấn đề đời sống bằng số liệu + bản đồ minh hoạ (40–70s, có giọng đọc); property = video vị trí BĐS, bản đồ neon tuyến thật + km/phút từ OSRM (music-only); review = review nhà/dự án, 6 cảnh báo chí: hook → bản đồ → số liệu → tiện ích → giá/m² + tỷ suất → nguồn (music-only). Mỗi `ideas` đúng 3 câu ví dụ người dùng thật sẽ gõ.
2. **GUIDE**: thêm 3 entry `"life-problem"`, `"property"`, `"review"` đúng shape `{prep:[3], steps:[{t,d}×4], tip, start}` như các entry cũ.
3. **STATE**: thêm 3 khoá `lifeProblem:{}`, `property:{}`, `review:{}` với giá trị mẫu hợp lý (2–4 field mỗi khoá, dùng cho panel).
4. **controlsByType**: thêm 3 `case` (`"lp-steps"`, `"map-photos"`, `"review-cols"`) trả markup dùng class có sẵn + input gắn `STATE.<khoá>.<field>`; mỗi panel có tiêu đề `<h3>` kiểu như các panel cũ (1 câu mô tả + 1 nhãn ngắn bên phải).
   - `lp-steps`: 6 nhịp kịch bản (hook → tease → riddle → map → punch → takeaway) dạng 6 dòng input.
   - `map-photos`: ô ảnh dự án (3 ô: ảnh 1/2/3) + input "Điểm đến" + input "Số phút (OSRM)".
   - `review-cols`: 4 ô số liệu (quy mô, số căn, mật độ, bàn giao) + input "Giá/m²" + input "Giá thuê/tháng".
5. **Thumb**: tạo `web/thumbs/life-problem.jpg`, `property.jpg`, `review.jpg` — **618×1100 JPEG, <150KB, cắt từ frame thật**:
   - life-problem: `out/life-problem/life-problem-metro-dab17194-011126.v9-crossfade.mp4` (frame ~9s)
   - property: `out/map-video/metro-2a/poster.jpg` (hoặc frame `out/map-video/metro-2a/metro-2a.mp4` ~5s)
   - review: tìm `poster.jpg` trong `out/house-review/*/` (dùng cái mới nhất); nếu không có → frame từ mp4 mới nhất trong đó.
   - Lệnh gợi ý: `ffmpeg -y -ss 9 -i <video> -frames:v 1 -vf "scale=618:1100:force_original_aspect_ratio=increase,crop=618:1100" -q:v 4 web/thumbs/<id>.jpg`
6. **HTML**: đổi `<title>` từ "…Dựng video 8 kiểu…" thành "…Dựng video 12 kiểu…" (không sửa gì khác trong html).

## Acceptance (đo được)
- [ ] `node --check sokinl-ai/web/studio-3d-live.js` pass (không lỗi cú pháp).
- [ ] `grep -c 'id:"life-problem"\|id:"property"\|id:"review"'` = 3.
- [ ] 3 case trong `controlsByType` tồn tại + mỗi case trả markup có ≥2 `<input`.
- [ ] 3 thumb tồn tại, đúng 618×1100 (`sips -g pixelWidth -g pixelHeight`), <150KB.
- [ ] Không đụng `COMING`, không đổi 9 entry cũ, không sửa file ngoài `write_scope`.

## Ràng buộc
- Tiếng Việt đúng dấu, giọng như 9 thẻ cũ (xưng "bạn", câu ngắn, không hứa quá năng lực kit).
- Không bịa thông số kit; lấy từ `kits.mjs`.
- Không chạy server, không restart gì.

## Báo cáo cần có
- 3 entry TYPES (dòng), 3 GUIDE, 3 case, 3 thumb (kích thước thật), QC pass/fail.
