#!/usr/bin/env bash
# Finish a custom-format project: timeline → render → loudnorm -14 LUFS → SRT → poster → QC → summary.
#
# Usage:
#   bash scripts/finish.sh [projectDir]
#
# Env:
#   SKIP_RENDER=1                 reuse existing out/master-raw.mp4 (retry post-production only)
#   RENDER_LOCK_WAIT_SECONDS=...  how long to wait for the machine-wide render lock (default 1800)
#   QC_VIDEO_SH=...               override path to ds-tao-video/scripts/qc-video.sh
#   RENDER_LOCK_HELD=1            caller đã giữ render lock (theo COORDINATION) — script không claim lại
#
# Must be run from (or pointed at) a project scaffolded by scripts/new-video.mjs.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
QC_SH_DEFAULT="$HOME/.claude/skills/ds-tao-video/scripts/qc-video.sh"

usage() {
  cat <<'EOF'
Finish a custom-format project: timeline → render → loudnorm -14 LUFS → SRT → poster → QC → summary.

Usage:
  bash scripts/finish.sh [projectDir]

Env:
  SKIP_RENDER=1                 reuse existing out/master-raw.mp4 (retry post-production only)
  RENDER_LOCK_WAIT_SECONDS=...  how long to wait for the machine-wide render lock (default 1800)
  QC_VIDEO_SH=...               override path to ds-tao-video/scripts/qc-video.sh
  RENDER_LOCK_HELD=1            caller đã giữ render lock (theo COORDINATION) — script không claim lại

Must be run from (or pointed at) a project scaffolded by scripts/new-video.mjs.
EOF
}

if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
  usage
  exit 0
fi

PROJECT_DIR="$(cd "${1:-$PWD}" && pwd)"
VIDEO_JSON="$PROJECT_DIR/data/video.json"
if [[ ! -f "$VIDEO_JSON" ]]; then
  echo "✗ không tìm thấy data/video.json trong: $PROJECT_DIR" >&2
  echo "  → tạo project bằng: node \"$SKILL_DIR/scripts/new-video.mjs\" --format <faceoff|mythfact> --target <dir> --data <video.json>" >&2
  exit 2
fi

FORMAT="$(cd "$PROJECT_DIR" && node --input-type=module -e "import fs from 'node:fs'; process.stdout.write(String(JSON.parse(fs.readFileSync('data/video.json','utf8')).format));")"
case "$FORMAT" in
  faceoff) COMP="FaceOff"; POSTER_FRAME=90 ;;
  mythfact) COMP="MythFact"; POSTER_FRAME=60 ;;
  *)
    echo "✗ format không hợp lệ trong data/video.json: '$FORMAT' (cần faceoff | mythfact)" >&2
    exit 2
    ;;
esac

if ! command -v node >/dev/null 2>&1; then echo "✗ thiếu node" >&2; exit 2; fi
if ! command -v ffmpeg >/dev/null 2>&1; then echo "✗ thiếu ffmpeg" >&2; exit 2; fi
if ! command -v ffprobe >/dev/null 2>&1; then echo "✗ thiếu ffprobe" >&2; exit 2; fi

cd "$PROJECT_DIR"
mkdir -p out/qc

# ---------------------------------------------------------------- render lock
CLAIMS_DIR=""
for base in "$PROJECT_DIR" "$PROJECT_DIR/.."; do
  if [[ -d "$base/agentvid-kits-2026-10/.claims" ]]; then
    CLAIMS_DIR="$base/agentvid-kits-2026-10/.claims"
    break
  fi
done
LOCK_DIR=""
LOCK_WAIT="${RENDER_LOCK_WAIT_SECONDS:-1800}"
if [[ "${RENDER_LOCK_HELD:-0}" == "1" ]]; then
  echo "✓ RENDER_LOCK_HELD=1 — dùng render lock do caller đang giữ (không claim lại)"
elif [[ -n "$CLAIMS_DIR" ]]; then
  LOCK_DIR="$CLAIMS_DIR/render"
  waited=0
  until mkdir "$LOCK_DIR" 2>/dev/null; do
    if (( waited >= LOCK_WAIT )); then
      echo "✗ render lock đang bận: $LOCK_DIR (đã chờ ${waited}s)" >&2
      echo "  → thử lại sau, hoặc RENDER_LOCK_WAIT_SECONDS=3600 nếu chờ lâu hơn." >&2
      exit 3
    fi
    echo "… render lock bận ($LOCK_DIR) — chờ 15s (${waited}/${LOCK_WAIT}s)"
    sleep 15
    waited=$((waited + 15))
  done
  echo "✓ render lock: $LOCK_DIR"
