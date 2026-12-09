#!/usr/bin/env bash
# QC nhanh cho video: probe, loudness, black frames, contact sheet.
# Dùng: ./qc-video.sh <video> [outdir]
# Mặc định outdir = <thư mục video>/qc
set -euo pipefail

INPUT="${1:-}"
if [[ -z "$INPUT" || ! -f "$INPUT" ]]; then
  echo "Dùng: $0 <video.mp4> [outdir]" >&2
  exit 2
fi

OUTDIR="${2:-$(dirname "$INPUT")/qc}"
mkdir -p "$OUTDIR"
REPORT="$OUTDIR/qc-report.txt"
CONTACT="$OUTDIR/contact-sheet.jpg"

fail=0
warn=0
pass=0

check_pass() { pass=$((pass + 1)); printf '[PASS] %s\n' "$1" >>"$REPORT"; }
check_warn() { warn=$((warn + 1)); printf '[WARN] %s\n' "$1" >>"$REPORT"; }
check_fail() { fail=$((fail + 1)); printf '[FAIL] %s\n' "$1" >>"$REPORT"; }

probe_stream() {
  # $1 = stream spec, $2 = entries
  ffprobe -v error -select_streams "$1" -show_entries "$2" -of csv=p=0 "$INPUT" 2>/dev/null | head -1 | tr -d ',\r' || true
}

DURATION=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$INPUT" 2>/dev/null | head -1 | tr -d ',\r' || true)
SIZE=$(ffprobe -v error -show_entries format=size -of csv=p=0 "$INPUT" 2>/dev/null | head -1 | tr -d ',\r' || true)
BITRATE=$(ffprobe -v error -show_entries format=bit_rate -of csv=p=0 "$INPUT" 2>/dev/null | head -1 | tr -d ',\r' || true)
VCODEC=$(probe_stream v:0 stream=codec_name)
WIDTH=$(probe_stream v:0 stream=width)
HEIGHT=$(probe_stream v:0 stream=height)
FPS_RAW=$(probe_stream v:0 stream=r_frame_rate)
PIX_FMT=$(probe_stream v:0 stream=pix_fmt)
ACODEC=$(probe_stream a:0 stream=codec_name)
ASR=$(probe_stream a:0 stream=sample_rate)
ACH=$(probe_stream a:0 stream=channels)

# FPS fraction -> number
FPS=$(python3 - "$FPS_RAW" <<'PY' 2>/dev/null || true
import sys
raw = sys.argv[1] if len(sys.argv) > 1 else ""
try:
    num, den = raw.split("/")
    print(f"{int(num)/int(den):.3f}".rstrip("0").rstrip("."))
except Exception:
    print(raw)
PY
)

# Loudness (eBur128)
LOUDNESS=""
PEAK=""
if [[ -n "$ACODEC" ]]; then
  ffmpeg -hide_banner -nostats -i "$INPUT" -map 0:a:0 \
    -af ebur128=peak=true -f null - 2>"$OUTDIR/loudness.txt" || true
  LOUDNESS=$(grep -Eo 'I: *-?[0-9.]+' "$OUTDIR/loudness.txt" | tail -1 | grep -Eo -- '-?[0-9.]+' || true)
  PEAK=$(grep -Eo 'Peak: *-?[0-9.]+' "$OUTDIR/loudness.txt" | tail -1 | grep -Eo -- '-?[0-9.]+' || true)
fi

# Black frames >= 0.2s
BLACK_COUNT=0
ffmpeg -hide_banner -nostats -i "$INPUT" -vf "blackdetect=d=0.2:pix_th=0.10" -an -f null - 2>"$OUTDIR/blackdetect.txt" || true
BLACK_COUNT=$(grep -c "black_start" "$OUTDIR/blackdetect.txt" 2>/dev/null || true)
BLACK_COUNT=${BLACK_COUNT:-0}

# Contact sheet: ~12 frames, tile 4x3
TILE_FPS=$(python3 - "$DURATION" <<'PY' 2>/dev/null || echo "1/2"
import sys
try:
    d = float(sys.argv[1])
except Exception:
    d = 15
if d <= 15:
    print("1")
elif d <= 40:
    print("1/2")
elif d <= 90:
    print("1/5")
else:
    print("1/10")
PY
)
ffmpeg -y -v error -i "$INPUT" -vf "fps=${TILE_FPS},scale=270:-1,tile=4x3" \
  -frames:v 1 "$CONTACT" 2>/dev/null || true

