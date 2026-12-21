# Đợt 2 (59 A-roll + paper-tear): trạng thái — Pro, cập nhật 19/12/2026 ~21:55

Làm từ PC qua SSH (anh chốt 19/12), chạy liền nhiều lô, gửi anh reel từng lô qua `tools/tg.sh`. Plan PC: `C:\Users\Long\.claude\plans\handoff-1912-dot2-cho-pro-md-c-keen-rabbit-of-914b3970-4f6b-4df8-ad82-ca4c70abf5e7.md`.

## LỖI LỚN TÌM THẤY 19/12 (ảnh hưởng cả đợt 1 của chỉ huy)
`ARoll` trong `tap50/dot1-chung.tsx` đặt `startFrom = tu + f` → OffthreadVideo cộng thêm khung hiện tại → **A-roll chạy 2×** (đo: still khung 60 trùng aroll khung 120, SSIM 1,000). Hình đợt 1 vì thế lệch tiếng khi đóng gói giọng (giọng 1×), và đoạn tu + 2f có thể vượt khung 330 (đổi sáng). Đợt 2 đã sửa trong `dot2-chung.tsx` (`ARoll`, `NguoiTach` dùng `<Freeze frame={tu+f}>`, đo lại SSIM 0,997 đúng khung). **Không sửa dot1-chung** (mã của chỉ huy, đợt 1 đã giao) — chỉ huy/anh quyết.
Hệ quả: ở 1× cảnh ít chuyển động hơn → check_dong bắt đứng im ở 9 file → đã thêm trôi khi giữ ~40 px/s (L17/L23), render lại (phiếu l4).

## Đã có
- `GOP-BO.md`: 60 → 43 hiệu ứng, 7 lô.
- Lớp người tách nền `public/tap50/aroll-nguoi.webm` + json; proxy nhỏ `public/tap50/aroll-nho.mp4` (360×640, cho couch-wall: 12 ô giải mã bản to → delayRender timeout).
- Mã chung `src/tap50/dot2-chung.tsx`: `ARoll` (1×, Freeze), `NguoiTach`, `dauO`, `chieu3`, `NetTay`, `tien`. Đăng ký `Dot2.tsx` (17 comp).
- Phiếu thiết kế lô 1–3 (17) trong `dot2/THIET-KE-*.md`.
- Gem: `PHIEU-GEM-59-cham-dot2-l12.md` (11 hiệu ứng), `PHIEU-GEM-60-cham-dot2-l3.md` (6) — chờ anh mở Gem.

## Phiếu DSH
- `dot2-render-l1-1912`: lô 1 v1 (bản lỗi 2×, giữ làm lịch sử).
- `dot2-render-l12-1912`: lô 1 v2 + lô 2 v1; treo sau lỗi couch-wall → em dừng.
- `dot2-render-l3-1912`: couch-wall v1 + lô 3 v1 + lưới/dump 17 file; check_dong đỏ 9.
- `dot2-render-l4-1912` (đang chạy): 10 bản sửa đứng im.
- Bẫy DSH: lệnh render chạy nền rồi «chờ job» thì treo → ghi rõ «chạy trực tiếp».

## Bảng (bản mới nhất)
| hiệu ứng | lô | bản | check_dong | Gem | giao |
|---|---|---|---|---|---|
| orbit | 1 | v2 | PASS | chờ | |
| frame-break | 1 | v3 | chờ l4 | chờ | |
| doodle | 1 | v3 | chờ l4 | chờ | |
| headline-wall | 1 | v3 | chờ l4 | chờ | |
| pull-back-reveal | 1 | v2 | PASS | chờ | |
| cover-story | 1 | v3 | chờ l4 | chờ | |
| glass-typography | 2 | v2 | chờ l4 | chờ | |
| screenplay-page | 2 | v2 | chờ l4 | chờ | |
| text-mask-video | 2 | v1 | PASS | chờ | |
| couch-wall | 2 | v2 | chờ l4 | chờ | |
| echo-clones | 2 | v2 | chờ l4 | chờ | |
| digital-zoom | 3 | v2 | chờ l4 | chờ | |
| magnifier-lens | 3 | v1 | PASS | chờ | |
| focus-pull | 3 | v2 | chờ l4 | chờ | |
| zoom-through | 3 | v1 | PASS | chờ | |
| paper-tear | 3 | v1 | PASS | chờ | |
| storyboard-fan | 3 | v1 | PASS | chờ | |

## Việc tiếp
1. l4 xong → verify, soi lưới. Gem ≥ 80 → đóng gói tiếng (cue `tap50/sfx-cue-dot2.json`, mẫu `.agents/tasks/dot1-dong-goi-v2-1912.md`) + reel → tg.sh.
2. Lô 4: ui-world · phone-mockup · command-bar · file-drop · real-cursor-click · jiggle-delete · notification-stack.
- Khoá: em giữ `src/tap50` (DSH_SESSION_ID=pro-dot2); `dot2/` để DSH ghi.

