# Handoff 21/12/2026 ~20:40: đổi video mẫu Studio, lượt h (chat session-cc-95e3e996, CTX WARN)

Đọc trước: file này → `HANDOFF-2112-tiep31-luot-g.md` (sửa gốc lượt g, tiêu chí soi) → `HANDOFF-2112-tiep31-kit.md` (luật anh chốt).

## Trạng thái: vẫn 21/41 đã thay (lượt h chưa chép kit nào)

## Đang chạy nền (chat lượt g đặt, KHÔNG đè)
`/tmp/dvm-tiep31-g.sh` (pid 85211): farm, food-recipe, english-listening xong; 20:34 đang dựng **property**, còn travel-spot, rồi `DVM_REVIEW=1 run.sh big-canvas`. Xong khi log `/tmp/doi-video-mau.log` có «tiep31-g: XONG». Kiểm `ps -p 85211`.

## Kết quả lượt h
- **food-recipe**: lần 1 tạch noBlackFrames (đen 18,90–19,07 s), lần 2 quickstart failed. Đã `trim.sh food-recipe 0 18.85` → **QC PASS**, `build/food-recipe/grid.jpg` soi đạt (ô meta đọc được, 3 bước · 23 phút · 4 người khớp chip, bước 1 «80ml cà phê · 80g đường», ảnh flan). CHƯA chép vì câu thoại sai sự thật «Bánh flan cà phê ba bước, làm ngay trong 25 giây» (mâu thuẫn 23 phút). Gốc: đề trong `tmp/doi-video-mau/chu-de-moi.tsv` ghi «Công thức 25 giây». **Đã sửa đề** (bản cũ `/tmp/tiep31-h/chu-de-moi.tsv.bak`) → cần dựng lại `run.sh food-recipe` khi lượt nền xong, rồi trim đen cuối như trên, soi, `finish.sh food-recipe` (CREDIT.tsv ảnh flan ở `tmp/doi-video-mau/data/food-recipe/` → sources.tsv).
- **farm**: tạch motionEnergy 2 lần (cảnh 0–4 s chỉ 1 nhịp). Gốc thật: dòng hook «Rang mộc theo ký» KHÔNG BAO GIỜ HIỆN. `sokinl-ai/kits/_shared/farm-scenes.js` nhánh MotionTiers gọi `T.enterText(kit, line…)`; `line` có con nên enterText chỉ bật khung dòng, các `.w.rv` (theme.css `.rv{visibility:hidden;opacity:0}`) vẫn ẩn. **Đã sửa** (bản cũ `/tmp/tiep31-h/farm-scenes.js.bak`): tween thẳng trên `rest` (các .w). Đã thử trong Chrome trên bản sao project `/tmp/tiep31-h/farm-proj`: chữ 0→1 lúc 0,6–1,2 s, ảnh `/tmp/tiep31-h/farm-fix-s.png`. Thêm `KIT_STYLE_FIXUPS.farm`: `.hook-line { color: var(--on-photo) }` trong `sokinl-ai/app/tools/framejam-bridge.mjs` (palette tối làm chữ xám). Test framejam-bridge 3/3. Cần **kickstart Studio** (nạp sửa) rồi `run.sh farm`, soi (tiêu chí lượt g + hook hiện, chữ trắng), `finish.sh farm`.
- **english-listening**: QC PASS (99,6 s) nhưng **KHÔNG chép**: nhãn kiểu explainer phủ lên bài nghe («CƠ CHẾ CỐT LÕI», «BẢN CHẤT THỰC TẾ», «ĐIỂM MẤU CHỐT 02», «ÁP DỤNG TRONG 24H», «LƯU LẠI ÁP DỤNG NGAY»; nguồn nghi `sokinl-ai/app/tools/viral-kits-engine.mjs`), tiêu đề cụt «BÀI LUYỆN NGHE 40 GIÂY:», đề latte quán cà phê nhưng dữ liệu ghi đè là «A Saturday market», ~50 s cuối đứng một màn «The answer is B» (video 99,6 s cho bài «40 giây»). text.txt còn câu chung «không mất tiền oan», «kiểm tra đúng thông số». Việc: tìm chỗ tiêm nhãn/câu chung cho kit english-listening, đổi đề trong chu-de-moi.tsv cho khớp dữ liệu chợ (hoặc ngược lại), xem vì sao cảnh cuối kéo dài.

