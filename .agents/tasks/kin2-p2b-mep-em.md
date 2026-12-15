# Task: Kin tập 2 — nới mép chống hụt chữ, cắt nối lại, nghe lại bản nối (cơ khí)
<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=45
risk=R1
approved_by=anh-long-0612
resource=heavy
depends_on=kin2-p2-cat
subagents=no
constitution=
approved_at=2026-12-06T19:00+07:00
map_note=khong-doi: chỉ cắt nối bằng ffmpeg + python trong J
muc_tieu_cha=M1208-KALLAWAY
write_scope=work/2026-12-06-kin-tap2-dung/work/cat/**
qc=J="$PWD/work/2026-12-06-kin-tap2-dung"; test -s "$J/work/cat/noi_kin2.wav" && test -s "$J/work/cat/noi_kin2.mp4" && test -s "$J/work/cat/NGHE-LAI.md" && test -s "$J/work/cat/mep.v4-dsh.json"
qc=python3 "$PWD/work/2026-12-06-kin-tap2-dung/qc/kiem_cat.py"
-->

`J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-06-kin-tap2-dung`. Anh Long nghe bản v3: «hơi hơi hụt chữ». Việc này là **cơ khí đo bằng số**. KHÔNG chọn lời, KHÔNG thêm/bớt/đổi thứ tự mảnh, KHÔNG sửa `J/work/p1/keep_kin2.json`, KHÔNG sửa `J/qc/`, KHÔNG xoá file `*.v1-*`, `*.v2-*`, `*.v3-*`.
Chỉ dùng `ffmpeg`, `ffprobe`, `python3` (numpy được), whisper qua `source ~/mth-env/env.sh` (faster_whisper large-v3). CẤM chạy, đọc, ghi gì trong `skills/minimal-talking-head/` (AGENTS.md §16). Mọi file ra nằm trong `J/work/cat/`.

## Input
- `J/work/cat/mep.json` (bản v3, 38 mảnh, Opus đã sửa tay; bản sao `mep.v3-opus.json`). Lời từng mảnh ở `keep_kin2.json` trường `vi`.
- `J/work/.tmp/audio48k.wav` (đo), `J/raw/raw_clip.mp4` (cắt hình). `J/work/cat/cat_noi.py` (script nối đã chạy đúng ở v1–v3, dùng lại).
- Mức ồn nền raw ≈ −60 dBFS. Đảo tiếng = RMS khung 10 ms ≥ −50 dBFS, gộp khi cách < 120 ms.

## Việc
1. Viết `J/work/cat/mem_mep.py`, đọc `mep.json`, ghi `mep.v4-dsh.json` rồi chép đè `mep.json`. Với **mỗi mép không liền** (mép liền = `end` mảnh này bằng `src` mảnh sau trong 5 ms: giữ nguyên, không đụng):
   - **Mép ra, có lặng sau đảo cuối:** từ điểm hết đảo tiếng cuối của mảnh, đi tới đến khi RMS (khung 10 ms) ≤ −55 dBFS liên tục 50 ms, cộng 0,08 s. Tối thiểu 0,20 s sau điểm hết đảo. Không vượt nửa khoảng lặng tới đảo tiếng kế trên raw.
   - **Mép vào, có lặng trước đảo đầu:** từ điểm bắt đầu đảo đầu, lùi đến khi RMS ≤ −55 dBFS liên tục 50 ms, trừ 0,05 s. Tối thiểu 0,15 s trước điểm bắt đầu. Không lùi quá nửa khoảng lặng tới đảo tiếng trước.
   - **Mép giữa đảo** (tiếng nói chạy liền qua mép, tức RMS trong 80 ms phía ngoài mép > −50 dBFS; hiện là A1 ra, A2 ra, A2b ra và các mép vào tương ứng của A1b, A2, A2b, A2c nếu có): KHÔNG nới. Dời mép tới **đáy thung lũng sâu nhất** (RMS khung 5 ms, bước 1 ms) trong ±0,12 s quanh mép hiện tại; ghi `"giua_dao": ["ra"]` / `["vao"]` / cả hai vào mảnh đó.
   - Không mảnh nào chồng mảnh sau; mép lệch ≤ 4,5 s so với `src_cu`/`end_cu`.
   - Ghi thêm trường `cach` nối đuôi `; v4:<ra-mem|vao-mem|ra-day|vao-day>`.
2. Sửa `cat_noi.py` (hoặc tham số) để fade **12 ms** hai đầu ở mép thường, **20 ms** ở mép `giua_dao`; mép liền thì không fade. Chạy lại ra `noi_kin2.wav` + `noi_kin2.mp4` (đè bản hiện hành; bản v3 đã có sao lưu `*.v3-opus.*`).
3. **Nghe lại bản nối** → `J/work/cat/NGHE-LAI.md`. Gom các mảnh liên tiếp thành cửa sổ ≥ 6 s **trên bản nối `noi_kin2.wav`** (không phải raw). Mỗi cửa sổ chạy whisper (`language="vi"`, `beam_size=5`, `condition_on_previous_text=False`). Bảng: `| mảnh (vd A1–A3) | t0–t1 trên bản nối | lời duyệt (nối các vi) | lời nghe được | % từ khớp |`. % từ khớp = số từ của lời duyệt (bỏ dấu câu, chữ thường) có mặt trong lời nghe / tổng từ lời duyệt. Cuối file liệt kê cửa sổ < 85 %. Mọi id mảnh phải xuất hiện trong cột mảnh (dạng `A1–A3` tính cả mảnh ở giữa thì liệt kê đủ id, vd `A1, A1b, A2, A2b, A2c, A3`).
4. Cập nhật `BANG-MEP.md`: thêm phần «v4 nới mép» bảng `| id | v3 src–end | v4 src–end | Δvào | Δra | cách v4 |` và tổng giây mới.
5. Chạy 2 lệnh `qc=` ở meta, dán nguyên văn kết quả vào `RESULT.md`.

## Acceptance
- [ ] `qc/kiem_cat.py` in `KẾT QUẢ: ĐẠT` (đã có phép kiểm hụt chữ: mép không liền phải ≤ −50 dBFS hai phía, mép giữa đảo phải ở đáy thung lũng; và phép kiểm rơi lời, NGHE-LAI đủ mảnh, tổng 150–220 s).
- [ ] `NGHE-LAI.md` đủ 38 mảnh, có cột % khớp và danh sách cửa sổ < 85 %.
- [ ] Không file nào ngoài `J/work/cat/`; file `*.v1-*`, `*.v2-*`, `*.v3-*` còn nguyên.

## Dừng
- Thiếu ffmpeg/numpy/whisper → `status=blocked`, ghi lỗi nguyên văn, không tự cài.
- `kiem_cat.py` đỏ sau khi làm đúng luật → KHÔNG đổi ngưỡng cho lọt; `status=failed`, dán dòng đỏ và số đo mép đó.

## Lệch spec
Mỗi chỗ làm khác spec một dòng kèm lý do; không lệch thì ghi đúng chữ `không`.

## Nộp
`RESULT.md` (≤ 40 dòng) + `RESULT.json` trong `.agents/runs/kin2-p2b-mep-em/`: tổng giây v4, số mép nới, số mép giữa đảo, các cửa sổ < 85 %, thời gian chạy.
