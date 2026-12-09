#!/usr/bin/env bash
# QC độc lập video 9:16 AgentVid — không tin báo cáo của builder, tự đo lấy.
#
# Dùng:
#   bash lead-qc.sh                          # quét */out/master-9x16.mp4 trong cwd
#   bash lead-qc.sh <project-dir> [...]      # QC project chỉ định
#   bash lead-qc.sh <video.mp4> [...]        # QC file cụ thể
#
# Xuất ra ./qc-lead/<name>/ (probe, loudness, black, frames, contact-sheet).
set -u
ROOT="$(pwd)"
OUT="${ROOT}/qc-lead"
mkdir -p "$OUT"

qc_video() {
  local name="$1" mp4="$2"
  echo "=================================================================="
  echo "== $name :: $mp4"
  echo "=================================================================="
  if [ ! -f "$mp4" ]; then echo "✗ MISSING: $mp4"; return 1; fi
  local dir="$OUT/$name"; mkdir -p "$dir"

  echo "-- ffprobe"
  ffprobe -v error -show_entries stream=index,codec_name,codec_type,width,height,r_frame_rate,sample_rate,channels,bit_rate,pix_fmt:format=duration,size,bit_rate -of json "$mp4" \
    | tee "$dir/probe.json" >/dev/null
  python3 - "$dir/probe.json" <<'PY'
import json, sys
d = json.load(open(sys.argv[1])); fmt = d.get("format", {})
v = a = None
for s in d.get("streams", []):
    if s.get("codec_type") == "video": v = s
    elif s.get("codec_type") == "audio": a = s
if v:
    print("  video: %s %sx%s %sfps pix=%s" % (v.get("codec_name"), v.get("width"), v.get("height"), v.get("r_frame_rate"), v.get("pix_fmt")))
    ok = v.get("width") == 1080 and v.get("height") == 1920 and v.get("r_frame_rate") == "30/1"
    print("  spec 1080x1920@30:", "OK" if ok else "⚠ KHÁC")
if a:
    print("  audio: %s %sHz %sch %sbps" % (a.get("codec_name"), a.get("sample_rate"), a.get("channels"), a.get("bit_rate")))
    ok = a.get("sample_rate") == "48000" and a.get("channels") == 2
    print("  spec AAC 48k stereo:", "OK" if ok else "⚠ KHÁC")
print("  duration: %ss  size: %.1f MB  bitrate: %.2f Mbps" % (fmt.get("duration"), int(fmt.get("size", 0)) / 1e6, int(fmt.get("bit_rate", 0)) / 1e6))
PY

  echo "-- loudness (motion target -14 LUFS ±1 / TP ≤ -1; explainer music-only có thể ~-16.6 waiver)"
  ffmpeg -hide_banner -nostats -i "$mp4" -af ebur128=peak=true -f null - 2>&1 \
    | sed -n '/Summary/,$p' | tee "$dir/loudness.txt" >/dev/null
  python3 - "$dir/loudness.txt" <<'PY'
import re, sys
t = open(sys.argv[1], encoding="utf8", errors="replace").read()
i = re.search(r"I:\s+(-?\d+(?:\.\d+)?) LUFS", t)
p = re.search(r"Peak:\s+(-?\d+(?:\.\d+)?) dBFS", t)
if i: print("  Integrated: %s LUFS" % i.group(1))
if p: print("  True peak: %s dBFS" % p.group(1))
if i and p:
    lufs, tp = float(i.group(1)), float(p.group(1))
    print("  -14±1:", "OK" if -15 <= lufs <= -13 else "⚠ ngoài ngưỡng motion (kiểm waiver)")
    print("  TP ≤ -1:", "OK" if tp <= -1 else "✗ VƯỢT NGƯỠNG")
PY

  echo "-- black frames (d=0.2 pix_th=0.10)"
  ffmpeg -hide_banner -nostats -i "$mp4" -vf "blackdetect=d=0.2:pix_th=0.10" -an -f null - 2>&1 \
    | grep -E "black_(start|end|duration)" | tee "$dir/black.txt" || true
  [ -s "$dir/black.txt" ] || echo "  (none ≥0.2s)"

  echo "-- sha256"
  shasum -a 256 "$mp4" | tee "$dir/sha256.txt"

  echo "-- frames"
  DUR="$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$mp4")"
  python3 - "$mp4" "$dir" "$DUR" <<'PY'
