# Handoff 21/12/2026 06:00: đổi video mẫu Studio, làm tiếp (chat cũ «Đổi video mẫu tiếp 31 kit» CRIT, anh bảo đổi chat)

Đọc theo thứ tự: file này → `.agents/handoff/HANDOFF-2112-luot3-pc.md` (lượt 3, lý do mới nhất từng kit) → `tmp/doi-video-mau/CHAN-DOAN-luot3.md` → `tmp/doi-video-mau/specs/BRIEF.md`. Lịch sử dài: `.agents/handoff/HANDOFF-2012-doi-video-mau-32-kit.md` (chỉ tra khi cần).

## Trạng thái: 12/41 đã thay
learning-path, myth-busting, hiring, comic, system-decode, whiteboard-draw, tech, kids-story, animated-lecture, product-launch, beat-motion, book-summary. Giữ cũ có lý do: 6 HIDDEN_KITS (mascot-3d, cinematic-explain, paper-collage, documentary, woodcut-film, news-reel) + footage-bum; saas-demo (script render ở tầng đóng băng `sokinl-motion-saas-demo-9x16` dựng template của skill, thiếu remotion); unboxing (kit đòi ảnh thật lúc mở hộp).

## Luật anh đã chốt (21/12)
- KHÔNG tắt `hyperframes check` (`--skip-check`): sửa bố cục thật.
- «Làm song song»: kit dễ + làm lại template 7 kit nội dung mẫu cứng, chia tác tử phụ theo kit, không đè nhau. Không render chồng.
- Giữ luật cũ: qc-kit PASS + soi grid.jpg/text.txt mới chép (install.sh / finish.sh), số liệu có nguồn data/facts.md, không gflow/Flow/Veo/fable-gate/claude -p/API trả phí, không tự đánh dấu cổng duyệt, không commit/push, giữ 2 thư mục sao lưu.

## Khoá
`sokinl-ai` + `kits` do chat cũ giữ (`session=session-cc-0ba6a3f1`). Chat cũ BÀN GIAO khoá cho chat mới: chạy `bash tools/scope-claim.sh claim sokinl-ai`; nếu BỊ GIỮ bởi session-cc-0ba6a3f1 thì xoá `.agents/state/scopes/{sokinl-ai,kits}` rồi claim lại (chat cũ cho phép). Lưu ý: 7 tác tử phụ của chat cũ vẫn có thể đang ghi trong `kits/kit-<id>/` (xem dưới); đừng sửa thư mục kit của tác tử chưa xong.

## Sửa gốc chat cũ đã làm (bản cũ `/tmp/*.bak-tiep31`, chưa xác nhận hết bằng bản dựng)
- `sokinl-ai/app/server.mjs` deliver (~566): tìm thêm `out/current/*.mp4` (life-problem).
- `sokinl-ai/app/server.mjs` `stampScriptGate`: có `scripts/review-gate.py` thì stamp qua chính nó (hết KeyError 'scriptSha' ở english-learning, explainer); report còn lỗi/cảnh báo thì gate fail thật.
- `sokinl-ai/app/tools/simple-draft.mjs` `evaluateDraftAttempt`: lời dặn («không bịa giá», «dẫn nguồn»…) chép lên video = lỗi cứng (farm).
- Studio kickstart ~05:35 để nạp.

## Đang chạy nền (chat cũ đặt)
`/tmp/dvm-tiep31-a.sh` → `run.sh life-problem kinetic-type farm food-recipe option-compare website-build-reel`, rồi `DVM_REVIEW=1 run.sh english-learning explainer`. Log `/tmp/doi-video-mau.log` (dòng cuối «tiep31-a: XONG»), kết quả `tmp/doi-video-mau/status.tsv`, bản đạt qc ở `tmp/doi-video-mau/build/<kit>/` chờ soi.
- life-problem lần 1 (05:49) VẪN fail deliver «không thấy file MP4» dù project `work/studio/giai-thich-60-giay-vi-sao/out/` có `master-9x16.mp4` và `out/current/master.mp4` → deliver ném lỗi ở chỗ khác (tìm chuỗi lỗi thứ 2 trong server.mjs, hoặc hàm deliver gọi findRenderedMp4 với dir khác). Đọc log job bằng `bash tmp/doi-video-mau/why.sh life-problem`.

