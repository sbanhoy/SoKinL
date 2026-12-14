# Task: DSH dựng trọn video bằng skill dsh-talking-head — PHA 2/4: look + bản kế hoạch cảnh + plan.json
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=60
risk=R1
approved_by=anh-long-3011
resource=normal
depends_on=dsh-th-the-p1
subagents=no
constitution=
approved_at=2026-11-30T17:00+07:00
map_note=
muc_tieu_cha=M-MTH-SKILL
write_scope=work/2026-11-30-dsh-talking-head-the/**
qc=J="$PWD/work/2026-11-30-dsh-talking-head-the"; test -s "$J/work/planning_document.md" && test -s "$J/work/look.md" && test -s "$J/work/p3/plan.json" && test -s "$J/SOURCES.md" && test -s "$J/work/p2/RESULT_p2.md"
qc=J="$PWD/work/2026-11-30-dsh-talking-head-the"; bash ~/claude-bridge/checks/mth-tong.sh 12 "$J/qc/verify/p2.txt" python -X utf8 skills/minimal-talking-head/checks/check-mth-p2.py --job "$J" --sau-d2
-->

**Đọc trước:** `J/BRIEF.md` → `J/work/p1/RESULT_p1.md` (pha trước của chính em) → `skills/minimal-talking-head/SKILL.md` **P2** + "Bảng tra nhanh" → `skills/minimal-talking-head/skill_knowledge/` (Rule Book + 2 file bổ sung: phần chữ, cảnh toàn màn hình, thẻ tên, CTA, look) → `skills/minimal-talking-head/checks/check-mth-p2.FORMAT.md` (định dạng bảng kế hoạch mà bộ kiểm đọc) → `J/pipeline/README.md` (P2: `make_p2_table.py`, `build_plan_json.py`).

`J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-11-30-dsh-talking-head-the`. Python: `source ~/mth-env/env.sh; export MTH_JOB="$J"`.

**Pha 1 chốt ở bản 1b (điều phối quyết 30/11 20:30):** mốc chữ 4/4, check-mth-p1 8/9; nghe-nhip 2/7 là lỗi ĐÃ BIẾT, điều phối ghi nhận riêng — **KHÔNG làm lại P1**, không ghi vào `work/p1/`, `work/preprocessed_9x16*.mp4`, `work/transcript_ms.json`, `work/cut_log.json`. P2 dùng đúng các file đó như hiện có. Transcript thiếu dấu chấm ở vài chỗ hết câu (vd "5% / Bạn", "thôi / Cái", "30% / Đó"): khi chia dòng, coi chữ viết hoa sau khoảng nghỉ ≥ 0,45 s là đầu câu mới.

## Việc (SKILL.md P2, bước 1–5; D1, D2 em tự quyết theo BRIEF, ghi lý do)
1. **Look (D1):** `work/look.md` — 4 token màu + màu phụ (≥ 4 mã hex), dòng font (≥ 2 dòng; tiếng Việt Be Vietnam Pro — tìm file font trên máy, vd trong `J/remotion/public/fonts/`), preset chữ v2. Theo SKILL P2.1 (lượt 1–2: nền kem sáng + cụm nhấn vàng chuyển sắc).
2. **Bản kế hoạch:** `work/planning_document.md` — chia lời đã cắt (`work/transcript_ms.json`) thành dòng 0,5–4 s; mỗi dòng: mã cảnh · chữ nguyên văn (cụm nhấn `**…**`, ngắt dòng ` / `, không để 1 chữ cái đứng lẻ) · bố cục · chuyển động · asset · lý do · ô duyệt `[x]`. Thẻ tên + CTA theo BRIEF. Không B-roll (BRIEF) → bù bằng toàn màn hình đồ hoạ số liệu đúng chỗ (số → FS số; thuật ngữ mới → toàn màn hình).
3. `SOURCES.md` ở gốc J: mỗi số lên hình = câu anh nói + giây trong raw (+ "*tuỳ ngân hàng, tuỳ loại thẻ" cho 28–30 %).
4. `work/p3/plan.json` bằng bản chép `J/pipeline/build_plan_json.py` (sửa khối đường dẫn footage lượt 2 ~dòng 252 cho video này; truyền `--job "$J" --font <đường dẫn Be Vietnam Pro>`). Ghi kèm thiết kế ngắn `work/p2/thiet_ke.md` (mô-típ lặp, hook ↔ cảnh cuối, vì sao chọn từng FS).
5. Chạy 2 lệnh qc. FAIL: sửa kế hoạch (không sửa bộ kiểm), tối đa 2 vòng; lệch có lý do (vd tỉ lệ B-roll = 0 theo BRIEF) thì ghi vào RESULT kèm số đo.

## Nộp
`work/p2/RESULT_p2.md` (≤ 60 dòng): số dòng, tỉ lệ A-roll / toàn màn hình / thẻ, look đã chọn và vì sao, TỔNG bộ kiểm + FAIL kèm lý do, thời gian, **chỗ tài liệu skill thiếu/khó hiểu/sai**. Cộng `RESULT.md` + `RESULT.json` trong `.agents/runs/dsh-th-the-p2/`.