## Khoá
`sokinl-ai` + `kits` do chat này giữ (session-cc-95e3e996), BÀN GIAO cho chat mới: `claim`; BỊ GIỮ bởi session-cc-95e3e996 thì `rm -r .agents/state/scopes/{sokinl-ai,kits}` rồi claim lại.

## Cuối việc (như lượt g)
BAO-CAO.md; dọn project nháp work/studio của lượt (slug trong log từ 18:52 và 19:54), `tmp/doi-video-mau/build`, `/tmp/tiep31-*`, `/tmp/dvm-tiep31-*.sh`, log; giữ 2 thư mục sao lưu; trả khoá; báo anh ≤ 12 dòng. Không commit/push.

## Cập nhật 21:35 (anh bảo chat này làm tiếp)
- 22/41: **property** đã `finish.sh` (theme-gate 48/48 PASS, v=1797860535).
- english-listening: đề trong chu-de-moi.tsv đổi sang bài chợ thứ bảy (khớp preset soạn sẵn; đề lạ rơi vào `craftViralSceneLinesFromPrompt` chung chung vì kit tắt LLM: lỗi gốc chưa sửa, ghi báo cáo).
- travel-spot: gốc lỗi là mốc neo template trong `data/timeline-config.json` làm cảnh đọc chồng (giọng s01 tới 4,56 s, s02 neo 3,25 s) → phụ đề xáo/chồng. Sửa `kits/kit-travel-spot/scripts/lib/schedule-voice-lines.mjs` (bản cũ `/tmp/tiep31-h/schedule-voice-lines.mjs.bak`): cắt cảnh trước giọng cảnh trước thì dời ra `nextBeat(prevOff+cutAfter)`, bỏ neo dòng. Thử bản sao `/tmp/tiep31-h/travel-proj`: 43,8 s, hyperframes check 0 lỗi 0 cảnh báo. CTA cứng ở 42 s trong `scenes/travel-scenes.js` giờ hiện trong cảnh cuối: soi khung.
- big-canvas: GIỮ CŨ. Bản đồ vẽ là sơ đồ mẫu «Cửa hàng online» trong khi lời về lạm phát; storyboard lặp 4 nhánh thành 10 cảnh, camera vào vùng trống → đen 38–60 s. Cần board-spec cho big-canvas (việc riêng).
- Studio kickstart 21:29. Đang chạy `/tmp/dvm-tiep31-h.sh` (pid 47293): chờ khoá render của chat khác (`claude-seek2mp4-thu`) trống 60 s rồi `run.sh travel-spot farm food-recipe english-listening`; dòng cuối «tiep31-h: XONG». food-recipe xong thì trim đen cuối.

## 22:40 chat session-cc-5c78eeda tiếp quản khoá `sokinl-ai` (chat này chạm hạn mức 5h lúc 22:11) để sửa mục `review` trong kits.mjs + board-specs; trả khoá khi xong. Không động farm/food-recipe/english-listening.

## Cập nhật 22/12 ~05:50 (CRIT, chuyển chat)
- 24/41: thêm farm, food-recipe (finish.sh, theme-gate PASS, Chrome :4317 phát đúng bản mới). Báo cáo: `tmp/doi-video-mau/BAO-CAO.md` mục «Lượt h».
- Việc còn: (1) travel-spot: build `tmp/doi-video-mau/build/travel-spot` qc PASS nhưng ảnh/eyebrow mẫu Ninh Bình → làm cho Studio dùng ảnh `anh/travel-spot` + eyebrow theo đề (board-spec), hoặc đổi đề sang Ninh Bình có nguồn; (2) english-listening: sửa tiêu đề đáp án preset market cho khớp ô B, dựng lại, chép; (3) big-canvas board-spec; (4) option-compare, life-problem, english-learning, explainer, product-promo, profile-intro như lượt f/g.
- Studio thật ở cổng 4317 (không phải 7000). HEAD /media/samples trả 404, GET 206: kiểm bằng GET/thẻ video.
- Dọn cuối việc chưa làm (project nháp work/studio từ 18:52, build, /tmp/tiep31-*, /tmp/dvm-tiep31-*.sh). Khoá vẫn do session-cc-95e3e996 giữ, bàn giao như trên.
