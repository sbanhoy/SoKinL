# HANDOFF — skill minimal talking-head (trạng thái hiện tại)

Cắt gọn 18/12/2026 (anh Long gật): chỉ giữ trạng thái + bẫy hay dính. Lịch sử đủ (29/11 → 17/12, 30 KB, nguyên văn): `tham-khao/handoff-lich-su-den-1712.md` (mục 5 «Bẫy đã gặp» 24 bẫy, mục 3 lệnh bộ kiểm, mục 6 file nằm đâu).
`S` = `skills/minimal-talking-head` · `J` = thư mục việc của video.

## Cập nhật 01/01/2027: video nghiệm thu đầu tiên trên VPS, anh chốt ver3e
- Clip @trywithjanu 59 s (chỉ thử nội bộ, không đăng): `work/2026-12-31-minimal-nghiem-thu/`. Tiếng P4 8/8, đồng bộ 3/4 (chỉ đo được 41/53 s), hình P3 22/32: trượt chủ yếu do làm theo L9 và L10.
- Rút ra L9–L13 (`skill_knowledge/nhan-xet-tham-my-anh-long.md`), bộ kiểm mới `checks/check-chu-1s.py`, mức nhạc 16,4 dB. Ngưỡng bộ kiểm cũ giữ nguyên.
- Chờ anh quyết: có đổi ngưỡng P3 cho kiểu video vẽ nhiều hay không (Q14, Q16, Q19).

## Cập nhật 30/12/2026: chạy được trên VPS
- **Bylucus đủ 7/7 style** trong `remotion/src/bylucus/` (nối 01, 03, 05, 06, 07 từ bản chốt 22/12). Bảng gọi: `skill_knowledge/hieu-ung/kit-bylucus.md` mục 7.
- **Script không còn gắn đường Mac/PC:** `scripts/chay.sh`, `render/dung.sh` mới; `job_env.sh`, `stills.sh`, `build_plan_json.py`, `export-manifest.mjs` đã sửa. Bản cũ: `_lich-su/render-truoc-vps-3012/`. Cổng D1 vẫn chặn.
- **Bộ kiểm:** C1 bỏ chấm i và dấu thanh khi đo chữ x (ca thử `checks/test_check_mth_chu.py`); Y3 có `--manifest` thì tìm mảnh phần trên trong khung gốc (master lượt 3: 3/3; `--thu-lech-src 3` phải FAIL). Ngưỡng giữ nguyên.
- **Số đo trên VPS (clip 94 s, lúc máy tải nặng):** chép lời 11 + 13 phút; dựng khung 9:16 (p1e, ba cỡ phóng) 38–51 phút; ghép tiếng ~1,5 phút, master 8/8; mốc chữ 4/4, đồng bộ 4/4; `plan.json` lập lại trùng bản Mac.
- **Nhịp cắt bài thử: 6/7** (`chay.sh chinh-nhip`, vòng nhanh ~10 giây, không dựng khung). Còn C03 «triệu. / Tối» 430 ms, luật cần 470–570 ±25: khe nằm trong mảnh `VD1` nên máy chỉ được rút, phải tách mảnh trong keep. Mac từng đạt 7/7.
- Dựng P3 mới thử đoạn ngắn 60 khung; chưa dựng trọn video trên VPS.
- Bài chạy thử: `work/2026-12-30-minimal-chay-vps/` (P1, P4), `work/2026-12-30-mth-gem-p3-vps/` và `work/2026-12-30-bylucus-noi-kit/` (P3). Thử kỹ thuật, không đăng.

