# Task: 3 bản từ một clip, S0 dữ kiện chung (cơ khí)
<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=40
risk=R1
approved_by=lead
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-08T23:42+07:00
map_note=khong-doi: chỉ trích dữ kiện từ clip vào work/2026-12-08-mth-3ban/nguon/
muc_tieu_cha=M1208-KALLAWAY
write_scope=work/2026-12-08-mth-3ban/nguon/**
qc=python3 "$PWD/work/2026-12-08-mth-3ban/qc/check_s0.py"
-->

`J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-08-mth-3ban`. Anh Long quay clip bằng điện thoại, giao 3 bên (DSH, Pro, Gem) mỗi bên dựng một bản. Việc này là **cơ khí, đo bằng số**: trích dữ kiện chung từ clip để cả ba dùng cùng một nguồn. KHÔNG chọn lời, KHÔNG cắt, KHÔNG dựng, KHÔNG sửa clip gốc, KHÔNG sửa `J/qc/`, KHÔNG sửa chữ whisper. CẤM chạy, đọc, ghi gì trong `skills/minimal-talking-head/` (AGENTS.md §16). Công cụ: `ffmpeg`, `ffprobe`, `python3` (numpy được), whisper qua `source ~/mth-env/env.sh` (faster_whisper large-v3). Mọi file ra nằm trong `J/nguon/`.

## Input
`J/nguon/VID_20261208_232341.mp4` (503 726 227 byte, tải từ Drive của anh lúc 23:37). Chưa ai xem nội dung: ngôn ngữ, độ dài, chiều khung lấy từ số đo.

## Việc
1. `shasum -a 256` clip gốc → `J/nguon/SHA256.txt`, đúng 1 dòng `<sha256>  VID_20261208_232341.mp4`.
2. `ffprobe -show_format -show_streams -of json` → `J/nguon/PROBE.json`. Viết `J/nguon/PROBE.md` (≤ 25 dòng): thời lượng, fps (r_frame_rate và avg_frame_rate), độ phân giải gốc, **góc xoay** (display matrix / rotate) và khung hiển thị sau xoay, codec, bitrate, âm thanh (tần số, kênh), loudness tích hợp (LUFS, ffmpeg ebur128) và đỉnh. Thêm một dòng nhận xét «khung nằm ngang» hoặc «khung dọc» theo khung hiển thị.
3. Âm thanh → `J/nguon/audio48k.wav` (48 kHz, mono, 16-bit).
4. Đảo tiếng → `J/nguon/dao_tieng.json`: `{"rms_ms":10,"nguong_db":-50,"gop_ms":120,"tong_tieng_s":<số>,"dao":[[t0,t1],...]}` (giây, tăng dần). RMS khung 10 ms (numpy) trên `audio48k.wav`; khung ≥ −50 dBFS là có tiếng; gộp hai đảo cách < 120 ms; `tong_tieng_s` = tổng các đảo.
5. Chép lời whisper large-v3: `beam_size=5`, `word_timestamps=True`, `condition_on_previous_text=False`, `language=None` (máy tự dò). Ghi `J/nguon/transcript_ms.json` = `{"language","language_probability","duration","words":[{"w","t0","t1","p"}],"segments":[{"id","t0","t1","text"}]}` và `J/nguon/transcript.txt` (chữ liền theo câu, có dấu câu, nguyên văn whisper). Chỗ `p < 0,5` thì liệt kê ở `RESULT.md`. Dò ra ngôn ngữ khác `vi` và `en` thì ghi cảnh báo ở đầu `RESULT.md`.
6. 3 khung JPEG tại 10 %, 50 %, 90 % thời lượng, **đã xoay đúng chiều hiển thị** (kiểm bằng `sips -g pixelWidth -g pixelHeight`), cạnh dài ≤ 1600 px, JPEG q ≈ 6 → `J/nguon/frames/f10.jpg`, `f50.jpg`, `f90.jpg`.
7. Làm cuối cùng: `touch J/nguon/S0-XONG`. Chạy lệnh `qc=` ở meta, dán nguyên văn kết quả vào `RESULT.md`.

## Acceptance
- [ ] `qc/check_s0.py` in `KẾT QUẢ: ĐẠT`.
- [ ] Không có file nào bị ghi ngoài `J/nguon/`; clip gốc còn nguyên (kích thước và sha256 không đổi).

## Dừng
- Thiếu ffmpeg, numpy hoặc whisper: `status=blocked`, ghi lỗi nguyên văn, không tự cài.
- Clip gốc không mở được hoặc sai kích thước: `status=blocked`, báo; không tải lại.
- `check_s0.py` đỏ sau khi làm đúng luật: KHÔNG sửa bộ kiểm; `status=failed`, dán dòng đỏ.
- Ổ trống dưới 3 GiB (`df -h "$J"`): dừng ghi, báo.

## Lệch spec
Mỗi chỗ làm khác spec một dòng kèm lý do; không lệch thì ghi đúng chữ `không`.

## Nộp
`RESULT.md` (≤ 40 dòng) + `RESULT.json` trong `.agents/runs/mth3ban-s0-nguon/`: thời lượng, fps, độ phân giải và góc xoay, ngôn ngữ, số từ, tổng giây có tiếng, LUFS, thời gian chạy.
