#!/usr/bin/env bash
# tts-vi.sh — text -> giọng đọc tiếng Việt + WAV 48k + phụ đề khớp CỤM.
#
# Vì sao: caption chỉ khớp khi biết mốc thời gian của từng clause. Script chia
# câu thành clause (≤12 từ), synth từng clause, rồi chia giờ đến từng từ
# (edge-tts còn trả word-boundary thật, chính xác hơn).
#
# Dùng:
#   bash scripts/tts-vi.sh --text "Câu cần đọc" --out out/vo
#   bash scripts/tts-vi.sh --file script.txt --out out/vo --profile tech-brief   # tự chọn giọng
#   bash scripts/tts-vi.sh --file script.txt --out out/vo --voice "Mai Anh"
#   bash scripts/tts-vi.sh --text "..." --engine say --voice Linh   # dự phòng cũ
#
# --profile đọc scripts/voice-map.json: phân loại giọng theo loại video
# (tech-brief, explainer, documentary, farm-market, comic-hype, ...).
#
# Engine (chốt 2026-10-31: **VieNeu là mặc định**, engine đã dùng ghi vào meta.json):
#   vieneu = VieNeu-TTS local trong ~/.agentvid/vieneu-env (48 kHz, offline, free)  ← MẶC ĐỊNH
#   edge   = edge-tts neural VN (cũ, cần mạng, hay 403)      — chỉ khi --engine edge
#   gtts   = Google Translate TTS (cũ, cần mạng)             — chỉ khi --engine gtts
#   say    = macOS Linh (cũ, giọng máy, offline)             — chỉ khi --engine say
#   auto   = vieneu → edge → gtts → say (chỉ khi chỉ định rõ)
# Giọng mặc định của VieNeu: "Hải Đăng" (đổi bằng --voice hoặc env STUDIO_TTS_VOICE).
#
# Ra: <out>.wav (-16 LUFS), <out>.srt (2-5 từ/cụm), <out>.words.json, <out>.meta.json
# Thoát: 0 = OK, 2 = thiếu text, 3 = TTS lỗi.
set -euo pipefail

SKILL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PY="python3.11"
command -v python3.11 >/dev/null 2>&1 || PY="python3"

exec "$PY" "$SKILL_DIR/scripts/voiceover.py" "$@"
