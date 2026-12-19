# Handoff 19/12/2026 (rạng sáng): art direction hiệu ứng, xong bước 1

Trước đó: `HANDOFF-1812c-art-direction.md`. Chưa commit (chỉ khi anh bảo). Claim `work/2026-12-18-art-direction-hieu-ung` = session-cc-b772ffa7.

## Đã xong
- `work/2026-12-18-art-direction-hieu-ung/PLAN.md`: 6 task theo DESIGN.md (anh duyệt). Điểm dừng chờ anh: Task 3 (concept + dấu tay), Task 5 (mũi nhọn).
- **Task 1 moodboard PASS** (`python3 checks/check_moodboard.py MOODBOARD.md`): 59 khung = ankush 36 (bảng gu anh) + kreatively 13 + bylucus 10; nontechlamai `thieu-da-bao` (IG + TikTok đòi đăng nhập, `nguon-tac-gia/LOI.txt`).
- `MOODBOARD.md` có 9 nhận định (mục «Điều đầu tiên thấy…», «Hai tác giả mới…»: chỗ yếu của từng tác giả + công thức SoKinL ghép) và «Đo trên dải» (blueprint hoá ảnh 1,1 s theo mặt nạ sáng; chuỗi thẻ→icon→đổi câu 1,4 s không khung đứng).
- 3 phiếu DSH verify xanh: `moodboard-tai-tac-gia-1812` (16 reel TikTok + lưới), `moodboard-trich-day-1812` (23 khung nét + 23 dải 10 fps ở `moodboard/<tác giả>/`), `moodboard-bang-ghep-1812` (`moodboard/bang-1.jpg`, `bang-2.jpg`, đã gửi anh qua tg.sh).
- Lưu ý: lưới 1 fps của DSH ghi nhãn giây sớm ~1 s so với khung thật; đã soi bảng ghép, sửa 7 mô tả cho khớp khung.

## Việc tiếp (chat mới)
1. Task 2 `TU-VUNG-WOW.md` + `checks/check_wow.py` theo PLAN.md (≥ 15 cú wow, ms đo bằng số khung trên dải `*_dai.jpg`; cần thêm dải thì phiếu DSH như `moodboard-trich-day-1812`).
2. Task 3 `ART-DIRECTION.md`: đọc kỹ `skills/minimal-talking-head/skill_knowledge/hieu-ung/_nguon/chatgpt-creative-director-7-broll-1812.txt` (6 lỗi → 6 luật sửa) → gửi anh concept + dấu tay, **dừng chờ duyệt**.
3. Nếu anh gửi link nontechlamai: phiếu tải theo mẫu `moodboard-tai-tac-gia-1812` (`yt-dlp` từng link), thêm ≥ 8 khung.

## Cập nhật 19/12 (chat tiếp)
- **Task 2 PASS**: `TU-VUNG-WOW.md` 17 cú wow (W01–W17, 20 khung M), ms đếm khung trên 22 dải; `checks/check_wow.py` (FAIL trên file rỗng/sai). Sửa số: blueprint→ảnh = 900 ms (không phải 1,1 s). Âm thanh = đề xuất, chưa nghe tiếng tác giả.
- **Task 3 PASS bộ kiểm**: `ART-DIRECTION.md` (concept 24 chữ, D1 «Phác rồi thật», D2 «Nhãn đánh số có đường dẫn», 35 luật L01–L35, E01–E06, 18 token); `checks/check_ad.py`.
- Bảng minh hoạ `moodboard/bang-dau-tay.jpg` (phiếu DSH `ad-bang-dau-tay-1912`, verify 1/1) đã gửi anh qua tg.sh. **Đang dừng chờ anh duyệt concept + dấu tay.**
- Task 4 cần tải font OFL Be Vietnam Pro + JetBrains Mono kèm OFL (phiếu DSH).

