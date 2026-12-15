#!/usr/bin/env bash
# teardown-video.sh — mổ 1 video mẫu (hoặc video của chính mình) thành thông số dùng lại.
#
# Vì sao: muốn ăn theo "chất ReelCrew" thì phải copy được NHỊP + ÂM LƯỢNG + CỠ CẢNH,
# chứ không phải copy giao diện. Script này đo đúng mấy thứ đó bằng ffmpeg, không cảm tính.
#
# Dùng:
#   bash scripts/teardown-video.sh ref.mp4                 # -> ./teardown/
#   bash scripts/teardown-video.sh ref.mp4 --out ref-deep --transcribe
#   bash scripts/teardown-video.sh out/master-9x16.mp4 --out check   # QC chính mình
#
# Ra: probe.json, cuts.txt, contact.jpg, summary.md (+ transcript.json, captions.srt nếu --transcribe)
# Thoát: 0 = OK, 2 = thiếu input, 4 = ffmpeg/ffprobe lỗi.
set -euo pipefail

SKILL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
VIDEO="${1:-}"
[ -n "$VIDEO" ] && [ -f "$VIDEO" ] || { echo "FAIL: cần đường dẫn video: teardown-video.sh <video> [--out DIR]" >&2; exit 2; }
shift || true

OUT="teardown"
TH=0.25
TRANSCRIBE=0
MODEL="tiny"
while [ $# -gt 0 ]; do
  case "$1" in
    --out) OUT="${2:?}"; shift 2 ;;
    --threshold) TH="${2:?}"; shift 2 ;;
    --transcribe) TRANSCRIBE=1; shift ;;
    --model) MODEL="${2:?}"; shift 2 ;;
    -h|--help) sed -n '2,16p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "FAIL: tham số lạ: $1" >&2; exit 2 ;;
  esac
done

mkdir -p "$OUT"
ffprobe -v error -print_format json -show_format -show_streams "$VIDEO" > "$OUT/probe.json" \
  || { echo "FAIL: ffprobe không đọc được $VIDEO" >&2; exit 4; }

# 1. Cắt cảnh (scene change) -> biết nhịp cắt thật
echo "> dò cảnh (threshold $TH) ..."
ffmpeg -hide_banner -nostats -i "$VIDEO" -vf "select='gt(scene,${TH})',showinfo" -an -f null - \
  > /dev/null 2> "$OUT/.scene.log" || true
grep -o 'pts_time:[0-9.]*' "$OUT/.scene.log" 2>/dev/null | sed 's/pts_time://' | sort -n > "$OUT/cuts.txt" || : > "$OUT/cuts.txt"
if [ ! -s "$OUT/cuts.txt" ] && python3 -c "import sys;sys.exit(0 if float('$TH')>0.11 else 1)"; then
  echo "! không thấy cắt ở threshold $TH, thử lại 0.10 (chuyển cảnh mềm)..."
  TH=0.10
  ffmpeg -hide_banner -nostats -i "$VIDEO" -vf "select='gt(scene,${TH})',showinfo" -an -f null - \
    > /dev/null 2> "$OUT/.scene.log" || true
  grep -o 'pts_time:[0-9.]*' "$OUT/.scene.log" 2>/dev/null | sed 's/pts_time://' | sort -n > "$OUT/cuts.txt" || : > "$OUT/cuts.txt"
fi

# 2. Âm lượng (EBU R128)
echo "> đo loudness ..."
ffmpeg -hide_banner -nostats -i "$VIDEO" -map 0:a:0 -af ebur128=peak=true -f null - \
  > /dev/null 2> "$OUT/.loud.log" || true

# 3. Contact sheet 12 khung
DUR_RAW="$(python3 -c "import json,sys;d=json.load(open('$OUT/probe.json'));print(d['format'].get('duration','0'))")"
python3 - "$DUR_RAW" <<'PY' > "$OUT/.step"
import sys
d = float(sys.argv[1] or 0)
print(max(0.5, round(d / 12, 2)))
PY
STEP="$(cat "$OUT/.step")"
ffmpeg -y -loglevel error -i "$VIDEO" -vf "fps=1/${STEP},scale=320:-1,tile=4x3" -frames:v 1 "$OUT/contact.jpg" || true

