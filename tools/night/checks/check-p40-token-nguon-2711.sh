#!/bin/bash
# Bộ kiểm p40-token-nguon-2711 (plan P3.5 "đo token theo nguồn"):
#   - token-log.mjs điền cột model + num_turns (số bước) từ file phiên DSH, header CSV giữ nguyên.
#   - Ghi <runDir>/token-nguon.json: tổng, ngữ cảnh cuối (contextBreakdown), ước tính token luật/task = ceil(bytes/3.5) × bước.
#   - --chi-nguon: chỉ ghi token-nguon.json cho run đã có trong CSV (bù số cũ), không đụng CSV.
#   - token-nguon.mjs: tổng hợp nhiều run, dòng `TỔNG:` có tỉ lệ luật.
# Tác giả: Claude (quản lý), 27/11/2026. Worker KHÔNG được sửa file này.
# Toàn bộ dữ liệu là fixture trong thư mục tạm. Không mạng, không LLM, không đọc ~/.dsh thật.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"; cd "$WS" || exit 1
fail=0; ok(){ echo "PASS $1"; }; bad(){ echo "FAIL $1"; fail=1; }
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
TL=tools/night/token-log.mjs; TN=tools/night/token-nguon.mjs
HEADER='timestamp,run_id,task,status,model,conversation_id,input_tokens,output_tokens,thinking_tokens,cache_read_tokens,total_tokens,duration_seconds,num_turns,exit_code'

for f in "$TL" "$TN"; do [ -f "$f" ] && node --check "$f" 2>/dev/null && ok "co-va-cu-phap $f" || bad "thieu/loi $f"; done
[ -f "$TN" ] || { echo "KẾT LUẬN: FAIL"; exit 1; }

# Fixture: repo tạm, file luật có kích thước biết trước (350 byte → 100 token/bước), task 35 byte → 10 token/bước
R="$T/ws"; mkdir -p "$R/.agents/tasks" "$R/.agents/runs" "$T/sessions" "$T/sessions-rong" "$T/dshhome"
head -c 280 /dev/zero | tr '\0' a > "$R/AGENTS.md"
head -c 70 /dev/zero | tr '\0' b > "$R/AGENTS.local.md"
mkrun(){ local d="$R/.agents/runs/$1"; mkdir -p "$d"; echo "$2" > "$d/started"; echo "$(( $2 + 60 ))" > "$d/finished"; echo 0 > "$d/exit"
  echo '{"status":"done"}' > "$d/RESULT.json"; head -c 35 /dev/zero | tr '\0' c > "$R/.agents/tasks/$1.md"; }
S0=$(( $(date +%s) - 3600 ))
mkrun r1-test "$S0"
node -e '
const [out,cwd,ms]=process.argv.slice(1);
const j={version:7,record:{identity:{formatVersion:4,createdAt:Number(ms),cwd},rows:{
 tokenUsage:{ver:2,seq:9,val:{totals:{uncachedInputTokens:1000,outputTokens:200,cacheReadTokens:8800,cacheWriteTokens:0},last:{turn:1,step:10}}},
 modelSelection:{ver:1,seq:9,val:{lastUsed:{provider:"commandcode",model:"deepseek/deepseek-v4.1-flash"},pending:null}},
 contextBreakdown:{ver:1,seq:9,val:{systems:[],surfaceTokens:2600,breakdown:{systemTokens:100,toolsTokens:500,messageTokens:2000}}}}}};
require("fs").writeFileSync(out,JSON.stringify(j));' -- "$T/sessions/session-aaaaaaaa-0000-4000-8000-000000000001.json" "$R" "$(( S0 * 1000 + 500 ))"
tl(){ node "$TL" "$@" > "$T/o" 2>&1; echo $? > "$T/rc"; }
CSV="$T/out.csv"; N1="$R/.agents/runs/r1-test/token-nguon.json"

# 1. Run có phiên: CSV điền model + num_turns, header giữ nguyên
tl "$R/.agents/runs/r1-test" --sessions "$T/sessions" --out "$CSV" --cwd "$R" --dsh-home "$T/dshhome"
[ "$(cat "$T/rc")" = 0 ] && ok "rc-0" || bad "rc=$(cat "$T/rc") $(head -c 200 "$T/o")"
[ "$(head -1 "$CSV" 2>/dev/null)" = "$HEADER" ] && ok "header-giu-nguyen" || bad "header-doi"
row="$(grep ',r1-test,' "$CSV" 2>/dev/null)"
[ "$(echo "$row" | cut -d, -f5)" = "deepseek/deepseek-v4.1-flash" ] && ok "cot-model" || bad "cot-model='$(echo "$row" | cut -d, -f5)'"
[ "$(echo "$row" | cut -d, -f13)" = 10 ] && ok "cot-num_turns=buoc" || bad "cot-num_turns='$(echo "$row" | cut -d, -f13)'"
[ "$(echo "$row" | cut -d, -f11)" = 10000 ] && ok "cot-total-nhu-cu" || bad "cot-total='$(echo "$row" | cut -d, -f11)'"

