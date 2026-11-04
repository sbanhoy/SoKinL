#!/usr/bin/env bash
# Render 1 video mẫu cho kit Remotion (saas-demo | app-teardown) rồi đóng gói:
#   out/<id>/master-9x16.mp4 · qc.json · poster.jpg  +  sokinl-ai/web/thumbs/<id>.jpg
# Dùng template + data mẫu có sẵn trong engine (không cần asset của người dùng).
# Chạy nền: nohup bash tools/kit-demo-render.sh saas-demo >> /tmp/kit-demo-saas-demo.log 2>&1 &
set -uo pipefail
KIT="${1:?kit id: saas-demo | app-teardown}"
ROOT="/Users/luongthanhvanlong/VScode/Content Creater"
ENG="$HOME/.claude/skills/agentvid-motion-${KIT}-9x16"
OUT="$ROOT/out/${KIT}"
LOG_TAG="[kit-demo ${KIT}]"

[ -d "$ENG" ] || { echo "$LOG_TAG engine không có: $ENG"; exit 1; }
mkdir -p "$OUT"

echo "$LOG_TAG start $(date '+%F %T')"
if [ "${FINALIZE:-0}" = "1" ] && [ -f "$OUT/master-9x16.mp4" ]; then
  echo "$LOG_TAG FINALIZE: bỏ qua render, dùng $OUT/master-9x16.mp4"
else
  echo "$LOG_TAG render từ template: $ENG/template"
  ( cd "$ENG" && node scripts/render-and-verify.mjs ) || { echo "$LOG_TAG RENDER FAIL"; exit 2; }
  SRC="$(ls -t "$ENG"/out/proof-*.mp4 2>/dev/null | head -1)"
  [ -n "$SRC" ] && [ -f "$SRC" ] || { echo "$LOG_TAG không thấy proof-*.mp4 trong $ENG/out"; exit 3; }
  echo "$LOG_TAG dùng $SRC"
  cp -f "$SRC" "$OUT/master-9x16.mp4"
fi

# ---- chuẩn hoá loudness về -14 LUFS (néu lệch > 1.5 LU) rồi thay master
LUFS_NOW=$(ffmpeg -hide_banner -nostats -i "$OUT/master-9x16.mp4" -af loudnorm=print_format=json -f null - 2>&1 | python3 -c "import sys,json,re; t=sys.stdin.read(); m=re.search(r'\{[^{}]*input_i[^{}]*\}',t); print(json.loads(m.group(0))['input_i'] if m else 'nan')")
echo "$LOG_TAG LUFS hiện tại: $LUFS_NOW"
python3 - "$LUFS_NOW" <<'PY2'
import sys
try: v=float(sys.argv[1])
except: v=None
sys.exit(0 if v is not None and abs(v+14)<=1.5 else 1)
PY2
if [ $? -ne 0 ]; then
  echo "$LOG_TAG chuẩn hoá về -14 LUFS"
  ffmpeg -hide_banner -loglevel error -y -i "$OUT/master-9x16.mp4" -c:v copy \
    -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:a aac -b:a 192k "$OUT/master-9x16.norm.mp4" \
    && mv -f "$OUT/master-9x16.norm.mp4" "$OUT/master-9x16.mp4"
fi

# ---- qc.json (ffprobe + loudnorm thật)
python3 - "$KIT" "$OUT/master-9x16.mp4" "$OUT/qc.json" <<'PY'
import json, subprocess, sys, os, datetime
kit, src, dest = sys.argv[1], sys.argv[2], sys.argv[3]
p = json.loads(subprocess.check_output(["ffprobe","-v","error","-show_streams","-show_format","-of","json",src]))
v = next(s for s in p["streams"] if s["codec_type"]=="video")
a = next((s for s in p["streams"] if s["codec_type"]=="audio"), None)
dur = float(p["format"]["duration"]); size = os.path.getsize(src)/1e6
num, den = v["r_frame_rate"].split("/"); fps = round(int(num)/int(den))
lufs = tp = None
try:
    out = subprocess.run(["ffmpeg","-hide_banner","-nostats","-i",src,"-af","loudnorm=print_format=json","-f","null","-"],
                         capture_output=True, text=True, timeout=300).stderr
    j = out[out.rindex("{"):out.rindex("}")+1]
    d = json.loads(j); lufs = round(float(d["input_i"]),2); tp = round(float(d["input_tp"]),2)
except Exception as e:
    print("loudnorm skip:", e)
qc = {
 "kit": kit,
 "kit_version": "1.0.0",
 "sample": f"{kit} — video mẫu dựng từ template engine (data ví dụ)",
 "file": "master-9x16.mp4",
 "checked_at": datetime.date.today().isoformat(),
 "video": {"duration_s": round(dur,3), "size_mb": round(size,1), "codec": v["codec_name"],
           "width": v["width"], "height": v["height"], "fps": str(fps)},
 "audio": {"lufs": lufs, "true_peak_dbtp": tp, "target_lufs": -14.0, "target_tp": -1.5} if a else None,
 "engine": f"agentvid-motion-{kit}-9x16",
 "render": "scripts/render-and-verify.mjs (Remotion template)",
}
open(dest,"w").write(json.dumps(qc, ensure_ascii=False, indent=1))
print("qc.json:", qc["video"], "lufs=", lufs)
PY

# ---- poster + thumb (618x1100)
ffmpeg -hide_banner -loglevel error -y -ss 4 -i "$OUT/master-9x16.mp4" -frames:v 1 -q:v 3 "$OUT/poster.jpg"
ffmpeg -hide_banner -loglevel error -y -ss 4 -i "$OUT/master-9x16.mp4" -frames:v 1 \
  -vf "scale=618:1100:force_original_aspect_ratio=increase,crop=618:1100" -q:v 4 "$ROOT/sokinl-ai/web/thumbs/${KIT}.jpg"

echo "$LOG_TAG done $(date '+%F %T')"
ls -la "$OUT" "$ROOT/sokinl-ai/web/thumbs/${KIT}.jpg" | sed 's/^/  /'