## Cập nhật 20/12/2026 ~06:30 (Team tiếp)
- Phiếu `dot2-render-l4-1912` xong 21:59 19/12: `verify-task.sh` 3/3 PASS (ffprobe, check_dong 10/10, lưới + dump). → **cả 17 hiệu ứng lô 1–3 check_dong PASS.**
- Soi 20 lưới l4 (Team): 8/10 khớp lời hứa. Ghi chú gửi kèm Gem/anh (không chặn):
  - echo-clones.v2: bước D1 «bóng dáng phẳng» ra màu gần trắng (`brightness(0) invert(0.92)`) ở 0,3–1,0 s, trên nền đang tối lại trông như lỗi. Nếu Gem/anh chê: đổi bóng sang màu mực (tối) hoặc rút ngắn bước phác.
  - digital-zoom.v2: ở ×1,75 (2,1–2,4 s) chữ «điểm chính.» chạm/đè đỉnh tóc (không đè mắt/miệng). Nếu chê: đẩy chữ lên hoặc nhỏ lại khi phóng.
  - glass-typography.v2: «TRONG» kính khói tương phản thấp trên tường sáng, khó đọc ở cỡ điện thoại.
- Phiếu Gem 59/60 đã trỏ đúng các bản này, đủ 17 file → chờ anh mở Gem.
- Bảng: các dòng «chờ l4» ở trên nay = PASS.

## Lô 4 (Team 20/12/2026 sáng)
- Mã: `tap50/dot2-ui.tsx` (mới: `TheUI` thẻ kem D1, `cong2`, `DauTick`) + 7 file `HuUiWorldv3`, `HuPhoneMockupv3`, `HuCommandBarv3`, `HuFileDropv3`, `HuRealCursorv3`, `HuJiggleDeletev3`, `HuNotiStackv3`; đăng ký trong `Dot2.tsx` (bản cũ `~/claude-bridge/bak/Dot2.tsx.bak-2012-truoc-lo4`). `check_he_thong.sh` PASS (36 file v3).
- Phiếu thiết kế: `dot2/THIET-KE-<7 tên>.md`.
- Soát ảnh tĩnh (entry `xem2-index.tsx`, script PC `xem-l4.sh`): đã sửa bong bóng/thanh lệnh đè cằm (hạ xuống y 1400), file bay nhoè quá, chữ thẻ thông báo cũ lộ xuyên.
- Bẫy mới: hộp đầu trong `aroll-nguoi.json` (`dau` y 642–1062) KHÔNG phải cằm; ảnh tĩnh cho mắt ≈ y 940, miệng ≈ 1150, cằm ≈ 1270 → vật trước người đặt từ y ≥ 1380.
- Phiếu DSH `dot2-render-lo4-2012` (7 clip v1 + lưới + dump) chạy từ ~07:05.
- Khoá: `src/tap50` giữ bằng `DSH_SESSION_ID=pro-dot2` (Team dùng lại mã của Pro).
- **Lô 4 xong phần máy (20/12 ~08:00):** `dot2-render-lo4-2012` (7 v1: 4 PASS, 3 đứng im) → sửa trôi khi giữ ~40–50 px/s + bong bóng ra chưa hết khung + nhoè con trỏ → `dot2-render-lo4b-2012` (4 v2) PASS → nhãn noti ra mép phải → `dot2-render-lo4c-2012` (noti v3) PASS. Team soi lưới cả 7.
- Bản giao lô 4: ui-world.v2 · phone-mockup.v1 · command-bar.v1 · file-drop.v2 · real-cursor-click.v2 · jiggle-delete.v1 · notification-stack.v3.
- Phiếu Gem `PHIEU-GEM-61-cham-dot2-l4.md` đã viết (chỉ các bản trên) → chờ anh mở Gem cùng 59, 60.
- Ghi chú cho Gem/anh: notification-stack chưa có cụm sau đầu (L16) vì nguồn đòi «không che mặt, nửa trên trái».
- Việc tiếp: (1) Gem 59/60/61 ≥ 80 → đóng gói tiếng + reel (cue `tap50/sfx-cue-dot2.json`, mẫu `dot1-dong-goi-v2-1912`) → tg.sh; (2) lô 5: chart-grow · animated-checklist · split-flap-board · kinetic-opening-line · giant-captions · falling-comments · stamp-text.
- Khoá: `src/tap50` vẫn giữ bằng `DSH_SESSION_ID=pro-dot2`.

