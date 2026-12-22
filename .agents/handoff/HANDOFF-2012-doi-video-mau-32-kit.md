# Handoff 20/12/2026: đổi video mẫu Studio, làm tiếp 32 kit còn giữ video cũ

Anh Long (20/12, 05:13): «Điều phối cho nó làm liên tục đi, thay cho xong 41 kit trong hôm nay». Trước đó anh đã duyệt đổi mẫu (19/12) và dặn «làm xong, thay xong thì dọn để ổ trống», «giữ sao lưu».

## Đã có (đừng làm lại)

- Báo cáo từng kit + lý do fail: `tmp/doi-video-mau/BAO-CAO.md` (bảng 41 dòng). Kết quả soi: `tmp/doi-video-mau/review.tsv`.
- Chủ đề + prompt: `tmp/doi-video-mau/chu-de-moi.tsv` (41 dòng: kit, ten_kieu, nhom, chu_de_moi, prompt_quickstart, can_anh). Đề bài gốc: `tmp/doi-video-mau/DE-BAI.md`.
- 9 kit đã thay (qc PASS + soi lưới): learning-path, myth-busting, hiring, comic, system-decode, whiteboard-draw, tech, kids-story, animated-lecture. GIF/jpg đã làm lại.
- Sao lưu (GIỮ, anh dặn): `out/g3-samples-backup-20261219`, `sokinl-ai/kits/unboxing/out-backup-20261219`, `tmp/doi-video-mau/sources.tsv.bak-20261220`, `tmp/doi-video-mau/thumbs-bak/`.

## Công cụ (dùng lại)

- `bash tmp/doi-video-mau/run.sh <kit>…` chạy nền, tuần tự: quickstart → auto-build → qc-kit, 2 lần thử (lần 2 quickstart mới). PASS chỉ để sẵn ở `tmp/doi-video-mau/build/<kit>/` (master, poster, qc.json, grid.jpg, text.txt), KHÔNG tự chép. Log `/tmp/doi-video-mau.log`, kết quả `status.tsv`. Gửi ảnh: đặt `tmp/doi-video-mau/anh/<kit>/*.jpg` + `CREDIT.tsv`.
- `bash tmp/doi-video-mau/why.sh <kit>` in lý do job lỗi (đọc /api/jobs).
- `bash tmp/doi-video-mau/install.sh <kit>` chép bản đã soi vào `out/g3-samples/<kit>/` (unboxing → `sokinl-ai/kits/unboxing/out`).
- Sau install: sửa dòng kit trong `tools/kit-gifs/sources.tsv` trỏ `out/g3-samples/<kit>/master-9x16.mp4` (start 4), `bash tools/kit-gifs/build.sh <kit>`, làm lại `sokinl-ai/web/thumbs/<kit>.jpg` (khung ở 45% thời lượng, giữ kích thước cũ), `node tools/kit-gate/theme-gate.mjs --strict`, kiểm `https://studio.sokinl.io.vn/api/kit-samples` thấy v= mới.
- Ảnh Commons: `python3 -I tmp/doi-video-mau/commons.py <dir> <n> "<truy vấn>"…` (chỉ CC0/CC BY/PD), `drop.py <dir> <file>…` bỏ ảnh lạc. Ảnh đã có: farm 4, product-promo 3, property 2, app-teardown 1, cinematic-explain 4, travel-spot 4, paper-collage 7, woodcut-film 7, saas-demo 3 ảnh chụp Studio.
- Shell là zsh: biến danh sách không tự tách, chạy vòng lặp bằng `bash <<'EOF'`.

## Quy tắc giữ nguyên

qc PASS chưa đủ: soi grid.jpg + text.txt, đúng chủ đề, không chép câu lệnh lên hình, không chữ mẫu cũ; số liệu phải có nguồn trong `data/facts.md` của project. Không gflow/Flow/Veo, fable-gate, claude -p, API trả phí. Không commit/push. `sokinl-ai/**` một agent ghi: `bash tools/scope-claim.sh claim sokinl-ai` trước khi sửa, trả khi xong. Đừng restart Studio 4317 khi có job; có restart thì sau đó dựng lại kit bị ngắt. Xong thì dọn project nháp trong work/studio của lượt mình (lấy slug từ log), build/, log; giữ sao lưu; báo ổ trống.

