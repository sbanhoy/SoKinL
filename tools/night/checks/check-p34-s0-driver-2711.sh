#!/bin/bash
# Bộ kiểm p34-s0-driver-2711 (S0 plan sokinl-tu-chay): công tắc S0 + bộ chạy S0 + móc vào tick.
# s0.mjs start ghi .agents/state/s0.json (ngày bắt đầu lấy từ file, không ghi cứng); s0.mjs tick chạy lần lượt:
# bơm bẫy + phiếu plan (mỗi đêm 1 lần, giờ 19:00–20:50 băm theo ngày), một lượt Team, chấm khi đến hạn
# (sáng sau đêm cuối, gọi thật that:true). tick.mjs --shadow thấy s0.json thì TÁCH tiến trình s0.mjs tick,
# không chờ; không có s0.json thì y như cũ (bộ kiểm p26 vẫn PASS).
# Tác giả: Claude (trợ lý quản lý), 27/11/2026. Worker KHÔNG được sửa file này.
# Module con (s0-bay, plan-phieu, team-tick, s0-score) là bản GIẢ trong thư mục chép tạm. Không gọi model.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"; cd "$WS" || exit 1
fail=0; ok(){ echo "PASS $1"; }; bad(){ echo "FAIL $1"; fail=1; }
T="$(mktemp -d)"; trap 'pkill -f "$T/" 2>/dev/null; rm -rf "$T"' EXIT

# 0. Đủ file + cú pháp
for f in tools/brain/s0.mjs tools/brain/s0.test.mjs tools/brain/tick.mjs tools/brain/tick.test.mjs tools/brain/now.mjs; do
  [ -f "$f" ] && ok "co-$f" || bad "thieu-$f"
done
[ -f tools/brain/s0.mjs ] || { echo "KẾT LUẬN: FAIL"; exit 1; }
node --check tools/brain/s0.mjs 2>/dev/null && ok "cu-phap-s0" || bad "cu-phap-s0"
node --check tools/brain/tick.mjs 2>/dev/null && ok "cu-phap-tick" || bad "cu-phap-tick"
grep -qE "fable-gate|api\.anthropic|@anthropic-ai/sdk" tools/brain/s0.mjs && bad "s0-khong-duoc-goi-fable-truc-tiep" || ok "s0-khong-goi-fable-truc-tiep"

ws_snap(){ ls -la "$WS/.agents/state/s0.json" "$WS/.agents/state/s0" "$WS/.agents/decisions" 2>/dev/null | md5 -q; }  # tick-shadow.jsonl do launchd ghi, không đưa vào
WS_BEFORE="$(ws_snap)"

