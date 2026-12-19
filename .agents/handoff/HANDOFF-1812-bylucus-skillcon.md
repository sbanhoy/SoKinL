# Handoff 18/12/2026: kit bylucus + tách skill con minimal-talking-head

Chat cũ chạm CRIT (268k). Chưa commit gì.

## Đã xong
- Học kit «Animation Styles» @bylucus (PDF Drive `12MISCLTh_9B39TRJCpgGubAm_WWs9RdT`), cài môi trường: `work/2026-12-18-bylucus-kit/remotion` (create-video blank) + `skills/minimal-talking-head/remotion` thêm @remotion/three, three, @react-three/fiber, d3-geo, topojson-client, world-atlas, zod.
- Luật: `skills/minimal-talking-head/skill_knowledge/animation-bylucus-7-style.md`. Anh chốt: **A-roll = 17 hiệu ứng, B-roll/FS = kit cứng bylucus**, luật chống AI không áp lên kit.
- Tách `SKILL.md` (42 KB → 8 KB gốc) thành `skill-con/1..5-*.md` + `tham-khao/`. Bản cũ `_lich-su/SKILL.v-truoc-tach-1812.md`. Rút gọn tên/mô tả theo lời anh.
- Code: `remotion/src/bylucus/Globe.tsx` (`bylucus-globe`), `bylucus/ListingCard.tsx` (style 02), `thu/Vid1214SkillCon.tsx` (`vid1214-skillcon`).
- Chạy thử vid1214 6,6–23,5 s: `work/2026-12-14-vid-kiem-tien/render/thu-skillcon/out/vid1214-skillcon.v2-gian-tieng.mp4` (gửi Telegram, chờ anh xem). Training, không đăng.

## Làm thêm sau đó (18/12)
- `AGENTS.md` §1 bỏ «đọc ds-tao-video trước» (anh duyệt); `map/phong-ban/chi-huy.md`, `map/cong-cu/chon-skill.md` sửa theo. Skill `ds-tao-video` GIỮ (script giọng/QC còn dùng voice-map.json, qc-video.sh). Bản cũ AGENTS: `.agents/backup/AGENTS.truoc-bo-ds-tao-video-1812.md`.
- `tools/night/checks/no-rule-lost.test.mjs`: thêm 2 mục `DA_THAY` (ds-tao-video 18/12; studio kimminso→sokinl 16/12) → 4/4 xanh. Gate-lock chụp lại (133 file OK), khoá cũ `~/claude-bridge/checks/gate-lock.truoc-1812-bylucus.json`.
- SKILL.md minimal: rút tên/mô tả, lịch sử sang `tham-khao/lich-su.md` (anh chê «giông dài»).
- Đo: chat talking-head phải đọc ~236 KB (~75–80k token) trước khi làm. Thủ phạm: Rule Book 84 KB, HANDOFF skill 30 KB, MEMORY.md 12 KB.

## Việc chat mới làm (anh gật 18/12)
1. Tách `skills/minimal-talking-head/skill_knowledge/Rule Book.md` (84 KB) theo mục, đưa luật vào đúng skill con (mẫu: cách tách SKILL.md; giữ nguyên văn, kiểm bằng script không rơi dòng; bản cũ vào `_lich-su/`).
2. Cắt `skills/minimal-talking-head/HANDOFF.md` (30 KB) còn trạng thái hiện tại (~3 KB), lịch sử sang `tham-khao/`.
3. Rút gọn mục lục bộ nhớ `MEMORY.md` (12 KB): gộp dòng đã nằm trong skill.
4. Đo lại tổng KB chat talking-head phải đọc, báo anh trước/sau.
Scope-claim `skills/minimal-talking-head` trước khi ghi.

## Còn mở
- Anh xem bản thử, nhận xét.
- Style 01, 03, 05, 06, 07 chưa dựng.
- Commit (chỉ khi anh bảo): skill-con/, tham-khao/, SKILL.md, skill_knowledge/animation-bylucus-7-style.md, 17 hieu ung B-roll.md, remotion (package.json, src/bylucus, src/thu/Vid1214SkillCon.tsx, Root.tsx, public/fonts/inter-var.ttf), map/cong-cu/dsh-talking-head.md.

## Chat mới đã làm 4 bước (18/12, chưa commit)
- Rule Book → `skill_knowledge/rule-book/` 5 file (0-chung, 2-theme-look, 5a-nhip-canh, 5b-chuyen-dong, 8-qa), kiểm 530/530 dòng; `Rule Book.md` còn mục lục 1,3 KB; bản đủ `_lich-su/Rule Book.truoc-tach-1812.md`. Trỏ đã sửa ở SKILL.md, skill-con/2, skill-con/5, tham-khao/cay-thu-muc.md.
- HANDOFF skill 30 KB → 3,5 KB; bản đủ `tham-khao/handoff-lich-su-den-1712.md`.
- MEMORY.md 12,4 → 6,6 KB: 32 dòng talking-head sang `memory/nhom-talking-head-da-vao-skill.md`; bản cũ `.agents/backup/MEMORY.truoc-gon-1812.md`.
- Đo: phần chung 198 → 103 KB; đường animation 236 → 190 KB (rule-book 5a/5b/8 + 17 hiệu ứng + bylucus vẫn nặng).
