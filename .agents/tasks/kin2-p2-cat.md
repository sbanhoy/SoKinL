# Task: Kin tập 2 — đo lại mép theo năng lượng, cắt và nối 35 mảnh (cơ khí)
<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=40
risk=R1
approved_by=anh-long-0612
resource=heavy
depends_on=kin2-p1b-chep-lai
subagents=no
constitution=
approved_at=2026-12-06T17:10+07:00
map_note=khong-doi: chỉ cắt nối bằng ffmpeg + python trong J
muc_tieu_cha=M1208-KALLAWAY
write_scope=work/2026-12-06-kin-tap2-dung/work/cat/**
qc=J="$PWD/work/2026-12-06-kin-tap2-dung"; test -s "$J/work/cat/noi_kin2.wav" && test -s "$J/work/cat/noi_kin2.mp4" && test -s "$J/work/cat/mep.json" && test -s "$J/work/cat/BANG-MEP.md"
qc=python3 "$PWD/work/2026-12-06-kin-tap2-dung/qc/kiem_cat.py"
-->

`J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-06-kin-tap2-dung`. Việc cơ khí: KHÔNG chọn lời, KHÔNG thêm/bớt/đổi thứ tự mảnh, KHÔNG sửa `keep_kin2.json`, KHÔNG sửa `J/qc/`.
Chỉ dùng `ffmpeg`, `ffprobe`, `python3` (numpy được). CẤM chạy, đọc để chép, hay ghi bất cứ gì trong `skills/minimal-talking-head/` (AGENTS.md §16). Mọi file ra, kể cả script, nằm trong `J/work/cat/`.

## Input
- `J/work/p1/keep_kin2.json` → `pieces`: 35 mảnh `{id, src, end, vi}` (giây trên raw). Mép là NHÁP theo mốc từ whisper, có thể lệch 1–4 s.
- `J/work/.tmp/audio48k.wav` (mono 48 kHz, 344,84 s) để đo. `J/raw/raw_clip.mp4` (HEVC 1920×1080 30 fps, AAC 48 kHz) để cắt hình.

## Việc
1. Viết `J/work/cat/do_mep.py`. Tính RMS khung 10 ms (bước 10 ms) trên `audio48k.wav`, ra dBFS tuyệt đối. Khung "có tiếng" = RMS ≥ −50 dBFS. "Đảo tiếng" = đoạn có tiếng liền nhau, hai đoạn cách nhau < 120 ms thì gộp.
2. Mỗi mảnh, theo thứ tự:
   - **Vào:** trong cửa sổ `[src−4, src+4]` tìm điểm bắt đầu đảo tiếng gần `src` nhất mà trước nó có ≥ 150 ms lặng. `src_moi = điểm đó − 0,10`. Không có thì giữ `src` (ghi `cach="giu-nhap"` cho đầu đó).
   - **Ra:** trong `[end−4, end+4]` tìm điểm kết thúc đảo tiếng gần `end` nhất mà sau nó có ≥ 150 ms lặng. `end_moi = điểm đó + 0,10`. Không có thì giữ `end`.
   - Ràng buộc: `src_moi ≥ end_moi` của mảnh trước (nếu lấn thì đặt `src_moi` = `end_moi` mảnh trước, ghi `cach` có `kep-truoc`); `src_moi < end_moi`; mỗi mép không lệch quá 4,5 s so với nháp. Mảnh nào hai mép nháp liền nhau (vd A2 end = A3 src = 39,6) mà ở đó không có lặng thì giữ nguyên mép nháp chung.
   - `cach`: chuỗi ngắn mô tả, vd `"vao:nang-luong,ra:nang-luong"`, `"vao:giu-nhap,ra:nang-luong"`.
3. `J/work/cat/mep.json`: `{"nguong_db":-50,"manh":[{"id","src_cu","end_cu","src","end","cach","nghi_sau"}],"tong_s":..}` theo đúng thứ tự keep. `nghi_sau` = khoảng lặng thật trên raw giữa `end` mảnh này và đảo tiếng kế tiếp (giây, 2 số lẻ). Làm tròn giây 3 số lẻ.
4. Cắt + nối: `J/work/cat/cat_noi.sh` (hoặc python gọi ffmpeg). Mỗi mảnh cắt chính xác mẫu (filter `atrim`/`trim` hoặc `-ss` sau `-i`, re-encode), fade 8 ms hai đầu để không lách tách, nối liền không chèn lặng:
   - `J/work/cat/noi_kin2.wav`: PCM 48 kHz mono.
   - `J/work/cat/noi_kin2.mp4`: H.264 `-crf 20 -preset veryfast`, 1920×1080 30 fps, AAC 192k, hình và tiếng khớp nhau (cùng mép). Thời lượng mp4 lệch wav ≤ 0,3 s.
5. `J/work/cat/BANG-MEP.md`: bảng `| id | nháp src–end | mới src–end | Δvào | Δra | dài | nghỉ sau | cách |`, rồi dòng tổng; cuối file liệt kê riêng các mảnh có |Δ| > 1,0 s ở bất kỳ mép nào (để Opus nghe kỹ).
6. Chạy 2 lệnh `qc=` ở meta, dán nguyên văn kết quả vào `RESULT.md`.

## Acceptance
- [ ] 4 file `noi_kin2.wav`, `noi_kin2.mp4`, `mep.json`, `BANG-MEP.md` trong `J/work/cat/`.
- [ ] `qc/kiem_cat.py` in `KẾT QUẢ: ĐẠT` (35 mảnh, đúng thứ tự, không chồng, tổng 150–200 s, wav/mp4 khớp tổng).
- [ ] Không file nào ngoài `J/work/cat/`.

## Dừng
- `ffmpeg`/numpy thiếu → `status=blocked`, ghi lỗi nguyên văn, không tự cài.
- Tổng ngoài 150–200 s sau khi làm đúng luật trên → KHÔNG tự đổi ngưỡng/đệm cho lọt; `status=failed`, ghi tổng thật và 5 mảnh đổi dài nhiều nhất.

## Lệch spec
Mỗi chỗ làm khác spec một dòng kèm lý do; không lệch thì ghi đúng chữ `không`.

## Nộp
`RESULT.md` (≤ 40 dòng) + `RESULT.json` trong `.agents/runs/kin2-p2-cat/`: tổng giây, số mảnh giữ nháp, các mảnh |Δ| > 1 s, thời gian chạy.
