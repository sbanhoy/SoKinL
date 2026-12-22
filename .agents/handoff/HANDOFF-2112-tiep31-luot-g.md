# Handoff 21/12/2026 ~19:55: đổi video mẫu Studio, lượt g (chat con «tiếp31 lượt f→g», CTX WARN)

Đọc trước: file này → `.agents/handoff/HANDOFF-2112-tiep31-kit.md` (luật anh chốt, cách chép). Lượt f: `HANDOFF-2112-tiep31-luot-f.md`.

## Trạng thái: 21/41 đã thay
20 kit cũ + **website-build-reel** (finish.sh 18:57, theme-gate 48/48 PASS, v=1797854233).

## Sửa gốc lượt g (bản cũ `/tmp/*.bak-tiep31g`)
- `kits/kit-english-listening/english-listening.css`: `.scene-note`, `.vi` dùng `--ink-rgb` (mực tối) trên nền tối → 1,02:1. Đổi sang `--paper-rgb`. hyperframes check trên bản sao kit: Contrast 46/46 PASS (trước 3 cảnh báo).
- `~/.claude/skills/sokinl-food-recipe-9x16/template/fr-scenes.css`: ô số cảnh meta nền trắng cố định nhưng chữ theo `--ink` (style tối → chữ sáng trên trắng, không đọc được). `.fr-meta-val` #1c1917, `.fr-meta-lbl` #57534e.
- `sokinl-ai/app/tools/board-specs.mjs` food-recipe: thêm ô số `s02-meta.minutes`, `s02-meta.servings` (trước giữ số mẫu 10/2, lệch chip «45 PHÚT · 4 NGƯỜI»); mô tả quantity đòi tên nguyên liệu kèm lượng (trước ra «500ml · 100ml đặc»). Test board-fill 9/9.
- `sokinl-ai/app/tools/text-clip.mjs`: thêm `clipTitle` (tiêu đề ngắn: cụm tên riêng vắt qua chỗ cắt, vừa giới hạn, ≥60 % tiêu đề thì giữ trọn cụm). Test `text-clip.test.mjs` 11/11.
- `sokinl-ai/app/server.mjs` `sanitizeStoryboard`: `truncateWords` riêng cắt tham lam → chính nó cắt farm «Cà phê Robusta Buôn Ma» (không phải clipWords). Giờ `truncateWords` = clipWords; label dùng clipTitle → «Robusta Buôn Ma Thuột».
- `sokinl-ai/app/tools/framejam-bridge.mjs`: `KIT_STYLE_FIXUPS` (farm: `.cap-box` theo `--paper`) + `projectKitId(dir)` khi nơi gọi không truyền kitId. Gốc: palette Studio «Kraft — chợ quê» tối (#14110E) phủ lên kit farm (tầng đóng băng) có thanh phụ đề nền kem cố định → chữ phụ đề trắng trên kem, chỉ thấy chữ đang đọc. Đã thử trên bản sao project: phụ đề hết lỗi tương phản.
- `tmp/doi-video-mau/data/property/`: ảnh AI căn hộ → 2 ảnh vỉa hè thật (McKay Savage, CC BY 2.0, Commons) ở `assets/ngoai-that.jpg`, `assets/noi-that.jpg` + `assets/CREDIT.tsv`; credit trong project.json; disclosure «VÍ DỤ MINH HOẠ · ẢNH CC BY». Bản cũ `/tmp/tiep31-prop/data-property.bak`.
- Test toàn sokinl-ai (`node --test $(find app -name "*.test.mjs")`): 344/357; 13 đỏ đều thuộc 5 nhóm CÓ SẴN (mcp-server TC-0137, route-llm, submit-dedupe, qc-criteria*, qc-runner-1000). Không đỏ mới.
- Studio kickstart 19:54 (nạp hết các sửa trên).

## Đang chạy nền
`/tmp/dvm-tiep31-g.sh` → `run.sh farm food-recipe english-listening property travel-spot`, rồi `DVM_REVIEW=1 run.sh big-canvas`. Dòng cuối log «tiep31-g: XONG» (`/tmp/doi-video-mau.log`).
Soi khi xong (`build/<kit>/grid.jpg` + text.txt + 1–2 khung phóng to):
- farm: tiêu đề «Robusta Buôn Ma Thuột» trọn; phụ đề đọc được cả câu (không chỉ chữ cam); ảnh hạt rang.
- food-recipe: ô cảnh meta đọc được, số khớp chip; định lượng bước 3 có tên nguyên liệu; ảnh flan. Hay đen 0,2 s cuối → `trim.sh food-recipe 0 <dur-0.25>`. CREDIT.tsv ảnh flan ở `tmp/doi-video-mau/data/food-recipe/` → sources.tsv khi finish.
- english-listening, property (ảnh phố thật, không còn ảnh AI), travel-spot: xem có qua hyperframes check không. travel-spot index.html đang có `data-layout-allow-overlap` trên `#travel-captions` (chat trước thêm, chưa commit): khung mẫu không có nó vẫn check PASS (0 lỗi, 6 cảnh báo crossfade credit ảnh) → nếu project fail, đọc lỗi thật bằng `npx --yes hyperframes@0.8.75 check` trong project; soi khung xem phụ đề có đè chữ cảnh không.
- big-canvas: skill tầng đóng băng `~/.claude/skills/sokinl-motion-big-canvas-mindmap-9x16`, không sửa; lần trước render fail sau gateB (đen 37–59 s). Đọc `bash tmp/doi-video-mau/why.sh big-canvas`; chỉ sửa được qua dữ liệu đề.
Đạt → `install.sh <kit>` + `finish.sh <kit>`.

## Không làm được lượt này (lý do thật)
- option-compare: sau trim đầu vẫn tạch noBlackFrames (khung trống 0,13 s ở chuyển cảnh s04→s05 của kit tầng đóng băng `sokinl-motion-option-compare-basic-9x16`) VÀ nội dung sai: tên «Xe đẩy cà phê» thành «XE» (`board-oc.mjs` `ocName` trần 12 ký tự → lấy chữ hoa đầu lời), bảng CHỌN NHANH lặp tên («XE  XE», «QUÁN NG» cụt) dù LLM viết dòng đúng («Làm một mình, vốn mỏng»…). Chưa tìm ra bước ghi đè rows (không phải ocLast; nghi `framejam-bridge.mjs` `adaptKitTemplateDraft` ~1170 hoặc auto-rescue). Giữ video cũ.
- life-problem, english-learning, explainer, product-promo, profile-intro: như lượt f (giữ cũ, lý do ở handoff lượt f).

## Cuối việc
`BAO-CAO.md`; dọn work/studio nháp (slug trong log từ 18:52), `tmp/doi-video-mau/build`, `/tmp/tiep31-*`, `/tmp/dvm-tiep31-*.sh`, log; giữ 2 thư mục sao lưu; trả khoá (`bash tools/scope-claim.sh release sokinl-ai` + `kits`). Khoá đang giữ bởi session-cc-71144578 (chat lượt g) và chat này BÀN GIAO: chat mới `claim`, nếu BỊ GIỮ bởi session-cc-71144578 thì xoá `.agents/state/scopes/{sokinl-ai,kits}` rồi claim lại; báo anh ≤ 12 dòng. Không commit/push.
Báo anh: số kit thay, kit giữ + lý do; 5 nhóm test đỏ có sẵn; ổ trống; lượt g đổi style Studio cho farm (fixup phụ đề) và mẫu food-recipe (màu ô meta).
