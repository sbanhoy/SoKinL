# Handoff 25/12/2026 tối (bản 4): Melissa, mã chữ 89 kiểu + chuyển cảnh

Bản này đủ để làm tiếp; bản 3 chỉ tra khi cần. W = `work/2026-12-24-chu-melissaorta`, K = `work/2026-12-18-bylucus-kit/remotion`, T = `assets/reusable/hieu-ung/premium/melissaorta`.

## Lời anh Long (nguyên văn, còn hiệu lực)
- «Mong kết quả cuối cùng em học được là sẽ học được hết nhé» (về 89 kiểu chữ) · «Anh thấy rất ưng vì làm rất giống» (về bộ gốc và nhái)
- «Anh định dùng các hiệu ứng này mỗi khi anh cần làm video từ video raw anh gửi lên chứ không phải giới hạn mỗi nhà đất. Thậm chí minmal hoặc sau này là các video đi du lịch, đi chơi của anh cũng dùng được»
- «Em lấy tầm 500 video view cao và mới để học anh nghĩ là đủ rồi» · «Đừng lo hạn mức, anh còn 1 lượt reset và đang được x2 hạn mức» (lượt reset đó đã dùng)
Anh chưa bảo commit hay push.

## Đã xong
- Đọc đủ 71/71 video nhóm A (`W/canh/doc2/<id>.json`, kiểm 0 lỗi): 138 mục mới, 129 tên ngoài 191 họ. Nhóm BC (40 video, `chia-BC.json`) chưa đọc.
- **Chữ:** 12 kiểu đã nhái nay có mã tiếng Việt → 20/89 (kèm bản phụ `side-whip-stair-swing`). Quét dấu 0 lỗi, đối chứng bắt 26-39/40. Engine mới: `dan` (dán bốn góc), `tuDo`, lối ra riêng, `khoi`, neon, tia sáng.
- **Chuyển cảnh:** 8 kiểu cho hai clip bất kỳ, `K/src/canh-melissa`, thư viện `T/canh/README.md`, 3 test xanh, đã soi dải khung.
- Mẫu ở `W/mau/`: `mau-8-kieu.v2.mp4`, `mau-them-12.v2.mp4`, `mau-canh-8.v1.mp4`. **Đã gửi anh qua Telegram 19:26**, hỏi số nào ưng, số nào bỏ; anh chưa trả lời.
- `anh-tinh.mjs`: sửa lỗi treo lúc đóng Chrome (chờ tối đa 5 giây rồi thoát), Chrome chết thì thoát mã 75, `kiem_nhom.py` tự thử lại.
- Bài học: `~/.claude/skills/learned/chuyen-canh-webgl-hai-clip.md`, `chia-viec-viet-ma-cho-nhieu-agent.md`.

## Đợt 1: 21 kiểu 5 điểm, 3 agent
Luật và lệnh: `W/ma-89/HUONG-DUNG.md`; bộ kiểm `W/ma-89/kiem_nhom.py`; kết quả `W/ma-89/{khoi-tram,dao-mau,vat-dong}.json`, mã `K/src/melissaorta/nhom/`.
Xong 21/21 (19 đủ, 2 một phần: `serif-staircase-with-nested-words` thiếu serif kiểu Times có dấu Việt, `scanline-tile-card` dạng bản đồ). Bộ kiểm chạy lại độc lập: 3 nhóm 0 lỗi. Tốn 1,0 triệu token. → **41/89**. Đã chép vào `T/ma/`, cách gọi `T/ma/NHOM.md`.
Em đã nhìn khung giữa của cả 28 cảnh. **Sửa cảnh thử trước khi gửi anh** (lỗi đặt chữ, không phải lỗi kiểu): `difference-pastel-keyword` và `difference-blend-over-scene` nằm vắt ranh tường sáng, kính tối nên khó đọc; `serif-staircase…` đè cà vạt; `serif-sandwich-lock` dòng nghiêng chìm trên bê tông; `difference-type-behind-head` đầu che chữ «o» của «khoan», đĩa số đè dấu «Bấm»; `four-voice-staircase` «cho» đè «để».
Chưa ai xem các kiểu này thành video chạy. Chỗ agent tự ghi là chưa chắc: `con_lech` trong từng json. Đề nghị cho tệp chung: gom vai chữ của ba nhóm vào `phong.ts`; `RaRieng` nhận thêm mảnh `m`; `ChuMo` nhận màu cho chữ đảo màu; tìm serif OFL kiểu Times có dấu Việt.

