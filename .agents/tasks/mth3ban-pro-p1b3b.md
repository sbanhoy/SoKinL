# Task: bản Pro, P1b3b: cắt lại A-roll theo keep v3 (7 mảnh, nối theo ranh câu, lấy lại câu cầu nối)
<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=75
risk=R1
approved_by=lead
approved_at=2026-12-11
resource=normal
depends_on=mth3ban-pro-p1b3
subagents=no
constitution=
map_note=khong-doi: chỉ dựng bản cắt trong thư mục việc của bản Pro
muc_tieu_cha=M1208-KALLAWAY
write_scope=work/2026-12-08-mth-3ban/pro/work/**
write_scope=work/2026-12-08-mth-3ban/pro/NGHE-LAI.md
write_scope=work/2026-12-08-mth-3ban/pro/NGHE-LAI.v3.md
qc=python3 "$PWD/work/2026-12-08-mth-3ban/pro/qc/check_pro_p1b3b.py"
-->

Pro viết 10/12/2026 theo PHIEU-PRO-04 (anh Long nghe so mù: bản Pro đứt câu ở chỗ nối, vài đoạn bỏ quá nhiều). **Anh Long đã duyệt kịch bản v3 ngày 11/12 (nguyên văn «Duyệt»)** (`J/pro/KICH-BAN.md` mục v3). Làm **như phiếu `mth3ban-pro-p1b`** (bước 1–6, công cụ, cấm `skills/minimal-talking-head/`, không ghi `J/nguon/`, `J/pro/qc/`), khác ở dưới. Dùng lại mã của em ở `J/pro/work/p1/ma/` (p1b3_*.py).

## Khác lần trước
0. **Giữ bản cũ** (đổi tên, không xoá): `work/preprocessed_9x16.mp4` → `.v3.mp4`; `work/face_cut.json` → `.v3.json`; `work/p1/{keep_pro,cut_log,nghe_lai}.json` → `*.v3.json`; `J/pro/NGHE-LAI.md` → `NGHE-LAI.v3.md`.
1. **`keep_pro.nhap.json` v3** (Pro; em KHÔNG sửa): 7 mảnh `H, A1, A2, A3b, A4, B, C`. Mảnh gộp dài là đoạn LIỀN trên raw, chỉ bỏ những cụm ghi ở `bo_trong`. Mép theo `mep_vao`/`mep_ra` nếu có; mép giữ như bản v3 thì lấy đúng số trong `cut_log.v3.json`. Chép `vi` vào `keep_pro.json`.
2. **`nhip_pro.json` v2**: 6 chỗ nối. Thêm **rút lặng trong mảnh**: khoảng không lời > 1,2 s (theo mốc từ nghe lại không prompt, xác nhận bằng RMS) rút còn 0,70 s (anh Long chốt D2 11/12; số lấy từ `nhip_pro.json` `rut_lang`), cắt ở đáy thung lũng, fade 20 ms, lấp tiếng phòng thật; ghi `cut_log.json` khoá `rut` = `[{"id","raw0","raw1","con_s"}]`. Không rút chỗ có tiếng nói (ờ, à vẫn là tiếng: để nguyên).
3. **Nghe lại chỗ nối** → thêm khoá `noi` vào `nghe_lai.json`: với mỗi nối, whisper large-v3 không prompt trên đoạn `dialogue_out.wav` từ (hết mảnh trước − 1,5 s) tới (vào mảnh sau + 1,5 s), tính trên trục bản cắt → `{"sau","truoc","t0","t1","nghe"}`. Bảng `NGHE-LAI.md` thêm mục «Chỗ nối»: nối | lời gốc quanh nối | lời nghe | khớp %.
4. Độ dài dự kiến ~110–122 s; cổng K3 105–130 s.
5. Mép chỗ nào nghe lại thiếu chữ ở `nghe_mep` hoặc K9 trượt: đo RMS raw quanh mép, nới ≤ 0,30 s mỗi vòng, tối đa 2 vòng; ghi số đo vào `NGHE-LAI.md`.

## Acceptance
- [ ] `check_pro_p1b3b.py` in `KẾT QUẢ: ĐẠT` (K1–K9, K6b rút lặng).
- [ ] Bản v3 còn nguyên dưới tên `.v3`; không file nào ngoài write_scope; clip gốc nguyên.

## Dừng
- Ổ dưới 4 GiB: DỪNG ghi, `status=blocked`.
- Cụm `dau`/`cuoi`/`bo_trong` không tìm thấy trong `tim`, hoặc mép không lấy đủ chữ sau 2 vòng: `status=blocked`, ghi mảnh + số đo, không tự đổi chữ `vi`, `nghe_mep`, `nhip`.
- Bộ kiểm đỏ sau 2 vòng làm đúng spec: KHÔNG sửa bộ kiểm; `status=failed`, dán dòng đỏ.

## Lệch spec
Mỗi chỗ làm khác spec một dòng kèm lý do; không lệch thì ghi đúng chữ `không`.

## Nộp
`RESULT.md` (≤ 40 dòng) + `RESULT.json` ở `.agents/runs/mth3ban-pro-p1b3b/`: độ dài, LUFS + đỉnh, mép 7 mảnh (raw), các chỗ rút lặng, % khớp từng mảnh + toàn bài + từng nối, số dời khung, thời gian. Dán nguyên văn đầu ra `qc=`.
