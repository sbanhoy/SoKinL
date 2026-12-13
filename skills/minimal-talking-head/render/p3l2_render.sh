#!/bin/bash
# Render ban hinh v5 luot 1 (26/11: nen kem + nhan vang, Fs5/Broll5, tam dau, plan.json v5 2013 khung). Ban v4: p3v4_render_nolock.sh.
# KHONG dung khoa xuong agentvid-kits-2026-10/.claims/render (anh Long 18/11). Thay khoa bang kiem tien trinh: truoc moi luot
# render khong duoc co remotion/hyperframes/ffmpeg nao khac dang chay. Claim skills/minimal-talking-head do phien
# pc-mth-l2-3011 giu SAN tu ngoai (claim/release o hai lan SSH khac nhau, cung DSH_SESSION_ID); script chi KIEM, khong tra.
# Ra (09/12: vao job, khong vao skill): $MTH_JOB/remotion/out/luot2/visual_render_1080p.<nhan>.mp4, .bare.mp4 (guBare, cho Q24), scene_manifest.json;
# log $MTH_JOB/remotion/logs/. Footage dat trong $MTH_JOB/remotion/public/<MTH_LUOT>/ (--public-dir), fonts tu chep tu skill (render/job_env.sh).
# Tu don bundle tam (remotion-*) do CHINH lan chay nay tao. Them khoa /tmp/mth-render.lock (agent soi anh tinh dung chung khoa nay).
export PATH=/opt/homebrew/bin:$PATH
WS="/Users/luongthanhvanlong/VScode/Content Creater"
R="$WS/skills/minimal-talking-head/remotion"
TAG="${1:-v1}"
# 09/12: thieu MTH_JOB thi khong biet ghi log vao dau -> bao ra man hinh va dung (truoc day ghi vao skill)
if [ -z "${MTH_JOB:-}" ]; then echo "DUNG: chua khai MTH_JOB (thu muc job) - cong D1"; exit 4; fi
JOB_DIR="$MTH_JOB"; . "$WS/skills/minimal-talking-head/render/job_env.sh" || exit $?
OUT="$JO/luot2"
ST="$JL/p3l2-render.status"
DONE="$JL/p3l2-render.done"
T=$(getconf DARWIN_USER_TEMP_DIR)
SID=pc-mth-l2-3011
rm -f "$DONE"
mkdir -p "$OUT" "$JL"
say() { echo "$(date +%H:%M:%S) $*" > "$ST"; }
cd "$WS" || { say "LOI cd WS"; touch "$DONE"; exit 1; }
# Cổng D1 (anh Long 08/12/2026): bắt buộc khai MTH_JOB và job phải có dòng D1 anh chọn trong work/look.md
if [ -z "${MTH_JOB:-}" ]; then say "DUNG: chua khai MTH_JOB (thu muc job) - cong D1"; touch "$DONE"; exit 4; fi
if ! bash "$WS/skills/minimal-talking-head/checks/check-d1.sh" "$MTH_JOB" > "$JL/p3l2-d1.txt" 2>&1; then
  say "DUNG: cong D1 chan - xem $JL/p3l2-d1.txt"; touch "$DONE"; exit 4
fi
if ! bash tools/scope-claim.sh status 2>&1 | grep "skills/minimal-talking-head" | grep -q "$SID"; then
  say "DUNG: claim skills/minimal-talking-head khong do $SID giu"; touch "$DONE"; exit 3
fi
ls -d "$T"/remotion-* 2>/dev/null | sort > "$JL/p3l2-bundles-truoc.txt"

others() { pgrep -f "remotion render|hyperframes|ffmpeg" | grep -v "^$$\$" | wc -l | tr -d " "; }
wait_free() {
  for i in $(seq 1 10); do
    n=$(others)
    [ "$n" = "0" ] && return 0
    say "cho: co $n tien trinh render khac, lan $i/10"
    sleep 60
  done
  return 1
}
disk_ok() { [ "$(df -k / | tail -1 | awk '{print $4}')" -gt 3000000 ]; }
snap() { ls -d "$T"/remotion-* 2>/dev/null | sort > "$JL/p3l2-bundles-truoc.txt"; }
cleanup_bundles() {   # chi xoa bundle sinh ra giua snap() va luc nay (cua chinh buoc vua chay)
  ls -d "$T"/remotion-* 2>/dev/null | sort > "$JL/p3l2-bundles-sau.txt"
  comm -13 "$JL/p3l2-bundles-truoc.txt" "$JL/p3l2-bundles-sau.txt" >> "$JL/p3l2-bundles-xoa.txt"
  comm -13 "$JL/p3l2-bundles-truoc.txt" "$JL/p3l2-bundles-sau.txt" | while read -r d; do
    [ -n "$d" ] && case "$d" in "$T"/remotion-*) rm -rf "$d";; esac
  done
}
: > "$JL/p3l2-bundles-xoa.txt"
CO_KHOA=0
for i in $(seq 1 120); do mkdir /tmp/mth-render.lock 2>/dev/null && { CO_KHOA=1; break; }; say "cho khoa /tmp/mth-render.lock lan $i/120"; sleep 5; done
[ "$CO_KHOA" = 1 ] || { say "DUNG: khong lay duoc khoa sau 10 phut"; touch "$DONE"; exit 6; }
trap 'rmdir /tmp/mth-render.lock 2>/dev/null' EXIT

cd "$R" || exit 1
wait_free || { say "DUNG: render khac chay qua 10 phut"; touch "$DONE"; exit 4; }
disk_ok || { say "DUNG: o duoi 3 GB"; touch "$DONE"; exit 5; }
say "$TAG dang render (ban chinh)"
snap
perl -e 'alarm 2400; exec @ARGV' npx remotion render src/index.ts Luot2 "$OUT/visual_render_1080p.$TAG.mp4" --codec=h264 --crf=18 --public-dir="$JP" < /dev/null > "$JL/p3l2-render-$TAG.log" 2>&1
e1=$?
cleanup_bundles
wait_free || { say "DUNG sau ban chinh ($e1): render khac chay qua 10 phut"; touch "$DONE"; exit 4; }
disk_ok || { say "DUNG sau ban chinh ($e1): o duoi 3 GB"; touch "$DONE"; exit 5; }
say "chinh exit=$e1; bare dang render"
snap
perl -e 'alarm 2400; exec @ARGV' npx remotion render src/index.ts Luot2 "$OUT/visual_render_1080p.$TAG.bare.mp4" --codec=h264 --crf=18 --props='{"guBare":true}' --public-dir="$JP" < /dev/null > "$JL/p3l2-render-$TAG-bare.log" 2>&1
e2=$?
cleanup_bundles
say "bare exit=$e2; manifest dang xuat"
snap
perl -e 'alarm 900; exec @ARGV' node src/gu/export-manifest.mjs Luot2 "$OUT/scene_manifest.json" < /dev/null > "$JL/p3l2-manifest-$TAG.log" 2>&1
e3=$?
cleanup_bundles
say "XONG $TAG=$e1 bare=$e2 manifest=$e3 xoa_bundle=$(wc -l < "$JL/p3l2-bundles-xoa.txt" | tr -d " ") o_kb=$(df -k / | tail -1 | awk '{print $4}')"
touch "$DONE"
