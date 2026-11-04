#!/usr/bin/env bash
# beat-montage — dựng montage 9:16 cắt đúng nhịp nhạc (dùng beatcut.py).
#
# Luồng: dò beat -> chia đoạn tại mốc beat -> mỗi đoạn lấy 1 clip footage (lặp/
# trim cho khớp độ dài đoạn) -> concat -> ghép nhạc -14 LUFS.
#
#   bash tools/beat-sync/beat-montage.sh \
#     --music music-lib/moods/comic-hype.mp3 \
#     --footage video-lib/broll/motion \
#     --out out/beat-montage-15s.mp4 --duration 15
set -euo pipefail

MUSIC=""; FOOTAGE=""; OUT="out/beat-montage.mp4"; DURATION=15; MIN_CUT=1.2; BPM=""; MIN_LUMA=22
while [ $# -gt 0 ]; do
  case "$1" in
    --music) MUSIC="$2"; shift 2;;
    --footage) FOOTAGE="$2"; shift 2;;
    --out) OUT="$2"; shift 2;;
    --duration) DURATION="$2"; shift 2;;
    --min-cut) MIN_CUT="$2"; shift 2;;
    --bpm) BPM="$2"; shift 2;;
    --min-luma) MIN_LUMA="$2"; shift 2;;
    *) echo "tham số lạ: $1" >&2; exit 2;;
  esac
done
[ -n "$MUSIC" ] && [ -n "$FOOTAGE" ] || { echo "cần --music và --footage" >&2; exit 2; }
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT"

WORK="$(mktemp -d "${TMPDIR:-/tmp}/beatmontage.XXXXXX")"
trap 'rm -rf "$WORK"' EXIT
mkdir -p "$WORK/seg" "$(dirname "$OUT")"

BPM_OPT=""; [ -n "$BPM" ] && BPM_OPT="--bpm $BPM"
echo "[1/4] dò nhịp: $MUSIC"
python3 tools/beat-sync/beatcut.py "$MUSIC" --min-cut "$MIN_CUT" --limit "$DURATION" \
  ${BPM_OPT} --json "$WORK/beat.json" --quiet

echo "[2/4] chia đoạn theo beat"
python3 - "$WORK/beat.json" "$WORK/segments.txt" "$DURATION" <<'PY'
import json, sys
beat = json.load(open(sys.argv[1]))
dur = float(sys.argv[3])
cuts = [c for c in beat["cuts"] if 0.3 < c < dur - 0.25]
marks = [0.0] + cuts + [dur]
segs = [(a, b) for a, b in zip(marks, marks[1:]) if b - a >= 0.3]
with open(sys.argv[2], "w") as f:
    for a, b in segs:
        f.write(f"{a:.3f} {b - a:.3f}\n")
print(f"      {len(segs)} đoạn, {beat['bpm']} BPM")
PY

echo "[3/4] dựng từng đoạn"
# lọc clip quá tối (dưới min-luma) — nếu không montage sẽ có đoạn gần như đen
CLIPS=()
while IFS= read -r f; do
  l=$(ffmpeg -nostdin -hide_banner -i "$f" -vf "signalstats,metadata=print:file=-" -an -f null - 2>/dev/null \
      | sed -n 's/.*YAVG=\([0-9.]*\).*/\1/p' | python3 -c "import sys;v=[float(x) for x in sys.stdin if x.strip()];print(sum(v)/len(v) if v else 0)")
  l=${l:-0}
  if python3 -c "import sys; sys.exit(0 if float('$l') >= float('$MIN_LUMA') else 1)"; then
    CLIPS+=("$f")
  fi
done < <(find "$FOOTAGE" -maxdepth 1 -name "*.mp4" | sort)
if [ ${#CLIPS[@]} -eq 0 ]; then
  echo "      cảnh báo: mọi clip tối hơn --min-luma $MIN_LUMA, dùng toàn bộ" >&2
  while IFS= read -r f; do CLIPS+=("$f"); done < <(find "$FOOTAGE" -maxdepth 1 -name "*.mp4" | sort)
fi
[ ${#CLIPS[@]} -gt 0 ] || { echo "không có clip trong $FOOTAGE" >&2; exit 3; }
echo "      ${#CLIPS[@]} clip đạt luma >= $MIN_LUMA"

i=0
: > "$WORK/list.txt"
while read -r start seglen; do
  src="${CLIPS[$((i % ${#CLIPS[@]}))]}"
  out="$WORK/seg/$(printf '%03d' "$i").mp4"
  ffmpeg -nostdin -v error -y -stream_loop -1 -i "$src" -t "$seglen" \
    -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setsar=1" \
    -an -c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p "$out"
  echo "file '$out'" >> "$WORK/list.txt"
  i=$((i + 1))
done < "$WORK/segments.txt"

echo "[4/4] concat + nhạc (-14 LUFS, loudnorm 2 lượt)"
ffmpeg -v error -y -f concat -safe 0 -i "$WORK/list.txt" -c copy "$WORK/silent.mp4"

MEASURE=$(ffmpeg -hide_banner -nostats -i "$MUSIC" -t "$DURATION" \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
get() { printf '%s' "$MEASURE" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
MI=$(get input_i); MTP=$(get input_tp); MLRA=$(get input_lra); MTHRESH=$(get input_thresh)

ffmpeg -v error -y -i "$WORK/silent.mp4" -i "$MUSIC" \
  -map 0:v -map 1:a -t "$DURATION" -c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p \
  -r 30 -c:a aac -ar 48000 -b:a 192k \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:linear=true:measured_I=$MI:measured_TP=$MTP:measured_LRA=$MLRA:measured_thresh=$MTHRESH" \
  -movflags +faststart "$OUT"

DUR_OUT=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT")
python3 - "$WORK/beat.json" "$WORK/segments.txt" "$OUT" "$DUR_OUT" <<'PY'
import json, sys
beat = json.load(open(sys.argv[1]))
segs = len([l for l in open(sys.argv[2]).read().strip().splitlines() if l])
print(f"OK  {sys.argv[3]}  {beat['bpm']} BPM  {segs} đoạn  dài {float(sys.argv[4]):.2f}s")
PY
