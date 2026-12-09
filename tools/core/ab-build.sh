#!/bin/bash
# ab-build.sh <nhan> <kit> <engine v1|v2> "<cau>"  — dựng thật qua API studio, chạy nền, ghi /tmp/ab/<nhan>.log
export PATH=/opt/homebrew/bin:$PATH
WS="/Users/luongthanhvanlong/VScode/Content Creater"; B=http://127.0.0.1:4317
TAG="$1"; KIT="$2"; ENG="$3"; Q="$4"; L=/tmp/ab/$TAG.log; mkdir -p /tmp/ab; : > $L
log(){ echo "$(date +%T) $*" >> $L; }
body=$(node -e 'process.stdout.write(JSON.stringify({prompt:process.argv[1],kit:process.argv[2],engine:process.argv[3],personaMode:"casual"}))' "$Q" "$KIT" "$ENG")
R=$(curl -s -m 60 -X POST -H 'Content-Type: application/json' -H "Cookie: sokinl_client=ab-test-$TAG" --data "$body" $B/api/quickstart)
PID=$(echo "$R" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const d=JSON.parse(s);process.stdout.write((d.project&&d.project.id)||"")})')
JID=$(echo "$R" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const d=JSON.parse(s);process.stdout.write((d.job&&d.job.id)||"")})')
log "quickstart project=$PID job=$JID"; [ -z "$PID" ] && { log "LOI quickstart: $(echo $R | cut -c1-300)"; exit 1; }
wait_job(){ for i in $(seq 1 180); do st=$(curl -s -m 10 $B/api/jobs/$1 | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{const d=JSON.parse(s);const j=d.job||d;process.stdout.write(j.state||"?")}catch{process.stdout.write("?")}})'); case "$st" in done|failed|error|cancelled) echo $st; return;; esac; sleep 10; done; echo timeout; }
log "quickstart state=$(wait_job $JID)"
log "engine.json: $(cat "$WS/$PID/data/engine.json" 2>/dev/null | head -c 160)"
A=$(curl -s -m 60 -X POST -H "Cookie: sokinl_client=ab-test-$TAG" $B/api/projects/$PID/auto-build)
AJ=$(echo "$A" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const d=JSON.parse(s);process.stdout.write((d.job&&d.job.id)||"")})')
log "auto-build job=$AJ"
log "auto-build state=$(wait_job $AJ)"
M="$WS/$PID/out/master-9x16.mp4"
if [ -f "$M" ]; then
  D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$M"); log "mp4 $(du -h "$M" | cut -f1) ${D}s"
  mkdir -p /tmp/claude-pull/ab; ffmpeg -v error -y -i "$M" -vf "fps=1/2.5,scale=270:-1,tile=6x2" -frames:v 1 /tmp/claude-pull/ab/$TAG.jpg < /dev/null && log "sheet ok"
  ffmpeg -v error -y -ss 0.5 -i "$M" -frames:v 1 -vf scale=540:-1 /tmp/claude-pull/ab/$TAG-0.5s.jpg < /dev/null
else log "KHONG CO MP4"; fi
log "XONG $PID"