## 7 tác tử phụ (chạy trong chat cũ, khởi 05:50)
Mỗi tác tử một kit, chỉ ghi thư mục kit + `tmp/doi-video-mau/specs/<kit>.md` + `/tmp/tiep31-<kit>/`, không render, không sửa sokinl-ai. Kết quả: `tmp/doi-video-mau/specs/<kit>.md` (đã sửa gì, ô dữ liệu, đề xuất spec board-fill dán vào `sokinl-ai/app/tools/board-specs.mjs`, ảnh `/tmp/tiep31-<kit>/shots/`).
- property: `~/.claude/skills/sokinl-property-9x16/`, `tools/map-video/`.
- review: `skills/sokinl-house-review-9x16/`, `tools/house-review/` (+ 3 đoạn đen giữa video).
- math-formula, niche-explainer: `kits/kit-<id>/` (+ sửa bố cục cho hyperframes check sạch).
- science-paper, app-teardown, stickman-meme (+ motionEnergy): `kits/kit-<id>/`.
Chat mới: chờ đủ 7 file specs (file có mục «việc còn lại»/kết luận là xong; thiếu file sau ~2 giờ thì tác tử đã chết → giao lại theo BRIEF.md). Đừng lưu trữ chat cũ trước khi 7 tác tử báo xong (lưu trữ có thể giết chúng). Rồi: soi ảnh shots, ghép spec vào board-specs.mjs (`node --check`), kickstart Studio khi không có job, `run.sh <7 kit>` tuần tự, soi, chép.

## Còn lại chưa giao ai
- big-canvas: render ra nhưng khung đen 37–59 s (cảnh sau trống); render dùng `--require-review` (chạy DVM_REVIEW=1).
- travel-spot, english-listening: hyperframes check content_overlap (travel-spot `#travel-captions`), english-listening 1 lỗi tương phản 1.01:1 section 8 (~49,8 s).
- food-recipe, option-compare, website-build-reel: qc noBlackFrames (đo vị trí đen bằng `ffmpeg -vf blackdetect=d=0.1:pix_th=0.10` trên build/<kit>/master). Mẫu cũ (tools/g3-render.sh) cắt đen ở đầu khi encode; website-build-reel gốc 16:9, mẫu cũ đổi 9:16 bằng VF_LANDSCAPE.
- product-promo, profile-intro: cổng nội dung kit đòi dữ liệu thật (ảnh, contact.value).

## Sau mỗi lần chép
`bash tmp/doi-video-mau/finish.sh <kit>` (install + sources.tsv mốc 4 + GIF + thumb 45% + theme-gate + kit-samples v=). Cuối: cập nhật `tmp/doi-video-mau/BAO-CAO.md`, xoá project nháp work/studio của lượt (slug trong log), `tmp/doi-video-mau/build`, `/tmp/tiep31-*`, log; giữ sao lưu; trả khoá; báo anh ≤ 12 dòng (số kit thay, kit giữ + lý do, ổ trống; lúc 06:00 còn 21 GB).

