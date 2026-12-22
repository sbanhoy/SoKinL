# Lượt 3 đổi video mẫu (chat Team trên PC, 20/12 23:45 → 21/12 03:25)

Kết quả: **12/41 đã thay** (thêm beat-motion, book-summary). Cả hai: qc-kit PASS, chỉ huy soi lưới, GIF < 950 KB, ảnh thu nhỏ làm lại, theme-gate 48/48 PASS, `/api/kit-samples` trả v= mới, trình duyệt tải được mp4 công khai (206).
- beat-motion: 4 món Noel (Cacao quế, Latte gừng, Trà cam quế, Sữa nóng mật ong), 30 s (đề 20 s, kit cố định nhịp), không giá.
- book-summary: Đắc nhân tâm, Dale Carnegie, 3 ý giao tiếp với khách, 55 s (đề 70 s). Chưa nghe tiếng.

## Sửa ở gốc (bản cũ `/tmp/*.bak-luot3`, `tools/map-video/build.mjs.bak-luot3`, `/tmp/run.sh.bak-luot3`)
- `sokinl-ai/app/tools/kit-style-inject.mjs`: dấu `# fj-paper` chèn giữa lời gọi hàm → make-text.py SyntaxError. Giờ ở cuối dòng.
- `tools/map-video/build.mjs`: `--no-render` không còn bỏ encode (property ra mp4).
- `sokinl-ai/app/server.mjs`: findRenderedMp4 tìm thêm `out/current/`; auto-build review:true + render `review-gate.py render` → aiReview chạy trước render.
- `sokinl-ai/app/tools/board-fill.mjs`: `spec.paths`, `musicOnly`, `sampleDir`, `ban`, `prefix`. `board-specs.mjs`: thêm kinetic-type, beat-motion, book-summary.
- `sokinl-ai/app/tools/simple-draft.mjs` extractClauses: bỏ lời dặn và tiền tố "Video … giây:" ở bản dự phòng.
- `tmp/doi-video-mau/run.sh`: `DVM_REVIEW=1`, tìm mp4 ở `out/current/`. Mới: `tmp/doi-video-mau/finish.sh <kit>` (install + sources.tsv + GIF + thumb + theme-gate + kit-samples).

## Còn lại, lý do mới nhất (đã đo lượt 3)
- kinetic-type: qc PASS, đúng đề nhưng chữ ngắt xấu ("MỘT CÂU MÔ / TẢ", nhãn bỏ lửng). Đã siết spec (dòng ≤ 10 ký tự); CẦN kickstart Studio rồi chạy lại.
- farm: qc PASS nhưng lời đọc còn "Không bịa giá, không claim sức khoẻ" (LLM simple-draft chép lời dặn) → cần luật/kiểm trong simple-draft (không chỉ bản dự phòng).
- property, math-formula, niche-explainer, science-paper, app-teardown, stickman-meme, review: nội dung mẫu nằm cứng trong template/khung dữ liệu (Căn hộ 68m² Văn Quán; thẻ e/i/π; widget pace chạy bộ trong index.html; biểu đồ Walker; chip NeuralCore; hoạt cảnh ví tiền) → cần làm lại template hoặc spec có số liệu nguồn, không chỉ điền chữ.
- unboxing: dựng tới qc (motionEnergy tạch) nhưng ảnh + chữ là mẫu ("thông số 1"); kit đòi ảnh thật lúc mở hộp → không làm giả.
- english-learning, explainer: tới render, `review-gate.py render` lỗi `KeyError: 'scriptSha'` (stamp/report thiếu trường) → đọc review-gate.py dòng ~130–180.
- travel-spot, math-formula, english-listening: `hyperframes check` content_overlap (math-formula do thẻ mẫu chồng nhau; `data-layout-allow-overlap` trên khối cha không lan xuống con).
- big-canvas: render ra, blackFrames 37–59 s (cảnh sau trống). food-recipe, option-compare, website-build-reel: qc noBlackFrames.
- saas-demo: render Remotion "mã lỗi null". life-problem: deliver vẫn báo không có mp4 dù đã thêm out/current (cần xem deliver dùng hàm khác).
- product-promo (review-product 10 lỗi: ảnh/contact.value bắt buộc), profile-intro (14 lỗi): cổng nội dung kit đòi dữ liệu thật.
- Ẩn (HIDDEN_KITS, anh duyệt 24/11) + footage-bum: giữ cũ.

## Dọn
Đã xoá 41 project nháp lượt 3 (`tmp/doi-video-mau/projects-luot3.txt`, ~3,3 GB), `tmp/doi-video-mau/build`, file thử /tmp. Giữ: 2 thư mục sao lưu, `/tmp/doi-video-mau.log`, các `.bak-luot3`. Ổ trống 18 GB.
**Claim:** lúc 03:20:01 session-cc-0ba6a3f1 (chat trên Mac) đã nhận khoá `sokinl-ai`, `kits` ("anh đồng ý 21/12") để làm tiếp cùng việc → chat PC dừng ghi, không trả được claim (không còn của mình). Bước finish.sh book-summary chạy ~03:20, sát giờ nhận khoá.
Không commit, không push.