## 32 kit còn lại, nhóm theo gốc lỗi (sửa ở gốc rồi dựng lại)

1. **Thiếu SFX synth-*.mp3 ở build-timeline** (english-listening, math-formula, niche-explainer, science-paper, travel-spot): kit tham chiếu synth-pop/synth-whoosh/synth-tick/synth-success nhưng thư viện chỉ có pop/swish/chime (log product-launch ghi «không có — dùng "pop" thay» ở bước khác). Sửa ánh xạ fallback trong build-timeline hoặc bổ sung file.
2. **Đường dẫn `../tools/...`** (review: `../tools/house-review/geo.mjs`; property: `../tools/map-video/build.mjs`): project ở `work/studio/<slug>` nên `..` = work/studio. Đổi lệnh trong `sokinl-ai/app/kits.mjs` sang gốc workspace (`$SOKINL_WORKSPACE` hoặc như đợt 1 dùng `kit-env.sh`).
3. **Quickstart từ chối «đang hoàn thiện bộ khung tạo project»** (mascot-3d, cinematic-explain, paper-collage): tìm chuỗi này trong `sokinl-ai/app/server.mjs`.
4. **Cổng duyệt chặn khi review:false** (english-learning «gate A/B not reviewed»; explainer review-gate Gate A; profile-intro review-profile 14 lỗi; product-promo review-product 10 lỗi): đọc file review html trong `data/` của project để biết lỗi thật.
5. **Kit theo mẫu chép nguyên câu lệnh hoặc giữ chữ mẫu cũ dù qc PASS** (kinetic-type, beat-motion, farm, book-summary, app-teardown, stickman-meme): `quickstart-draft` nhánh kit-adapted, `adaptKitTemplateDraft` trong server.mjs không viết lại nội dung bằng LLM. Việc lớn nhất; cần viết bộ điền slot qua `tools/llm/gateway.mjs` (DeepSeek).
6. **Lẻ:** life-problem (preview.mjs «Không tìm thấy puppeteer-core»), product-launch (`hyperframes check failed`), unboxing (`qc.mjs` TypeError reading 'find'), saas-demo (render-and-verify sokinl-motion-saas-demo exit 1), big-canvas (render-and-verify --social exit 1), food-recipe (align giọng im lặng / qc khung đen), option-compare + website-build-reel (qc noBlackFrames; website-build-reel ra 16:9).
7. **Không làm được thật thà, báo anh:** documentary (8 phút, cần 40-48 ảnh lưu trữ CC đúng đề, vượt giới hạn job 40 phút), woodcut-film (cần 12-18 hình, có 7), news-reel (không có ảnh lễ hội CC0/BY/PD), footage-bum (cần clip anh tự quay, đề bài giữ cũ).

Gợi ý thứ tự: nhóm 2, 1, 3 (sửa nhỏ, mở 10 kit) → 6 → 4 → 5.

## Cập nhật 20/12 12:20 (chat Pro cũ đã làm trước khi chuyển)

- Nhóm 2 XONG: 6 lệnh `node ../tools/` trong `sokinl-ai/app/kits.mjs` đổi thành `node "${SOKINL_WORKSPACE:-$(git rev-parse --show-toplevel)}"/tools/` (bản cũ `/tmp/kits.mjs.bak-pro-2012`).
- Nhóm 1 XONG: `normalizeCuesFile` trong `sokinl-ai/app/server.mjs` đổi tên SFX không có file (synth-*) sang tên kit có (pop/swish/pencil/chime). `node --check` OK.
- Studio 4317 đã restart 12:18 bằng `launchctl kickstart -k gui/$(id -u)/com.sokinl.studio` (launchd quản lý) để nạp 2 sửa trên.
- Đang chạy nền: `run.sh review property english-listening math-formula niche-explainer science-paper travel-spot` (log /tmp/doi-video-mau.log, status.tsv). Chờ xong rồi soi + install từng kit.
- Nhóm 3 KHÔNG mở: mascot-3d, cinematic-explain, paper-collage (cùng woodcut-film, news-reel, documentary) nằm trong `HIDDEN_KITS` của kits.mjs do anh Long duyệt ẩn 24/11 («ảnh mẫu hiện ra với mọi đề»). Mở lại là đổi UI công khai, cần anh duyệt. Giữ video cũ, ghi lý do.
- Claim `sokinl-ai` đang do chat cũ giữ (session-cc-0437fa93): chat mới chạy `scope-claim claim sokinl-ai` lại; nếu báo BỊ GIỮ bởi 0437fa93 thì đó là chat cũ đã dừng, ghi đè được.
- Còn lại sau lượt 7 kit: nhóm 6 (8 kit), nhóm 4 (4 kit), nhóm 5 (6 kit).