import subprocess, sys, pathlib
mp4, out, dur = sys.argv[1], pathlib.Path(sys.argv[2]), float(sys.argv[3])
ts = [0.7, 1.5] + [round(dur * f, 2) for f in (0.15, 0.3, 0.45, 0.6, 0.75, 0.9)] + [max(0.1, dur - 0.8)]
for i, t in enumerate(ts):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t}", "-i", mp4, "-frames:v", "1", "-q:v", "2", str(out / f"frame-{i:02d}-{t:.2f}s.jpg")], check=True)
print("  extracted:", ", ".join(f"{t}s" for t in ts))
PY
  if command -v magick >/dev/null 2>&1; then
    magick montage "$dir"/frame-*.jpg -tile 3x -geometry 360x640+6+6 -background "#111" "$dir/contact-sheet.jpg"
  elif command -v montage >/dev/null 2>&1; then
    montage "$dir"/frame-*.jpg -tile 3x -geometry 360x640+6+6 -background "#111" "$dir/contact-sheet.jpg"
  fi
  [ -f "$dir/contact-sheet.jpg" ] && echo "  contact sheet: $dir/contact-sheet.jpg"
}

qc_gates() {
  [ "$#" -eq 0 ] && return 0
  echo "=================================================================="
  echo "== review gates status"
  echo "=================================================================="
  local p
  for p in "$@"; do
    [ -d "$p" ] || continue
    echo "-- $(basename "$p")"
    if [ -f "$p/scripts/review-gate.py" ]; then
      ( cd "$p" && export PATH="$HOME/.agentvid/py/bin:$PATH" && python3 scripts/review-gate.py status --project . 2>&1 | tail -3 )
    elif [ -f "$p/script.json" ] && { [ -f "$p/theme.js" ] || [ -f "$p/data/theme.json" ]; }; then
      # explainer project: template không có scripts/ → dùng script trong skill dir
      ( export PATH="$HOME/.agentvid/py/bin:$PATH" && python3 "$HOME/.claude/skills/explainer-ai-for-business-music/scripts/review-gate.py" status --project "$p" 2>&1 | tail -3 )
    else
      echo "  (chưa có gate script — bỏ qua)"
    fi
  done
}

PAIRS=(); PROJECTS=()
if [ "$#" -eq 0 ]; then
  for f in "$ROOT"/*/out/master-9x16.mp4; do
    [ -f "$f" ] || continue
    d="$(dirname "$(dirname "$f")")"
    PAIRS+=("$(basename "$d")|$f"); PROJECTS+=("$d")
  done
else
  for a in "$@"; do
    if [ -d "$a" ]; then
      d="$(cd "$a" && pwd)"; PAIRS+=("$(basename "$d")|$d/out/master-9x16.mp4"); PROJECTS+=("$d")
    elif [ -f "$a" ]; then
      d="$(dirname "$(dirname "$a")")"; PAIRS+=("$(basename "$d")|$(cd "$(dirname "$a")" && pwd)/$(basename "$a")"); PROJECTS+=("$d")
    fi
  done
fi

if [ "${#PAIRS[@]}" -eq 0 ]; then
  echo "✗ Không tìm thấy video nào. Cần <project>/out/master-9x16.mp4 hoặc truyền path."
  exit 1
fi

for pair in "${PAIRS[@]}"; do
  qc_video "${pair%%|*}" "${pair##*|}"
done
qc_gates "${PROJECTS[@]}"
echo
echo "QC artifacts: $OUT"
