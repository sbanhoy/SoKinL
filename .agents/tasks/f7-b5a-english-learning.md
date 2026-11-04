# Task: F7-B5a — video mẫu kit `english-learning` (G3)

<!-- meta
mode=accept-edits
effort=high
model=claude-sonnet-4-6
timeout_min=90
risk=normal
approved_by=lead
resource=render
depends_on=
subagents=no
approved_at=2026-11-03T17:44+07:00
write_scope=out/english-learning/**
write_scope=kits/kit-samples-1103/english-learning/**
qc=node tools/kit-gate/qc-kit.mjs out/english-learning/english-learning.v1-sample.mp4 --kit english-learning
-->

## Mục tiêu

Kit `english-learning` (Dạy con tiếng Anh) nợ G3. Làm **video mẫu 15–20s, 1080×1920 @30fps**, có giọng đọc + phụ đề karaoke, `qc.json` pass.

## Input

- Playbook: `~/.claude/skills/sokinl-kit-english-learning/SKILL.md`
- Engine: `~/.claude/skills/explainer-english-learning-voice` (`scripts/`, `template/`, `content_safety_checks.py`)
- Research: `sokinl-ai/docs/research/KIT-english-learning-2026-11.md`

## Nội dung mẫu (không bịa số)

Chủ đề: **"5 từ chỉ đường cho bé"**: turn left · turn right · go straight · stop · crosswalk.
Mỗi từ: chữ to + phiên âm đơn giản + 1 câu ví dụ ngắn. Không dạy ngữ pháp nâng cao, không hứa "thuộc sau 1 buổi".

## Việc phải làm

1. Tạo project `kits/kit-samples-1103/english-learning/` theo playbook (copy template, viết script.json nếu engine dùng).
2. Chạy `content_safety_checks.py` (hoặc bước kiểm an toàn nội dung trong playbook) → pass.
3. Voice tiếng Anh + phụ đề karaoke khớp từng từ; nhạc nền CC0 nhỏ hơn giọng 12–18 dB.
4. Render theo đúng pipeline playbook → `out/english-learning/english-learning.v1-sample.mp4`.
5. `node tools/kit-gate/qc-kit.mjs out/english-learning/english-learning.v1-sample.mp4 --kit english-learning` → PASS.

## Acceptance (đo được)

- [ ] File giao 1080×1920, 30/1, 15–20s, có audio (giọng + nhạc).
- [ ] `qc-kit` exit 0, `verdict: "pass"`, 9/9.
- [ ] Đủ 5 từ, phụ đề hiện đúng từng từ (snapshot 3 mốc trong `RESULT.md`).
- [ ] Không ghi ngoài `write_scope`.

## Dừng khi

- Không tạo được voice tiếng Anh (thiếu model/offline) sau 2 vòng → dừng, ghi lỗi; không thay bằng video không tiếng.

## Báo cáo cần có

`RESULT.md`: file giao, `ffprobe` 1 dòng, `qc-kit` kết quả, 3 snapshot phụ đề.

## Luật chạy (bắt buộc, thêm 19:05)

- **Không được kết thúc task khi chưa có file giao + `qc-kit` PASS.** Không viết "hệ thống sẽ tự thông báo khi xong".
- Mọi lệnh dài (voice, align, render) chạy **foreground**. Nếu buộc phải chạy nền thì phải tự `sleep 30` rồi kiểm file,
  lặp lại trong cùng lượt, tới khi có artifact rồi mới kết luận.
- Trả kết quả cuối chỉ khi: (a) đã đạt Acceptance, hoặc (b) ghi `status: blocked` + lý do cụ thể + lệnh đã chạy.

## Bổ sung 2026-11-04 09:20 — retry 1, đọc kỹ trước khi chạy

Lần chạy 08:55 hỏng vì worker đi sai đường. Sự thật đo trên máy này:

- **Không dùng `ffmpeg drawtext`**: ffmpeg bản này KHÔNG biên dịch drawtext (`ffmpeg -filters | grep -c drawtext` = 0). Phụ đề phải render trong DOM của HyperFrames.
- **Voice tiếng Anh lấy bằng `say` của macOS**, không cần model TTS:
  `say -v Samantha -r 165 -o /tmp/line.aiff "turn left"` → `ffmpeg -i /tmp/line.aiff -ar 48000 -ac 1 /tmp/line.wav`.
  Kiểm giọng có sẵn: `say -v '?' | grep -i en_`.
- `kokoro_onnx` **chưa cài** trong `~/.agentvid/vieneu-env` → đừng gọi `tts-vieneu.py` cho phần English, sẽ chết.
- Project đã có sẵn: `kits/kit-samples-1103/english-learning/` (template + `script.json` 6 cảnh chủ đề "3 lỗi hay gặp").
  Được phép dùng `script.json` hiện có, không bắt buộc viết mới 5 từ; nếu viết mới thì giữ đúng schema đó.
- Render: `cd <project> && npx --yes hyperframes@0.8.75 render --quality high --output <file>`.
  Nếu chạy `python scripts/review-gate.py render` thì phải có stamp gate A/B trước, thiếu stamp là nó từ chối (đừng cố lách).
- Bắt buộc trước khi kết luận: `ffprobe` ra `1080,1920,30/1`, duration 15–20, có stream audio;
  `node tools/kit-gate/qc-kit.mjs out/english-learning/english-learning.v1-sample.mp4 --kit english-learning` → PASS 9/9.
  Thiếu 1 trong 2 = status blocked, không được báo xong.