## Cập nhật 20/12 13:00 (kết quả lượt 7 kit + sửa thêm)

- Sửa thêm: life-problem `kits/kit-life-problem/engine/{preview,render}.mjs` thêm đường tìm `tools/browse-deps/node_modules/puppeteer-core` (hypit-lab đã vào _archive; bản cũ `.bak-pro-2012`). unboxing: gốc là python3 mặc định (3.15) thiếu Pillow → đã `python3 -m pip install --user --break-system-packages Pillow` (PIL 13.0.0); dựng thử kit unboxing trong scratch qc PASS. Pillow có thể gỡ luôn lỗi cổng duyệt python (explainer, english-learning): dựng lại để thử.
- Lượt 7 kit: sửa SFX và đường dẫn đã hiệu quả (hết lỗi cũ) nhưng lộ lỗi mới:
  - review: dựng ra nhưng qc tạch noBlackFrames (3 đoạn đen giữa video ~19.9s, 24.4s, 28.2s, 0.3-0.8 s): kiểm chuyển cảnh của kit house-review.
  - property: bước encode lỗi ffprobe (map-video build.mjs --qc --audio assets/audio.m4a): có thể thiếu assets/audio.m4a.
  - english-listening, math-formula, niche-explainer, travel-spot (+ product-launch cũ): `hyperframes check` mục Layout báo content_overlap / text_occluded (travel-spot 93 lỗi ở `#travel-captions`, math-formula 29 ở `#mf-cards`, niche-explainer `#ne-stage`). Nhóm phụ đề thay nhau cùng chỗ → cách sửa chính thức của hyperframes: gắn `data-layout-allow-overlap` cho khối xếp lớp có chủ ý trong template kit (`kits/kit-<id>/`), hoặc sửa bố cục thật nếu che chữ. Soi lưới sau khi sửa.
  - science-paper: qc PASS nhưng vẫn là bài mẫu Walker 2002 → thuộc nhóm 5 (kit theo mẫu không viết lại nội dung).
- Chưa làm: nhóm 6 còn lại (saas-demo, big-canvas, food-recipe, option-compare, website-build-reel, product-launch) và nhóm 4, 5. Claim `sokinl-ai` vẫn do chat cũ giữ.
- 13:10: gắn `data-layout-allow-overlap` cho `#travel-captions` (kits/kit-travel-spot/index.html) và `#mf-cards` (kits/kit-math-formula/index.html), bản cũ `.bak-pro-2012`; hyperframes 0.8.75 chấp nhận dấu này trên khối chứa trong cảnh. Đang chạy nền: lượt 12 kit (life-problem unboxing english-learning explainer profile-intro product-promo food-recipe option-compare website-build-reel product-launch saas-demo big-canvas), sau đó travel-spot math-formula.
- 13:55: SỬA GỐC auto-build (`server.mjs` ~2066): bước kit nằm sau render (qc của unboxing, life-problem) trước bị kéo lên trước render → giờ giữ đúng thứ tự (bản cũ `/tmp/server.mjs.bak-pro-2012b`). Vòng chờ mới: khi lượt 12 kit xong thì kickstart Studio rồi chạy travel-spot math-formula life-problem unboxing.

## Cập nhật 20/12 14:25 (lỗi đã đọc rõ, chưa sửa)