## Đợt 2: 48 kiểu còn lại (khoảng 2,3 triệu token; chạy sau 23:30 khi hạn mức mở, hoặc sớm hơn từng 3 nhóm)
Script: `W/ma-89/wf-ma.js`, args `{"nhom":[{"ten","kieu":[…],"ghi"}]}`; 6 agent, mỗi người 8 kiểu:
- `khoi-dau`: brick-block-spring, scene-pinned-weight-drop, thin-heavy-letter-pop-swing, three-clusters-around-head, giant-word-behind-small-front, backdrop-flip-lockup-behind-head, difference-on-chest-two-step-pop, metal-number-lockup
- `khoa-dong`: loose-to-tight-type-mix, number-with-raised-light-unit, light-lead-in-then-bold-lockup, in-place-font-swap, themed-three-font-stack, still-quote-anchor, one-word-running-caption, tight-two-line-caption
- `kien-truc`: wall-tracked-number-noun, floor-glossy-pyramid, island-face-slide, giant-3d-landmark, occluded-ground-word-with-followers, walk-through-planes, film-subtitle-on-wall, camera-pullback-stack
- `neon-ruot`: neon-bubble-sandwich, script-headline-behind-person, rgb-converge-script-wipe, quote-soft-wipe-halo, neon-world-pixel-return, caption-word-glow-fade, black-sheen-serif-lockup, image-fill-light-rays
- `dong-rieng`: rolling-word-slots, serif-italic-cascade-in-drop-out, italic-typewriter-caret, meaning-color-side-slide-tracked, numeral-with-drawn-arrow, wavy-whisper-tail, type-holds-through-cut-video-fill, search-bar-list
- `the-ket`: icon-line-draw-underline, column-glow-price-grid, product-page-parallax, brand-logo-caption, map-pin-glass-callout, gold-shard-logo-reveal, neon-logo-endcard, shard-assemble-logo

## Việc tiếp
1. Tự soi đợt 1: đặt dải khung cạnh `W/day/<mốc>/`, sửa; chép `K/src/melissaorta` sang `T/ma/`, thêm cột **mã** ở `T/README.md` và bảng ở `T/ma/README.md`. Render cuộn mẫu qua phiếu DSH (khuôn: `.agents/tasks/mau-melissaorta-render-2512c.md`), gửi anh bằng `bash tools/tg.sh file`.
2. Chạy đợt 2 rồi làm y như trên. Đích 89/89; kiểu không làm được thì nói rõ vì sao.
3. Đọc nốt BC (`W/canh/src/wf-doc2.js`, 5-6 video mỗi agent), gộp 129 tên mới vào bảng họ, soi khung gốc các ca phân vân.
4. Dựng tiếp hiệu ứng ngoài chữ. Ứng viên chỉ cần clip thô: crumpled-paper-sheet-carries-next-shot, crack-erosion-dissolve, film-frame-window-shots-slide-inside, three-live-clips-stacked-bands, speaker-shrinks-to-corner-inset, small-gauge-film-gate-with-dust, contour-glow-wave-expands-from-light, photo-row-expands-to-grid. Cần tách người: hue-cycle-masked-to-subject, clip-bubbles-inflate-and-pop-around-head, wires-link-photos-to-tags-behind-person.
5. Thử trên VPS (WebGL bằng CPU, font, 25 hình/giây) và trên clip người nói, đồ vật không phải nhà đất. Ghi `assets/INDEX.md`, `map/`.

## Luật cần nhớ
- Hạn mức 5 giờ mở lại 23:30; hẹn giờ cũ đã xoá, chat mới tự đặt lại nếu cần. Mỗi workflow dưới 10 agent. Tối nay đã tiêu khoảng 3,7 triệu token cho lượt đọc A, thêm 1,0 triệu cho đợt 1.
- Nền thử là khung và clip thô anh đưa (người thật, nhà khách): chỉ xem nội bộ, không vào git. Số trong mẫu («3,2 tỷ», «286 mét vuông», «cao 3 mét») là chữ thử, không phải số thật.
- Render, tải, đo hàng loạt: phiếu DSH. Trong minimal: luật của skill thắng.
- Khoá đã trả hết; chat mới tự giữ lại: `W/canh/doc2`, `T`, `K/src/melissaorta`, `K/src/canh-melissa`.
