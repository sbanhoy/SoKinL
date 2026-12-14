# Task: DSH dựng trọn video — VIỆC SỬA HẸP P3b + P4b: chú thích lãi suất, hộp số tràn thẻ, render v4, master lại
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=60
risk=R1
approved_by=anh-long-3011
resource=heavy
depends_on=dsh-th-the-p4
subagents=no
constitution=
approved_at=2026-11-30T22:00+07:00
map_note=
muc_tieu_cha=M-MTH-SKILL
write_scope=work/2026-11-30-dsh-talking-head-the/**
qc=J="$PWD/work/2026-11-30-dsh-talking-head-the"; V=$(cat "$J/video/KHOA.txt"); M=$(cat "$J/output/KHOA.txt"); test "$V" != v3 && test -s "$J/video/visual_render_1080p.$V.mp4" && test -s "$J/video/visual_render_1080p.$V.bare.mp4" && test -s "$J/output/final_master_1080x1920.$M.mp4" && test -s "$J/output/thu/${M}_xem_nhanh_720.mp4" && test -s "$J/qc/p3/sua_$V/chu_thich.jpg" && test -s "$J/work/p3/RESULT_p3b.md" && test -s "$J/video/visual_render_1080p.v3.mp4"
qc=J="$PWD/work/2026-11-30-dsh-talking-head-the"; n=$(cat "$J/remotion/src/dsh/plan.json" "$J/remotion/src/dsh/Main.tsx" | grep -c "tuỳ ngân hàng, tuỳ loại thẻ"); test "$n" -ge 1
qc=J="$PWD/work/2026-11-30-dsh-talking-head-the"; V=$(cat "$J/video/KHOA.txt"); bash ~/claude-bridge/checks/mth-tong.sh 30 "$J/qc/verify/p3b.txt" python -X utf8 skills/minimal-talking-head/checks/check-mth-p3.py --job "$J" --video "$J/video/visual_render_1080p.$V.mp4" --bare "$J/video/visual_render_1080p.$V.bare.mp4" --manifest "$J/work/remotion/scene_manifest.json" --footage "$J/work/preprocessed_9x16.mp4" --src "$J/remotion/src" --entry "$J/remotion/src/dsh/Main.tsx" --dur-min 80 --dur-max 110 --nen-sang-theo-anh
qc=J="$PWD/work/2026-11-30-dsh-talking-head-the"; M=$(cat "$J/output/KHOA.txt"); V=$(cat "$J/video/KHOA.txt"); bash ~/claude-bridge/checks/mth-tong.sh 8 "$J/qc/verify/p4b.txt" python -X utf8 skills/minimal-talking-head/checks/check-mth-p4.py --job "$J" --master "$J/output/final_master_1080x1920.$M.mp4" --locked "$J/video/visual_render_1080p.$V.mp4" --nhac 18 --sfx-nghe
qc=J="$PWD/work/2026-11-30-dsh-talking-head-the"; M=$(cat "$J/output/KHOA.txt"); python -X utf8 skills/minimal-talking-head/checks/check-mth-sync.py --job "$J" --main "$J/output/final_master_1080x1920.$M.mp4" --manifest "$J/work/remotion/scene_manifest.json" > "$J/qc/verify/sync_b.txt" 2>&1; grep -q "^PASS Y1" "$J/qc/verify/sync_b.txt" && grep -q "^PASS Y2" "$J/qc/verify/sync_b.txt" && grep -q "^PASS Y4" "$J/qc/verify/sync_b.txt"
-->

**Bối cảnh:** P3 (khoá `v3`, 30/32) và P4 của em đã xong. Điều phối soi lưới `qc/p3/luoi_v3.jpg` thấy 2 lỗi mà bộ kiểm không bắt. Luật BRIEF giữ nguyên (một render mỗi lúc + `/tmp/mth-render.lock`, giữ bản cũ, không sửa bộ kiểm, không đọc `S/remotion/src/luot2/`).

`J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-11-30-dsh-talking-head-the`. Python: `source ~/mth-env/env.sh; export MTH_JOB="$J"; cd "$J/pipeline"`.

## Lỗi phải sửa (CHỈ 2 lỗi này — không đổi gì khác trong hình, nhịp, cue, mức tiếng)
1. **Thiếu chú thích lãi suất (lỗi sự thật, quyết định anh Long trong BRIEF):** cảnh dòng 37 (FS2 "28–30 %") — `planning_document.md` ghi "chú thích 26 px dưới số: tuỳ ngân hàng, tuỳ loại thẻ" nhưng chữ đó không vào `plan.json`/`Main.tsx`, nên không lên hình. Sửa: số thành **"28–30 %*"** (có dấu *), dưới số dòng **"*tuỳ ngân hàng, tuỳ loại thẻ"** (đúng chuỗi này, dấu "uỳ"), cỡ ≥ 30 px, màu qua `useLook()`, tương phản ≥ 4,5:1 trên nền kem, hiện suốt cảnh (không trôi ra ngoài thẻ). Ghi luôn vào `remotion/src/dsh/plan.json` (cảnh 37) để bảng ↔ plan ↔ mã khớp.
2. **Hộp vàng tràn mép thẻ:** "28 triệu 500" và "29 triệu 400" — hộp nhấn vàng chạm/vượt mép thẻ kem. Sửa: hộp nằm trọn trong thẻ, cách mép thẻ ≥ 24 px mỗi bên (thu cỡ chữ số nếu cần, mọi thẻ số cùng một quy tắc; giữ bề ngang ≤ 864 px — V05).

## Việc
1. Giữ `video/KHOA.txt` cũ (`v3`) và `output/KHOA.txt` cũ: chép thành `KHOA.v3.txt` / `KHOA.<nhãn cũ>.txt` trước khi ghi đè.
2. Sửa mã → render **một lần** nhãn `v4` (chính + bare + manifest) bằng `render.sh` của em → `video/KHOA.txt` = `v4`.
3. Trích khung **trên bản v4** vào `qc/p3/sua_v4/`: `chu_thich.jpg` (giữa cảnh 37), `so_28tr500.jpg`, `so_29tr400.jpg`, và khung cuối mỗi thẻ số (khi hộp đã vào hết) — mở xem bằng mắt, ghi vào RESULT số px từ mép hộp tới mép thẻ.
4. Master lại **giữ nguyên nhạc + cue + mức của P4** (`p4d_master.py ... --locked video/visual_render_1080p.v4.mp4 --out <nhãn mới>` với đúng cờ P4 đã dùng; `--giu-cues` nếu cần) → `output/KHOA.txt` = nhãn mới → bản xem nhanh `output/thu/<nhãn>_xem_nhanh_720.mp4` (scale 720:-2, giữ tiếng).
5. Chạy 5 lệnh qc. P3 không được tụt dưới 30/32 (bản v3 đạt 30). FAIL: sửa đúng chỗ, tối đa 1 render nữa (`v5`). Đồng bộ: Y1/Y2/Y4 phải PASS; Y3 điều phối đã xem phép đo "dải trên 42 %" của em ở P4 và ghi nhận riêng (bộ kiểm so cả khung có chữ + chuyển sắc đáy) — em KHÔNG cần sửa Y3, không sửa bộ kiểm.

## Nộp
`work/p3/RESULT_p3b.md` (≤ 30 dòng): sửa gì (file:dòng), số đo khung, TỔNG từng bộ kiểm, thời gian, **vì sao chú thích rơi mất giữa planning → plan.json** (bước/script nào làm rơi — chỗ skill cần vá). Cộng `RESULT.md` + `RESULT.json` trong `.agents/runs/dsh-th-the-p34b/`.