# 2. token-nguon.json đúng số
kn(){ node -e '
const j=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));
const want={run_id:"r1-test",model:"deepseek/deepseek-v4.1-flash",buoc:10,"tong.total":10000,"tong.cache_read":8800,"tong.uncached":1000,"tong.output":200,
 "ngu_canh_cuoi.system":100,"ngu_canh_cuoi.tools":500,"ngu_canh_cuoi.messages":2000,"ngu_canh_cuoi.surface":2600,
 "uoc_tinh.luat_moi_buoc":100,"uoc_tinh.luat_tong":1000,"uoc_tinh.task_moi_buoc":10,"uoc_tinh.task_tong":100,
 "uoc_tinh.ty_le_luat":0.1,"uoc_tinh.ty_le_task":0.01};
let bad=[];for(const [k,v] of Object.entries(want)){const got=k.split(".").reduce((o,p)=>o?.[p],j);if(got!==v)bad.push(k+"="+JSON.stringify(got));}
const fl=j.file_luat;if(!Array.isArray(fl)||fl.length!==2||!fl.every(x=>typeof x.path==="string"&&Number.isInteger(x.bytes)))bad.push("file_luat");
if(typeof j.uoc_tinh?.cach!=="string"||!j.uoc_tinh.cach.includes("3.5"))bad.push("uoc_tinh.cach");
if(bad.length){console.log(bad.join("; "));process.exit(1)}' -- "$1" 2>&1; }
msg="$(kn "$N1")" && ok "token-nguon-dung-so" || bad "token-nguon-dung-so: $msg"

# 3. Gọi lại: không thêm dòng CSV
n0=$(wc -l < "$CSV"); tl "$R/.agents/runs/r1-test" --sessions "$T/sessions" --out "$CSV" --cwd "$R" --dsh-home "$T/dshhome"
[ "$(cat "$T/rc")" = 0 ] && [ "$(wc -l < "$CSV")" = "$n0" ] && ok "khong-ghi-trung" || bad "khong-ghi-trung"

# 4. --chi-nguon: bù token-nguon.json, CSV không đổi
rm -f "$N1"; cp "$CSV" "$T/csv.bak"
tl "$R/.agents/runs/r1-test" --sessions "$T/sessions" --out "$CSV" --cwd "$R" --dsh-home "$T/dshhome" --chi-nguon
[ "$(cat "$T/rc")" = 0 ] && cmp -s "$CSV" "$T/csv.bak" && msg="$(kn "$N1")" && ok "chi-nguon" || bad "chi-nguon rc=$(cat "$T/rc") $msg"

# 5. Không thấy phiên: dòng CSV như cũ (trống số), không có token-nguon.json
mkrun r2-test "$S0"
tl "$R/.agents/runs/r2-test" --sessions "$T/sessions-rong" --out "$CSV" --cwd "$R" --dsh-home "$T/dshhome"
[ "$(cat "$T/rc")" = 0 ] && grep -q ',r2-test,' "$CSV" && [ ! -f "$R/.agents/runs/r2-test/token-nguon.json" ] && ok "khong-phien" || bad "khong-phien"

# 6. ~/.dsh/AGENTS.md (qua --dsh-home) được tính vào luật
head -c 350 /dev/zero | tr '\0' d > "$T/dshhome/AGENTS.md"; rm -f "$N1"
tl "$R/.agents/runs/r1-test" --sessions "$T/sessions" --out "$CSV" --cwd "$R" --dsh-home "$T/dshhome" --chi-nguon
node -e 'const j=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));process.exit(j.uoc_tinh.luat_moi_buoc===200&&j.file_luat.length===3?0:1)' -- "$N1" 2>/dev/null \
  && ok "tinh-dsh-AGENTS" || bad "tinh-dsh-AGENTS"
rm -f "$T/dshhome/AGENTS.md"; tl "$R/.agents/runs/r1-test" --sessions "$T/sessions" --out "$CSV" --cwd "$R" --dsh-home "$T/dshhome" --chi-nguon

# 7. token-nguon.mjs tổng hợp
node "$TN" --runs "$R/.agents/runs" --since 2000-01-01 > "$T/tn" 2>&1; trc=$?
[ $trc = 0 ] && grep -q 'r1-test' "$T/tn" && grep -q '^TỔNG:' "$T/tn" && grep '^TỔNG:' "$T/tn" | grep -q '10.0%' && ok "token-nguon-tong-hop" || bad "token-nguon-tong-hop rc=$trc $(tail -2 "$T/tn" | tr '\n' '|')"
node "$TN" --runs "$R/.agents/runs" --since 2000-01-01 --json > "$T/tj" 2>/dev/null
node -e 'const j=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));const r=Array.isArray(j)?j:j.runs;process.exit(Array.isArray(r)&&r.some(x=>x.run_id==="r1-test")?0:1)' -- "$T/tj" 2>/dev/null \
  && ok "token-nguon-json" || bad "token-nguon-json"
node "$TN" --runs "$R/.agents/runs" --since 2999-01-01 > "$T/tn2" 2>&1
[ $? = 0 ] && grep -q '^TỔNG: 0 run' "$T/tn2" && ok "token-nguon-rong" || bad "token-nguon-rong $(tail -1 "$T/tn2")"

[ "$fail" = 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"
exit "$fail"
