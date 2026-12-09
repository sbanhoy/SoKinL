#!/bin/bash
# P3 luot 1 (18/11): cac buoc tren Mac, chay detached:  nohup bash p3/run.sh <buoc> [tham so] > logs/p3-<buoc>.log 2>&1 &
#   matte            tach nguoi dong 10 (khung 582-624 cua public/luot1/preprocessed_9x16.mp4) -> public/luot1/person/fNNNN.png
#   stills <khung,…> anh tinh Luot1 (mot lan bundle) -> out/gu/Luot1-f<khung>.png
#   manifest         scene_manifest.json -> out/luot1/scene_manifest.json
# Xong: logs/p3-<buoc>.done (rc=…). Chi anh tinh, KHONG render mp4.
set -u
export PATH=/opt/homebrew/bin:$PATH
export WS="/Users/luongthanhvanlong/VScode/Content Creater"
R="$WS/skills/minimal-talking-head/remotion"
cd "$R" || exit 9
STEP="$1"; shift
rm -f "logs/p3-$STEP.done"
rc=0
case "$STEP" in
  matte)
    T=$(mktemp -d /tmp/p3matte.XXXX)
    ffmpeg -v error -i public/luot1/preprocessed_9x16.mp4 -vf "select='between(n,582,624)'" -fps_mode passthrough -start_number 582 "$T/f%04d.png" || rc=$?
    "$WS/.venv-vfx/bin/python" p3/matte_person.py "$T" public/luot1/person || rc=$?
    rm -rf "$T" ;;
  stills)
    node src/gu/stills.mjs "Luot1:$1" || rc=$? ;;
  manifest)
    node src/gu/export-manifest.mjs Luot1 out/luot1/scene_manifest.json || rc=$? ;;
  *) echo "buoc la: $STEP"; rc=2 ;;
esac
echo "rc=$rc $(date '+%d/%m %H:%M:%S')" > "logs/p3-$STEP.done"
