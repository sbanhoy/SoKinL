# Task: bản Pro, P1a nghe lại + dò mặt (cơ khí)
<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=45
risk=R1
approved_by=anh-long
resource=normal
depends_on=mth3ban-s0-nguon
subagents=no
constitution=
approved_at=2026-12-09T00:17+07:00
map_note=khong-doi: chỉ trích dữ kiện vào thư mục việc của bản Pro
muc_tieu_cha=M1208-KALLAWAY
write_scope=work/2026-12-08-mth-3ban/pro/work/**
qc=python3 "$PWD/work/2026-12-08-mth-3ban/pro/qc/check_pro_p1a.py"
-->

Pro viết phiếu 09/12/2026 (PHIEU-PRO-03, anh Long lệnh: cơ khí giao DSH). Chỉ huy giao.
`J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-08-mth-3ban`. Việc **cơ khí, đo bằng số**. KHÔNG chọn lời, KHÔNG cắt, KHÔNG sửa chữ whisper, KHÔNG ghi vào `J/nguon/` hay `J/pro/qc/`. CẤM chạy, đọc, ghi gì trong `skills/minimal-talking-head/` (AGENTS.md §16). Công cụ: `ffmpeg`, `ffprobe`, `python3` + numpy, `source ~/mth-env/env.sh` (faster_whisper large-v3 ở `~/mth-env/hf`, mediapipe, mô hình `~/mth-env/models/face_landmarker.task`). Mã của em để trong `J/pro/work/p1/ma/`.

## Input (chỉ đọc)
`J/nguon/VID_20261208_232341.mp4` (HEVC lưu 1920×1080, xoay 90° → hiển thị DỌC 1080×1920, ~59,5 fps), `J/nguon/audio48k.wav` (có 0,516 s lặng đệm ở cuối; tiếng thật dài 158,080 s), `J/nguon/dao_tieng.json`, `J/nguon/transcript_ms.json`.

## Việc
1. **Chép lời có từ vựng** → `J/pro/work/p1/transcript_prompt.json`: whisper large-v3 trên `audio48k.wav`, `language="vi"`, `beam_size=5`, `word_timestamps=True`, `condition_on_previous_text=False`, `initial_prompt` = đúng chuỗi sau và ghi lại vào khoá `initial_prompt`:
   `Claude Team, anh Long, Kin, Kin 2, minimal talking-head, dsh-talking-head, Arthur Brooks, Kallaway, hallmark, look, animation, hiệu ứng, chuyển động, B-roll, màu trắng, màu kem, linh hoạt, project.`
   Dạng: `{"initial_prompt","language","duration","words":[{"w","t0","t1","p"}],"segments":[{"id","t0","t1","text"}]}`.
2. **Nghe theo cửa sổ, KHÔNG prompt** (đối chứng: prompt làm whisper bịa chữ có trong prompt) → `J/pro/work/p1/nghe_cua_so.json` = `{"initial_prompt":null,"cua_so":[{"t0","t1","text"}]}`. Cắt `audio48k.wav` thành cửa sổ dài 6–10 s, nối liền nhau (t1 cửa sổ trước = t0 cửa sổ sau), phủ 0 → 158,08 s; mép cửa sổ đặt vào khoảng lặng giữa hai đảo của `dao_tieng.json` khi được. Mỗi cửa sổ chép riêng (`language="vi"`, `beam_size=5`, `condition_on_previous_text=False`). Cửa sổ chỉ chứa lặng thì `text` = `"(lặng)"`.
3. **Bảng từ cho người đọc** → `J/pro/work/p1/bang_tu.md` (≤ 420 dòng). Mỗi đảo tiếng của `dao_tieng.json` đúng MỘT dòng bảng bắt đầu bằng `| D<số thứ tự 3 chữ số>`: `| D001 | t0–t1 (2 số lẻ) | dài s | chữ bản prompt nằm trong đảo | chữ bản cửa sổ trùng khoảng | từ p<0,5 của bản prompt |`. Đầu file 3 dòng: tổng số đảo, tổng giây có tiếng, khe lặng dài nhất. Không thêm nhận xét về nội dung.
4. **Dò mặt** → `J/pro/work/face_track.json`: giải mã clip **đã xoay đúng chiều** (1080×1920), lấy mẫu 5 khung/giây từ 0 tới 158,0 s, mediapipe FaceLandmarker. Mỗi mẫu `{"t","co_mat","cx","dinh","cam"}`: `cx` = tâm X đầu (trung bình mốc mặt), `dinh` = Y đỉnh trán ước bằng mốc 10 trừ 0,35 × (mốc 152 − mốc 10), `cam` = Y mốc 152; tất cả chia cho 1080/1920 (0–1). Đầu file: `"khung":[1080,1920]`, `"fps_mau":5`, `"cach_tinh_dinh":"<ghi công thức>"`. Thêm `J/pro/work/p1/face_tom_tat.txt` (≤ 10 dòng): trung vị, p5, p95 của `cx`, `dinh`, `cam`; số mẫu mất mặt.
5. **Độ sáng** → `J/pro/work/p1/do_sang.json`: mỗi 2 s (≥ 30 mẫu), luma trung bình (BT.709, 0–255) vùng mặt (khung bao mốc mặt) và vùng nền (cả khung trừ khung bao mặt nới 30 % và nửa dưới khung): `{"mau":[{"t","mat","nen","nen_tren_mat"}]}` với `nen_tren_mat` = nen / mat.
6. Chạy lệnh `qc=` ở meta, dán nguyên văn vào `RESULT.md`.

## Acceptance
- [ ] `check_pro_p1a.py` in `KẾT QUẢ: ĐẠT`.
- [ ] Không file nào ngoài `J/pro/work/`; clip gốc nguyên (bộ kiểm đo sha256).

## Dừng
- Thiếu whisper/mediapipe/mô hình: `status=blocked`, dán lỗi nguyên văn, không tự cài.
- Bộ kiểm đỏ sau khi làm đúng spec: KHÔNG sửa bộ kiểm; `status=failed`, dán dòng đỏ.
- `df -h "$J"` dưới 4 GiB: dừng ghi, báo.

## Lệch spec
Mỗi chỗ làm khác spec một dòng kèm lý do; không lệch thì ghi đúng chữ `không`.

## Nộp
`RESULT.md` (≤ 40 dòng) + `RESULT.json` ở `.agents/runs/mth3ban-pro-p1a/`: số từ hai bản, số cửa sổ, trung vị cằm/tâm X, tỉ lệ nền/mặt trung vị, thời gian chạy.
