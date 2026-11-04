#!/usr/bin/env bash
# tools/music-pick.sh — Tra manifest, chọn nhạc CC0 theo mood & duration, loop/cut, fade, chuẩn hoá peak
set -euo pipefail

if [ "$#" -ne 3 ]; then
  echo "Usage: $0 <mood> <seconds> <out.mp3>" >&2
  exit 1
fi

MOOD="$1"
SECONDS="$2"
OUT="$3"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORKSPACE_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
MANIFEST="$WORKSPACE_ROOT/music-lib/manifest.json"

if [ ! -f "$MANIFEST" ]; then
  echo "Error: Manifest not found at $MANIFEST" >&2
  exit 1
fi

# Locate Python 3 interpreter
PY=""
if [ -x "$WORKSPACE_ROOT/music-lib/venv/bin/python" ]; then
  PY="$WORKSPACE_ROOT/music-lib/venv/bin/python"
elif command -v python3 >/dev/null 2>&1; then
  PY="$(command -v python3)"
else
  echo "Error: python3 not found" >&2
  exit 1
fi

# Query manifest: returns track path on stdout, or exits 2 if mood not found
TRACK_PATH="$("$PY" - <<EOF
import sys, json, hashlib, os

manifest_file = "$MANIFEST"
mood = "$MOOD"
seconds_str = "$SECONDS"

try:
    with open(manifest_file, "r", encoding="utf-8") as f:
        data = json.load(f)
except Exception as e:
    sys.stderr.write(f"Error reading manifest: {e}\n")
    sys.exit(1)

tracks = data.get("tracks", [])
all_moods = sorted(list(set(t.get("mood", "") for t in tracks if t.get("mood"))))
matching = [t for t in tracks if t.get("mood") == mood]

if not matching:
    sys.stderr.write(f"Error: Mood '{mood}' not found in manifest.\n")
    sys.stderr.write(f"Available valid moods: {', '.join(all_moods)}\n")
    sys.exit(2)

if len(matching) == 1:
    chosen = matching[0]
else:
    # Deterministic selection based on sha256 of "<mood>:<seconds>"
    matching.sort(key=lambda x: str(x.get("id", "")))
    seed_str = f"{mood}:{seconds_str}"
    h = int(hashlib.sha256(seed_str.encode("utf-8")).hexdigest(), 16)
    chosen = matching[h % len(matching)]

rel_file = chosen.get("file", "")
base_dir = os.path.dirname(manifest_file)
abs_file = os.path.normpath(os.path.join(base_dir, rel_file))

if not os.path.isfile(abs_file):
    sys.stderr.write(f"Error: Track file '{abs_file}' not found on disk.\n")
    sys.exit(1)

print(abs_file)
EOF
)"

# Calculate fade out start time
FADE_OUT_START="$("$PY" -c "import sys; s=float(sys.argv[1]); print(f'{max(0.0, s - 0.6):.3f}')" "$SECONDS")"

TMP_WAV="$(mktemp /tmp/music_pick_XXXXXX.wav)"
trap 'rm -f "$TMP_WAV"' EXIT

# Step 1: Loop / cut to exact seconds, apply fade in (0.3s) and fade out (0.6s) to uncompressed WAV
ffmpeg -y -hide_banner -loglevel error \
  -stream_loop -1 -i "$TRACK_PATH" \
  -t "$SECONDS" \
  -af "afade=t=in:ss=0:d=0.3,afade=t=out:st=${FADE_OUT_START}:d=0.6" \
  -ar 44100 -ac 2 \
  "$TMP_WAV"

# Step 2: Detect peak volume to calculate normalization gain to -1.5 dBFS
VOL_INFO="$(ffmpeg -i "$TMP_WAV" -af volumedetect -f null /dev/null 2>&1)"
MAX_VOL="$(echo "$VOL_INFO" | grep -o 'max_volume: -*[0-9.]* dB' | head -n 1 | awk '{print $2}')"

if [ -z "$MAX_VOL" ]; then
  GAIN_DB="0.0"
else
  GAIN_DB="$("$PY" -c "import sys; mv=float(sys.argv[1]); print(f'{-1.5 - mv:.3f}')" "$MAX_VOL")"
fi

# Ensure destination directory exists
mkdir -p "$(dirname "$OUT")"

# Step 3: Export 44.1kHz stereo 320kbps CBR MP3 with peak normalized to -1.5 dBFS
ffmpeg -y -hide_banner -loglevel error \
  -i "$TMP_WAV" \
  -af "volume=${GAIN_DB}dB" \
  -c:a libmp3lame \
  -b:a 320k \
  -ar 44100 \
  -ac 2 \
  "$OUT"

# Refinement: check encoded MP3 sample peak and adjust if delta >= 0.1 dB
MP3_VOL="$(ffmpeg -i "$OUT" -af volumedetect -f null /dev/null 2>&1 | grep -o 'max_volume: -*[0-9.]* dB' | head -n 1 | awk '{print $2}')"
if [ -n "$MP3_VOL" ]; then
  ADJUST_DB="$("$PY" -c "import sys; mv=float(sys.argv[1]); delta = -1.5 - mv; print(f'{delta:.3f}' if abs(delta) >= 0.1 else '0.0')" "$MP3_VOL")"
  if [ "$ADJUST_DB" != "0.0" ]; then
    TOTAL_GAIN="$("$PY" -c "import sys; g=float(sys.argv[1]); a=float(sys.argv[2]); print(f'{g + a:.3f}')" "$GAIN_DB" "$ADJUST_DB")"
    ffmpeg -y -hide_banner -loglevel error \
      -i "$TMP_WAV" \
      -af "volume=${TOTAL_GAIN}dB" \
      -c:a libmp3lame \
      -b:a 320k \
      -ar 44100 \
      -ac 2 \
      "$OUT"
  fi
fi

echo "Picked mood '$MOOD' ($SECONDS s) -> $OUT (peak: -1.5 dBFS, 44.1k/stereo/320k)"