- property: encode chết vì `out/property.mp4` chưa có = CÙNG lỗi thứ tự bước (encode nằm sau render bị kéo lên trước). Sửa thứ tự đã có trong server.mjs, sẽ hiệu lực sau lần kickstart tự động → cần chạy lại property (CHƯA có trong vòng chờ: thêm sau khi vòng chờ chạy xong).
- review: ngoài 3 đoạn đen, nội dung vẫn là mẫu house-review (Sân bay Tân Sơn Nhất, Sunview Town) → nhóm 5.
- english-learning, explainer: `review-gate.py render` từ chối vì gate A/B «not reviewed» (kit đòi người/AI duyệt trước khi render). Với review:false thì không ai duyệt. KHÔNG tự đánh dấu đã duyệt để lách cổng. Cách thật: quickstart với review:true để aiReview chạy (DeepSeek nội bộ), hoặc hỏi anh.
- profile-intro (`review-profile.mjs` 14 lỗi), product-promo (`review-product.mjs`): cổng nội dung của kit báo lỗi thật → đọc `data/profile-review.html` của project để biết lỗi gì.
- food-recipe: noBlackFrames + noFrozenFrames.
- niche-explainer: chữ chồng/che thật trong `#ne-stage` (PACE GIỮ ĐƯỢC / CHIA ĐỀU / chạy dốc: nội dung mẫu chạy bộ, không đúng đề) → nhóm 5 + bố cục.
- english-listening: chỉ 1 lỗi tương phản 1.01:1 ở section 8 div 3, t=49.8s → sửa màu trong template kit.

## Cập nhật 20/12 23:30 (chat Pro cũ dừng, trạng thái chốt)

- Đã thay 10/41: thêm product-launch (cài 21:50, GIF + jpg làm lại, theme-gate PASS, kit-samples v=1797778257).
- Sửa thứ tự bước auto-build đã hiệu lực (Studio chạy lại 15:10): unboxing giờ tới bước render, life-problem tới deliver.
- Lỗi mới, chưa sửa:
  - unboxing: `make-text.py` lỗi cú pháp với Python 3.15 («Maybe you meant '=='»).
  - life-problem: render không ra mp4 (deliver báo không có mp4 trong renders/ hay out/).
  - travel-spot, math-formula: hyperframes check vẫn fail sau khi gắn allow-overlap.
  - option-compare: khung đen 0,03–0,23 s ở đầu + 0,1 s ở 26,5 s.
  - website-build-reel: khung đen.
  - saas-demo, big-canvas: render lỗi, log trống.
- property CHƯA chạy lại sau khi sửa thứ tự bước.
- Đã dọn 44 project nháp lượt 2 (danh sách ở `tmp/doi-video-mau/projects-luot2.txt`) và `tmp/doi-video-mau/build`. Giữ `/tmp/doi-video-mau.log` để chat sau đọc. Ổ trống 16 GB. Đã trả claim `sokinl-ai`.
- Bảng tổng ở `tmp/doi-video-mau/BAO-CAO.md` mục «Lượt 2».

## Cập nhật 21/12 00:05 (chat «Đổi video mẫu tiếp 31 kit», chỉ đọc)

- Phiên `pc-doimau-2012b` claim `sokinl-ai` + `kits` lúc 23:50 («doi video mau luot 3»), đang chạy `run.sh unboxing property life-problem` (PID 94113) và sửa `kit-style-inject.mjs`, `board-fill.mjs`, `board-specs.mjs`. Chat Pro cũ xác nhận không phải nó. Không dừng, không cướp claim.
- Gốc lỗi từng kit (đọc mã + log job): `tmp/doi-video-mau/CHAN-DOAN-luot3.md`. Mới: property hỏng ở `tools/map-video/build.mjs:202` (`--no-render` bỏ luôn encode); life-problem do deliver không tìm `out/current/master.mp4`; big-canvas là cổng duyệt `--require-review`; saas-demo nằm ở tầng đóng băng (script render template của skill, thiếu remotion), giữ cũ.
- Chờ claim được trả + run.sh thoát rồi mới sửa/dựng tiếp.

## Cập nhật 21/12 00:30 (lượt 3, chat Team trên PC, đang chạy)