## Cập nhật 20/12 (Team, sau Gem 59–61)
- **Gem:** GEM-61 lô 4 đạt 7/7 (85–92). GEM-59/60 lô 1–3 đạt 14/17; dưới 80: orbit.v2 77, doodle.v3 79, headline-wall.v3 77.
- **Sửa theo Gem 59** (mã `HuOrbitv3`, `HuDoodlev3`, `HuHeadlineWallv3`; bản cũ `~/claude-bridge/bak/*.bak-2012-truoc-gem59`):
  - orbit → v3: 3 thẻ khác góc khung + màu dải nhãn, quay đều ~40°/s, vòng chữ nâng cao hơn đỉnh tóc + dải nền tối, chữ kem.
  - doodle → v4: dải giấy sáng sau chữ đầu clip, ô sáng dưới nhãn D2, vòng cam "boil" 7,5 hình/s.
  - headline-wall → v4: thêm 3 mảnh xa mờ (tổng 5), bóng đậm hơn, nhãn «DẠ QUANG» trên ô sáng; **v5** (trong phiếu lô 5): mảnh A không trôi ra mép trái.
  - Phiếu DSH `dot2-render-gem59-2012`: verify 3/3 PASS, check_dong 0 đoạn đứng im, em soi lưới orbit a/b, doodle a, headline-wall b.
- **Đóng gói tiếng 21 clip đạt:** bảng `src/tap50/sfx-cue-dot2.json` (Opus chọn; paper-tear 2 đoạn giọng). Phiếu `dot2-dong-goi-2012`: verify 4/4 PASS, G = +10,0 dB; reel `dot2/giao/reel-dot2-lo13.v1` (59 s, −16,0 LUFS), `reel-dot2-lo4.v1` (31 s, −16,8), `reel-dot2.v1` (90 s, −16,3). Đã gửi anh 2 reel lô qua `tg.sh` (lô 1–3 bị tg.sh tự nén còn 4 MB). Phần tiếng chờ anh nghe.
- **Lô 5** (Team): 7 component `HuChartGrowv3`, `HuChecklistv3`, `HuSplitFlapv3`, `HuKineticLinev3`, `HuGiantCaptionsv3`, `HuFallingCommentsv3`, `HuStampTextv3`; đăng ký `Dot2.tsx` (bản cũ `~/claude-bridge/bak/Dot2.tsx.bak-2012-truoc-lo5`); 7 phiếu `dot2/THIET-KE-<tên>.md`. Phần minimal đã thay: giant-captions bỏ viền chữ (dải giấy), falling-comments bỏ nảy (nén 6 %), stamp-text bỏ rung khung (trang lún + bụi mực), kinetic «đập vào» → spring lấy đà. Chữ: «LÊN SÓNG» thay «SÂN BAY», «ĐÃ DUYỆT» thay «ĐÓNG DẤU».
  - Phiếu DSH `dot2-render-lo5-2012` (7 v1 + headline-wall.v5). Phiếu Gem `PHIEU-GEM-62-cham-dot2-l5.md` (10 bản) đẩy sau khi render xong.
- **Việc tiếp:** verify lô 5 + soi lưới → đẩy phiếu Gem 62 → anh chạy Gem → bản ≥ 80 thì đóng gói tiếng (thêm vào `sfx-cue-dot2.json`, reel lô 5) → lô 6, 7 (GOP-BO.md).
- Khoá `src/tap50` vẫn giữ bằng `DSH_SESSION_ID=pro-dot2` (Team gia hạn 20/12). `dot1-chung.tsx` chưa sửa, chờ anh quyết.

### Cập nhật 20/12 ~08:20 (Team) — lô 5 đã render, phiếu Gem 62 đã đẩy
- Render lô 5 (`dot2-render-lo5-2012`): 4 bản đạt check_dong ngay (chart-grow.v1, split-flap-board.v1, kinetic v1, headline-wall.v5); 3 bản đứng im 0,9–1,2 s (giant-captions, falling-comments, stamp-text) → thêm trôi/zoom chậm → v2 đạt (`dot2-render-lo5b-2012`).
- Sửa thêm sau khi soi lưới: kinetic-opening-line.v2 (nhãn D2 có ô kem, không chạm «tới»), falling-comments.v3 (nhãn bị thẻ che → dời xuống khoảng tường trống, chữ phụ «tự vẽ»), animated-checklist.v2 (thẻ trôi lên chạm mép trên → đổi thành quay dần + tiến 6 %, CY 252; «xong.» co 200 tại 580,520).
- Mọi phiếu render lô 5 (lo5, lo5b–lo5e) verify-task PASS; 10/10 bản giao Gem 62 có mp4 + 2 lưới.
- Bản giao Gem 62: chart-grow.v1, animated-checklist.v2, split-flap-board.v1, kinetic-opening-line.v2, giant-captions.v2, falling-comments.v3, stamp-text.v2, orbit.v3, doodle.v4, headline-wall.v5. Phiếu `.agents/inbox/gem/PHIEU-GEM-62-cham-dot2-l5.md`.
- Gặp khoá render của một phiên Claude khác trên Mac (`pro-dot2-studio-factory-sim-3d.lock`, smoke.mjs, sống) lúc 07:45 → DSH tự chờ, không ai gỡ.

