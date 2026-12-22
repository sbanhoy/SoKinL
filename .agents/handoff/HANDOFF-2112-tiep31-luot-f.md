# Handoff 21/12/2026 ~18:55: đổi video mẫu Studio, lượt f (chat «Đọc hand off» WARN, chuyển chat)

Đọc trước: file này → `.agents/handoff/HANDOFF-2112-tiep31-kit.md` (bối cảnh, luật anh chốt, cách chép `finish.sh`).
Anh bảo «Làm tiếp» (21/12 ~18:40): làm tiếp các kit còn dở, không chỉ dọn.

## Trạng thái: 20/41 đã thay
19 kit cũ + **website-build-reel** (cắt 0,8 s đen đầu, đổi 16:9 → 9:16 nền mờ sáng hơn; qc PASS; đã `install.sh`). CHƯA chạy `finish.sh website-build-reel` (GIF, thumb, sources.tsv, theme-gate, v=) → chạy đầu tiên.

## Đã sửa gốc lượt này (bản cũ `/tmp/*.bak-tiep31d`)
- `sokinl-ai/app/tools/board-specs.mjs`: ghép BOARD_SPECS 7 kit (math-formula, niche-explainer, science-paper, app-teardown, property, review, stickman-meme) + spec mới **food-recipe** (kit dựng từ storyboard.json mẫu «Trứng chiên cà chua», Studio chỉ viết lại lời đọc → video tên món mẫu, giọng đọc flan). `node --check` OK; board-fill tests xanh. CHƯA kiểm board-fill thật cho 7 kit trong Studio.
- `hedge.mjs` + `simple-draft.mjs`: `unsourcedMoney` — khi KHÔNG có sự thật nguồn, số tiền (triệu, tỷ, đồng, k…) không có trong đề = lỗi CỨNG (option-compare bịa «vốn 10–30 triệu»). Test `simple-draft-speed.test.mjs` #10.
- `text-clip.mjs` `clipWords`: chữ thường-hoa trộn, cắt rơi giữa cụm tên riêng viết hoa thì lùi trước cả cụm (farm «Cà phê Robusta Buôn Ma»). Chữ IN HOA toàn bộ giữ luật cũ. Test `text-clip.test.mjs`.
- Toàn bộ test sokinl-ai: 287/292 pass; 5 fail CÓ SẴN trước khi sửa (đã chạy lại trên bản cũ, cùng 5 fail: mcp-server TC-0137, route-llm, submit-dedupe, qc-criteria, qc-runner-1000).
- Studio đã kickstart 18:51 (nạp các sửa trên + viral-kits-engine regex lượt trước).
- `tmp/doi-video-mau/trim.sh <kit> <start> <end> [land]`: cắt đen đầu/cuối + qc-kit + grid (như g3-render.sh cũ).
- `tmp/doi-video-mau/chu-de-moi.tsv`: đề option-compare đổi thành «Nên chọn xe đẩy cà phê, kiosk hay quán có chỗ ngồi khi mới mở quán cà phê nhỏ?» (listedOptions tách đúng 3 lựa chọn → khoá cột; đề cũ «hai mô hình…» không tách được → LLM bịa 4 cột).
- `tmp/doi-video-mau/data/food-recipe/assets/media/dish-{hero,finale}.jpg` = ảnh flan Commons (CC BY-SA 4.0 Donvikro; CC0 Miansari66), `CREDIT.tsv` cạnh đó → nhớ đưa vào sources.tsv khi finish.
- `tmp/doi-video-mau/anh/farm/`: đổi thứ tự, 01 = hạt đã rang (trước là quả xanh). Bản cũ `/tmp/farm-anh-bak-tiep31d/`.

## Đang chạy nền
`/tmp/dvm-tiep31-f.sh` → `run.sh food-recipe option-compare farm`, dòng cuối log «tiep31-f: XONG» (`/tmp/doi-video-mau.log`). Xong thì: soi `build/<kit>/grid.jpg` + text.txt (food-recipe: tên món + bước đúng flan, ảnh flan; option-compare: đúng 3 cột, không số tiền bịa; farm: tiêu đề không cụt, ảnh hạt rang). Có đen đầu/cuối thì `trim.sh`. Đạt → `install.sh <kit>` + `finish.sh <kit>`.

## Không làm được lượt này (lý do thật)
- food-recipe lượt trước (cong-thuc-25-giay-banh-flan-2): FAIL nội dung (món mẫu), không chép.
- life-problem: engine là bản đồ tuyến (route/stations/beats); Studio ghi `scenes` nhưng engine đọc `beats` + `route` metro → video vẫn là metro. Đề «giá ly cà phê» không hợp engine bản đồ. Cần: adapter scenes→beats + chế độ không bản đồ (việc thiết kế, Opus làm) HOẶC đổi đề sang đề có tuyến/bản đồ thật + 2 số có nguồn. Giữ video cũ.
- english-learning, explainer: cần duyệt kịch bản thật (anh/model), cấm tự stamp. Giữ cũ.
- property: cần 2 ảnh phố/mặt bằng thật CC. big-canvas (đen 37–59 s), travel-spot (`#travel-captions` content_overlap), english-listening (tương phản 1.01:1 ~49,8 s): chưa đụng. product-promo, profile-intro: cần dữ liệu thật.

## Cuối việc
`BAO-CAO.md`; dọn work/studio nháp (slug trong log), `tmp/doi-video-mau/build`, `/tmp/tiep31-*`, log; giữ 2 thư mục sao lưu; trả khoá (`bash tools/scope-claim.sh release sokinl-ai` + `kits`, đang giữ bởi session-cc-36fd2f16); báo anh ≤ 12 dòng. Không commit/push.
Báo anh: số kit thay, kit giữ + lý do; 5 test đỏ có sẵn của sokinl-ai; ổ trống (16 GB lúc 18:30).