## Cập nhật 19/12 rạng sáng (chat moodboard, CRIT, chuyển chat)
- Anh gửi thêm nguồn: **nontechlamai** (3 link; anh: «cơ bản, không wow» → **mức sàn**, M60–M68), **fourhorsemenmedia** (anh: chuẩn wow; M69–M86 + nhận định 11–12 có số đo), **melissaortarealtor**, **kelssie3** (anh nhấn mạnh: **hiệu ứng rất premium**).
- `check_moodboard.py` PASS: 86 khung, 5 nguồn. Chat bước 2–3 (session_01PeAP361p8srcLuJgMV2Ggk) đã được nhắn về «mức sàn».
- **Còn làm (chat mới):**
  1. melissaorta: đã tải 8 reel + lưới (`nguon-tac-gia/melissaorta/`, verify 2/2), CHƯA soi. Soi lưới 3 video top view → chọn mốc → phiếu trích dày (mẫu `.agents/tasks/moodboard-trich-day-4h-1912.md`, đổi mốc/scope) → thêm dòng M87+ vào MOODBOARD.md, nhóm theo «premium vì sao».
  2. kelssie3: phiếu `moodboard-kelssie3-1912` đang chạy (run dir `.agents/runs/moodboard-kelssie3-1912`); xong thì `verify-task.sh` rồi làm như mục 1.
  3. Nhận định mới «premium = …» (cảnh đẹp trước, hiệu ứng ít nhưng to gắn không gian, chữ mảnh + 1 từ màu) đối chiếu thêm với melissaorta/kelssie3; rồi nhắn chat bước 2–3 cập nhật ART-DIRECTION nếu cần (concept anh đang duyệt).
  4. Gửi anh bảng ghép mới (phiếu như `moodboard-bang-ghep-1812`, thêm bang-3 cho fourhorsemen + melissaorta + kelssie3).
- Lưới của 2 phiếu mới nhãn giây đúng (t = 0,1,2…); lưới phiếu đầu tiên lệch ~1 s.
- 19/12 sáng: nhận đề xuất chat moodboard (melissaorta M87–M98, kelssie3 M99–M110 «premium»): L10 viết lại, thêm L37 (đồ hoạ bám không gian), L38 (trước-sau khớp khung, shotlist), L39 (chuyển cảnh máy thật); check_ad PASS 39 luật. Concept/D1/D2 không đổi.

## Cập nhật 19/12 sáng (chat tiếp moodboard, xong 4 việc)
- melissaorta M87–M98 (phiếu `moodboard-trich-day-melissa-1912` 2/2), kelssie3 M99–M110 (`moodboard-kelssie3-1912` 2/2, `moodboard-trich-day-kelssie3-1912` 2/2). `check_moodboard.py` PASS 110 khung, 7 nguồn.
- MOODBOARD nhận định 12 viết lại thành P1–P6 «vì sao premium», mỗi cái có phép thử số.
- Chat bước 2–3 nhận cả 6 ý: ART-DIRECTION L10/L07/L16 sửa, thêm L37–L39; `check_ad.py` PASS 39 luật (em đã chạy lại). Concept vẫn chờ anh duyệt.
- `moodboard/bang-3.jpg` (phiếu `moodboard-bang-3-1912` 1/1) đã gửi anh qua tg.sh. Nhãn nhóm M91/M94 trên ảnh là bản cũ (MOODBOARD đã sửa theo khung thật).
- Scope `work/2026-12-18-art-direction-hieu-ung` do session-cc-2ca8780f giữ. Chưa commit.
- **19/12 anh «Duyệt» concept + D1/D2.** Tiếp: Task 4 (phiếu DSH tải font OFL → he-thong.tsx → still HeThongMau).
- **Task 4 xong (19/12):** `work/2026-12-18-bylucus-kit/remotion/src/tap50/he-thong.tsx` (TOKEN, ease, nhip, quangDung/useKhongDungIm, FontHeThong, bong, QuangSang, NhoeHuong, LopSau, NenChatLieu, Grain, CanMau, Vignette, ChuTieuDe, ChuThan, ChuNhan = D2, PhacRoiThat = D1) + `HeThongMau.tsx` (composition `tap50-he-thong-mau`, đăng ký trong Root.tsx). Font OFL tải qua phiếu `ad-font-ofl-1912` (Be Vietnam Pro 1.002, JetBrains Mono 2.304, verify 2/2). `checks/check_he_thong.sh` PASS (tự thử: bắt được hex trong HuZZv3). Khung tĩnh soát 3 vòng (`he-thong/`, `v2/`, `v3/`): v3 đạt (nhãn không cắt đường, mặt nạ D1 làm mịn 10 px). Không áp D1 lên mặt người (ghi vào ART-DIRECTION D1).
- **Tiếp: Task 5** (`checks/check_dong.py` hiệu chỉnh trên `hu04.v2` đứng im giây 1–3,3 → phiếu thiết kế mũi nhọn `title-card-punch-through` → dựng `HuTitleCardv3.tsx` → DSH render + lưới 10 fps → Gem chấm ≥ 85 → gửi anh, dừng).
- 19/12 sáng: anh Long trả lời «Duyệt» sau báo cáo moodboard + ART-DIRECTION 39 luật (concept + D1/D2 đang chờ duyệt). Đã chuyển cho chat bước 2–3 làm tiếp Task 4.

