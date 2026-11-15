#!/bin/bash
# ab-queue.sh <nhan-goc> <kit> "<cau>" — chờ khoá render trống, giữ khoá, dựng v1 rồi v2 bằng ab-build.sh, trả khoá.
# Log: /tmp/ab/<nhan-goc>-queue.log ; mỗi bản: /tmp/ab/<nhan-goc>-v1.log, -v2.log
export PATH=/opt/homebrew/bin:$PATH
WS="/Users/luongthanhvanlong/VScode/Content Creater"
C="$WS/agentvid-kits-2026-10/.claims/render"; ME="$C/claude-ab.lock"
TAG="$1"; KIT="$2"; Q="$3"; mkdir -p /tmp/ab; QL=/tmp/ab/$TAG-queue.log
log(){ echo "$(date +%T) $*" >> $QL; }
busy(){
  for f in "$C"/*.lock; do [ -f "$f" ] || continue; [ "$f" = "$ME" ] && continue
    p=$(cut -d' ' -f1 "$f" 2>/dev/null); [ -n "$p" ] && kill -0 "$p" 2>/dev/null && return 0; done
  pgrep -f 'make.sh .* render' >/dev/null && return 0
  return 1
}
log "chờ khoá render"
for i in $(seq 1 360); do busy || break; sleep 10; done
busy && { log "HẾT GIỜ chờ khoá (1h) — bỏ"; exit 1; }
echo "$$ $(date +%s) claude A/B $TAG" > "$ME"; trap 'rm -f "$ME"' EXIT
log "giữ khoá; dựng v1"
bash "$WS/tools/core/ab-build.sh" "$TAG-v1" "$KIT" v1 "$Q"
log "v1: $(tail -1 /tmp/ab/$TAG-v1.log)"
log "dựng v2"
bash "$WS/tools/core/ab-build.sh" "$TAG-v2" "$KIT" v2 "$Q"
log "v2: $(tail -1 /tmp/ab/$TAG-v2.log)"
log "XONG"