## Trạng thái (18/12/2026)
- **Cấu trúc skill:** `SKILL.md` gốc gọn (~8 KB) + 5 skill con `skill-con/1..5-*.md` + `tham-khao/`. Rule Book 84 KB đã tách nguyên văn thành `skill_knowledge/rule-book/` (mục lục `skill_knowledge/Rule Book.md`; bản đủ `_lich-su/Rule Book.truoc-tach-1812.md`). Bản SKILL trước tách: `_lich-su/SKILL.v-truoc-tach-1812.md`.
- **Phân vai hình (anh chốt 18/12):** A-roll = 17 hiệu ứng (`skill_knowledge/hieu-ung/a-roll/`); thư viện hiệu ứng + ưu tiên minimal: `skill_knowledge/hieu-ung/README.md`, `UU-TIEN.md`; B-roll/FS vẽ bằng mã = kit cứng bylucus (`skill_knowledge/hieu-ung/b-roll/` + `hieu-ung/kit-bylucus.md`, code `remotion/src/bylucus/`: `bylucus-globe`, ListingCard style 02). Đủ 7 style từ 30/12.
- **Bản thử đang chờ anh:** `work/2026-12-14-vid-kiem-tien/render/thu-skillcon/out/vid1214-skillcon.v2-gian-tieng.mp4` (composition `vid1214-skillcon`, 6,6–23,5 s; training, đã gửi Telegram).
- **Video gần nhất đạt:** vid1214 v3-kem (17/12, «đủ để đăng» nhưng là training, L8 «đạt dựng ≠ nên đăng»). Theme lưu `assets/reusable/theme/kem-burgundy-vang-lora/`.
- **Nhánh:** `minimal` (gốc) · `minimal-nang-cao` (luật riêng từ 16/12, mẫu duyệt `work/2026-12-12-brooks-thu/out/brooks-thu.v6-sfx.mp4`) · `minimal-long-ghep`. Trạng thái từng luồng: `map/cong-cu/dsh-talking-head.md` (không chép vào đây để khỏi lệch).
- **Thumbnail + intro:** skill riêng `skills/sokinl-thumbnail-intro/`.
- Phần 18/12 đã commit `adaeb2f` (19/12) ở `~/kho-mac`. Bản đang chạy ở `~/sokinl-ws/skills/` không được git theo dõi: sửa xong chép sang `~/kho-mac/skills/` rồi commit ở đó.

## Còn mở
1. Video nghiệm thu trọn quy trình: **xong 01/01/2027** (Janu ver3e).
2. **Nhạc:** chưa tự sinh. Có 10 bài sẵn (`$MTH_MUSIC_DIR`) và kho CC0 (`tools/music-pick.sh`). ACE-Step chưa cài trên VPS (cần ≥ 12 GB trống, máy 2 nhân); Flow tốn credit, phải có anh duyệt.
3. Anh nhận xét bản thử `vid1214-skillcon` (bản mới nhất v4, 18/12).
4. Content ID nhạc «02 Long Bed» **chưa kết luận**, bắt buộc trước khi đăng. Xem 02/01/2027: trang bài trên Pixabay không có chữ nào về Content ID, có nhãn «AI generated»; FAQ Pixabay nói bài đã đăng ký thì có biểu tượng khiên và nút «Download certificate». Trình duyệt của máy bị Pixabay chặn (403) nên chưa nhìn được khiên: phải mở bằng Chrome đã đăng nhập. Không có khiên vẫn chưa chắc; chắc nhất là tải video lên YouTube ở chế độ riêng tư rồi xem mục Bản quyền.
5. C1: bản tác giả và master lượt 1 không có trên VPS nên bản vá 30/12 mới thử trên chữ vẽ biết trước độ đậm, chưa chạy lại trên hai video hiệu chuẩn gốc.

## Chạy trên Mac (cũ, trước 29/12)
- Python bộ kiểm/script: `source ~/mth-env/env.sh` rồi `python -X utf8 …` (`python3` hệ thống thiếu `av`, `cv2`). Remotion ở `S/remotion`; render nhận job qua `render/job_env.sh` (`JOB_DIR`/`MTH_JOB`), không render ra trong skill.
- Claim `skills/minimal-talking-head` trước khi ghi; khoá render `/tmp/mth-render.lock`; một render mỗi lúc.

## Bẫy hay dính (đủ 24 bẫy ở file lịch sử, mục 5)
- Lệch hình–tiếng: đọc `start_time` hai luồng, chạy `check-mth-sync.py` trước khi dựng.
- Whisper lệch mép 1–4 s: mép cắt đo bằng năng lượng tiếng; prompt whisper chỉ để dò nghĩa.
- Đổi `look.md` thì chạy lại `build_plan_json` (không thì màu `undefined`, chữ trắng vô hình trên nền kem).
- Render Remotion đầy `$TMPDIR` (`remotion-*`): dọn bundle sau mỗi bước.
- Bộ kiểm xanh vẫn có thể xa tác giả hoặc ngược ý anh: tai/mắt anh là thước cuối; soi lưới trước khi báo.
