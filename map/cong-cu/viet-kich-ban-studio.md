---
loai: cong-cu
cap_nhat: 2026-12-22
nguon: $WS/sokinl-ai/app/server.mjs (DRAFT_KITS dòng 209), sokinl-ai/app/tools/{simple-draft,sell-facts,board-fill,board-specs,research,content-review}.mjs; phiếu work/2026-12-01-ban-giao-team/phieu/C-20261130-01.md; kien-truc/HANDOFF.md (PC) mục 3.7-3.8; commit bfbd671, ce33aee
chu_so_huu: chi-huy
---
# Khâu viết kịch bản trong Studio (Đợt 3, K1)

Studio có bốn đường viết, chọn theo kit. Đợt 3 (24-25/11, phiên Pro) thêm đường (b). Ghi chú này chỉ nói khâu viết; kit và engine ở [[studio-kits]], dịch vụ ở [[studio]].

## Bốn đường viết
- **(a) `DRAFT_KITS`** (farm, tech, option-compare, comic, product-promo, life-problem; `server.mjs:209`): `sokinl-ai/app/tools/simple-draft.mjs`.
  - Video bán hàng đi qua `sell-facts.mjs`: lời người bán là nguồn duy nhất, độ dài theo số ý.
- **(b) `FILL_KITS`** (7 kit K1 chữ): `board-fill.mjs` + `board-specs.mjs`.
  - Lấy bố cục mẫu, rút ô chữ, để LLM điền lại, máy kiểm, tối đa 3 lượt gọi (ghi ở đầu `board-fill.mjs`).
  - Không đạt thì job dừng, không độn câu cho đủ.
  - Thiếu dữ kiện thì bỏ cảnh (`droppable`).
- **(c) Kit còn lại** vẫn đi đường cũ `viral-kits-engine.mjs`. Chữ mẫu của kit rò ra video: đây là nợ, chưa xử lý.

- **(d) big-canvas** (22/12/2026): `big-canvas-map.mjs`, một dàn ý (preset `MAP_PRESETS` hoặc LLM) sinh ra cả lời đọc lẫn bản đồ; mốc vẽ neo vào từ được đọc trong cảnh. Không điền được thì job báo lỗi và dừng, không vẽ sơ đồ mẫu cho đề khác.
- **(e) english-learning** (22/12/2026): `english-lesson.mjs`, model điền từng ô, mã ráp khuôn 6 cảnh, máy kiểm rồi một lượt soát riêng. Đề «I'm agree / discuss about / very like» dùng bài mẫu đã đối chiếu Oxford; đề khác do model viết, phiên âm lấy từ Wiktionary. Không viết được thì job báo lỗi, không dựng bài mẫu cho đề khác.

## Trước và sau khi viết
- Trước: `research.mjs`, chỉ chạy khi spec có `mode: knowledge`. Rút ra rỗng thì thử lại 1 lần.
- Sau: `content-review.mjs` duyệt nội dung. Từ Đợt 3 nó chạy cả cho `FILL_KITS` và đọc rộng hơn: points, note, claim, trạm.

## Lệnh thử
- `node tools/core/fill-trial.mjs --out /tmp/fill --only <kit>`: viết và duyệt, không dựng.
- `bash tools/core/fill-render.sh <nhãn> <kit> <thư mục fill>`: dựng, không cần LLM.
- `bash tools/core/ab-build.sh <nhãn> <kit> v2 "<câu>"`: trọn luồng qua API.
- Bộ kiểm: `tools/studio-ci/checks/check-board-fill.mjs` (8 nhóm).

## Bẫy đã gặp
- Nhãn tĩnh của kit cũng là một khẳng định ("LỊCH PHỎNG VẤN", "KẸT"); bộ duyệt chặn.
- Ô chật thì LLM viết dính chữ ("LÃIĐƠN", "KHOẢNG36"); bộ kiểm bắt lỗi này.
- Kit gỡ tin đồn cần luật riêng ở bộ duyệt (`MYTH_RULE` trong `content-review.mjs`).
- Kit đảo vai màu (`--ink` làm nền) phải trộn chữ phụ từ `--paper` (`kit-style-inject.mjs`, `mutedMix`).
- Dữ liệu giả của bộ kiểm phải đếm theo từ đọc (số đọc thành chữ).

