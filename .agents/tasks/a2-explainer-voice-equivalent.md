# Task: Explainer Voice-equivalent — voice + karaoke captions + demo 10s

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=60
risk=normal
approved_by=lead
approved_at=2026-10-23T13:22+07:00
write_scope=agentvid-kits-2026-10/A-pro-voice/**
write_scope=~/.claude/skills/explainer-ai-for-business-voice/**
qc=test -d agentvid-kits-2026-10/A-pro-voice/explainer-voice/skill/template
qc=test -f agentvid-kits-2026-10/A-pro-voice/explainer-voice/REPORT.md
qc=ffprobe -v error -show_entries format=duration -of csv=p=0 agentvid-kits-2026-10/A-pro-voice/explainer-voice/demo/demo-voice-10s.mp4 | awk '{ if ($1 < 8 || $1 > 14) exit 1 }'
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 agentvid-kits-2026-10/A-pro-voice/explainer-voice/demo/demo-voice-10s.mp4 | grep -q '^1080,1920$'
qc=ffprobe -v error -select_streams a:0 -show_entries stream=codec_name -of csv=p=0 agentvid-kits-2026-10/A-pro-voice/explainer-voice/demo/demo-voice-10s.mp4 | grep -q '^aac$'
qc=test -s agentvid-kits-2026-10/A-pro-voice/explainer-voice/demo/captions.srt
-->

## Mục tiêu
Build **Explainer Voice-equivalent** từ bản music-only: thêm narrator VieNeu + karaoke captions, render demo 10s 1080×1920 có voice + captions. Không sửa skill music-only.

## Input
- Music-only gốc (ĐỌC, KHÔNG SỬA): `~/.claude/skills/explainer-ai-for-business-music/`
- Engine đã hỗ trợ narration words/captions: `template/explainer-engine.js` (`window.PLAN.words`), `scripts/sync-narration.py`, `scripts/voice_common.py`.
- VieNeu env: `~/.agentvid/vieneu-env/bin/python`; TTS batch mẫu: `~/.claude/skills/agentvid-motion-option-compare-basic-9x16/scripts/tts-vieneu-batch.py` (voice `Hải Đăng`).
- ASR/align có thể dùng `/opt/homebrew/bin/whisper`.
- Nếu tìm thấy voice edition official trong máy thì dùng; nếu không, build equivalent và ghi rõ experimental.

## Việc phải làm
1. Copy music-only → `agentvid-kits-2026-10/A-pro-voice/explainer-voice/skill/`; giữ theme/style.
2. Thêm pipeline voice: script narration → TTS wav 48k; tạo word timings (ASR/estimate) → `timings.json`; dùng `sync-narration.py` để wire audio + `PLAN.words`; captions hiện trong engine.
3. Tạo demo 10s (1–2 scene) có voice + captions + bed; xuất `demo/demo-voice-10s.mp4`, `demo/captions.srt`, `demo/frame-captions.png` (1 frame có caption).
4. README/SKILL: mô tả cách dùng, label experimental equivalent; lệnh tạo/render; không claim official voice edition.
5. Copy skill mới sang `~/.claude/skills/explainer-ai-for-business-voice/` nếu ghi được; nếu không, báo rõ.

## Acceptance
- [ ] Staging skill + demo MP4 8–14s, có audio AAC + caption SRT + 1 frame caption.
- [ ] Demo 1080×1920, 30fps; voice nghe được; caption khớp lời.
- [ ] Không ghi ngoài write_scope; music-only không bị sửa.
- [ ] Report: pipeline, lệnh, measurements, rủi ro, official/experimental.

## Ràng buộc
- Không đụng 5 kit, studio, `sokinl-ai`, COORDINATION.
- Render phải giữ `agentvid-kits-2026-10/.claims/render`; trả lock sau.
- Không fake QC; nếu fail ghi rõ.
