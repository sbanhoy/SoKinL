# HANDOFF — skill minimal talking-head (trạng thái hiện tại)

Cắt gọn 18/12/2026 (anh Long gật): chỉ giữ trạng thái + bẫy hay dính. Lịch sử đủ (29/11 → 17/12, 30 KB, nguyên văn): `tham-khao/handoff-lich-su-den-1712.md` (mục 5 «Bẫy đã gặp» 24 bẫy, mục 3 lệnh bộ kiểm, mục 6 file nằm đâu).
`S` = `skills/minimal-talking-head` · `J` = thư mục việc của video.

## Trạng thái (18/12/2026)
- **Cấu trúc skill:** `SKILL.md` gốc gọn (~8 KB) + 5 skill con `skill-con/1..5-*.md` + `tham-khao/`. Rule Book 84 KB đã tách nguyên văn thành `skill_knowledge/rule-book/` (mục lục `skill_knowledge/Rule Book.md`; bản đủ `_lich-su/Rule Book.truoc-tach-1812.md`). Bản SKILL trước tách: `_lich-su/SKILL.v-truoc-tach-1812.md`.
- **Phân vai hình (anh chốt 18/12):** A-roll = 17 hiệu ứng (`skill_knowledge/hieu-ung/a-roll/`); thư viện hiệu ứng + ưu tiên minimal: `skill_knowledge/hieu-ung/README.md`, `UU-TIEN.md`; B-roll/FS vẽ bằng mã = kit cứng bylucus (`skill_knowledge/hieu-ung/b-roll/` + `hieu-ung/kit-bylucus.md`, code `remotion/src/bylucus/`: `bylucus-globe`, ListingCard style 02). Style 01, 03, 05, 06, 07 chưa dựng.
- **Bản thử đang chờ anh:** `work/2026-12-14-vid-kiem-tien/render/thu-skillcon/out/vid1214-skillcon.v2-gian-tieng.mp4` (composition `vid1214-skillcon`, 6,6–23,5 s; training, đã gửi Telegram).
- **Video gần nhất đạt:** vid1214 v3-kem (17/12, «đủ để đăng» nhưng là training, L8 «đạt dựng ≠ nên đăng»). Theme lưu `assets/reusable/theme/kem-burgundy-vang-lora/`.
- **Nhánh:** `minimal` (gốc) · `minimal-nang-cao` (luật riêng từ 16/12, mẫu duyệt `work/2026-12-12-brooks-thu/out/brooks-thu.v6-sfx.mp4`) · `minimal-long-ghep`. Trạng thái từng luồng: `map/cong-cu/dsh-talking-head.md` (không chép vào đây để khỏi lệch).
- **Thumbnail + intro:** skill riêng `skills/sokinl-thumbnail-intro/`.
- **Chưa commit:** skill-con/, tham-khao/, rule-book/, SKILL.md, HANDOFF.md, bylucus, remotion (package.json, src/bylucus, src/thu/Vid1214SkillCon.tsx, Root.tsx). Chỉ commit khi anh bảo.

## Còn mở
1. Anh nhận xét bản thử `vid1214-skillcon.v2`.
2. Dựng style bylucus còn thiếu (01, 03, 05, 06, 07).
3. Sinh nhạc ACE-Step / Google music chưa nối vào quy trình (skill con 4).
4. Bộ kiểm: `check-mth-chu.py` C1 chưa tin ở chữ < 60 px; Y3 của `check-mth-sync.py` so cả khung có chữ (đo dải trên ~42 %).
5. Content ID nhạc «02 Long Bed» chưa kiểm, bắt buộc trước khi đăng.

## Chạy trên Mac
- Python bộ kiểm/script: `source ~/mth-env/env.sh` rồi `python -X utf8 …` (`python3` hệ thống thiếu `av`, `cv2`). Remotion ở `S/remotion`; render nhận job qua `render/job_env.sh` (`JOB_DIR`/`MTH_JOB`), không render ra trong skill.
- Claim `skills/minimal-talking-head` trước khi ghi; khoá render `/tmp/mth-render.lock`; một render mỗi lúc.

## Bẫy hay dính (đủ 24 bẫy ở file lịch sử, mục 5)
- Lệch hình–tiếng: đọc `start_time` hai luồng, chạy `check-mth-sync.py` trước khi dựng.
- Whisper lệch mép 1–4 s: mép cắt đo bằng năng lượng tiếng; prompt whisper chỉ để dò nghĩa.
- Đổi `look.md` thì chạy lại `build_plan_json` (không thì màu `undefined`, chữ trắng vô hình trên nền kem).
- Render Remotion đầy `$TMPDIR` (`remotion-*`): dọn bundle sau mỗi bước.
- Bộ kiểm xanh vẫn có thể xa tác giả hoặc ngược ý anh: tai/mắt anh là thước cuối; soi lưới trước khi báo.