# Report
{
  echo "QC REPORT"
  echo "========="
  echo "File:        $INPUT"
  echo "Generated:   $(date '+%Y-%m-%d %H:%M:%S')"
  echo "Size:        ${SIZE:-?} bytes"
  echo "Duration:    ${DURATION:-?} s"
  echo "Bitrate:     ${BITRATE:-?} bps"
  echo "Video:       ${VCODEC:-none} ${WIDTH:-?}x${HEIGHT:-?} @ ${FPS:-?} fps, ${PIX_FMT:-?}"
  echo "Audio:       ${ACODEC:-none} ${ASR:-?} Hz, ${ACH:-?} ch"
  echo "Loudness:    ${LOUDNESS:-n/a} LUFS"
  echo "True peak:   ${PEAK:-n/a} dBTP"
  echo "Black segs:  ${BLACK_COUNT}"
  echo "Contact:     $CONTACT"
  echo
  echo "CHECKS"
  echo "------"
} >"$REPORT"

if [[ -n "$VCODEC" ]]; then check_pass "Có video stream"; else check_fail "Không có video stream"; fi
if [[ -n "$DURATION" ]] && python3 -c "import sys; sys.exit(0 if float('${DURATION:-0}') > 0.1 else 1)" 2>/dev/null; then
  check_pass "Duration > 0.1s (${DURATION}s)"
else
  check_fail "Duration rỗng hoặc quá ngắn"
fi
if [[ -n "$ACODEC" ]]; then
  check_pass "Có audio stream (${ACODEC})"
else
  check_warn "Không có audio stream (ổn nếu video câm)"
fi

case "${WIDTH}x${HEIGHT}" in
  1080x1920|1920x1080|1080x1080|1080x1350|1280x720|3840x2160|2160x3840)
    check_pass "Resolution phổ biến: ${WIDTH}x${HEIGHT}" ;;
  *)
    check_warn "Resolution lạ: ${WIDTH}x${HEIGHT}" ;;
esac

case "${FPS:-}" in
  30|30.000|60|60.000|24|24.000|25|25.000|29.97|59.94)
    check_pass "FPS: ${FPS}" ;;
  *)
    check_warn "FPS không chuẩn/không đọc được: ${FPS:-?}" ;;
esac

if [[ "${PIX_FMT:-}" == "yuv420p" ]]; then
  check_pass "Pixel format yuv420p"
else
  check_warn "Pixel format: ${PIX_FMT:-?} (khuyến nghị yuv420p)"
fi

if [[ -n "$LOUDNESS" ]]; then
  if python3 -c "import sys; sys.exit(0 if -16 <= float('$LOUDNESS') <= -12 else 1)" 2>/dev/null; then
    check_pass "Loudness trong khoảng -16..-12 LUFS (${LOUDNESS})"
  else
    check_warn "Loudness ngoài khoảng -16..-12 LUFS (${LOUDNESS})"
  fi
else
  check_warn "Không đo được loudness"
fi

if [[ -n "$PEAK" ]]; then
  if python3 -c "import sys; sys.exit(0 if float('$PEAK') <= -1 else 1)" 2>/dev/null; then
    check_pass "True peak <= -1 dBTP (${PEAK})"
  else
    check_warn "True peak > -1 dBTP (${PEAK}) — dễ clipping"
  fi
fi

if [[ "$BLACK_COUNT" -gt 0 ]]; then
  check_warn "Có ${BLACK_COUNT} đoạn black >= 0.2s"
else
  check_pass "Không có black frame >= 0.2s"
fi

if [[ -n "$BITRATE" ]] && python3 -c "import sys; sys.exit(0 if int('$BITRATE') >= 1_000_000 else 1)" 2>/dev/null; then
  check_pass "Bitrate >= 1 Mbps"
else
  check_warn "Bitrate thấp: ${BITRATE:-?} bps"
fi

{
  echo
  echo "SUMMARY: ${pass} pass, ${warn} warn, ${fail} fail"
  if (( fail > 0 )); then
    echo "Kết luận: KHÔNG GIAO — có FAIL."
  elif (( warn > 0 )); then
    echo "Kết luận: GIAO ĐƯỢC — xem WARN trước khi giao."
  else
    echo "Kết luận: ĐẠT."
  fi
} >>"$REPORT"

cat "$REPORT"

if (( fail > 0 )); then
  exit 1
fi
exit 0