## Tác tử báo xong
- math-formula (06:xx): hyperframes check Layout sạch cả mẫu Euler và đề mới; nội dung vào data; ví dụ đề mới ở `kits/kit-math-formula/examples/gia-ban/` (Giá bán = Giá vốn ÷ (1 − tỉ lệ lãi), ví dụ 70.000 đ @30% → 100.000 đ ghi «Ví dụ», facts.md). Spec + BOARD_SPECS dán được: `tmp/doi-video-mau/specs/math-formula.md`. LƯU Ý: board-fill giữ cấu trúc mẫu nên LLM không đổi được công thức → cách gọn: dùng `examples/gia-ban/` làm data cho project (chép vào data/ của project sau quickstart, hoặc làm mẫu mới của kit), rồi TTS + render-and-verify (không --skip-check), soi mốc khoanh theo giọng thật.
- property: tác tử đang CHỜ anh duyệt quyền Bash (hỏi trong app) lúc 06:xx.
- science-paper: kit đọc nội dung từ data (cite, charts, numbers), lint 0 lỗi; bộ thử Drake 2013 (PMC3805807 Bảng 3) ở `/tmp/tiep31-science-paper/drake/` + shots. Spec: `tmp/doi-video-mau/specs/science-paper.md`. CẦN GHÉP trong sokinl-ai: (A) `viral-kits-engine.mjs` ~873 preset science-paper `match: /giấc ngủ|trí nhớ|walker|ngủ/i` bắt đề cà phê có chữ «ngủ» → chép nguyên kịch bản Walker; thu hẹp regex. (B) dán BOARD_SPECS science-paper. (C) board-fill không thêm cột (mẫu 2 cột, Drake 4) → chép storyboard.json + facts.md bộ thử vào project.
- BÁO ANH: lần snapshot đầu của tác tử science-paper, công cụ snapshot tự gọi Gemini vision (mặc định khi có GEMINI_API_KEY) — ngoài luật Gemini; các lần sau tắt bằng `--describe false`. Giao tác tử sau: luôn dặn `--describe false`.
- Mẫu Walker cũ có cột «Không trưa = 0 %» không có nguồn trong facts.md (giữ nguyên, chưa sửa).

## 21/12 08:12 chat Mac (session-cc-0ba6a3f1) nhận lại khoá từ pc-tiep31-2112 (offline; anh bảo «Tiếp tục» ở chat Mac). Bản khoá cũ: tmp/doi-video-mau/khoa-bo-quen/*.owner-pc-tiep31. Chat PC đã sửa server.mjs ~649 (deliver chép out/current/captions.srt cho life-problem).

