#!/bin/bash
# fill-render.sh <nhan> <kit> <thu-muc-fill> — dựng từ kịch bản "điền bảng hình" có sẵn (không LLM): TTS local → align → timeline → render v2 + phủ màu tối.
export PATH=/opt/homebrew/bin:$PATH
WS="/Users/luongthanhvanlong/VScode/Content Creater"; cd "$WS" || exit 2
TAG=$1; KIT=$2; FILL=$3; L=/tmp/ab/$TAG.log; : > $L; D=/tmp/vis/$TAG; rm -rf $D; mkdir -p $D /tmp/claude-pull/ab
C="$WS/agentvid-kits-2026-10/.claims/render"; ME="$C/claude-vis-$TAG.lock"
busy(){ for f in "$C"/*.lock; do [ -f "$f" ] || continue; [ "$f" = "$ME" ] && continue; p=$(cut -d' ' -f1 "$f"); [ -n "$p" ] && kill -0 "$p" 2>/dev/null && return 0; done; return 1; }
for i in $(seq 1 360); do busy || break; sleep 10; done; echo "$$ $(date +%s) claude fill-render $TAG" > "$ME"; trap 'rm -f "$ME"' EXIT
rsync -a --exclude renders --exclude snapshots --exclude out kits/kit-$KIT/ $D/
for f in storyboard script cues timeline-config; do [ -f $FILL/data/$f.json ] && cp $FILL/data/$f.json $D/data/; done
rm -rf $D/data/align $D/assets/voiceover $D/data/vo-lines.json; mkdir -p $D/data/align
node -e '
const fs=require("fs");const [,d,kit]=process.argv;
if(kit==="whiteboard-draw"){const p=d+"/data/storyboard.json",b=JSON.parse(fs.readFileSync(p)),k=JSON.parse(fs.readFileSync("kits/kit-whiteboard-draw/data/storyboard.json"));b.scenes[0].draw.forEach((x,i)=>{const y=k.scenes[0].draw[i];x.when=y.when;if(y.labelWhen)x.labelWhen=y.labelWhen});fs.writeFileSync(p,JSON.stringify(b,null,2));}
Promise.all([import(process.cwd()+"/sokinl-ai/app/core-apply.mjs"),import(process.cwd()+"/sokinl-ai/app/tools/kit-style-inject.mjs")]).then(([a,s])=>{const r=a.applyCore(d,kit,{force:"v2"});console.log("core",r.applied,r.reason||"");const i=s.injectKitStylePalette(d,"vis",kit,{palette:{paper:"#10182a",ink:"#f7f9fb",accent:"#1fa8d8"}});console.log("style",i.ok,JSON.stringify(i.roles))}).catch(e=>console.log("LOI",e.message))' $D $KIT >> $L 2>&1
cd $D
for st in "node scripts/generate-voiceover.mjs" "node scripts/align-voiceover.mjs" "node scripts/build-timeline.mjs" "node scripts/render-and-verify.mjs --out=renders/ab.mp4"; do t0=$(date +%s); $st > st.log 2>&1; rc=$?; echo "$st rc=$rc $(( $(date +%s)-t0 ))s" >> $L; [ $rc -ne 0 ] && tail -4 st.log | cut -c1-220 >> $L; done
M=$D/renders/ab.mp4; [ -f $M ] && { du=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $M); echo "mp4 $du" >> $L; ffmpeg -v error -y -i $M -vf "fps=12/$du,scale=270:-1,tile=6x2" -frames:v 1 /tmp/claude-pull/ab/$TAG.jpg < /dev/null; }
echo XONG >> $L