# 4. Transcript (tuỳ chọn)
CAPTIONS=""
if [ "$TRANSCRIBE" = 1 ]; then
  WHISPER_BIN="$(command -v whisper || true)"
  if [ -z "$WHISPER_BIN" ]; then
    echo "WARN: không có whisper, bỏ qua --transcribe" >&2
  else
    echo "> whisper model=$MODEL (lần đầu tải model) ..."
    "$WHISPER_BIN" "$VIDEO" --model "$MODEL" --language vi --word_timestamps True \
      --output_format json --output_dir "$OUT" > "$OUT/.whisper.log" 2>&1 || echo "WARN: whisper lỗi, xem $OUT/.whisper.log" >&2
    BASE="$(basename "$VIDEO")"; BASE="${BASE%.*}"
    TJSON="$OUT/$BASE.json"
    if [ -f "$TJSON" ]; then
      python3 "$SKILL_DIR/scripts/captions.py" --input "$TJSON" --out "$OUT/captions.srt" \
        --words "$OUT/words.json" && CAPTIONS="$OUT/captions.srt"
    fi
  fi
fi

python3 - "$VIDEO" "$OUT" "$CAPTIONS" "$TH" <<'PY'
import json, re, sys
from pathlib import Path

video, out, captions, th = sys.argv[1], Path(sys.argv[2]), sys.argv[3], sys.argv[4]
probe = json.loads((out / "probe.json").read_text())
fmt = probe.get("format", {})
v = next((s for s in probe.get("streams", []) if s.get("codec_type") == "video"), {})
a = next((s for s in probe.get("streams", []) if s.get("codec_type") == "audio"), {})

dur = float(fmt.get("duration") or 0)
w, h = int(v.get("width") or 0), int(v.get("height") or 0)
fps_s = v.get("r_frame_rate") or "0/1"
try:
    n, d = fps_s.split("/"); fps = round(int(n) / int(d), 2)
except Exception:
    fps = 0
cuts = [float(x) for x in (out / "cuts.txt").read_text().split() if x]

loud = (out / ".loud.log").read_text(errors="replace") if (out / ".loud.log").exists() else ""
mi = re.findall(r"I:\s*(-?\d+(?:\.\d+)?)\s*LUFS", loud)
mp = re.findall(r"Peak:\s*(-?\d+(?:\.\d+)?)\s*dBFS", loud)
I = float(mi[-1]) if mi else None
TP = float(mp[-1]) if mp else None