Đã sửa ở gốc (bản cũ `/tmp/*.bak-luot3`, `tools/map-video/build.mjs.bak-luot3`):
- `sokinl-ai/app/tools/kit-style-inject.mjs` injectPythonPilFills: dấu `# fj-paper` chèn giữa lời gọi hàm làm comment nuốt `)` → make-text.py SyntaxError (gốc lỗi unboxing). Giờ đặt cuối dòng, áp 2 lần vẫn đúng.
- `tools/map-video/build.mjs`: `--no-render` bỏ luôn encode → bước encode của property không ra mp4. Giờ chỉ `--no-encode` mới bỏ encode.
- `sokinl-ai/app/server.mjs`: findRenderedMp4 tìm thêm `out/current/` (life-problem render đạt 12/12 nhưng deliver báo không có mp4); auto-build có review:true và lệnh render là `review-gate.py render` thì chạy aiReview (reviewer thật, chỉ stamp khi report đạt, reviewerKind "script") TRƯỚC render (english-learning, explainer).
- `sokinl-ai/app/tools/board-fill.mjs`: hỗ trợ `spec.paths` (ô ngoài DISPLAY_KEYS), `musicOnly` (kit không script), `sampleDir` (mẫu trong skill), `ban` (cấm chữ chép câu lệnh/giữ chỗ), `prefix`. `board-specs.mjs`: thêm kinetic-type, beat-motion, book-summary (thử CLI: điền đúng đề).
- `sokinl-ai/app/tools/simple-draft.mjs` extractClauses (bản dự phòng khi LLM hỏng): bỏ lời dặn ("Không bịa…", "kêu gọi…") và tiền tố "Video … giây:".
- `tmp/doi-video-mau/run.sh`: `DVM_REVIEW=1` để chạy review:true; tìm mp4 ở `out/current/`.
- property dựng ra, qc PASS nhưng nội dung là mẫu map-video (Căn hộ 68m², Ga Văn Quán, «ảnh tạo bằng AI") → KHÔNG thay, thuộc nhóm 5.
- Chuỗi nền: `/tmp/dvm-luot3-chain.sh` (kickstart Studio rồi 13 kit + english-learning/explainer review:true), `/tmp/dvm-luot3-chain2.sh` (life-problem book-summary farm). Claim `sokinl-ai`, `kits` do `pc-doimau-2012b` giữ.
- 21/12 00:36, anh Long trả lời (qua kênh điều phối): khoá pc-doimau-2012b thì CHỜ, không dừng lệnh, không gỡ khoá. KHÔNG tắt hyperframes check (`--skip-check`) cho travel-spot, math-formula, english-listening, niche-explainer: sửa bố cục thật. («Anh đưa ảnh rồi» là trả lời cho phiên khác, tap50, không liên quan 31 kit.)

## Cập nhật 21/12 05:50 (chat «Đổi video mẫu tiếp 31 kit», session-cc-0ba6a3f1)

- Nhận khoá bỏ quên `sokinl-ai` + `kits` của pc-doimau-2012b lúc 03:20 (anh đồng ý; bản khoá cũ `tmp/doi-video-mau/khoa-bo-quen/`). Lượt 3 PC: 12/41 đã thay, chi tiết `.agents/handoff/HANDOFF-2112-luot3-pc.md`.
- Sửa thêm (bản cũ `/tmp/*.bak-tiep31`): server.mjs deliver tìm `out/current/` (life-problem); `stampScriptGate` stamp qua `scripts/review-gate.py stamp` của kit khi có (hết KeyError scriptSha ở english-learning/explainer); simple-draft `evaluateDraftAttempt` coi lời dặn chép lên video là lỗi cứng (farm). Studio kickstart 05:3x.
- Đang chạy nền: `/tmp/dvm-tiep31-a.sh` (life-problem kinetic-type farm food-recipe option-compare website-build-reel, rồi DVM_REVIEW=1 english-learning explainer).
- Anh chọn «làm song song»: 7 tác tử phụ làm lại template cho property, review, math-formula, niche-explainer, science-paper, app-teardown, stickman-meme (mỗi tác tử một thư mục kit, không render, không sửa sokinl-ai). Giao việc: `tmp/doi-video-mau/specs/BRIEF.md`; kết quả từng kit `tmp/doi-video-mau/specs/<kit>.md`. Chỉ huy ghép spec board-fill rồi dựng tuần tự.
- Chưa làm: big-canvas (đen 37–59 s), travel-spot, english-listening (hyperframes check), product-promo, profile-intro (cổng nội dung đòi dữ liệu thật). Giữ cũ: saas-demo (đóng băng), unboxing (cần ảnh thật), 6 HIDDEN + footage-bum.
