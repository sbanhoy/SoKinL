# Task: nhánh "minimal nâng cao" — làm sạch lời, chia chương, trích khung + lưới từ video nguồn (việc máy, không phán đoán gu)
<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=80
risk=R1
approved_by=anh-long-0112
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-01T00:30+07:00
map_note=
muc_tieu_cha=M-MTH-SKILL
write_scope=work/2026-12-01-minimal-nang-cao/dsh/**
qc=test -s work/2026-12-01-minimal-nang-cao/dsh/loi.md
qc=test $(grep -c '^\[[0-9][0-9]:[0-9][0-9]\]' work/2026-12-01-minimal-nang-cao/dsh/loi.md) -ge 20
qc=test -s work/2026-12-01-minimal-nang-cao/dsh/chuong.md
qc=test $(ls work/2026-12-01-minimal-nang-cao/dsh/luoi/chuong_*.jpg | wc -l) -ge 5
qc=test $(ls work/2026-12-01-minimal-nang-cao/dsh/khung5s/*.jpg | wc -l) -ge 240
qc=test -s work/2026-12-01-minimal-nang-cao/dsh/cat_canh.tsv
-->

Anh Long cho phép 01/12: "việc đơn giản giao DSH". Claude (điều phối) đã tải sẵn video nguồn; em chỉ xử lý file có sẵn. **Không tải gì, không gọi yt-dlp/youtube, không vào mạng.** Không ghi `skills/**` (AGENTS.md §16; chỉ được đọc 1 file mẫu ở bước 1). Mọi file em tạo nằm trong `work/2026-12-01-minimal-nang-cao/dsh/` (claim thư mục này theo AGENTS.md trước khi ghi, nhả khi xong). Gặp lỗi thì dừng, ghi lý do vào RESULT.md, không đoán làm tiếp.

## Đầu vào (chỉ đọc) — `work/2026-12-01-minimal-nang-cao/src/`
- `g9xoKm5DEeU.mp4` — video hướng dẫn ~21 phút (1257 s), 1920×1080, 30 fps, tiếng Anh.
- KHÔNG có phụ đề (YouTube trả 429 khi tải phụ đề) → em tự chép lời ở bước 1.
- `g9xoKm5DEeU.info.json` — có thể có trường `chapters` (chương tác giả đặt).
- Môi trường Python có faster-whisper (model `large-v3` đã có trong cache, chạy offline), PIL, numpy: `source ~/mth-env/env.sh` rồi `python`. ffmpeg/ffprobe ở `/opt/homebrew/bin` (KHÔNG có bộ lọc `drawtext` → ghi chữ lên ảnh bằng PIL).

## Việc (viết script vào `dsh/scripts/`, chạy, giữ script)
1. **Chép lời + `dsh/loi.md`.** Tách tiếng mono 16 kHz (`dsh/audio16k.wav`), chép bằng `faster_whisper.WhisperModel("large-v3", device="cpu", compute_type="int8")`, `transcribe(..., language="en", beam_size=5, vad_filter=True)` (mẫu: cách gọi trong `skills/minimal-talking-head/scripts/p2a_asr_vi.py`, chỉ đọc). Lưu `dsh/asr_large-v3.json` (mỗi đoạn: start, end, text). Chạy nền, có thể mất 15–40 phút — làm bước 3–5 trong lúc chờ. Rồi gộp thành `loi.md`: đoạn ~20–40 s, mỗi đoạn mở bằng mốc `[mm:ss]` đầu dòng (vd `[03:25] ...`). Nguyên văn tiếng Anh: KHÔNG dịch, KHÔNG tóm tắt, KHÔNG sửa từ.
2. **`dsh/chuong.md` — bảng chương.** Có `chapters` trong info.json thì dùng nguyên văn tên + mốc của tác giả; không có thì tự chia 8–15 chương theo lời (ghi rõ "chương do DSH chia"). Cột: `#` · `bat_dau` · `ket_thuc` (mm:ss) · `ten` (tiếng Anh, của tác giả hoặc tự đặt ngắn) · `loai` (một trong: `ly-thuyet` / `mo-claude-prompt` / `vi-du-video-ket-qua` / `so-truoc-sau` / `khac`; đoán theo lời, vd "here's the prompt", "let me show you the result") · `tom_tat_vi` (1 câu tiếng Việt, ≤ 25 từ, chỉ tả nội dung lời, không khen chê).
3. **`dsh/khung5s/`** — 1 khung mỗi 5 s từ 0 tới hết video, rộng 640 px, JPG chất lượng 80, tên `t_0000.jpg`, `t_0005.jpg`… (số = giây, 4 chữ số).
4. **`dsh/luoi/chuong_NN.jpg`** — mỗi chương 1 tấm lưới 4 cột × 3 hàng = 12 khung lấy đều trong [bắt đầu, kết thúc) của chương (trích thẳng từ mp4, không dùng khung5s), mỗi ô 480×270, dưới mỗi ô ghi mốc `mm:ss` (PIL, chữ trắng nền đen, cao ≥ 22 px); đầu tấm ghi `NN · ten chuong · bat_dau–ket_thuc`. JPG chất lượng 85. Chương ngắn hơn 12 s thì lấy ít khung hơn.
5. **`dsh/cat_canh.tsv`** — điểm chuyển cảnh: `ffmpeg -i ... -vf "select='gt(scene,0.30)',showinfo" -an -f null -`, cột `giay` (3 số lẻ) · `chuong` (số chương chứa điểm đó). Cuối file (hoặc `dsh/cat_canh_tong.md`): mỗi chương số lần cắt + độ dài cảnh trung bình (s).

## RESULT.md (≤ 40 dòng, ở `.agents/runs/<id>/RESULT.md` như mọi task)
status · thời gian chép lời + ngôn ngữ whisper nhận · số đoạn trong loi.md · số chương + nguồn (tác giả/DSH chia) · số khung5s · số tấm lưới · tổng số điểm cắt · thời gian chạy · lỗi/bỏ qua · kết quả từng qc.
