#!/bin/bash
# Một vòng test follow-shot: render bản 16s (đúng nhịp production) → đo camera + đo đường neon.
# Dùng: bash tools/house-review/follow-iterate.sh [zTrack]
#   zTrack = mức zoom lúc chạy dọc tuyến (mặc định lấy trong project-follow-test16.json)
set -euo pipefail
cd "$(dirname "$0")/../.."
PROJ=out/house-review/sunview-go-dua/project-follow-test16.json
if [ "${1:-}" != "" ]; then
  python3 - "$PROJ" "$1" <<'PY'
import json,sys
p,z=sys.argv[1],float(sys.argv[2])
d=json.load(open(p)); d.setdefault('mapCam',{})['zTrack']=z
json.dump(d,open(p,'w'),ensure_ascii=False,indent=1)
print('[iterate] zTrack =',z)
PY
fi
node tools/house-review/build.mjs --config "$PROJ" --out out/house-review/sunview-go-dua/follow-test16 2>&1 | tail -2
echo "--- camera ---"
node tools/house-review/cam-probe.mjs "$(pwd)/out/house-review/sunview-go-dua/follow-test16/work/page.html" 10 17 2>&1 | tail -4
echo "--- đường neon (span % chiều cao khung / độ phủ %) ---"
ffmpeg -v error -i out/house-review/sunview-go-dua/follow-test16/follow-test16.mp4 -vf "fps=1,scale=360:640" -f rawvideo -pix_fmt rgb24 - 2>/dev/null | python3 -c "
import sys, numpy as np
b=np.frombuffer(sys.stdin.buffer.read(),dtype=np.uint8); w,h=360,640
n=len(b)//(w*h*3); f=b[:n*w*h*3].reshape(n,h,w,3).astype(np.int16)
for i in range(0,n,2):
    r,g,bl=f[i,:,:,0],f[i,:,:,1],f[i,:,:,2]
    green=(g>200)&(g-bl>90)&(g-r>40); purple=(bl>150)&(r>90)&(bl-g>25)&(r<210)
    m = green if green.sum()>=purple.sum() else purple
    if m.sum()<80: print(f't={i}s  không thấy đường'); continue
    ys=np.where(m)[0]
    print(f't={i:2d}s  phủ {m.mean()*100:4.2f}%  span {(ys.max()-ys.min())/h*100:4.1f}%  y_mid {ys.mean()/h*100:4.1f}%')
"
