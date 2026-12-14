# Task: DSH dựng trọn video bằng skill dsh-talking-head — PHA 3/4: dựng hình Remotion + render + khoá hình
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=150
risk=R1
approved_by=anh-long-3011
resource=heavy
depends_on=dsh-th-the-p2
subagents=no
constitution=
approved_at=2026-11-30T17:00+07:00
map_note=
muc_tieu_cha=M-MTH-SKILL
write_scope=work/2026-11-30-dsh-talking-head-the/**
qc=J="$PWD/work/2026-11-30-dsh-talking-head-the"; V=$(cat "$J/video/KHOA.txt"); test -n "$V" && test -s "$J/video/visual_render_1080p.$V.mp4" && test -s "$J/video/visual_render_1080p.$V.bare.mp4" && test -s "$J/work/remotion/scene_manifest.json" && test -s "$J/qc/p3/luoi_$V.jpg" && test -s "$J/work/p3/RESULT_p3.md"
qc=J="$PWD/work/2026-11-30-dsh-talking-head-the"; V=$(cat "$J/video/KHOA.txt"); bash ~/claude-bridge/checks/mth-tong.sh 29 "$J/qc/verify/p3.txt" python -X utf8 skills/minimal-talking-head/checks/check-mth-p3.py --job "$J" --video "$J/video/visual_render_1080p.$V.mp4" --bare "$J/video/visual_render_1080p.$V.bare.mp4" --manifest "$J/work/remotion/scene_manifest.json" --footage "$J/work/preprocessed_9x16.mp4" --src "$J/remotion/src" --entry "$J/remotion/src/dsh/Main.tsx" --dur-min 80 --dur-max 110 --nen-sang-theo-anh
-->

**Đọc trước:** `J/BRIEF.md` → `J/work/p2/RESULT_p2.md`, `J/work/planning_document.md`, `J/work/look.md`, `J/work/p3/plan.json` → `skills/minimal-talking-head/SKILL.md` **P3** → Rule Book bổ sung lượt 2 mục A + E (luật 21–23: V05 rộng ≤ 864 px, LookProvider bắt buộc, SpeechStack truyền preset) → gu-kit `J/remotion/src/gu/` (`presetChuV2.ts`, `Text.tsx`, `SpeechBlock.tsx`, `fonts`) → mẫu video đủ `J/remotion/src/luot1/` + mẫu 1 khối chữ preset v2 `skills/minimal-talking-head/remotion/src/thu/{Cap6Thu,DshCap12}.tsx` (chỉ đọc) → mẫu render `skills/minimal-talking-head/render/p3l2_render.sh` (chỉ đọc; viết bản của em trong J). **Không đọc `S/remotion/src/luot2/`.**

`J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-11-30-dsh-talking-head-the`. Dự án Remotion của em: `J/remotion` (đã có node_modules).

## Việc (SKILL.md P3; D3, D4, D5 em tự quyết theo BRIEF, ghi lý do)
1. Footage: chép (`cp -c`) `J/work/preprocessed_9x16*.mp4` vào `J/remotion/public/dsh/`; `plan.json` vào `J/remotion/src/dsh/`.
2. **Mã:** `J/remotion/src/dsh/Main.tsx` (+ file cảnh riêng nếu cần), composition id **`DshThe`** (1080×1920, 30 fps, độ dài theo plan) thêm vào `J/remotion/src/Root.tsx`. Chỉ dùng gu-kit: chữ qua `<GuText>`/`SpeechStack` với `PRESET_CHU_V2`; bọc `<LookProvider look={makeLook(...)}>`; `setVideoFont` Be Vietnam Pro; màu qua `useLook()`; xuất `scene_manifest.json` như luot1 làm; có chế độ nền không chữ (bare) như luot1.
3. **Mẫu chữ (D4):** trước khi render cả bài, render 3 khung tĩnh (hook, 1 BODY, 1 toàn màn hình) → xem ảnh; chạy `skills/minimal-talking-head/checks/check-mth-chu.py` (đọc `--help`) trên 1 khối cận + 1 khối trung (ghi số C1/C2/C3; C1 chỉ tin ở chữ ≥ 60 px — luật 24).
4. **Render** (khoá `/tmp/mth-render.lock`, `trap` nhả): script của em `J/render.sh <nhãn>` → `J/video/visual_render_1080p.<nhãn>.mp4` + `.<nhãn>.bare.mp4`, manifest → `J/work/remotion/scene_manifest.json`. Tối đa **4 lần render cả bài**.
5. **QA:** chạy bộ kiểm P3 ở meta với `--save-frames "$J/qc/p3/khung_<nhãn>"` rồi ghép 12 khung thành `J/qc/p3/luoi_<nhãn>.jpg`; **mở xem lưới** (đường dẫn tuyệt đối): chữ không đè mắt/miệng, không chạm mép (vùng an toàn 90 px, đáy ≤ 1680 px), đúng chính tả + dấu tiếng Việt, số khớp lời anh, thẻ tên + CTA đúng BRIEF. Lỗi → sửa, render lại (trong giới hạn 4 lần). Lệch có lý do đã chấp nhận ở lượt 1–2 (Q05 chữ dưới cằm khi máy thấp, Q07 thẻ tên qua điểm cắt, Q14 không B-roll) → ghi RESULT kèm số đo.
6. **Khoá hình (D5):** ghi nhãn bản khoá vào `J/video/KHOA.txt` (vd `v2`, một dòng).

## Nộp
`work/p3/RESULT_p3.md` (≤ 60 dòng): file mã, số lần render + thời gian mỗi lần, số đo chữ (check-mth-chu), TỔNG bộ kiểm + FAIL kèm lý do, em thấy gì trên lưới, bản khoá, **chỗ tài liệu skill thiếu/khó hiểu/sai**. Cộng `RESULT.md` + `RESULT.json` trong `.agents/runs/dsh-th-the-p3/`.
