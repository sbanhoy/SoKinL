#!/bin/bash
# render-ab.sh <kit> <project-dir-rel-WS> — dựng thẳng từ project có sẵn (KHÔNG LLM, KHÔNG duyệt, KHÔNG TTS):
# chép 2 bản tạm, v1 giữ nguyên scripts/, v2 áp lõi (applyCore force v2), rồi build-timeline + render-and-verify mỗi bản.
# Chờ/giữ khoá render như ab-queue. Kết quả: /tmp/ab/rab-<kit>.log, lưới /tmp/claude-pull/ab/rab-<kit>-v{1,2}.jpg.
# Không ghi gì vào project gốc. Thư mục tạm xoá khi xong (trừ KEEP_TMP=1).
export PATH=/opt/homebrew/bin:$PATH
WS="/Users/luongthanhvanlong/VScode/Content Creater"; cd "$WS" || exit 2
KIT="$1"; SRC="$2"; L=/tmp/ab/rab-$KIT.log; mkdir -p /tmp/ab /tmp/claude-pull/ab; : > "$L"
log(){ echo "$(date +%T) $*" >> "$L"; }
C="$WS/agentvid-kits-2026-10/.claims/render"; ME="$C/claude-rab-$KIT.lock"
busy(){ for f in "$C"/*.lock; do [ -f "$f" ] || continue; [ "$f" = "$ME" ] && continue; p=$(cut -d' ' -f1 "$f"); [ -n "$p" ] && kill -0 "$p" 2>/dev/null && return 0; done; pgrep -f 'make.sh .* render' >/dev/null && return 0; return 1; }
for i in $(seq 1 360); do busy || break; sleep 10; done
echo "$$ $(date +%s) claude render-ab $KIT" > "$ME"
T=$(mktemp -d /tmp/rab-$KIT-XXXX)
trap 'rm -f "$ME"; [ "$KEEP_TMP" = 1 ] || rm -rf "$T"' EXIT
for V in v1 v2; do
  D="$T/$V"; mkdir -p "$D"
  rsync -a --exclude renders --exclude snapshots --exclude out --exclude node_modules --exclude .git "$SRC/" "$D/"
  if [ $V = v2 ]; then
    node -e 'import("./sokinl-ai/app/core-apply.mjs").then(m=>{const r=m.applyCore(process.argv[1],process.argv[2],{force:"v2"});console.log(r.applied, r.scripts.length, r.overlays.length, r.reason||"")})' "$D" "$KIT" >> "$L" 2>&1
  fi
  t0=$(date +%s)
  ( cd "$D" && node scripts/build-timeline.mjs > bt.log 2>&1 ); bt=$?
  ( cd "$D" && node scripts/render-and-verify.mjs --out=renders/ab.mp4 > rv.log 2>&1 ); rv=$?
  M="$D/renders/ab.mp4"
  if [ -f "$M" ]; then
    du=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$M")
    ffmpeg -v error -y -i "$M" -vf "fps=1/2.5,scale=270:-1,tile=6x2" -frames:v 1 /tmp/claude-pull/ab/rab-$KIT-$V.jpg < /dev/null
    log "$V build-timeline=$bt render=$rv mp4=${du}s $(( $(date +%s)-t0 ))s; $(grep -cE 'FAIL' "$D/rv.log") dòng FAIL"
  else
    log "$V build-timeline=$bt render=$rv KHÔNG MP4; $(grep -E 'Error|FAIL' "$D/bt.log" "$D/rv.log" | head -2 | cut -c1-200 | tr '\n' ' ')"
  fi
  grep -E 'FAIL|WARN|SFX' "$D/rv.log" "$D/bt.log" 2>/dev/null | head -4 | cut -c1-160 >> "$L"
done
log XONG