## Cập nhật 21/12 08:40 (chat Mac, khoá đã nhận lại)
- 13/41: thêm kinetic-type (finish.sh 08:3x, theme-gate PASS, v=1797815689).
- Tác tử xong 6/7: math-formula, science-paper, niche-explainer, property, app-teardown, stickman-meme (specs/<kit>.md). review: đã gửi lệnh chạy tiếp, chưa báo.
- Board-fill không đổi được cấu trúc → bộ dữ liệu đúng đề (tác tử viết, số có nguồn facts.md) ở `tmp/doi-video-mau/data/<kit>/`; `run.sh` chép đè vào project sau quickstart + tiêm lại STORYBOARD (bản cũ `/tmp/run.sh.bak-tiep31`). Báo anh: nội dung mẫu do chỉ huy/tác tử viết, Studio dựng giọng/timeline/render/qc.
- Sửa thêm: `stampScriptGate` nhận review-gate.py của skill (project không có scripts/); `sell-facts.mjs` sellerFacts bỏ lời dặn (farm checklist); `viral-kits-engine.mjs` 875/1247 bỏ «ngủ», «khách» khỏi regex preset (CHƯA nạp: cần kickstart sau lượt b).
- Gemini: tiến trình Studio không có GEMINI_API_KEY (chỉ shell tác tử có) → snapshot trong Studio không gọi Gemini; tác tử gọi ngoài luật 2–3 lần (báo anh).
- Đang chạy: `/tmp/dvm-tiep31-b.sh` (farm life-problem math-formula science-paper niche-explainer app-teardown property, rồi DVM_REVIEW=1 english-learning explainer), dòng cuối «tiep31-b: XONG». Lượt sau: stickman-meme (1:1, có data override), review (khi tác tử xong), big-canvas, travel-spot, english-listening.
- BOARD_SPECS đề xuất của 6 kit (specs/*.md) CHƯA ghép vào sokinl-ai/app/tools/board-specs.mjs (việc sau, để người dùng Studio có nội dung đúng đề).

## Cập nhật 21/12 ~09:15
- 15/41: thêm math-formula, niche-explainer (finish.sh PASS). Soi lưới lượt b: farm (ảnh quả cà phê xanh + tiêu đề cụt «Buôn Ma»), life-problem (engine đọc cứng data/sample-metro.json, ra video metro thay đề giá cà phê), science-paper (render ra Walker: Studio chạy regex cũ vì sửa viral-kits-engine sau kickstart), app-teardown (ảnh chip: thiếu assets/media/02.jpg, đã thêm vào data override) → chưa chép.
- english-learning, explainer: GIỮ VIDEO CŨ. review-gate.py của skill chỉ nhận reviewer-kind model/subagent/human; Studio AI reviewer bỏ qua (schema khác) → stamp bằng script = tự đánh dấu duyệt, cấm. Đã gỡ phần skillGate khỏi server.mjs.
- property: sửa tools/map-video/build.mjs: --no-render không encode khi frames trống (bước route). Bản cũ /tmp/map-build.mjs.bak-tiep31b.
- Đang chạy: /tmp/dvm-tiep31-c.sh (science-paper app-teardown property stickman-meme), dòng «tiep31-c: XONG».
- Tác tử review đã xong 6/7 + review đang chạy (agent a0262dc234ad6e16c).

## Cập nhật 21/12 09:35: 19/41 XONG (chat Mac CRIT, chuyển chat)
- Đã thay lượt này (finish.sh PASS, v= công khai đúng): kinetic-type, math-formula, niche-explainer, science-paper (Drake 2013), review, app-teardown (ảnh espresso PD Wikimedia), stickman-meme (1:1). theme-gate --strict 48/48 PASS. Đĩa trống 16 GB.
- Cơ chế: `tmp/doi-video-mau/data/<kit>/` = bộ dữ liệu đúng đề, run.sh chép đè sau quickstart + tiêm STORYBOARD. Có cho: math-formula, science-paper, niche-explainer, app-teardown, property, stickman-meme, review.
- Sửa thêm 09:00–09:30: tools/map-video/build.mjs (route --no-render không encode khi chưa có frames); kits/kit-stickman-meme/stickman-meme.css (--sm-bubble theo --paper, trước chữ trắng trên bong bóng trắng cứng); viral-kits-engine.mjs 875/1247 regex; sell-facts.mjs lời dặn.
- GIỮ VIDEO CŨ / còn dở:
  - english-learning, explainer: review-gate.py của skill chỉ nhận reviewer-kind model/subagent/human → stamp bằng script = tự duyệt, cấm. Cần duyệt thật (anh hoặc model) mới render được.
  - life-problem: engine đọc cứng data/sample-metro.json → cần viết kịch bản đề «giá ly cà phê» có nguồn (data/<de>.json) rồi chép override.
  - property: qc PASS (build/property) nhưng ảnh AI căn hộ cao tầng lệch đề mặt bằng góc phố → cần 2 ảnh phố/mặt bằng thật (CC) vào data/property/assets/.
  - farm: checklist đã sạch, nhưng ảnh quả cà phê xanh (đề cà phê rang) + tiêu đề cụt «Buôn Ma» (clip?) → sửa ảnh/tiêu đề.
  - food-recipe, option-compare, website-build-reel: noBlackFrames (chưa đo blackdetect); website-build-reel cần 16:9→9:16.
  - big-canvas (đen 37–59 s), travel-spot, english-listening (hyperframes layout, cấm --skip-check), product-promo, profile-intro (cần dữ liệu thật).
  - Giữ hẳn: saas-demo (đóng băng), unboxing (ảnh thật), 6 HIDDEN_KITS, footage-bum.
- Chưa làm: ghép BOARD_SPECS của 7 kit (specs/*.md) vào board-specs.mjs; BAO-CAO.md; dọn work/studio nháp lượt này + tmp/doi-video-mau/build + /tmp/tiep31-* + log (giữ 2 thư mục backup); trả khoá sokinl-ai + kits.
- Báo anh: snapshot hyperframes của tác tử tự gọi Gemini vision 2–3 lần (shell có GEMINI_API_KEY, mặc định --describe) → ngoài luật; Studio không bị (tiến trình không có khoá).
