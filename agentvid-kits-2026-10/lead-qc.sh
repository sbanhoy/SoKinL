#!/usr/bin/env bash
# Lead QC độc lập — không tin báo cáo của builder, tự đo lấy.
# dùng: bash agentvid-kits-2026-10/lead-qc.sh
set -u
cd "$(dirname "$0")/.." || exit 1
ROOT="$PWD"
OUT="${ROOT}/agentvid-kits-2026-10/qc"
mkdir -p "$OUT"

qc_video() {
  local name="$1" mp4="$2" want_dur="$3"
  echo "=================================================================="
  echo "== $name :: $mp4"
  echo "=================================================================="
  if [ ! -f "$mp4" ]; then echo "MISSING: $mp4"; return 1; fi
  local dir="$OUT/$name"; mkdir -p "$dir"

  echo "-- ffprobe"
  ffprobe -v error -show_entries stream=index,codec_name,codec_type,width,height,r_frame_rate,sample_rate,channels,bit_rate,pix_fmt:format=duration,size,bit_rate -of json "$mp4" \
    | tee "$dir/probe.json" >/dev/null
  python3 - "$dir/probe.json" <<'PY'
import json, sys
d = json.load(open(sys.argv[1]))
fmt = d.get("format", {})
for s in d.get("streams", []):
    if s.get("codec_type") == "video":
        print("  video: %s %sx%s %sfps pix=%s" % (s.get("codec_name"), s.get("width"), s.get("height"), s.get("r_frame_rate"), s.get("pix_fmt")))
    elif s.get("codec_type") == "audio":
        print("  audio: %s %sHz %sch %sbps" % (s.get("codec_name"), s.get("sample_rate"), s.get("channels"), s.get("bit_rate")))
print("  duration: %ss  size: %.1f MB  bitrate: %.2f Mbps" % (fmt.get("duration"), int(fmt.get("size", 0)) / 1e6, int(fmt.get("bit_rate", 0)) / 1e6))
PY
  echo "-- loudness (target -14 LUFS, TP <= -1 dBTP)"
  ffmpeg -hide_banner -nostats -i "$mp4" -af ebur128=peak=true -f null - 2>&1 \
    | sed -n '/Summary/,$p' | tee "$dir/loudness.txt"

  echo "-- black frames (d=0.2 pix_th=0.10)"
  ffmpeg -hide_banner -nostats -i "$mp4" -vf "blackdetect=d=0.2:pix_th=0.10" -an -f null - 2>&1 \
    | grep -E "black_(start|end|duration)" | tee "$dir/black.txt" || echo "  (none)"

  echo "-- duration vs spec ($want_dur)"
  ffprobe -v error -show_entries format=duration -of csv=p=0 "$mp4" \
    | python3 -c "import sys;d=float(sys.stdin.read().strip());print(f'  {d:.3f}s')"

  echo "-- frames"
  ffprobe -v error -show_entries format=duration -of csv=p=0 "$mp4" | python3 -c "import sys;print(float(sys.stdin.read()))" > "$dir/dur"
  DUR=$(cat "$dir/dur")
  python3 - "$mp4" "$dir" "$DUR" <<'PY'
import math, subprocess, sys, pathlib
mp4, out, dur = sys.argv[1], pathlib.Path(sys.argv[2]), float(sys.argv[3])
ts = [0.7, 1.5] + [round(dur*f, 2) for f in (0.15,0.3,0.45,0.6,0.75,0.9)] + [max(0.1, dur-0.8)]
for i,t in enumerate(ts):
    subprocess.run(["ffmpeg","-v","error","-y","-ss",f"{t}","-i",mp4,"-frames:v","1","-q:v","2",str(out/f"frame-{i:02d}-{t:.2f}s.jpg")],check=True)
print("  extracted:", ", ".join(f"{t}s" for t in ts))
PY
  magick montage "$dir"/frame-*.jpg -tile 3x -geometry 360x640+6+6 -background "#111" "$dir/contact-sheet.jpg"
  echo "  contact sheet: $dir/contact-sheet.jpg"
}

qc_gates() {
  echo "=================================================================="
  echo "== review gates status"
  echo "=================================================================="
  local projects=(
    "comic-hype-free-music-sfx-9x16|"
    "explainer-ai-music-license-9x16|$HOME/.claude/skills/explainer-ai-for-business-music"
    "option-compare-music-sources-9x16|"
  )
  for entry in "${projects[@]}"; do
    local p="${entry%%|*}" sk="${entry##*|}"
    echo "-- $p"
    if [ -f "$ROOT/$p/scripts/review-gate.py" ]; then
      ( cd "$ROOT/$p" && export PATH="$HOME/.agentvid/py/bin:$PATH" && python3 scripts/review-gate.py status --project . 2>&1 | tail -3 )
    elif [ -n "$sk" ] && [ -f "$sk/scripts/review-gate.py" ]; then
      ( export PATH="$HOME/.agentvid/py/bin:$PATH" && python3 "$sk/scripts/review-gate.py" status --project "$ROOT/$p" 2>&1 | tail -3 )
    else
      echo "  (project not ready)"
    fi
  done
}

qc_video "comic"   "$ROOT/comic-hype-free-music-sfx-9x16/out/master-9x16.mp4" "35-45"
qc_video "explainer" "$ROOT/explainer-ai-music-license-9x16/out/master-9x16.mp4" "70-85"
qc_video "option-compare" "$ROOT/option-compare-music-sources-9x16/out/master-9x16.mp4" "40-56"
qc_gates
echo
echo "QC artifacts: $OUT"