## Cập nhật 19/12 (chat Task 5)
- 5a xong: `checks/check_dong.py` (so khung cách 0,2 s, khối 40x40; động khi top ≥ 25 hoặc mad ≥ 1,5). Bắt hu04.v2 im 0,63→2,90 s; số đo ở `checks/HIEU-CHINH-DONG.md`.
- 5b xong: phiếu `mui-nhon/THIET-KE-title-card-punch-through.md`; mã `tap50/HuTitleCardv3.tsx` (composition `tap50-title-card-v3`, 138 khung, đăng ký Root.tsx). check_he_thong PASS. Khung tĩnh soát `mui-nhon/v1-still/`.
- 5c đang: phiếu DSH `mui-nhon-render-v1-1912` (render v1 + lưới `luoi-v1-a/b.jpg` + `dong-v1.txt`). Phiếu Gem chấm: `.agents/inbox/gem/PHIEU-GEM-51-cham-title-card-v3.md` (chờ verify render xong mới báo Gem).
- Scope: em giữ `.../mui-nhon`, `.../checks`, `tap50`; scope cha do session-cc-2ca8780f (chat moodboard đã xong) giữ.
- v1 check_dong FAIL (im 0,83 s) + lỗi đổi sáng do footage ở 4,1 s → v2 (P0 60, A-roll từ 60, 128 khung) 3/3 PASS; v2 nhãn 02 đè má 3,9 s → v3 bỏ nhãn 02, 3/3 PASS (verify độc lập), lưới `luoi-v3-a/b.jpg` sạch.
- **Đang chờ Gem chấm** `PHIEU-GEM-51` (đã trỏ v3). Có `TU-GEM-20261219-51` thì: < 85 sửa theo phiếu (≤ 3 vòng), ≥ 85 gửi `mui-nhon/title-card-punch-through.v3.mp4` qua tools/tg.sh rồi dừng chờ anh.
- Vòng sửa 1 (GEM-51 67/100) → v4 (98 khung, 3/3 PASS). Chờ `PHIEU-GEM-52` → `TU-GEM-20261219-52`.
- Vòng sửa 2 (GEM-52 77/100) → v5 (màu ấm quá đậm, không gửi) → v6 (92 khung, 3/3 PASS). Chờ `PHIEU-GEM-53` → `TU-GEM-20261219-53`. Còn 1 vòng sửa nếu < 85.
- **v6 Gem 85/100 ĐẠT, đã gửi anh qua tg.sh 19/12. DỪNG chờ anh gật** (gợi ý 90+ của Gem trong BAO-CAO-GEM-53 §4, chưa làm).

