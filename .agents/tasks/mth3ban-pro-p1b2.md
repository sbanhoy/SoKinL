# Task: bản Pro, P1b lần 2: cắt lại A-roll 9:16 bản dài 11 mảnh (~95 s), sửa mép mất chữ
<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=60
risk=R1
approved_by=lead
approved_at=2026-12-09T21:00+07:00
resource=normal
depends_on=mth3ban-pro-p1b
subagents=no
constitution=
map_note=khong-doi: chỉ dựng bản cắt trong thư mục việc của bản Pro
muc_tieu_cha=M1208-KALLAWAY
write_scope=work/2026-12-08-mth-3ban/pro/work/**
write_scope=work/2026-12-08-mth-3ban/pro/NGHE-LAI.md
write_scope=work/2026-12-08-mth-3ban/pro/NGHE-LAI.v1.md
qc=python3 "$PWD/work/2026-12-08-mth-3ban/pro/qc/check_pro_p1b.py"
-->

Pro viết 09/12/2026 tối, sau khi anh Long chọn **giữ đủ 11 mảnh (~95 s)**. Chỉ huy giao. Làm **đúng như phiếu `mth3ban-pro-p1b`** (`J/pro/tasks/mth3ban-pro-p1b.md`: bước 1–6, công cụ, cấm `skills/minimal-talking-head/`, không ghi `J/nguon/`, `J/pro/qc/`), chỉ khác ở các điểm dưới. Dùng lại mã của em ở `J/pro/work/p1/ma/`.

## Khác lần 1
0. **Giữ bản cũ trước khi ghi** (đổi tên, không xoá): `work/preprocessed_9x16.mp4` → `preprocessed_9x16.v1.mp4`; `work/face_cut.json` → `face_cut.v1.json`; `work/p1/{keep_pro,cut_log,nghe_lai}.json` → `*.v1.json`; `J/pro/NGHE-LAI.md` → `NGHE-LAI.v1.md`.
1. **`keep_pro.nhap.json` đã sang v2** (Pro sửa; em KHÔNG sửa): chữ `vi` của A1b đổi, `tim` của H/A2/C2 nới, thêm `mep_vao` (A4, C2) và `nghe_mep`. Chép lại `vi` mới vào `keep_pro.json`.
2. **Sửa 5 mép lần 1 làm mất chữ** (bộ kiểm v2 đo ra trên `nghe_lai.v1.json`):
   - H mép ra phải đủ «khuya» (v1 dừng 29,48, nghe lại hết ở «phút»).
   - A2 mép ra phải đủ «này» (v1 dừng 49,573, nghe lại hết ở «video»).
   - A4 mép vào phải đủ «để em»: vào ở đáy thung lũng ngay sau chữ «Callaway» của A3b (v1 vào 76,80 làm mất 76,50–76,80). Nếu A3b và A4 dính nhau không có thung lũng, cho A3b ra sớm hơn ở đáy sau «Callaway», không cắt vào «để».
   - B1 mép vào phải đủ «Sau» (v1 nghe lại bắt đầu «khi anh nói»).
   - C2 mép vào phải đủ «Rồi»: đáy thung lũng giữa «đi» (~154,48) và «rồi» (~155,30) theo `transcript_prompt.json` (v1 vào 155,44).
   - Mỗi mép: đo đảo tiếng RMS 10 ms ở raw, nghe lại; vẫn thiếu thì nới thêm ≤ 0,30 s mỗi vòng, tối đa 2 vòng; ghi số đo vào `NGHE-LAI.md`.
3. Độ dài đích 85–100 s (bộ kiểm v2). Nhịp, tiếng −14 LUFS, khung tĩnh giữ như lần 1 (khung có thể giữ số dời lần 1 nếu mẫu mặt vẫn đạt).
4. **Bộ kiểm v2** (`check_pro_p1b.py`, bản cũ `check_pro_p1b.v1.py`): K3 85–100 s; K5 = chữ ở `nghe_mep` phải có trong 3 từ đầu / 3 từ cuối whisper nghe được của từng mảnh, khớp toàn bài ≥ 0,80, từng mảnh ≥ 0,65. Whisper nghe sai tên riêng (Arthur Brooks, Kallaway) KHÔNG còn làm trượt; mất chữ ở mép thì trượt.

## Acceptance
- [ ] `check_pro_p1b.py` in `KẾT QUẢ: ĐẠT`.
- [ ] Bản v1 còn nguyên dưới tên `.v1`; không file nào ngoài write_scope; clip gốc nguyên.

## Dừng
- Ổ dưới 4 GiB: DỪNG ghi, `status=blocked`.
- Mép không lấy đủ chữ sau 2 vòng nới (ví dụ chữ dính liền mảnh kề): `status=blocked`, ghi mảnh, số đo đảo tiếng, không tự đổi chữ `vi` hay `nghe_mep`.
- Bộ kiểm đỏ sau 2 vòng làm đúng spec: KHÔNG sửa bộ kiểm; `status=failed`, dán dòng đỏ.

## Lệch spec
Mỗi chỗ làm khác spec một dòng kèm lý do; không lệch thì ghi đúng chữ `không`.

## Nộp
`RESULT.md` (≤ 40 dòng) + `RESULT.json` ở `.agents/runs/mth3ban-pro-p1b2/`: độ dài, LUFS + đỉnh, mép mới của H/A2/A4/B1/C2 (v1 → v2), % khớp từng mảnh + toàn bài, số dời khung, thời gian chạy. Dán nguyên văn đầu ra `qc=`.