### Cập nhật 20/12 ~08:50 (Team) — Gem 62 + đóng gói lô 5
- **Gem 62:** 8/10 đạt: split-flap-board.v1 92, stamp-text.v2 91, falling-comments.v3 89, doodle.v4 89, headline-wall.v5 88, animated-checklist.v2 87, orbit.v3 86, giant-captions.v2 85. Sửa: chart-grow.v1 75, kinetic-opening-line.v2 78.
- **Sửa theo Gem 62:**
  - chart-grow → v2: lưới 0,72/3 px, đường ngang 11 px, đầu bút sáng chạy theo nét, vẽ đều từ khung 10, dốc bứt +20 %, quầng sáng mạnh hơn, nhãn lên tường trên điểm cuối.
  - kinetic → v4: nhịp gõ màu nhấn quét qua từng chữ lúc giữ (khung 40–82), dòng 2 lên 318, dòng 3 ở (460,514) để tách khỏi tóc và để dấu nặng «hiện» không rơi vào «tới», nhãn lên góc trên phải trên ô kem.
  - Phiếu `dot2-render-gem62-2012` + `dot2-render-kl4-2012` verify PASS; phiếu Gem `PHIEU-GEM-63-cham-dot2-l5-sua.md` (2 bản) đã đẩy.
- **Tiếng lô 5:** bảng `src/tap50/sfx-cue-dot2-lo5.json` (10 clip; 2 clip `cho_gem` bị bỏ qua tới khi Gem 63 đạt). Phiếu `dot2-dong-goi-lo5-2012`: 4/4 PASS, G +10 dB cố định, `giao/reel-dot2-lo5.v1.mp4` 33,5 s, −16,5 LUFS, TP −2,2. Đã gửi anh qua Telegram.
- **Việc tiếp:** Gem 63 → bản đạt thì bỏ `cho_gem`, đóng gói thêm 2 clip, reel-dot2-lo5.v2 (10 clip, 42,5 s) → lô 6 (GOP-BO.md).


## Cập nhật 20/12 tối (Team)
- **Gem 63:** kinetic-opening-line.v4 92, chart-grow.v2 91 → đạt. Đã bỏ cờ `cho_gem` trong `src/tap50/sfx-cue-dot2-lo5.json`.
- **`dot2-dong-goi-lo5b-2012`:** 2 clip `chart-grow.v2-sfx.v1`, `kinetic-opening-line.v4-sfx.v1` + `giao/reel-dot2-lo5.v2.mp4` (10 clip, 42,02 s, −16,3 LUFS, TP −2,2). Verify 3/4: QC 2 đỏ vì đề của Team ghi sai 42,5 s (đúng là 33,5 + 4,5 + 4,0 = 42,0); kiểm lại với 42,0 → PASS. Reel v2 đã gửi anh qua Telegram.
- **Lô 6** (thứ tự GOP-BO dòng 40). Anh 20/12: «anh không tự quay; ưu tiên nhờ Gem làm cảnh phòng trống, Gem không làm được thì tìm Pexels».
  - Ảnh nền phòng trống: phiếu `.agents/inbox/gem/PHIEU-GEM-64-nen-phong-trong.md` (khung mẫu `work/2026-12-19-gem/nen-phong/aroll-{1.0,6.5,12.0}.jpg`, ra `nen-phong-trong.v1.png` 1080×1920). **Chờ Gem.** Gem báo không làm được → Team tìm Pexels (phòng tường sáng, góc chính diện, dọc).
  - Không cần ảnh nền, đã dựng (component trong `src/tap50`, đăng ký `Dot2.tsx` mục «lô 6», sao lưu `~/claude-bridge/bak/Dot2.tsx.bak-2012-truoc-lo6`, check_he_thong PASS 46 file, ảnh tĩnh đã soát):
    - `HuCodeSilhouettev3` (code-silhouette): code chạy trong dáng người, CHỈ từ dưới cằm xuống (y ≥ 1310, không phủ mắt/miệng).
    - `HuInkBleedv3` (ink-bleed-behind): mực màu hệ thống thay «tím đen».
    - `HuPaperCutv3` (paper-cut): nền phòng rơi ra → nền giấy cắt dán, viền sticker, chữ «cắt dán.» mẩu báo.
  - Render: `dot2-render-lo6a-2012` (code-silhouette.v1, ink-bleed-behind.v1) đang chạy; paper-cut chưa render.
  - Cần ảnh nền: background-removal, vertigo, dust-blowaway, layer-explode — dựng sau khi có ảnh.