fi
release_lock() {
  if [[ -n "$LOCK_DIR" && -d "$LOCK_DIR" ]]; then
    rmdir "$LOCK_DIR" 2>/dev/null || true
    echo "✓ đã trả render lock"
  fi
}
trap release_lock EXIT

echo
echo "══ finish: $PROJECT_DIR  (format=$FORMAT · composition=$COMP)"
echo

# ---------------------------------------------------------------- 1) timeline
echo "▸ [1/6] build timeline"
node "$SCRIPT_DIR/build-timeline.mjs" "$PROJECT_DIR"

# ---------------------------------------------------------------- 2) render
echo
echo "▸ [2/6] render → out/master-raw.mp4"
if [[ "${SKIP_RENDER:-0}" == "1" ]]; then
  if [[ ! -f out/master-raw.mp4 ]]; then
    echo "✗ SKIP_RENDER=1 nhưng chưa có out/master-raw.mp4" >&2
    exit 4
  fi
  echo "  (SKIP_RENDER=1 — dùng out/master-raw.mp4 có sẵn)"
else
  if [[ ! -d node_modules ]]; then
    echo "! chưa có node_modules — cần: npm install" >&2
    exit 5
  fi
  npx remotion render src/index.jsx "$COMP" out/master-raw.mp4 \
    --codec=h264 --video-bitrate=2M --audio-bitrate=192k --pixel-format=yuv420p --concurrency=4
fi

# ---------------------------------------------------------------- 3) loudnorm
echo
echo "▸ [3/6] loudnorm -14 LUFS / TP -1.5 → out/master-9x16.mp4 (video stream copy)"
ffmpeg -y -hide_banner -loglevel error -i out/master-raw.mp4 \
  -c:v copy -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:a aac -b:a 192k -ar 48000 \
  -movflags +faststart out/master-9x16.mp4

# ---------------------------------------------------------------- 4) SRT
echo
echo "▸ [4/6] captions → out/captions.srt"
node "$SCRIPT_DIR/make-srt.mjs" "$PROJECT_DIR"

# ---------------------------------------------------------------- 5) poster
echo
echo "▸ [5/6] poster (frame $POSTER_FRAME) → out/poster.jpg"
ffmpeg -y -hide_banner -loglevel error -i out/master-9x16.mp4 \
  -vf "select=eq(n\,$POSTER_FRAME)" -frames:v 1 -q:v 2 out/poster.jpg

# ---------------------------------------------------------------- 6) QC
echo
echo "▸ [6/6] QC"
QC_SH="${QC_VIDEO_SH:-$QC_SH_DEFAULT}"
QC_STATUS=0
if [[ -f "$QC_SH" ]]; then
  bash "$QC_SH" out/master-9x16.mp4 out/qc || QC_STATUS=$?
else
  echo "! không thấy qc-video.sh: $QC_SH (bỏ QC)" >&2
  QC_STATUS=6
fi

# ---------------------------------------------------------------- summary
echo
echo "══ SUMMARY"
DURATION="$(ffprobe -v error -show_entries format=duration -of csv=p=0 out/master-9x16.mp4 2>/dev/null || echo '?')"
SIZE="$(ffprobe -v error -show_entries format=size -of csv=p=0 out/master-9x16.mp4 2>/dev/null || echo '?')"
BITRATE="$(ffprobe -v error -show_entries format=bit_rate -of csv=p=0 out/master-9x16.mp4 2>/dev/null || echo '?')"
SHA="$(shasum -a 256 out/master-9x16.mp4 2>/dev/null | awk '{print $1}' || echo '?')"
LOUDNESS="$(grep -m1 '^Loudness:' out/qc/qc-report.txt 2>/dev/null | sed 's/^Loudness: *//' || true)"
SUMMARY_LINE="$(grep -m1 '^SUMMARY:' out/qc/qc-report.txt 2>/dev/null || true)"

echo "  project:    $PROJECT_DIR"
echo "  format:     $FORMAT ($COMP)"
echo "  master:     out/master-9x16.mp4"
echo "  duration:   ${DURATION}s · bitrate ${BITRATE} bps · ${SIZE} bytes"
echo "  loudness:   ${LOUDNESS:-n/a}"
echo "  sha256:     $SHA"
echo "  poster:     out/poster.jpg"
echo "  captions:   out/captions.srt"
echo "  raw:        out/master-raw.mp4"
echo "  qc:         out/qc/qc-report.txt ${SUMMARY_LINE:+( $SUMMARY_LINE )}"
echo
if (( QC_STATUS == 0 )); then
  echo "✓ DONE — giao được (xem out/qc/qc-report.txt)"
else
  echo "✗ QC FAIL (exit $QC_STATUS) — KHÔNG giao; xem out/qc/qc-report.txt" >&2
fi
exit "$QC_STATUS"