- Preset của `viral-kits-engine.mjs` trộn vào storyboard mẫu: trường nào không được trộn thì giữ chữ của mẫu. Từ 22/12 đã trộn `kicker→eyebrow`, `en`, `vi`, `options`, `answer`, `detail`, và `photo` + `credit` (đủ cả hai mới thay ảnh). Regex `match` phải hẹp: «bản đồ» từng kéo mọi đề big-canvas về lời lạm phát.
- Style của kit lấy bảng màu ở `kit-playbooks-styles.mjs` theo nhóm chung (đa số nền tối), không theo lời tả style. big-canvas từng bị nền tối: chữ trắng trên giấy vàng, cổng khung đen chặn render. Từ 22/12 big-canvas dùng nhóm riêng `paper_sketch` (mực trên giấy kem).
- big-canvas: giọng đọc tiếp khi bút đã vẽ xong thì hình đứng, qc-kit chặn khi quá 2 giây. Câu cuối của mở đầu phải có nét vẽ neo vào (`outlineProblems` chặn khi còn hơn 12 từ). Dòng chốt neo vào câu áp chót để người xem kịp đọc.
- Đổi video mẫu phải làm mới cả ảnh thẻ trang chủ `sokinl-ai/web/thumbs/sm/<kit>.jpg` (4:5, 480×600), không chỉ `thumbs/<kit>.jpg`. `tmp/doi-video-mau/finish.sh` đã làm từ 22/12.
- QC video không đo giọng chồng nhau. Lời mới dài hơn giọng mẫu thì mốc cảnh cũ từng đè lên giọng cảnh trước mà QC vẫn PASS. Từ 22/12 bộ đặt mốc tự dời cảnh ra sau giọng cảnh trước và nới thời lượng. Sửa ở `sokinl-core/pipeline/scripts/schedule-voice-lines.mjs` trước, rồi chép ra các kit; `node --test tools/core/` báo đỏ khi kit nào còn mã cũ. `kit-kinetic-type` giữ bản cũ có chủ ý (kit không gọi bộ này, là mốc so của MANIFEST).

- Prompt dài (kit tech 80 giây) làm model nghĩ tới hết giờ. Đo 22/12, cùng một prompt: mặc định 228 giây, hết 20.000 token mà không ra chữ; `low` 196 giây; `off` 47 tới 60 giây. `simple-draft.mjs` gửi `reasoning: "off"` qua `tools/llm/gateway.mjs`; `thinking: disabled` bị Command Code bỏ qua.
- LLM hết giờ thì `callGemmaChat` cũ trả null, bị hiểu là JSON hỏng nên gọi thêm lượt nữa và job chết ở mốc 6 phút. Từ 22/12 nơi viết kịch bản gọi với `throwOnError`, hết giờ là rơi về bản dự phòng; mọi lượt cộng lại không quá 5 phút (`DRAFT_TOTAL_BUDGET_MS`).
- Trần từ mỗi cảnh khi ghi file phải bằng trần của cổng (`sceneWordLimit`). Trước 22/12 ghi file cắt sớm hơn, câu hợp lệ bị xén đuôi và giọng đọc đọc câu cụt.
- Ô chữ kit tech từng cụt («Không phải tính», thiếu «từ») vì `polishText` coi «từ» là hư từ treo. Từ 22/12 giữ «động từ», «tính từ»; bảng dự phòng cho tới 40 ký tự và tách câu ở từ nối (`board-tech-cut-chu.test.mjs`).
- Kit có `review-gate.py` riêng (english-learning): Studio từng tự ghi dấu duyệt nên render chết. Từ 22/12 `script-gate.mjs` không ký thay; job dừng ở «đang chờ duyệt nội dung và hình» cho tới khi cổng A và B có dấu qua `POST /api/projects/<id>/stamp`. Người ký phải khác bên dựng. Người dùng ký bằng nút «Duyệt và xuất video» (`sokinl-ai/web/review-card.js`, anh duyệt 22/12): thẻ hiện lưới khung hình, câu máy viết chưa tra từ điển và nguồn; bấm là ký A, B (kind human) rồi chạy tiếp job. Phiên dựng bài không tự bấm. Cổng A nhận thêm nguồn Wiktionary (`theme.json` `creditPattern`).
- Bài tiếng Anh: model hay lặp mãi một câu dư vài ký tự, nên 7 vòng chưa xong thì bỏ nháp viết lại (đo 16/16 lượt đạt). Từ điển phiên âm trả 429 khi hỏi dồn: kết quả được nhớ, bị 429 thì chờ rồi hỏi lại.
- Khung chat của kit tiếng Anh không gạch được câu sai: câu trong đó phải đúng hết (`badForms` chặn «informations»).

## Việc còn lại của Đợt 3
Chưa có task nào giao. Mỗi việc một task khi anh duyệt (giao DSH theo [[giao-viec-dsh]]).
- **Chờ anh quyết:** 4 kit gắn cứng đề mẫu (travel-spot, math-formula, science-paper, niche-explainer). Pro đề xuất ẩn cả 4 như 6 kit ảnh (cờ `HIDDEN_KITS` + `HIDDEN_KIT_IDS`), hoặc viết lại mã cảnh từng kit.
- english-listening: cần đường viết hội thoại riêng (LLM đang bị bỏ qua có chủ đích).
- animated-lecture: chữ đè nhau ở cảnh có ô nhỏ; thân nhân vật chìm trên nền tối.
- Nhiều kit chữ để trống nửa dưới khung (do bố cục gốc).
- CI đỏ `llm-direct`: `tools/night/checks/check-p10-p11b.sh` (của phiên Mac).
- Đo lại tỉ lệ job hỏng sau Đợt 3. Mốc 15/11: auto-build hỏng 42%, mục tiêu dưới 10%.

## Khoá LLM nằm ở hai nơi
Chi tiết ở [[bi-mat]] (mục Command Code).