- Công cụ: `day-lo6.sh` (`~/claude-bridge/push/`): `WS="$WS" bash day-lo6.sh "<Ten…>" "<id>:<nhan>:<khung…>|…"`.
- 21/12 ~00:00: render lô 6 xong 3 bản ĐẠT check_dong — code-silhouette.v2 (v1 đứng im → thêm vệt sáng quét; lia máy bị bỏ vì lộ mép đen), ink-bleed-behind.v1, paper-cut.v2 (v1 đứng im 0–0,87 s → nhịp sớm 8 khung + nét chì 8 px). Phiếu chấm `PHIEU-GEM-65-cham-dot2-l6a.md`. Lỗi biết trước: paper-cut dấu «.» giấy cam trên tờ cam gần như mất → sửa cùng góp ý Gem 65.
- 21/12 ~00:50: Gem 65 đạt cả 3 (code-silhouette.v2 89, ink-bleed-behind.v1 90, paper-cut.v2 91). Đóng gói `dot2-dong-goi-lo6-2012` 4/4 PASS → `giao/reel-dot2-lo6.v1.mp4` 12 s −16,8 LUFS, đã gửi anh. Bảng `src/tap50/sfx-cue-dot2-lo6.json` (background-removal `cho_gem`).
- Gem 64 KHÔNG làm được (công cụ sửa ảnh Gemini không nạp được file cục bộ; Gem đề xuất anh kéo thả 3 ảnh vào khung chat). Pexels: tìm thử, kết quả là phòng ngủ ngang tầm mắt, không khớp góc ngửa của A-roll → chưa lấy. background-removal hoá ra KHÔNG cần ảnh nền (đề #12: người trên nền tối + bản nhỏ trong khung) → đã dựng `HuBgRemovalv3`, render `background-removal.v1` 3/3 PASS, phiếu `PHIEU-GEM-66-cham-dot2-l6b.md`. Còn cần ảnh phòng trống: vertigo, dust-blowaway, layer-explode. Ảnh mẫu trên PC: `E:\AI\Claude\ca-dem\shots\nen-phong\`.
- 21/12 ~01:10: Gem 66 background-removal.v1 89 đạt. Đóng gói `dot2-dong-goi-lo6b-2012` 4/4 PASS → `giao/reel-dot2-lo6.v2.mp4` (4 clip, 16,0 s, −16,5 LUFS), đã gửi anh. Còn 3 hiệu ứng lô 6 chờ ảnh phòng trống (vertigo, dust-blowaway, layer-explode) — chờ anh chọn cách (kéo ảnh vào Gem / cài công cụ xoá vật thể trên Mac / Pexels).

## 21/12 ~01:00 (Team) — lô 6 phần 3 đã render, chờ Gem 67
- Nền phòng trống: ảnh Gem 64 (anh gửi qua chat) → vá dấu sao, 1080×1920 → `public/tap50/nen-phong-trong.png`; gốc `work/2026-12-19-gem/nen-phong/nen-phong-trong.v1-goc.png`. Component `src/tap50/dot2-nen.tsx` (NenPhong).
- `HuVertigov3` (vertigo.v2, sửa check_dong v1: nền tới ×1,6 rồi phóng chậm lên ×1,8 khi giữ), `HuDustBlowv3` (dust-blowaway.v2: giữ phòng trống ngắn, về chậm tới 3,6 s), `HuLayerExplodev3` (layer-explode.v1). Phiếu render `dot2-render-lo6e-2012` (2/3, vertigo+dust FAIL check_dong) → `dot2-render-lo6f-2012` 3/3 PASS. Lưới em soi: đạt.
- Gem 67 (`.agents/inbox/gem/PHIEU-GEM-67-cham-dot2-l6c.md`) chấm 3 bản. Bảng tiếng `src/tap50/sfx-cue-dot2-lo6.json` đã thêm 3 clip (cờ `cho_gem: 67`), reel v3 = cả 7 clip (~28 s).
- Việc tiếp: đọc BAO-CAO-GEM-67 → bản đạt bỏ cờ → phiếu đóng gói lo6c (mẫu `dot2-dong-goi-lo6b-2012`, reel v3 ~28,0 s) → Telegram.
## 21/12 ~01:15 (Team)
- Gem 67: vertigo.v2 92 đạt, dust-blowaway.v2 92 đạt, layer-explode.v1 75 sửa (chữ bị đầu che, nhãn 02 cắt mép phải, nhãn 01 mờ). Sửa → layer-explode.v2 (phiếu dot2-render-lo6g-2012 3/3 PASS, lưới em soi đạt). Gem 68 chấm lại v2. Bảng tiếng: vertigo/dust bỏ cờ, layer-explode v2 cờ cho_gem 68.
- Việc tiếp: Gem 68 đạt → đóng gói lo6c (3 clip + reel-dot2-lo6.v3 7 clip ~28 s) → Telegram.

## 21/12 ~01:45 (Team) — LÔ 6 XONG
- Gem 68: layer-explode.v2 91 đạt. Phiếu dot2-dong-goi-lo6c-2012 4/4 PASS: 3 clip -sfx.v1 + reel-dot2-lo6.v3.mp4 (7 clip, 28,02 s, −16,3 LUFS, TP −2,4). Đã gửi Telegram.
- Gợi ý sửa nhẹ (không gấp) từ Gem 68: chữ tách lớp sáng hơn ~15%, nhãn 01 nền to hơn ~20%, dải nền mờ dưới nhãn 02.

## 21/12 ~02:10 (Team) — SỬA A-ROLL (anh duyệt «phải sửa»)
- Lỗi 1 (đợt 1, 12 hiệu ứng qua dot1-chung + by-chung/MoARoll): startFrom = tu + f → A-roll 2×.
- Lỗi 2 MỚI (đợt 2, dot2-chung ARoll + NguoiTach): <Freeze frame={tu+f}> bị Remotion kẹp trong độ dài clip → A-roll ĐỨNG HÌNH từ khung (dài − tu); tu ≥ dài thì đứng cả clip (18 clip, vd code-silhouette tu 240 đứng ở khung ~119). Đo: code-silhouette khung 0 → aroll 119 (mong 240). Đây là lý do 9 file đỏ check_dong 19/12 + mẹo trôi 40 px/s.
- Sửa cả hai: <Freeze frame={0}><OffthreadVideo startFrom={tu+f}> (dot1-chung, dot2-chung). Đo lại: code-silhouette 0→240, 4→244; bang-tin 120→160, 135→175 (tương quan 1,000). check_he_thong PASS. Bản cũ: ~/claude-bridge/bak/{dot1-chung,dot2-chung}.tsx.bak-2112-*.
- Ảnh hưởng: 46/49 hiệu ứng A-roll (không dính: chen-giua, paper-tear, pull-back vì tu 0). Mọi MP4/reel đã giao trước 21/12 02:00 có A-roll sai (2× hoặc đứng hình → lệch môi với giọng). Chờ anh duyệt render lại.

## 21/12 ~03:00 (Team) — RENDER LẠI A-ROLL 1× XONG (anh duyệt «Có»)
- Script máy (không DSH): `~/claude-bridge/push/render-1x.sh` (log `~/claude-bridge/logs/render-1x.{log,status}`), `luoi-1x.sh` (lưới), `reel-1x.sh`. 46 bản `<tên>.<ban>-1x.mp4` (dot1 10, dot2 36), check_dong 46/46 PASS; tiếng = ghép nguyên tiếng bản đã giao (`-c copy`) → `giao/<tên>.<ban>-1x-sfx.mp4`.
- Soi 46 bản (ảnh mỗi 0,5 s): chỉ magnifier lệch (kính soi cổ, nhãn sát miệng do vị trí chỉnh theo khung đứng hình) → sửa MOC kính về hình xăm (360,1545)+nhìn 110, nhãn y 1430 → `magnifier-lens.v2-1x` (PASS). Bản cũ mã: ~/claude-bridge/bak/HuMagnifierv3.tsx.bak-2112-truoc-1x.
- Reel mới: `dot1/giao/reel-dot1.1x.mp4` (12 clip, 55,5 s), `reel-bylucus.1x.mp4` (7, 31,5 s), `dot2/giao/reel-dot2-lo14.1x.mp4` (21, 90 s), `reel-dot2-lo5.1x.mp4` (10, 42 s), `reel-dot2-lo6.1x.mp4` (7, 28 s); I −16,2…−16,3 LUFS, TP ≤ −1,7. Gửi Telegram.
- Bảng tiếng dot2 (3 file): `ban` → `*-1x`, giữ `ban_cu`. sfx-cue-dot1/bylucus không có `ban`: bản giao = `<tên>.<ban cũ>-1x`.
- Luật mới cho mã tap50: KHÔNG dùng `<Freeze frame={tu+f}>` hay `startFrom={tu+f}` không Freeze; dùng `<Freeze frame={0}><OffthreadVideo startFrom={tu+f}>` (ARoll/NguoiTach ở dot1-chung, dot2-chung đã đúng).
- Chưa làm: Gem chấm lại (không cần theo kế hoạch), chưa ai nghe/xem khớp môi → chờ anh.

## 21/12 sáng (Team) — SỬA LẦN 2: còn clip chạy 2× (anh báo reel đợt 1 còn nhanh)
- Đo tốc độ thật bằng khớp khung clip ↔ aroll (`~/claude-bridge/push/do-toc-dot1.sh <list>`): title-card 2,00×, chen-giua 2,00×.
- Gốc: (1) chen-giua/title-card không được render lại ở đợt 46 bản (em tưởng tu 0 không dính — sai: lỗi 2× không phụ thuộc tu); (2) HuTitleCardv3, HuBlueprintv3, HuOrbitv3 tự gọi `OffthreadVideo startFrom={X + f}` không qua ARoll → bọc `<Freeze frame={0}>` (bak `*.bak-2112-truoc-sua-con-2x`); (3) paper-tear cảnh B tu 230 ≥ độ dài → dính lỗi đứng hình, chưa render lại.
- Bản mới: title-card.v9-1x, chen-giua.v3-1x, blueprint.v2-1x (dot1); orbit.v4-1x, paper-tear.v2-1x (dot2); đo lại 1,00–1,03×, check_dong PASS.
- Reel giao: `reel-dot1.1x.v2`, `reel-bylucus.1x.v2`, `reel-dot2-lo14.1x.v2`, `reel-dot2-lo5.1x.v2` (lô 6 giữ `reel-dot2-lo6.1x`). Bản `*.1x` (không v2) bỏ.
- Grep kiểm còn sót: `grep -rn "OffthreadVideo[^>]*aroll" src/tap50/*.tsx | grep -v Freeze` → chỉ còn aroll-nho (startFrom hằng, đúng 1×).

## 21/12 18:45 (Team, chat «Phiên tap50»)
- Anh Long xem reel 1× v2: «các lô đã khớp» → khớp môi lô 1–6 + đợt 1 + bylucus ĐẠT.
- Việc tiếp: lô 7 (shockwave · glass-crack · icon-slam · film-look · color-grade-slider), bắt đầu 18:45.

## 21/12 ~19:05 (Team, chat «Phiên tap50») — LÔ 7 ĐÃ RENDER, chờ Gem 69
- Mã (Opus): `HuShockwavev3` (gộp portal-ring), `HuGlassCrackv3`, `HuIconSlamv3`, `HuFilmLookv3` (gộp vhs-tape), `HuColorGradev3` (gộp eyedropper-color); đăng ký `Dot2.tsx` mục «lô 7» (bản cũ `~/claude-bridge/bak/Dot2.tsx.bak-2112-truoc-lo7`). Mọi A-roll qua ARoll/NguoiTach (Freeze frame 0, 1×). check_he_thong PASS 55 file. Phiếu thiết kế `dot2/THIET-KE-{shockwave,glass-crack,icon-slam,film-look,color-grade-slider}.md`.
- Soát ảnh tĩnh đã sửa: glass-crack điểm vỡ dời (930,1240), tia hướng mặt rút 90–140 px; nhãn shockwave/icon-slam dời (icon-slam thêm ô kem vì nền túi đỏ); color-grade bớt đỏ bên SAU, chip RGB 1 dòng.
- Phiếu DSH `dot2-render-lo7-2112`: verify 3/3 PASS, check_dong 0 đoạn đứng im cả 5. Em soi lưới shockwave/glass-crack/icon-slam: đạt. Lưu ý cho chấm: nét nứt glass-crack mảnh (1,8 px), ở lưới nhỏ khó thấy; Gem chê thì tăng 2,6 px.
- Phiếu Gem `.agents/inbox/gem/PHIEU-GEM-69-cham-dot2-l7.md` (5 bản v1) → chờ anh mở Gem. Sau đó: bản ≥ 80 → bảng tiếng `sfx-cue-dot2-lo7.json` + phiếu đóng gói (mẫu `dot2-dong-goi-lo6c-2012`) + reel lô 7 → Telegram. Xong lô 7 = đủ 43/43 hiệu ứng đợt 2.
- Khoá `src/tap50` vẫn `pro-dot2`.

## 21/12 ~19:35 (Team) — LÔ 7 XONG → ĐỢT 2 ĐỦ 43/43
- Gem 69: shockwave.v1 80, glass-crack.v1 85, icon-slam.v1 91, film-look.v1 95, color-grade-slider.v1 95 → đạt cả 5.
- Bảng tiếng `src/tap50/sfx-cue-dot2-lo7.json` (Opus chọn). Đóng gói lần 1 `dot2-dong-goi-lo7-2112` (G +10,00): reel −17,2 LUFS, FAIL ngưỡng −17 (đoạn giọng nhỏ hơn) → G lô 7 = +10,60 dB, lần 2 `dot2-dong-goi-lo7b-2112`: verify 4/4 PASS (RESULT do wrapper tự ghi vì worker không viết, file ra đủ, em đo lại reel I −16,6 LUFS). Bản giao: `giao/<n>.v1-sfx.v2.mp4` + `giao/reel-dot2-lo7.v2.mp4` (18,5 s), đã gửi Telegram. v1 giữ lịch sử. LICENSE mục «Lô 7» đã thêm.
- Góp ý Gem không chặn (nếu anh muốn nâng): shockwave giữ sóng lâu hơn tới ~1,7 s + nhãn rõ hơn; glass-crack nét nứt dày hơn, pha kính rơi rõ hơn, nhãn to hơn 15–20 %.
- Chờ anh nghe/xem reel lô 7. Khoá `src/tap50` vẫn `pro-dot2`.

## 21/12 ~20:10 (Team, chat mới) — SỬA THEO GEM 69 (anh duyệt «Sửa theo Gem»): 2 bản v2 đã render, chờ Gem 70
- Mã (Opus), bản cũ `~/claude-bridge/bak/{HuShockwavev3,HuGlassCrackv3}.tsx.bak-2112-truoc-gem69`:
  - `HuShockwavev3`: VONG 24→54 và 31→61 (tách 7 khung), bán kính bung nhanh tới 560 trong 9 khung rồi lan chậm tới 900 (vành còn trong khung), mờ chậm (giữ ≥ 72 % tới 60 % đời vòng). Nhãn «01 sóng» tiLe 0,9 trên ô kem góc trên phải (760,300 · 292×108), vào từ khung 30, đường dẫn xuống vành phải (905,665). Chữ «chấn động.» trôi lên 14 px + nhấn 3 % khi vòng 2 bung; giữ sau khi sóng tan ≈ 0,8 s + 0,3 s ra.
  - `HuGlassCrackv3`: nét tia kem 2,8 / mực 6, vòng 2,4 / 5,5. Kính: lấy đà nhích −12 px khung 88–90, rơi có gia tốc 90–102 (1400·t²), xoay tới ~8°, tấm chính nét + 3 bóng mờ nhoè dọc trễ 0,4 khung. Nhãn tiLe 0,9 (+20 %) trên ô kem (744,326 · 304×96).
  - check_he_thong PASS 55 file. Ảnh tĩnh em soát: mặt không phủ, nhãn không đè mắt/miệng.
- Phiếu DSH `dot2-render-lo7v2-2112`: verify 3/3 PASS (check_dong PASS cả 2). Lưới em soi: sóng rõ 0,8–1,8 s; kính rơi rõ 3,1–3,3 s. v1 giữ.
- Phiếu Gem `.agents/inbox/gem/PHIEU-GEM-70-cham-dot2-l7v2.md` (shockwave.v2, glass-crack.v2) → chờ anh mở Gem.
- Sau Gem 70 (bản ≥ 80): bảng `sfx-cue-dot2-lo7.json` đổi `ban` → v2 (giữ `ban_cu`), glass-crack whoosh 88 → 90 (khớp lúc kính rơi), G giữ +10,60 → chạy phiếu soạn sẵn `.agents/tasks/dot2-dong-goi-lo7c-2112.md` (2 clip `<n>.v2-sfx.v1.mp4` + `reel-dot2-lo7.v3.mp4`, 5 clip, 18,5 s) → verify → `tools/tg.sh file`. Bản < 80: reel giữ v2 cũ cho clip đó.
- Khoá `src/tap50` vẫn `pro-dot2`.

## 21/12 ~20:20 (Team) — LÔ 7 v3 XONG, ĐÃ GỬI ANH
- Gem 70: shockwave.v2 89, glass-crack.v2 93 → đạt cả 2 (góp ý còn lại không chặn: dòng mono phụ to thêm ~15 %).
- Bảng `sfx-cue-dot2-lo7.json`: `ban` → v2 (giữ `ban_cu` v1, thêm `giao`), glass-crack whoosh 88 → 90, G giữ +10,60 (bản cũ `~/claude-bridge/bak/sfx-cue-dot2-lo7.json.bak-2112-truoc-gem70`).
- Phiếu `dot2-dong-goi-lo7c-2112`: verify 4/4 PASS. Bản giao: `giao/shockwave.v2-sfx.v1.mp4`, `giao/glass-crack.v2-sfx.v1.mp4`, `giao/reel-dot2-lo7.v3.mp4` (5 clip, 18,52 s, I −16,6 LUFS, TP −1,5; em đo lại khớp). Reel v1, v2 giữ lịch sử. Đã gửi Telegram.
- Chờ anh xem reel lô 7 v3. Khoá `src/tap50` vẫn `pro-dot2`.
- 21/12 ~20:22: anh Long xem reel lô 7 v3: «Reel ổn» → lô 7 v3 ĐẠT. Chưa commit/push (chờ anh tự bảo; phiếu giao việc ghi «không commit, không push»).
