#!/usr/bin/env bash
# So sánh video Hypit với bản master HyperFrames: cùng mốc thời gian, đo sáng/chi tiết/mực chữ.
# Dùng: bash tools/hypit/compare-master.sh <hypit.mp4> <master.mp4> <outdir>
set -uo pipefail
HYPIT="${1:?thiếu video hypit}"
MASTER="${2:?thiếu video master}"
OUT="${3:-/tmp/hypit-compare}"
mkdir -p "$OUT"

TS=(2 8 12 17 23 31 45 60 75 84)
for t in "${TS[@]}"; do
  for kind in hypit master; do
    src=$([ "$kind" = hypit ] && echo "$HYPIT" || echo "$MASTER")
    ffmpeg -v error -ss "$t" -i "$src" -frames:v 1 -y "$OUT/${kind}-${t}s.png" 2>/dev/null || true
  done
done

PY="$(command -v python3)"
"$PY" - "$OUT" <<'PY'
import sys, glob, os
from PIL import Image, ImageStat
out = sys.argv[1]
ts = [2,8,12,17,23,31,45,60,75,84]
print(f"{'t':>3} | {'kind':6} | {'mean':>6} {'std':>6} {'ink%':>6} {'brand%':>6}")
rows = {}
for t in ts:
    for kind in ("hypit","master"):
        p = f"{out}/{kind}-{t}s.png"
        if not os.path.exists(p): continue
        im = Image.open(p).convert("RGB")
        g = im.convert("L")
        st = ImageStat.Stat(g)
        w,h = im.size
        # dải caption đáy (y 0.78..0.93)
        band = g.crop((0, int(h*0.78), w, int(h*0.93)))
        px = list(band.getdata())
        ink = sum(1 for v in px if v > 200) / max(1,len(px)) * 100
        # brand: pixel gần #52d6a4 (mint) hoặc #ffc21a (amber)
        small = im.resize((w//4, h//4))
        cols = small.getdata()
        brand = sum(1 for (r,gc,b) in cols
                    if (abs(r-0x52)<28 and abs(gc-0xd6)<28 and abs(b-0xa4)<28)
                    or (abs(r-0xff)<28 and abs(gc-0xc2)<28 and abs(b-0x1a)<28)) / max(1,len(cols)) * 100
        rows.setdefault(t,{})[kind] = (st.mean[0], st.stddev[0], ink, brand)
        print(f"{t:>3} | {kind:6} | {st.mean[0]:6.1f} {st.stddev[0]:6.1f} {ink:6.2f} {brand:6.2f}")
print("\n# Bảng cặp cạnh nhau (Hypit vs Master)")
for t in ts:
    if t in rows and len(rows[t])==2:
        h_,m_ = rows[t]["hypit"], rows[t]["master"]
        dl = h_[0]-m_[0]; ds = h_[1]-m_[1]
        print(f"{t:>3}s | Δmean {dl:+6.1f} | Δstd {ds:+6.1f} | ink {h_[2]:5.2f} vs {m_[2]:5.2f} | brand {h_[3]:5.2f} vs {m_[3]:5.2f}")
PY

echo
echo "Ảnh cặp: $OUT/{hypit,master}-<t>s.png"