bounds = [0.0] + [c for c in cuts if 0.01 < c < dur] + [dur]
shots = [round(bounds[i + 1] - bounds[i], 2) for i in range(len(bounds) - 1)]
shots = [s for s in shots if s > 0.01]
avg = sum(shots) / len(shots) if shots else dur
med = sorted(shots)[len(shots) // 2] if shots else dur
longest = max(shots) if shots else dur
shortest = min(shots) if shots else dur
no_cut = not cuts
first_cut = cuts[0] if cuts else None
pace = len(shots) / (dur or 1) * 10

def verdict(d):
    if d < 1.2:
        return "rất nhanh (montage/hook dồn)"
    if d < 2.2:
        return "nhanh — chuẩn short-form"
    if d < 3.5:
        return "vừa"
    return "chậm — với short phải cắt dày hơn"

def recs():
    r = []
    if first_cut is None:
        r.append("không thấy cắt cảnh — nếu đây là video mẫu nhiều cảnh, hạ --threshold (0.10-0.15)")
        first = None
    else:
        first = first_cut
    if first is not None and first <= 1.0:
        r.append(f"hook cắt ở {first_cut:.2f}s — tốt, giữ kiểu này")
    elif first is not None and first <= 2.0:
        r.append(f"hook cắt ở {first:.2f}s — ổn, có thể dồn xuống <1.5s")
    elif first is not None:
        r.append(f"cảnh đầu dài {first:.2f}s — short nên có biến cố trước 1.5s")
    if avg < 1.2:
        r.append(f"TB {avg:.2f}s/cảnh → bám nhịp này nếu làm 15-30s, đừng copy cho explainer 60s")
    elif avg > 3.0:
        r.append(f"TB {avg:.2f}s/cảnh → nếu làm short, giảm 20-30% để tăng nhịp")
    if I is not None and I < -16.5:
        r.append(f"mix nhỏ ({I:.1f} LUFS) — xuất lại targeting -14 LUFS")
    if I is not None and I > -12.5:
        r.append(f"mix to ({I:.1f} LUFS) — hạ về -14 LUFS")
    if TP is not None and TP > -0.8:
        r.append(f"true peak {TP:.1f} dBTP — hạ ≤ -1 dBTP")
    if w and h and h > w:
        r.append(f"khung {w}x{h} dọc — dùng đúng 1080x1920 khi xuất")
    return r

rows = []
bounds2 = [0.0] + cuts + [dur]
for i in range(len(bounds2) - 1):
    st, en = bounds2[i], bounds2[i + 1]
    if en - st < 0.01:
        continue
    rows.append((i + 1, st, en, en - st))
    if len(rows) >= 40:
        break

md = [f"# Teardown — `{Path(video).name}`", "",
      f"Đo bằng ffmpeg: {dur:.1f}s · {w}x{h} · {fps}fps · {v.get('codec_name','?')} · threshold {th}",
      "", "## Nhịp cắt", "",
      f"- Số cảnh: **{len(shots)}** · TB **{avg:.2f}s** · trung vị **{med:.2f}s** · dài nhất {longest:.2f}s · ngắn nhất {shortest:.2f}s",
      f"- Mật độ: **{pace:.1f} cảnh/10s** → {verdict(avg)}",
      (f"- Cắt đầu tiên: {first_cut:.2f}s" if first_cut is not None
       else f"- Không phát hiện cắt cảnh ở threshold {th} (video 1 mạch hoặc chuyển cảnh mềm; hạ --threshold)"),
      "", "## Âm thanh", "",
      f"- Integrated: **{f'{I:.1f} LUFS' if I is not None else 'không có audio'}** · True peak: {f'{TP:.1f} dBTP' if TP is not None else '—'}",
      f"- Codec: {a.get('codec_name','—')} · {a.get('channels','—')} kênh · {a.get('sample_rate','—')} Hz", "",
      "## Recipe dùng lại", ""]
md += [f"- {x}" for x in recs()]
md += ["", "## Cảnh", "", "| # | start | dur |", "|---|---|---|"]
md += [f"| {i} | {st:.2f} | {d:.2f} |" for i, st, en, d in rows]
md += ["", f"Contact sheet: `contact.jpg` · cuts: `cuts.txt` · probe: `probe.json`"]
if captions:
    md += [f"Transcript + phụ đề: `{Path(captions).name}`"]
(out / "summary.md").write_text("\n".join(md) + "\n", encoding="utf-8")

print(f"OK teardown -> {out}/summary.md")
print(f"   {len(shots)} cảnh | TB {avg:.2f}s | {pace:.1f} cảnh/10s | {verdict(avg)}")
hook = f"{first_cut:.2f}s" if first_cut is not None else "—"
print(f"   hook cắt ở {hook} | I {I if I is not None else '—'} LUFS | TP {TP if TP is not None else '—'} dBTP")
print(f"   khung {w}x{h} @ {fps}fps | {Path(video).name}")
PY

rm -f "$OUT/.scene.log" "$OUT/.loud.log" "$OUT/.step" "$OUT/.whisper.log"
echo "Xong: $OUT/summary.md, $OUT/contact.jpg, $OUT/cuts.txt, $OUT/probe.json${CAPTIONS:+, $CAPTIONS}"
