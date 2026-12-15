# Task: bản Pro, P2a: chữ có mốc trên bản cắt + số đo cho bảng cảnh (cơ khí của P2)
<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=60
risk=R1
approved_by=
approved_at=
resource=normal
depends_on=mth3ban-pro-p1b3b
subagents=no
constitution=
map_note=khong-doi: chỉ ghi trong thư mục việc của bản Pro
muc_tieu_cha=M1208-KALLAWAY
write_scope=work/2026-12-08-mth-3ban/pro/work/transcript_ms.json
write_scope=work/2026-12-08-mth-3ban/pro/work/planning_document.md
write_scope=work/2026-12-08-mth-3ban/pro/work/planning_document.nhap.md
write_scope=work/2026-12-08-mth-3ban/pro/work/p2/**
write_scope=work/2026-12-08-mth-3ban/pro/work/.tmp/**
qc=python3 "$PWD/work/2026-12-08-mth-3ban/pro/qc/check_pro_p2a.py"
-->

> **TẠM GIỮ (Pro, 11/12):** chưa giao. Bản cắt đổi sang v3 (`p1b3b`, 7 mảnh, ~110–122 s); bảng dòng trong `make_plan_pro.py` còn mốc của bản v1. Pro dựng lại bảng trên bản cắt v3 rồi sửa phiếu này và báo chỉ huy.

Pro viết 10/12/2026 (PHIEU-PRO-03, bước P2). `J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-08-mth-3ban`, `P` = `J/pro`.
Bảng cảnh (phần gu) Pro đã viết: `P/work/p2/make_plan_pro.py` (bảng dòng nằm trong script) → `P/work/planning_document.md` (cột Lời đang là NHÁP). Phiếu này chỉ làm phần máy.

## Công cụ (dùng chung, không cài gì)
- Whisper: `source ~/mth-env/env.sh` rồi `$MTH_PY`, `faster_whisper` large-v3 `device=cpu compute_type=int8`, `language="vi"`, `word_timestamps=True` (mẫu `J/qc/nghe_whisper.py`, `P/work/p1/ma/p1b3_nghe.py`).
- Tiếng bản cắt: `P/work/.tmp/dialogue_out.wav` (có từ P1b3); thiếu thì tách từ `P/work/preprocessed_9x16.mp4` vào `P/work/.tmp/`.
- Mã của em đặt ở `P/work/p2/ma/`. KHÔNG đọc/ghi/chạy gì trong `skills/minimal-talking-head/` NGOÀI việc chạy `checks/check-mth-p2.py` (chỉ đọc) ở bước 5. Không ghi `J/nguon/`, `P/qc/`, `P/work/p1/`, không sửa bộ kiểm, không sửa bảng dòng trong `make_plan_pro.py`.

## Việc
1. **`P/work/transcript_ms.json`** (trục bản cắt 0–96,867 s): `{"duration_ms": 96867, "speakers": {"long": "anh Long"}, "words": [{"w", "t0", "t1", "spk": "long"}]}`, `t0/t1` mili-giây.
   - Chữ = chữ duyệt `vi` trong `P/work/p1/keep_pro.json` theo đúng thứ tự mảnh của `P/work/p1/cut_log.json` (tên riêng viết đúng: Arthur Brooks, Kallaway, V7, minimal talking-head, 17; tách mỗi tiếng một từ, giữ dấu câu dính vào từ).
   - Mốc = whisper có `word_timestamps` chạy trên `dialogue_out.wav` theo từng mảnh (cửa sổ = mảnh ± 0,3 s, `initial_prompt` = chữ duyệt của mảnh), gióng chữ duyệt với chữ nghe được bằng `difflib`; từ không gióng được thì chia đều trong khoảng giữa hai từ gióng được hai bên. Không từ nào ra ngoài mảnh của nó (cut_log `t_ra0..t_ra1`).
2. Giữ bản nháp: chép `P/work/planning_document.md` → `planning_document.nhap.md`. Rồi chạy `python3 P/work/p2/make_plan_pro.py` (script tự đọc `transcript_ms.json`, ghi lại `planning_document.md`).
3. **`P/work/p2/moc_check.json`**: với mỗi mốc nối giữa 2 dòng của bảng (46 mốc, đọc cột t1 của dòng 1–46 trong `planning_document.md`): `{"dong": n, "t": giây, "trong_tu": true/false, "tu": "<chữ nếu rơi giữa từ>", "cach_khe_s": <khoảng tới khe giữa hai từ gần nhất>, "khe_goi_y": <giây giữa khe đó>}`.
4. **`P/work/p2/lang_dai.json`**: mọi khoảng lặng ≥ 1,0 s trong `dialogue_out.wav` (RMS cửa sổ 10 ms, ngưỡng nói = phân vị 10 + 10 dB như `NGHE-LAI.md`, lặng = dưới ngưỡng liền nhau): `[{"t0", "t1", "dai_s", "manh": "<id mảnh>", "truoc": "<từ trước>", "sau": "<từ sau>"}]`.
5. **`P/work/p2/mo_den.json`**: whisper KHÔNG prompt cửa sổ 65,9–69,0 s của `dialogue_out.wav` (đầu mảnh B1): `{"nghe": "<lời>", "tu": [{w, t0, t1}], "co_mo_den": true/false, "t_het_mo_den": <giây hoặc null>}`.
6. **`P/work/p2/check_p2.txt`**: chạy `python3 skills/minimal-talking-head/checks/check-mth-p2.py --job "$J/pro"` (KHÔNG `--sau-d2`), ghi nguyên văn đầu ra. Trượt mục nào cũng không sửa gì: Pro đọc và quyết. (Biết trước: K7 «nền sáng ≤ 2» sẽ trượt vì D1 anh chọn kem.)
7. Chạy `qc=`, dán nguyên văn vào RESULT.

## Dừng
- Ổ dưới 4 GiB (`df -h .`): dừng ghi, `status=blocked`.
- Whisper lỗi hoặc gióng chữ được < 70 % từ của một mảnh: ghi mảnh đó vào RESULT, vẫn làm các bước khác, `status=partial`.
- Không sửa bảng dòng, không sửa bộ kiểm để qua.

## Nộp
`RESULT.md` (≤ 40 dòng) + `RESULT.json` ở `.agents/runs/mth3ban-pro-p2a/`: số từ, % gióng từng mảnh, số mốc rơi giữa từ (kèm 5 mốc xa khe nhất), các khoảng lặng ≥ 1,0 s, kết luận «mờ đen», đầu ra `check-mth-p2.py` (tóm tắt mục trượt), kết quả `qc=`.