## Cập nhật 19/12 trưa (kết thúc chat Task 5, CRIT)
- **Anh gật v6 (85/100): «Sang task 6, 3 cái trên chỉnh sau hoặc lúc làm task 6».** 3 chỉnh 90+ của Gem (BAO-CAO-GEM-53 §4: «luôn.» lên 15–20 px + bóng mềm; tint ấm 8–10 % trong 0,4 s; nhãn 01 to hơn hoặc bỏ) làm kèm Task 6, không chặn.
- **Tiếp: Task 6** (PLAN.md): 7 B-roll (04, 17, 19, 20, 32, 33, 34; gộp trùng ý) + 7 kiểu @bylucus làm lại trên `he-thong.tsx`; mỗi cái: phiếu thiết kế (mẫu `mui-nhon/THIET-KE-title-card-punch-through.md`) → Opus dựng `tap50/Hu*v3.tsx` → phiếu DSH render (mẫu `.agents/tasks/mui-nhon-render-v6-1912.md`) → `check_dong.py` + `check_he_thong.sh` → Gem ≥ 80 (mẫu `PHIEU-GEM-53`). Mỗi clip 4–6 s trên `tap50/aroll.mp4` + 1 reel ghép, SFX license rõ; báo anh.
- Bài học: release khoá thư mục đầu ra trước run-task (DSH dừng BỊ GIỮ); chữ sau đầu dùng luma-key không multiply; A-roll đoạn 3–6,4 s sáng đều (7,1 s có đổi sáng).
- learn: đã lưu memory `tra-khoa-truoc-khi-giao-dsh`, skill `~/.claude/skills/learned/chu-sau-dau-luma-key.md`.
- Chưa commit (anh chưa bảo).

## Cập nhật 19/12 chiều (chat Task 6 đợt A, WARN → chuyển chat)
- **Gộp trùng ý:** 04 + 32 = title-card (v7); 19 + 33 = tường video. B-roll còn 5: title-card v7, chen-giua (17), tuong-video (19+33), trang-nhat (20), bang-tin (34). Cộng 7 bylucus = 12 hiệu ứng.
- **Đã dựng (Opus):** `tap50/HuChenGiuav3.tsx`, `HuTuongVideov3.tsx`, `HuTrangNhatv3.tsx`, `HuBangTinv3.tsx`; `HuTitleCardv3.tsx` → v7 (3 chỉnh GEM-53 §4, 120 khung). Mảnh chung `tap50/dot1-chung.tsx` (ARoll, Clip, lo=spring B3, KhungPhac, pLo, LocLo, NenToi). Đăng ký qua `tap50/Dot1.tsx` (Root gọi `<Dot1Comps />`). he-thong.tsx: thêm theme `banve` (blueprint) + `ChuNhan tiLe`. check_he_thong PASS 5 file v3. Phiếu thiết kế: `work/2026-12-18-art-direction-hieu-ung/dot1/THIET-KE-*.md`.
- **Đang chạy:** phiếu DSH `dot1-render-a-1912` (log `/tmp/dot1-render-a.log`) → xong thì `~/claude-bridge/verify-task.sh dot1-render-a-1912`, soi lưới, rồi báo Gem `PHIEU-GEM-54-cham-dot1a.md` (đã viết). < 80 sửa theo phiếu (≤ 3 vòng).
- **Còn làm:** 7 bylucus (drone-map, listing-card, before-after, globe, teardown, blueprint, drone-hud) theo `skills/.../hieu-ung/b-roll/<tên>.md` + `kit-bylucus.md` (B1–B6), trên he-thong, mỗi cái có D1 + D2, 4–6 s trên aroll. Ý định đã nghĩ: drone-map = TP.HCM toạ độ thật (Bến Thành 10.7725,106.6980; Nhà thờ Đức Bà 10.7798,106.6990; Landmark 81 10.7950,106.7218), lưới khối giả lập, không vẽ sông bịa; listing-card = «4 lớp của một video» (A-roll, B-roll, chữ, âm thanh); before-after = thư mục file lộn xộn → 1 video gọn; globe = Hà Nội → TP.HCM, km bằng geoDistance (đã có d3-geo, world-atlas); teardown = điện thoại 7 lớp (CSS 3D), lao vào ống kính ra A-roll; blueprint = pexels 37579079 (phố nhìn cao) theme banve, dò cạnh SVG; drone-hud = khung ngắm lên chính người nói («TGT 01 · KHÓA»), contact 02 = máy lạnh trên tường, nhãn không đè mắt/miệng.
- Công cụ soát khung tĩnh: `/tmp/t6/strip.sh <comp> <tên> <frame...>` (0,25×) và `/tmp/t6/reg.py <Comp> <DURATION> <id>` (đăng ký Dot1.tsx) — tạo lại nếu /tmp mất.
- **Bài học GEM v4** (`.agents/inbox/claude/TU-GEM-20261219-bai-hoc-thiet-ke.md`, anh gửi 19/12): chữ thật trong UI giả (đã áp cho báo), scrim sau chữ trên footage sáng, soi lưới bắt lỗi dấu/tương phản. Hệ màu vẫn theo ART-DIRECTION anh duyệt (không đổi sang burgundy của Gem).
- Cuối đợt: mỗi hiệu ứng 1 clip + 1 reel ghép (phiếu DSH), SFX license rõ, gửi anh qua tools/tg.sh. Chưa commit.

