#!/bin/bash
# P3 luot 1 (18/11): cac buoc tren Mac, chay detached:  nohup bash p3/run.sh <buoc> [tham so] > "$JOB_DIR/remotion/logs/p3-<buoc>.log" 2>&1 &
#   matte            tach nguoi dong 10 (khung 582-624 cua $JP/luot1/preprocessed_9x16.mp4) -> $JP/luot1/person/fNNNN.png
#   stills <khung,…> anh tinh Luot1 (mot lan bundle) -> $JO/gu/Luot1-f<khung>.png
#   manifest         scene_manifest.json -> $JO/luot1/scene_manifest.json
# Xong: $JL/p3-<buoc>.done (rc=…). Chi anh tinh, KHONG render mp4.
# 09/12: bat buoc JOB_DIR=work/<ngay>-<viec> (render/job_env.sh); khong ghi vao thu muc skill.
set -u
export PATH=/opt/homebrew/bin:$PATH
export WS="/Users/luongthanhvanlong/VScode/Content Creater"
. "$WS/skills/minimal-talking-head/render/job_env.sh" || exit $?
cd "$R" || exit 9
STEP="$1"; shift
rm -f "$JL/p3-$STEP.done"
rc=0
case "$STEP" in
  matte)
    T=$(mktemp -d /tmp/p3matte.XXXX)
    ffmpeg -v error -i "$JP/luot1/preprocessed_9x16.mp4" -vf "select='between(n,582,624)'" -fps_mode passthrough -start_number 582 "$T/f%04d.png" || rc=$?
    "$WS/.venv-vfx/bin/python" p3/matte_person.py "$T" "$JP/luot1/person" || rc=$?
    rm -rf "$T" ;;
  stills)
    node src/gu/stills.mjs "Luot1:$1" || rc=$? ;;
  manifest)
    node src/gu/export-manifest.mjs Luot1 "$JO/luot1/scene_manifest.json" || rc=$? ;;
  *) echo "buoc la: $STEP"; rc=2 ;;
esac
echo "rc=$rc $(date '+%d/%m %H:%M:%S')" > "$JL/p3-$STEP.done"
