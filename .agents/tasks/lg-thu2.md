# Task: Bài thử lồng ghép thứ 2: footage Kin, nhánh `minimal-long-ghep`, cắt thẳng cả hai chiều
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=150
risk=R1
approved_by=anh-long-0312
resource=heavy
depends_on=
subagents=no
constitution=
approved_at=2026-12-03T13:20+07:00
map_note=map/cong-cu/dsh-talking-head.md
muc_tieu_cha=M1208-KALLAWAY
write_scope=work/2026-12-01-minimal-long-ghep/thu2/**
qc=T="$PWD/work/2026-12-01-minimal-long-ghep/thu2"; test -s "$T/work/RESULT_thu2.md" && test -s "$T/work/planning_document.md" && test -s "$T/qc/luoi_1s.v1.jpg" && ls "$T"/output/*.v1-*.mp4 >/dev/null
qc=T="$PWD/work/2026-12-01-minimal-long-ghep/thu2"; python3 -I "$PWD/skills/minimal-talking-head/checks/check-mth-long-ghep.py" ti-le --planning "$T/work/planning_document.md"
qc=T="$PWD/work/2026-12-01-minimal-long-ghep/thu2"; python3 -I "$PWD/skills/minimal-talking-head/checks/check-mth-long-ghep.py" chu-day --manifest "$T/work/scene_manifest.json"
-->

**Mục đích (anh Long duyệt hướng 03/12, "Duyệt"):** bài thử 1 chỉ có một footage (thẻ tín dụng). AGENTS §12 cấm kết luận từ 1 video, nên cần bài thứ 2 trên **footage khác** để xem luật nhánh `minimal-long-ghep` (vào skill ở commit `ea71eee`) có đứng được không. Bài này cũng là dữ liệu để chốt chiều cắt FS-T → A-roll.

**Đầu vào (chỉ đọc):**
- Footage: `work/2026-11-30-mth-luot3-kin/raw/raw_clip.mp4` (Kin, luồng 1 lượt 3). Lời, transcript, look: dùng lại của job đó nếu có trong `work/2026-11-30-mth-luot3-kin/work/`, không viết lời mới.
- Skill: `skills/minimal-talking-head/SKILL.md` + `skill_knowledge/Rule Book - bo sung long-ghep.md`. Chỉ ĐỌC skill (AGENTS §16), mọi file ghi vào `thu2/`.

**Làm:**
1. `planning_document.md` có dòng `Nhánh: minimal-long-ghep` trước bảng cảnh; mọi cảnh đồ hoạ > 3 s là FS-T (mã FS1-FS4 + `thẻ người nói` ở ô Bố cục). FS không thẻ thì KHÔNG viết cụm "thẻ người nói" trong ô đó.
2. **Cắt thẳng cả hai chiều** A-roll ↔ FS-T: `transitionIn = "cut"`, không nhoè lớp hình (khác bài thử 1).
3. Render bản xem `output/kin_longghep.v1-catthang.mp4` (1080×1920, 30 fps). Trước khi render kiểm `bash tools/core/render-lock.sh status` trống.
4. Lưới 1 giây `qc/luoi_1s.v1.jpg`; lưới 4 mốc quanh mỗi nhát A ↔ FS-T `qc/luoi_cat.v1.jpg` (mốc viết bằng dấu chấm, ví dụ `--luc 13.90,14.20,14.50`).
5. `work/RESULT_thu2.md` ≤ 40 dòng: tỉ lệ A/FS-T/FS/B đo bằng lệnh, số nhát cắt mỗi chiều, lệnh nào FAIL và vì sao. Không tự chấm gu.

**Dừng khi:** footage hoặc transcript thiếu; render-lock bận quá 30 phút; một lệnh qc FAIL sau 3 vòng sửa (ghi rõ, không nới ngưỡng, không sửa bộ kiểm).

**Không làm:** không ghi `skills/**`, không đụng job luồng 1/2, không tải mạng, không commit.
