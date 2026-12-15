---
loai: cong-cu
cap_nhat: 2026-12-01
nguon: $WS/sokinl-ai/app/server.mjs (DRAFT_KITS dòng 209), sokinl-ai/app/tools/{simple-draft,sell-facts,board-fill,board-specs,research,content-review}.mjs; phiếu work/2026-12-01-ban-giao-team/phieu/C-20261130-01.md; kien-truc/HANDOFF.md (PC) mục 3.7-3.8; commit bfbd671, ce33aee
chu_so_huu: chi-huy
---
# Khâu viết kịch bản trong Studio (Đợt 3, K1)

Studio có ba đường viết, chọn theo kit. Đợt 3 (24-25/11, phiên Pro) thêm đường (b). Ghi chú này chỉ nói khâu viết; kit và engine ở [[studio-kits]], dịch vụ ở [[studio]].

## Ba đường viết
- **(a) `DRAFT_KITS`** (farm, tech, option-compare, comic, product-promo, life-problem; `server.mjs:209`): `sokinl-ai/app/tools/simple-draft.mjs`.
  - Video bán hàng đi qua `sell-facts.mjs`: lời người bán là nguồn duy nhất, độ dài theo số ý.
- **(b) `FILL_KITS`** (7 kit K1 chữ): `board-fill.mjs` + `board-specs.mjs`.
  - Lấy bố cục mẫu, rút ô chữ, để LLM điền lại, máy kiểm, tối đa 3 lượt gọi (ghi ở đầu `board-fill.mjs`).
  - Không đạt thì job dừng, không độn câu cho đủ.
  - Thiếu dữ kiện thì bỏ cảnh (`droppable`).
- **(c) Kit còn lại** vẫn đi đường cũ `viral-kits-engine.mjs`. Chữ mẫu của kit rò ra video: đây là nợ, chưa xử lý.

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