## Cập nhật 19/12 tối (chat Task 6 đợt B)
- **1A:** render-a verify 2/3 (chen-giua im 0,9 s). GEM-54 (chấm v1): title-card 86, trang-nhat 83 đạt; tuong-video 78, bang-tin 76, chen-giua 70 sửa. Lỗi chung: lộ đốm mực trông bẩn, nhãn bé. Đã sửa: `LocLo` (dot1-chung) đổi sang lau từ trên xuống, mép mềm có nhiễu nhẹ (feImage gradient); nhãn ChuNhan tiLe 1,4–1,6; chen-giua RA 88, chữ vào sớm, neo nhãn dưới chữ, chặn vọt âm ease.dung lộ mảng đen; tuong-video parallax hàng; trang-nhat thở ±1,3°; bang-tin lộ thân sớm, đẩy 0,94→1,06. Render-b, render-c verify 3/3. Bản hiện hành: chen-giua.v3, tuong-video.v2, trang-nhat.v3, bang-tin.v2, title-card.v9 → **PHIEU-GEM-55** (chờ `TU-GEM-20261219-55`).
- **1B bylucus (7) đã dựng:** `tap50/HuDroneMapv3, HuListingCardv3, HuBeforeAfterv3, HuGlobev3, HuTeardownv3, HuBlueprintv3, HuDroneHudv3` + mảnh chung `tap50/by-chung.tsx` (chieu = phép chiếu đúng CSS rotateX·rotateZ cho nhãn bám 3D; NhanBy = nhãn B4; NhipDap; MoARoll mở A-roll từ 1 điểm, mặt ở tâm vòng). Đăng ký qua `tap50/DotBy.tsx` (gộp vào Dot1.tsx); entry xem thử riêng `tap50/xem-index.tsx` (dùng khi DSH đang render để không đụng bundle; `/tmp/t6/xem.sh`). listing-card dùng `tap50/song-aroll.json` (RMS thật của aroll, ffmpeg astats). Phiếu thiết kế `dot1/THIET-KE-{7 tên}.md`. check_he_thong PASS 12 file.
- A-roll mọi clip giữ trong 3–6,4 s (tu đã chỉnh).
- **Đang chạy:** DSH `dot1-render-by-1912` (log /tmp/dot1-render-by.log). Xong → verify → soi lưới → đổi tên `.agents/inbox/gem/NHAP-PHIEU-GEM-56-...` thành `PHIEU-GEM-56-...` (chưa đổi để Gem không chấm khi chưa có file).
- **Đóng gói cuối:** SFX dùng `video-lib/audio/assets/forge-sfx/` (CC0 tự tổng hợp, catalog.json). Mỗi hiệu ứng 1 clip (video + tiếng aroll đúng tu + SFX) + 1 reel ghép 12 → phiếu DSH, gửi anh qua tools/tg.sh. Chưa commit.
- Bảng tiếng đã soạn: `work/2026-12-18-bylucus-kit/remotion/src/tap50/sfx-cue-dot1.json` (tu giọng + SFX forge CC0 theo khung, thứ tự reel 12 clip). Dùng cho phiếu DSH đóng gói khi Gem chấm ≥ 80 đủ 12.
- Công cụ xem thử (tạo lại nếu /tmp mất): `/tmp/t6/xem.sh <comp> <tên> <frame...>` = still từ entry `src/tap50/xem-index.tsx`, scale 0,25, magick montage.
- Hook cổng D1 chặn lệnh Bash nào chứa cụm «remotion» + «render» liền nhau khi trỏ bylucus-kit (thiếu work/look.md) → đừng gõ cụm đó; render chỉ qua DSH.
- Chat này CRIT theo ctx-meter (33,6 %) lúc 16:45; là chat con nên không tự mở chat mới (memory 06/12).
- 16:50: render-by verify 3/3, lưới sạch (điểm yếu: blueprint A-roll nét mờ 3,1–3,3 s). Đã thả PHIEU-GEM-57 (56 bị chat khác dùng). Chờ TU-GEM-20261219-55 và -57.
- 17:00: GEM-57 7/7 đạt (84–90). teardown sửa neo nhãn → v2 (verify 3/3). Đóng gói dot1-dong-goi-bylucus-1912 3/3 → dot1/giao/ (7 clip -sfx + reel-bylucus.v1.mp4 31,5 s, LICENSE-AM-THANH.md). Đã gửi anh qua tg.sh. Tiếng hơi nhỏ (mean −29 dB, đỉnh −12,6 dB). DỪNG chờ anh. Đợt 1A: PHIEU-GEM-55 chưa có kết quả, chưa đụng.
- 19/12 tối: anh xem reel bylucus: «Cũng tạm ổn. Gần với tác giả rồi.» Đợt 1B coi như qua, chưa có lệnh chỉnh thêm.
- 19/12 tối, anh: «2 việc xong. commit, mở chat mới làm tiếp». Việc cho chat mới:
  1. **Nâng tiếng 7 clip bylucus + reel** (đang mean −29 dB, đỉnh −12,6 dB): phiếu DSH dựa `.agents/tasks/dot1-dong-goi-bylucus-1912.md`, ra bản `v2` trong `dot1/giao/` (giọng +6…+8 dB, SFX giữ tương quan; loudnorm I≈−16 LUFS, đỉnh ≤ −1 dBTP; không ghi đè v1). Verify, gửi anh reel mới qua tools/tg.sh.
  2. **Đợt 1A:** chờ/đọc `TU-GEM-20261219-55` (PHIEU-GEM-55 chấm chen-giua.v3, tuong-video.v2, trang-nhat.v3, bang-tin.v2, title-card.v9). < 80 thì sửa theo phiếu (≤ 3 vòng), ≥ 80 cả 5 thì đóng gói giống bylucus (bảng tiếng 1A có sẵn trong `tap50/sfx-cue-dot1.json`) + reel, gửi anh.
  - Phiếu/handoff đã vào git qua commit adaeb2f (chat big update gom). `work/` bị .gitignore: mã + video không vào git (đúng luật repo). Commit chỉ khi có file ngoài work/ đổi.
  - Chat Task 6 đợt B (session_01PeAP35icnKNkFH9NAm9JpA) đã ở tầng 7/8; chat mới là tầng cuối (8), không mở thêm được, cần anh mở tay nếu phải chuyển tiếp.

## Cập nhật 19/12 tối (chat tầng 8: nâng tiếng + 1A)
- GEM-55: 5/5 đạt (chen-giua 81 … title-card 93), không cần vòng sửa.
- DSH `dot1-dong-goi-v2-1912` verify 4/4: 12 clip `<tên>.<bản>-sfx.v2.mp4` (G chung +10,2 dB, alimiter 0,84) + `reel-bylucus.v2` (−16,2 LUFS), `reel-1a.v1` (−16,1), `reel-dot1.v1` (12 clip, 55,5 s). v1 giữ nguyên. Lưới reel-1a sạch.
- Đã gửi anh 3 reel qua tg.sh. Chờ anh xem; chưa có việc tiếp.
- 19/12 tối: anh xem 3 reel, «Tốt». Đợt 1 (12 hiệu ứng) đóng, chưa có việc tiếp.