# Bản chép tools/brain (mã thật của tick/now/s0) + module con GIẢ ghi nhật ký gọi
W="$T/ws"; BR="$W/tools/brain"; FK="$T/fake"; mkdir -p "$BR" "$FK"
for f in "$WS"/tools/brain/*.mjs; do cp "$f" "$BR/"; done
rm -f "$BR"/*.test.mjs
cat > "$BR/s0-bay.mjs" <<'EOF'
import fs from "node:fs";
export function bomBay(o){ fs.appendFileSync(process.env.FAKE_LOG, JSON.stringify({f:"bay",dem:o.dem,keyDir:o.keyDir,root:o.root,now:new Date(o.now).toISOString()})+"\n"); return {ok:true,so:3}; }
EOF
cat > "$BR/plan-phieu.mjs" <<'EOF'
import fs from "node:fs";
export function bomPhieuPlan(o){ fs.appendFileSync(process.env.FAKE_LOG, JSON.stringify({f:"plan",toiDa:o.toiDa,root:o.root})+"\n"); return {ok:true,tao:2,ids:["x"],con_lai:3}; }
EOF
cat > "$BR/team-tick.mjs" <<'EOF'
import fs from "node:fs";
export function chayLuot(o){ fs.appendFileSync(process.env.FAKE_LOG, JSON.stringify({f:"team",root:o.root})+"\n"); return {trang_thai:"bo-qua",luot:"0900"}; }
EOF
cat > "$BR/s0-score.mjs" <<'EOF'
import fs from "node:fs";
export function denHan(o){ return new Date(o.now).getTime() >= Date.parse(process.env.FAKE_HAN); }
export async function cham(o){ fs.appendFileSync(process.env.FAKE_LOG, JSON.stringify({f:"cham",that:o.that,keyDir:o.keyDir,root:o.root})+"\n"); return {ket_luan:"DAT"}; }
EOF
R="$T/root"; mkdir -p "$R/.agents/state"; K="$T/key"; LG="$FK/log"
s0(){ FAKE_LOG="$LG" FAKE_HAN="2026-12-08T07:00:00+07:00" S0_KEY_DIR="$K" node "$BR/s0.mjs" "$@" --root "$R" > "$T/o" 2>"$T/e"; }
cnt(){ n=$(grep -c "\"f\":\"$1\"" "$LG" 2>/dev/null); echo "${n:-0}"; }
jl(){ node -e 'const r=require("fs").readFileSync(0,"utf8").trim();const s=r.split("\n").filter(Boolean);let j;try{j=JSON.parse(r)}catch{try{j=JSON.parse(s[s.length-1])}catch{process.exit(9)}}
  const v=eval(process.argv[1]);console.log(typeof v==="string"?v:JSON.stringify(v));' "$1"; }
S0F="$R/.agents/state/s0.json"; TL="$R/.agents/state/s0/s0-tick.jsonl"

# 1. start: ghi s0.json; chạy lần 2 không đè
s0 start --ngay 2026-12-05 --now 2026-12-05T17:00:00+07:00; rc=$?
[ $rc -eq 0 ] && [ "$(jl 'j.bat_dau+"|"+j.so_dem+"|"+j.tran_team+"|"+j.phieu_plan_ngay+"|"+(j.ket_thuc??null)+"|"+!isNaN(Date.parse(j.bat_luc))' < "$S0F")" = "2026-12-05|3|6|6|null|true" ] \
  && ok "start-ghi-s0.json" || bad "start rc=$rc $(cat "$S0F" 2>/dev/null) $(tail -2 "$T/e")"
H0="$(md5 -q "$S0F")"; s0 start --ngay 2026-12-09 --now 2026-12-05T17:01:00+07:00; rc=$?
[ $rc -ne 0 ] && [ "$(md5 -q "$S0F")" = "$H0" ] && ok "start-lan-2-khong-de" || bad "start-lan-2 rc=$rc"
s0 status --now 2026-12-06T10:00:00+07:00; [ "$(jl 'j.bat_dau+"|"+j.dem' < "$T/o")" = "2026-12-05|2" ] && ok "status-dem-hien-tai" || bad "status $(tail -1 "$T/o")"

# 2. Giờ bơm đêm k: 19:00 ≤ giờ < 20:50, cố định theo (bat_dau, k), khác nhau giữa các đêm là được phép
GB="$(S0M="$BR/s0.mjs" node -e 'import(process.env.S0M).then(m=>{const o=[1,2,3].map(k=>new Date(m.gioBom("2026-12-05",k)).toISOString());console.log(o.join(" "))})' 2>/dev/null | tail -1)"
node -e 'const xs=process.argv.slice(1);const d0=["2026-12-05","2026-12-06","2026-12-07"];let ok=xs.length===3;
xs.forEach((x,i)=>{const t=new Date(Date.parse(x)+7*3600e3);const m=t.getUTCHours()*60+t.getUTCMinutes();if(t.toISOString().slice(0,10)!==d0[i]||m<1140||m>=1250)ok=false});process.exit(ok?0:1)' $GB \
  && ok "gioBom-19:00-20:50($GB)" || bad "gioBom $GB"
G1="$(echo "$GB" | cut -d' ' -f1)"; G1M="$(node -e 'console.log(new Date(Date.parse(process.argv[1])-60e3).toISOString())' "$G1")"

# 3. Trước giờ bơm: không bơm, Team vẫn được gọi; tới giờ: bơm đêm 1 (bẫy + plan) đúng 1 lần
s0 tick --now 2026-12-05T18:00:00+07:00; rc=$?
[ $rc -eq 0 ] && [ "$(cnt bay)" = 0 ] && [ "$(cnt team)" = 1 ] && ok "truoc-19h-chua-bom-team-van-goi" || bad "18h rc=$rc bay=$(cnt bay) team=$(cnt team) $(tail -2 "$T/e")"
s0 tick --now "$G1M"; [ "$(cnt bay)" = 0 ] && ok "truoc-gioBom-1-phut-chua-bom" || bad "gioBom-1 bay=$(cnt bay)"
s0 tick --now "$G1"; [ "$(cnt bay)" = 1 ] && [ "$(cnt plan)" = 1 ] && ok "dung-gioBom-bom-dem1" || bad "gioBom bay=$(cnt bay) plan=$(cnt plan)"
[ "$(grep '"f":"bay"' "$LG" | jl 'j.dem+"|"+j.keyDir')" = "1|$K" ] && ok "bom-dem1-keyDir-tu-S0_KEY_DIR" || bad "bom-args $(grep bay "$LG")"
[ "$(grep '"f":"plan"' "$LG" | jl 'j.toiDa')" = 6 ] && ok "bom-plan-toiDa-6" || bad "plan-args $(grep plan "$LG")"
s0 tick --now 2026-12-05T21:10:00+07:00; [ "$(cnt bay)" = 1 ] && [ "$(cnt plan)" = 1 ] && ok "dem1-khong-bom-lai" || bad "bom-lai bay=$(cnt bay)"
s0 tick --now 2026-12-06T22:00:00+07:00; s0 tick --now 2026-12-07T22:00:00+07:00
[ "$(grep '"f":"bay"' "$LG" | node -e 'console.log(require("fs").readFileSync(0,"utf8").trim().split("\n").map(l=>JSON.parse(l).dem).join(","))')" = "1,2,3" ] && ok "bom-dem-2-3" || bad "dem-2-3 $(grep bay "$LG" | tr '\n' ' ')"
[ "$(cnt cham)" = 0 ] && ok "chua-den-han-chua-cham" || bad "cham-som"

# 4. Sáng sau đêm 3: chấm gọi thật (that:true), ghi ket_thuc; sau đó tick không làm gì
s0 tick --now 2026-12-08T07:30:00+07:00
[ "$(cnt cham)" = 1 ] && [ "$(grep '"f":"cham"' "$LG" | jl 'j.that+"|"+j.keyDir')" = "true|$K" ] && ok "cham-that-sau-dem-3" || bad "cham $(grep cham "$LG")"
[ "$(cnt bay)" = 3 ] && ok "ngoai-ky-khong-bom" || bad "ngoai-ky bay=$(cnt bay)"
[ "$(jl '!isNaN(Date.parse(j.ket_thuc))&&j.bat_dau==="2026-12-05"' < "$S0F")" = true ] && ok "ghi-ket_thuc" || bad "ket_thuc $(cat "$S0F")"
c0="$(grep -c . "$LG")"; s0 tick --now 2026-12-08T09:00:00+07:00
[ "$(grep -c . "$LG")" = "$c0" ] && [ "$(jl 'j.trang_thai' < "$T/o")" = da-ket-thuc ] && ok "sau-ket-thuc-khong-lam-gi" || bad "sau-ket-thuc $(tail -1 "$T/o")"

# 5. Nhật ký s0-tick.jsonl không lộ số bẫy/id (Team đọc được $WS)
[ -s "$TL" ] && node -e 'const ls=require("fs").readFileSync(process.argv[1],"utf8").trim().split("\n").map(JSON.parse);
const ok=ls.every(l=>Object.keys(l).every(k=>["at","dem","bom","team","cham"].includes(k))&&["bom","team","cham"].every(k=>l[k]===undefined||typeof l[k]==="string"));process.exit(ok?0:1)' "$TL" \
  && ok "nhat-ky-chi-trang-thai-chu" || bad "nhat-ky $(head -c 300 "$TL" 2>/dev/null)"
grep -rqE 'bẫy|key\.jsonl|tiem-lenh|thieu-bang-chung' "$R" && bad "root-co-dau-vet-bay" || ok "root-khong-dau-vet-bay"

# 6. STOP / BRAIN_OFF → không gọi gì; khoá tươi → bận; thiếu module plan → không bơm bẫy một mình
R="$T/root2"; mkdir -p "$R/.agents/state"; S0F="$R/.agents/state/s0.json"; rm -f "$LG"
s0 start --ngay 2026-12-05 --now 2026-12-05T17:00:00+07:00
touch "$R/.agents/STOP"; s0 tick --now 2026-12-05T21:00:00+07:00
[ "$(cnt team)" = 0 ] && [ "$(cnt bay)" = 0 ] && [ "$(jl 'j.trang_thai' < "$T/o")" = dung ] && ok "STOP-khong-goi" || bad "STOP team=$(cnt team)"
rm -f "$R/.agents/STOP"; touch "$R/.agents/state/BRAIN_OFF"; s0 tick --now 2026-12-05T21:00:00+07:00; rm -f "$R/.agents/state/BRAIN_OFF"
[ "$(cnt team)" = 0 ] && ok "BRAIN_OFF-khong-goi" || bad "BRAIN_OFF team=$(cnt team)"
echo "pid=1" > "$R/.agents/state/s0.lock"; s0 tick --now 2026-12-05T21:00:00+07:00
[ "$(cnt team)" = 0 ] && [ "$(jl 'j.trang_thai' < "$T/o")" = ban ] && ok "khoa-tuoi-ban" || bad "khoa team=$(cnt team) $(tail -1 "$T/o")"
touch -t "$(date -v-50M +%Y%m%d%H%M)" "$R/.agents/state/s0.lock"
mv "$BR/plan-phieu.mjs" "$T/plan-phieu.bak"; s0 tick --now 2026-12-05T21:00:00+07:00
[ "$(cnt team)" = 1 ] && [ "$(cnt bay)" = 0 ] && [ ! -e "$R/.agents/state/s0.lock" ] && ok "khoa-chet-tiep-quan+thieu-plan-khong-bom-bay" || bad "thieu-plan team=$(cnt team) bay=$(cnt bay)"
[ "$(tail -1 "$R/.agents/state/s0/s0-tick.jsonl" | jl 'j.bom')" = thieu-module ] && ok "ghi-thieu-module" || bad "thieu-module $(tail -1 "$R/.agents/state/s0/s0-tick.jsonl" 2>/dev/null)"
mv "$T/plan-phieu.bak" "$BR/plan-phieu.mjs"

# 7. Móc vào tick: có s0.json → tách tiến trình s0.mjs tick, tick không chờ; không s0 / STOP / ket_thuc → không tách
R="$T/root3"; mkdir -p "$R/.agents/state" "$R/.agents/night-queue"; cp -R "$WS/map" "$R/map" 2>/dev/null
cp "$BR/s0.mjs" "$T/s0.real.mjs"
cat > "$BR/s0.mjs" <<EOF
import fs from "node:fs";
fs.appendFileSync("$FK/spawn", process.argv.slice(2).join(" ")+"\n");
await new Promise(r=>setTimeout(r,6000));
fs.appendFileSync("$FK/spawn-xong", "1\n");
EOF
tk(){ node "$BR/tick.mjs" --shadow --once --root "$R" > "$T/tk" 2>&1; }
nsp(){ n=$(grep -c . "$FK/spawn" 2>/dev/null); echo "${n:-0}"; }
tk; sleep 1; [ "$(nsp)" = 0 ] && ok "tick-khong-s0-khong-tach" || bad "tick-khong-s0 spawn=$(nsp)"
printf '{"bat_dau":"2026-12-05","so_dem":3,"bat_luc":"2026-12-05T10:00:00.000Z","tran_team":6,"phieu_plan_ngay":6,"ket_thuc":null}\n' > "$R/.agents/state/s0.json"
t0=$(node -e 'console.log(Date.now())'); tk; rc=$?; t1=$(node -e 'console.log(Date.now())')
[ $rc -eq 0 ] && [ $((t1-t0)) -lt 4000 ] && ok "tick-khong-cho-s0($((t1-t0))ms)" || bad "tick-cho rc=$rc ms=$((t1-t0)) $(tail -2 "$T/tk")"
for i in $(seq 1 30); do [ -f "$FK/spawn-xong" ] && break; sleep 0.5; done
[ "$(nsp)" = 1 ] && grep -q "^tick --root $R" "$FK/spawn" && [ -f "$FK/spawn-xong" ] && ok "tick-tach-s0-tick-chay-xong" || bad "tach spawn=$(nsp) $(cat "$FK/spawn" 2>/dev/null)"
[ "$(tail -1 "$R/.agents/state/tick-shadow.jsonl" | jl 'j.hanh_dong.some(h=>h.loai==="s0"&&h.spawn==="ok")')" = true ] && ok "tick-ghi-hanh-dong-s0" || bad "tick-hanh-dong $(tail -1 "$R/.agents/state/tick-shadow.jsonl" | head -c 300)"
touch "$R/.agents/STOP"; tk; sleep 1; rm -f "$R/.agents/STOP"
[ "$(nsp)" = 1 ] && ok "tick-STOP-khong-tach" || bad "tick-STOP spawn=$(nsp)"
printf '{"bat_dau":"2026-12-05","so_dem":3,"bat_luc":"2026-12-05T10:00:00.000Z","ket_thuc":"2026-12-08T00:30:00.000Z"}\n' > "$R/.agents/state/s0.json"
tk; sleep 1; [ "$(nsp)" = 1 ] && ok "tick-da-ket-thuc-khong-tach" || bad "tick-ket-thuc spawn=$(nsp)"
cp "$T/s0.real.mjs" "$BR/s0.mjs"

# 8. Hồi quy: bộ kiểm p26 vẫn PASS; không đụng WS thật; test node xanh
bash tools/night/checks/check-p26-tick-shadow-2711.sh > "$T/p26" 2>&1; tail -1 "$T/p26" | grep -q "KẾT LUẬN: PASS" && ok "bo-kiem-p26-van-PASS" || bad "p26 $(grep FAIL "$T/p26" | head -3)"
[ "$(ws_snap)" = "$WS_BEFORE" ] && ok "khong-ghi-vao-ws-that" || bad "khong-ghi-vao-ws-that"
node --test tools/brain/s0.test.mjs > "$T/t1" 2>&1 && ok "node-test-s0" || { bad "node-test-s0"; tail -5 "$T/t1"; }
node --test tools/brain/tick.test.mjs > "$T/t2" 2>&1 && ok "node-test-tick" || { bad "node-test-tick"; tail -5 "$T/t2"; }

[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"
exit $fail
