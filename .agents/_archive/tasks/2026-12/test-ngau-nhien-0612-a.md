# Task: Tải + chuẩn bị nguyên liệu bài test ngẫu nhiên (bước cơ khí, KHÔNG dựng)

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
approved_at=2026-12-06T23:15+07:00
map_note=khong-doi: bước tải/chuẩn bị nguyên liệu, không đổi hệ thống
muc_tieu_cha=M1208-KALLAWAY
write_scope=work/2026-12-06-test-ngau-nhien/**
write_scope=.agents/runs/test-ngau-nhien-0612-a/**
qc=test -s work/2026-12-06-test-ngau-nhien/raw/raw_clip.mp4
qc=test -s work/2026-12-06-test-ngau-nhien/work/ffprobe.json
qc=test -s work/2026-12-06-test-ngau-nhien/work/audio.wav
qc=test -s work/2026-12-06-test-ngau-nhien/work/transcript.json
qc=test -s work/2026-12-06-test-ngau-nhien/qc/luoi_khung.jpg
-->

## Mục tiêu
Lấy video Drive về Mac và chuẩn bị nguyên liệu để Opus (Claude Pro) chọn lời + dựng. Anh Long dặn: DSH tải, Claude không tải/upload.

## Input
- Drive fileId `1PZu-ve8lB4BriSnl2Tddzwr9CnI48Jma` (mp4, ~43 MB, chủ longkin93).

## Việc phải làm
1. `node tools/gdrive/drive.mjs get 1PZu-ve8lB4BriSnl2Tddzwr9CnI48Jma work/2026-12-06-test-ngau-nhien/raw/raw_clip.mp4`. Không in token. Lỗi thì ghi nguyên văn lỗi (không có khoá) vào RESULT, dừng, `status=blocked`.
2. `ffprobe -show_format -show_streams -of json` → `work/ffprobe.json` (độ dài, độ phân giải, fps, hướng xoay).
3. Tách tiếng: `ffmpeg -i raw/raw_clip.mp4 -vn -ac 1 -ar 16000 work/audio.wav`.
4. Chép lời có mốc từng từ → `work/transcript.json` (mỗi từ: text, start, end). Dùng whisper trong `source ~/mth-env/env.sh` (xem `skills/minimal-talking-head/scripts/README.md` bước chép lời; chỉ ĐỌC thư mục skill, tuyệt đối không ghi vào đó, AGENTS.md §16). Tự nhận ngôn ngữ, ghi vào RESULT.
5. Lưới khung: 24 khung đều nhau, mỗi khung ghi mốc giây, ghép 1 ảnh cạnh dài ≥ 2400 px → `qc/luoi_khung.jpg`.
6. Đo khoảng lặng (`ffmpeg silencedetect -35dB:d=0.25`) → `work/silences.txt`.
7. `RESULT.md` ≤ 40 dòng: độ dài, độ phân giải, ngôn ngữ, số từ, số khoảng lặng, 5 dòng đầu lời chép.

## Acceptance
- [ ] 5 file `qc=` tồn tại, khác rỗng
- [ ] Không đụng file ngoài `write_scope`; không ghi vào `skills/minimal-talking-head/`
- [ ] Không in giá trị khoá

## Ràng buộc
- Không dựng, không cắt, không chọn lời, không đánh giá gu (việc của Opus).
- Không upload video đi đâu.

## Lệch spec
(ghi nếu có)
