# Task: F0 — dựng bản nháp v1 từ footage thật của anh (engine footage-bum)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=40
risk=low
approved_by=anh Long ("Duyệt F0", "Gửi footage ngay" — chat 14/11/2026)
approved_at=2026-11-14T16:10+07:00
resource=heavy
subagents=no
write_scope=work/2026-11-14-f0-footage/**
write_scope=video-kit-vn/studio/out/**
write_scope=.agents/runs/f0-render/**
qc=test -f work/2026-11-14-f0-footage/out/f0.v1-footagebum.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 work/2026-11-14-f0-footage/out/f0.v1-footagebum.mp4 | grep -qx '1080,1920'
qc=python3 -c "import subprocess,sys;d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0','work/2026-11-14-f0-footage/out/f0.v1-footagebum.mp4']));sys.exit(0 if 45<=d<=78 else 1)"
qc=test -f work/2026-11-14-f0-footage/qc/sheet-v1.jpg
qc=test -f work/2026-11-14-f0-footage/RESULT.md
-->

## Bối cảnh
Anh Long tự quay 1 video nói (talking-head) chủ đề "giảm token khi kết hợp Claude Code và DeepSeek", giọng miền Nam. Đây là bước F0: đo xem engine footage hiện có làm ra video ở mức nào. Claude đã chuẩn bị sẵn:
- `work/2026-11-14-f0-footage/input/raw.mp4` — footage gốc 720×1280, 60 fps, 80,9 s.
- `work/2026-11-14-f0-footage/asr/words.json` — mốc thời gian từng từ (whisper medium), ĐÃ SỬA tên riêng (Claude Code, DeepSeek, Command Code, token, Flash). **Dùng file này, KHÔNG chạy whisper lại.**
- Playbook kit: `~/.claude/skills/sokinl-kit-footage-bum/SKILL.md` (chỉ đọc). Engine: `video-kit-vn/studio/run.py`.

## Việc cần làm
1. Đọc SKILL.md của kit và `video-kit-vn/studio/run.py --help`.
2. Từ `asr/words.json` tạo `work/2026-11-14-f0-footage/asr/src-cut.srt` (cụm 3–4 chữ, đúng chữ trong words.json, không tự sửa nội dung).
3. Chuẩn hoá footage sang 1080×1920 @ 30 fps (scale lanczos), giữ nguyên âm thanh gốc → `work/2026-11-14-f0-footage/input/raw-1080.mkv`.
4. Chạy engine với: `--src` file vừa chuẩn hoá, `--words asr/words.json`, `--srt asr/src-cut.srt`, `--style bang-kem`, `--max-duration 78`, `--out work/2026-11-14-f0-footage/out`, `--id f0.v1-footagebum`.
   - **Không gọi model AI nào** (luật chỉ dùng DeepSeek; model mặc định `reflection/beam:free` đã chết). Nếu engine đòi AI thì dùng `--offline`.
   - **Giữ đủ 11 câu anh nói.** Chỉ được bỏ khoảng lặng, tiếng ậm ừ, câu nói hỏng. Nếu chế độ tự cắt làm mất câu, tự viết `plan.json` giữ đủ câu và chạy lại với `--plan` (tối đa 2 lần chạy lại).
   - Không bật hiệu ứng ngoài (không `--effects`), đây là bản gốc để đo.
   - Nhạc nền (nếu engine tự thêm) phải thấp hơn giọng ít nhất 8 dB. Không chắc thì tắt nhạc.
5. Xuất lưới duyệt `work/2026-11-14-f0-footage/qc/sheet-v1.jpg`: 1 khung mỗi 4 giây, mỗi ô in số giây, ghép thành lưới.
6. **Thử mắt (vision):** mở `qc/sheet-v1.jpg` và ghi vào RESULT.md 3–5 nhận xét: có ô nào chữ/thẻ che mặt không, phụ đề có tràn mép không, chỗ nào đứng hình. Nếu không mở được ảnh thì ghi rõ "không xem được ảnh" kèm lỗi.
7. Ghi `work/2026-11-14-f0-footage/RESULT.md`: các lệnh đã chạy, thời gian từng bước, thời lượng thành phẩm, loudness (LUFS, true peak), danh sách câu bị bỏ (nếu có), lỗi gặp phải.

## Luật
- Một render mỗi lúc (khoá `agentvid-kits-2026-10/.claims/render` như AGENTS.md).
- KHÔNG sửa code trong `video-kit-vn/studio/*.py` hay `~/.claude/skills/**`. Engine lỗi → dừng, ghi lỗi vào RESULT.md, không tự vá.
- Không đăng, không xoá file gốc trong `input/`.
