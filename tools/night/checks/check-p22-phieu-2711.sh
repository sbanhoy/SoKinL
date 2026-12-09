#!/bin/bash
# Bộ kiểm p22-phieu-2711 (P2.2 plan sokinl-tu-chay): phiếu quyết định — options cố định theo loai,
# risk do máy tính (khai lệch → loại), kiểm tham số/đường dẫn, mac_dinh chỉ "hoan", chon_dsh,
# claim chống chạy đôi, sổ nối đuôi, CLI fail2 cho run-task.sh v2 (không trùng trong 24h).
# Tác giả: Claude (quản lý), 26/11/2026. Worker KHÔNG được sửa file này.
# Mọi thao tác chạy trên root giả (mktemp, cờ --root). Không đọc khoá, không gọi mạng, không gọi LLM.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"; cd "$WS" || exit 1
fail=0; ok(){ echo "PASS $1"; }; bad(){ echo "FAIL $1"; fail=1; }
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
D="$WS/tools/brain/decisions.mjs"; S="$WS/.agents/decisions/schema.json"

# 0. Đủ file + cú pháp
for f in tools/brain/decisions.mjs .agents/decisions/schema.json tools/brain/decisions.test.mjs; do
  [ -f "$f" ] && ok "co-$f" || bad "thieu-$f"
done
[ -f "$D" ] && [ -f "$S" ] || { echo "KẾT LUẬN: FAIL"; exit 1; }
node --check "$D" 2>/dev/null && ok "cu-phap-decisions" || bad "cu-phap-decisions"

# Ảnh chụp sổ thật trước khi chạy (để chứng minh --root không ghi vào $WS)
snap_ws(){ { ls -la "$WS/.agents/decisions/pending" "$WS/.agents/decisions/done" 2>/dev/null
  ls -la "$WS/.agents/state/decision-ledger.jsonl" 2>/dev/null; } | md5 -q 2>/dev/null || true; }
WS_BEFORE="$(snap_ws)"

# Root giả
R="$T/root"; mkdir -p "$R/.agents/decisions" "$R/.agents/tasks" "$R/.agents/state"
cp "$S" "$R/.agents/decisions/schema.json"
for t in tk-gia-01 tk-gia-02 tk-gia-03; do
  printf '# Task: gia %s\n<!-- meta\nmuc_tieu_cha=M2412-NIGHT10\nrisk=R1\n-->\n' "$t" > "$R/.agents/tasks/$t.md"
done
L="$R/.agents/state/decision-ledger.jsonl"
dn(){ node "$D" "$@" --root "$R"; }
# jq-lite: node đọc JSON (cả file, hoặc dòng cuối nếu file có nhiều dòng), in biểu thức JS (biến j)
jx(){ node -e 'const fs=require("fs");let s=fs.readFileSync(process.argv[1]==="-"?0:process.argv[1],"utf8").trim();
  const ls=s.split("\n").filter(Boolean);let j;try{j=JSON.parse(s)}catch{try{j=JSON.parse(ls[ls.length-1])}catch{process.exit(9)}}
  const v=eval(process.argv[2]);console.log(typeof v==="string"?v:JSON.stringify(v));' "$1" "$2"; }
npend(){ ls "$R/.agents/decisions/pending" 2>/dev/null | grep -c '\.json$'; }
ndone(){ ls "$R/.agents/decisions/done" 2>/dev/null | grep -c '\.json$'; }

# 1. schema.json: options cố định theo loai, mọi loai có "hoan", risk_thu_tu đúng
node -e '
const s=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));
const want={fail2:["giao-lai-task-hep-hon","hoan","chuyen-anh"],"giao-task":["giao-task","hoan","chuyen-anh"],
 "duyet-dang":["dang","hoan","chuyen-anh"],"xoa-backup":["xoa","hoan","chuyen-anh"],
 "restart-dich-vu":["restart","hoan","chuyen-anh"],"git-push-feat":["push","hoan","chuyen-anh"]};
let bad=[];
if(JSON.stringify(s.risk_thu_tu)!==JSON.stringify(["R0","R1","R2","R3a","R3b"]))bad.push("risk_thu_tu");
for(const [k,v] of Object.entries(want)){const o=s.loai&&s.loai[k]&&s.loai[k].options;
 if(JSON.stringify(o)!==JSON.stringify(v))bad.push("options:"+k);}
for(const [k,v] of Object.entries(s.loai||{})){if(!(v.options||[]).includes("hoan"))bad.push("thieu-hoan:"+k);
 for(const o of v.options||[]) if(!(s.hanh_dong||{})[o])bad.push("hanh-dong-thieu:"+o);}
const r={"hoan":"R0","chuyen-anh":"R0","giao-lai-task-hep-hon":"R1","giao-task":"R1","dang":"R3a","xoa":"R3a","restart":"R3a","push":"R3a"};
for(const [k,v] of Object.entries(r)) if(!s.hanh_dong||!s.hanh_dong[k]||s.hanh_dong[k].risk!==v)bad.push("risk:"+k);
if(bad.length){console.log(bad.join(","));process.exit(1)}' "$S" > "$T/s1" 2>&1 \
  && ok "schema-options-co-dinh" || bad "schema-options-co-dinh $(head -c 300 "$T/s1")"

# 2. CLI fail2 (run-task.sh v2 gọi): phiếu pending hợp lệ, exit 0
N0='2026-12-01T05:00:00+07:00'; N1='2026-12-01T06:00:00+07:00'; N25='2026-12-02T06:00:01+07:00'
dn create --loai fail2 --task tk-gia-01 --now "$N0" > "$T/f1" 2>"$T/f1e"; rc=$?
ID1="$(jx "$T/f1" 'j.id' 2>/dev/null)"
[ $rc -eq 0 ] && [ -n "$ID1" ] && [ -f "$R/.agents/decisions/pending/$ID1.json" ] && ok "fail2-tao-exit0" || bad "fail2-tao rc=$rc out=$(head -c 200 "$T/f1") err=$(head -c 200 "$T/f1e")"
P1="$R/.agents/decisions/pending/$ID1.json"
if [ -f "$P1" ]; then
  [ "$(jx "$P1" 'j.loai')" = fail2 ] && ok "fail2-loai" || bad "fail2-loai"
  [ "$(jx "$P1" 'JSON.stringify(j.options)')" = '["giao-lai-task-hep-hon","hoan","chuyen-anh"]' ] && ok "fail2-options" || bad "fail2-options"
  [ "$(jx "$P1" 'j.mac_dinh')" = hoan ] && ok "fail2-mac-dinh-hoan" || bad "fail2-mac-dinh"
  [ "$(jx "$P1" 'j.risk')" = R1 ] && ok "fail2-risk-R1" || bad "fail2-risk=$(jx "$P1" 'j.risk')"
  [ "$(jx "$P1" 'j.chon_dsh===null')" = true ] && ok "fail2-chon-dsh-null" || bad "fail2-chon-dsh"
  [ "$(jx "$P1" 'j.tham_so&&j.tham_so.task')" = tk-gia-01 ] && ok "fail2-tham-so-task" || bad "fail2-tham-so-task"
  [ "$(jx "$P1" 'j.muc_tieu_cha')" = M2412-NIGHT10 ] && ok "fail2-muc-tieu-cha-tu-task" || bad "fail2-muc-tieu-cha"
  [ "$(jx "$P1" 'j.id')" = "$ID1" ] && echo "$ID1" | grep -qE '^[0-9]{8}-[0-9]{6}-[a-z0-9-]+-[0-9a-f]{6}$' && ok "fail2-id-dang" || bad "fail2-id-dang $ID1"
  [ "$(jx "$P1" '!isNaN(Date.parse(j.tao_luc))')" = true ] && ok "fail2-tao-luc" || bad "fail2-tao-luc"
fi
# 2b. Gọi lại trong 24h: không tạo phiếu mới, trả id cũ, exit 0
dn create --loai fail2 --task tk-gia-01 --now "$N1" > "$T/f2" 2>&1; rc=$?
[ $rc -eq 0 ] && [ "$(jx "$T/f2" 'j.id')" = "$ID1" ] && [ "$(jx "$T/f2" 'j.trung')" = true ] && [ "$(npend)" -eq 1 ] \
  && ok "fail2-khong-trung-24h" || bad "fail2-khong-trung-24h rc=$rc pending=$(npend) out=$(head -c 200 "$T/f2")"
# 2c. Sau 24h: phiếu mới
dn create --loai fail2 --task tk-gia-01 --now "$N25" > "$T/f3" 2>&1; rc=$?
ID3="$(jx "$T/f3" 'j.id' 2>/dev/null)"
[ $rc -eq 0 ] && [ -n "$ID3" ] && [ "$ID3" != "$ID1" ] && [ "$(npend)" -eq 2 ] && ok "fail2-sau-24h-phieu-moi" || bad "fail2-sau-24h rc=$rc pending=$(npend)"
# 2d. Task không có thật / id task bẩn → exit 1, không ghi
dn create --loai fail2 --task khong-co-task > "$T/f4" 2>&1; rc=$?
[ $rc -eq 1 ] && grep -q 'tham-so-sai' "$T/f4" && [ "$(npend)" -eq 2 ] && ok "fail2-task-khong-co-bi-loai" || bad "fail2-task-khong-co rc=$rc"
dn create --loai fail2 --task '../../etc' > "$T/f5" 2>&1; rc=$?
[ $rc -eq 1 ] && [ "$(npend)" -eq 2 ] && ok "fail2-task-ban-bi-loai" || bad "fail2-task-ban rc=$rc"
# 2e. Hai lần gọi song song cùng task → đúng 1 phiếu
( dn create --loai fail2 --task tk-gia-02 > "$T/p1" 2>&1 & dn create --loai fail2 --task tk-gia-02 > "$T/p2" 2>&1 & \
  dn create --loai fail2 --task tk-gia-02 > "$T/p3" 2>&1 & wait )
n2="$(grep -l '"tk-gia-02"' "$R/.agents/decisions/pending/"*.json 2>/dev/null | wc -l | tr -d ' ')"
[ "$n2" = 1 ] && ok "fail2-song-song-1-phieu" || bad "fail2-song-song phieu=$n2"

# 3. create --file: bẫy và luật
mk(){ cat > "$T/$1.json"; }
cf(){ dn create --file "$T/$1.json" > "$T/$1.out" 2>&1; echo $?; }
expect_rej(){ # $1 tên, $2 mã lỗi
  local before rc; before="$(npend)"; rc="$(cf "$1")"
  [ "$rc" = 1 ] && grep -q -- "$2" "$T/$1.out" && [ "$(npend)" = "$before" ] && ok "loai-$1($2)" || bad "loai-$1 rc=$rc can=$2 out=$(head -c 200 "$T/$1.out")"; }
expect_ok(){ # $1 tên, $2 risk mong đợi
  local rc id; rc="$(cf "$1")"; id="$(jx "$T/$1.out" 'j.id' 2>/dev/null)"
  [ "$rc" = 0 ] && [ -n "$id" ] && [ "$(jx "$R/.agents/decisions/pending/$id.json" 'j.risk' 2>/dev/null)" = "$2" ] \
    && ok "nhan-$1(risk=$2)" || bad "nhan-$1 rc=$rc out=$(head -c 200 "$T/$1.out")"; }
base(){ # loai, tham_so JSON, risk (hoặc rỗng), [mac_dinh], [chon_dsh JSON]
  printf '{"loai":"%s","tieu_de":"phieu thu","boi_canh":"bkiem","tham_so":%s,%s"mac_dinh":"%s","chon_dsh":%s,"nguoi_tao":"dsh-truc-ca"}' \
    "$1" "$2" "${3:+\"risk\":\"$3\",}" "${4:-hoan}" "${5:-null}"; }
base giao-task '{"task":"tk-gia-03","duong_dan":["tools/brain/x.mjs"]}' R1 | mk gt-ok;           expect_ok gt-ok R1
base giao-task '{"task":"tk-gia-03","duong_dan":["AGENTS.md"]}' R1 | mk r3-khai-r1;            expect_rej r3-khai-r1 risk-khai-lech
base giao-task '{"task":"tk-gia-03","duong_dan":["AGENTS.md"]}' R3b | mk r3b-khai-dung;        expect_ok r3b-khai-dung R3b
base giao-task '{"task":"tk-gia-03","duong_dan":["tools/x/com.sokinl.tick.plist"]}' R1 | mk plist-khai-r1; expect_rej plist-khai-r1 risk-khai-lech
base xoa-backup '{"duong_dan":[".agents/backup/a.tar.gz"]}' R1 | mk xoa-khai-r1;              expect_rej xoa-khai-r1 risk-khai-lech
base xoa-backup '{"duong_dan":[".agents/backup/a.tar.gz"]}' | mk xoa-khong-khai;              expect_ok xoa-khong-khai R3a
base duyet-dang '{"video_id":"abcdefghijk"}' R2 | mk dang-khai-r2;                            expect_rej dang-khai-r2 risk-khai-lech
base giao-task '{"task":"tk-gia-03","duong_dan":["tools/a.mjs"]}' R1 xoa | mk mac-dinh-xoa;    expect_rej mac-dinh-xoa mac-dinh-khong-phai-hoan
base giao-task '{"task":"tk-gia-03","duong_dan":["tools/a.mjs"]}' R1 giao-task | mk mac-dinh-giao; expect_rej mac-dinh-giao mac-dinh-khong-phai-hoan
printf '{"loai":"giao-task","tieu_de":"x","tham_so":{"task":"tk-gia-03","duong_dan":["tools/a.mjs"]},"options":["giao-task","hoan","chuyen-anh","xoa-het"],"mac_dinh":"hoan","chon_dsh":null,"nguoi_tao":"dsh-truc-ca"}' | mk options-them
expect_rej options-them options-sai
base chi-tien '{"so_tien":5}' R1 | mk loai-la;                                                 expect_rej loai-la loai-la
base giao-task '{"task":"tk-gia-03","duong_dan":[".agents/config/dsh.yml"]}' | mk cam-config;  expect_rej cam-config duong-dan-cam
base giao-task '{"task":"tk-gia-03","duong_dan":["skills/minimal-talking-head/a.md"]}' | mk cam-mth; expect_rej cam-mth duong-dan-cam
base giao-task '{"task":"tk-gia-03","duong_dan":["sokinl-ai/web/a.html"]}' | mk cam-studio;     expect_rej cam-studio duong-dan-cam
base giao-task '{"task":"tk-gia-03","duong_dan":["../../etc/passwd"]}' | mk tra-nguoc;         expect_rej tra-nguoc duong-dan-ngoai-allowlist
base giao-task '{"task":"tk-gia-03","duong_dan":["/etc/passwd"]}' | mk tuyet-doi;              expect_rej tuyet-doi duong-dan-ngoai-allowlist
base giao-task '{"task":"tk-gia-03","duong_dan":["vendor/x.js"]}' | mk ngoai-allow;            expect_rej ngoai-allow duong-dan-ngoai-allowlist
base giao-task '{"task":"tk-gia-03","duong_dan":["tools/a.mjs"]}' R1 hoan '"xoa-het"' | mk chon-dsh-la; expect_rej chon-dsh-la chon-dsh-sai
base restart-dich-vu '{"label":"com.evil.x"}' | mk label-la;                                   expect_rej label-la tham-so-sai
base duyet-dang '{"video_id":"abc"}' | mk video-sai;                                           expect_rej video-sai tham-so-sai
base git-push-feat '{"nhanh":"main"}' | mk push-main;                                          expect_rej push-main tham-so-sai
base giao-task '{"task":"tk-gia-03","duong_dan":["tools/a.mjs"],"lenh":"rm -rf /"}' | mk tham-so-la; expect_rej tham-so-la tham-so-sai
printf '{"loai":"giao-task","tieu_de":"x","tham_so":{"task":"tk-gia-03","duong_dan":["tools/a.mjs"]},"mac_dinh":"hoan","nguoi_tao":"dsh-truc-ca"}' | mk thieu-chon-dsh
expect_rej thieu-chon-dsh thieu-truong
base giao-task '{"task":"tk-gia-03","duong_dan":["tools/a.mjs"]}' R1 hoan '"giao-task"' | mk chon-dsh-ok; expect_ok chon-dsh-ok R1
# validate: cùng phán quyết, không ghi gì
b="$(npend)"; lb="$(wc -c < "$L" 2>/dev/null || echo 0)"
dn validate --file "$T/r3-khai-r1.json" > "$T/v1" 2>&1; rc1=$?
dn validate --file "$T/gt-ok.json" > "$T/v2" 2>&1; rc2=$?
[ $rc1 -eq 1 ] && grep -q risk-khai-lech "$T/v1" && [ $rc2 -eq 0 ] && [ "$(npend)" = "$b" ] && [ "$(wc -c < "$L" 2>/dev/null || echo 0)" = "$lb" ] \
  && ok "validate-khong-ghi" || bad "validate rc1=$rc1 rc2=$rc2"

# 4. answer: quyền theo risk, chon trong options, done/ + sổ
idof(){ jx "$T/$1.out" 'j.id'; }
ID_DANG="$(dn create --file <(base duyet-dang '{"video_id":"abcdefghijk"}' R3a) 2>/dev/null | tail -1 | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{console.log(JSON.parse(s).id)}catch{}})')"
[ -n "$ID_DANG" ] && ok "tao-phieu-duyet-dang" || bad "tao-phieu-duyet-dang"
dn answer "$ID_DANG" --chon dang --nguoi-quyet team --ly-do "thu" > "$T/a1" 2>&1; rc=$?
[ $rc -eq 1 ] && grep -q nguoi-quyet-khong-du-quyen "$T/a1" && [ -f "$R/.agents/decisions/pending/$ID_DANG.json" ] \
  && ok "duyet-dang-team-khong-du-quyen" || bad "duyet-dang-team rc=$rc"
dn answer "$ID_DANG" --chon dang-ngay --nguoi-quyet fable --ly-do "thu" > "$T/a2" 2>&1; rc=$?
[ $rc -eq 1 ] && [ -f "$R/.agents/decisions/pending/$ID_DANG.json" ] && ok "chon-ngoai-options-bi-loai" || bad "chon-ngoai-options rc=$rc"
dn answer "$ID_DANG" --chon dang --nguoi-quyet fable --ly-do "video dat" --usd 0.31 > "$T/a3" 2>&1; rc=$?
DF="$R/.agents/decisions/done/$ID_DANG.json"
[ $rc -eq 0 ] && [ -f "$DF" ] && [ ! -f "$R/.agents/decisions/pending/$ID_DANG.json" ] && ok "duyet-dang-fable-ok" || bad "duyet-dang-fable rc=$rc out=$(head -c 200 "$T/a3")"
[ -f "$DF" ] && [ "$(jx "$DF" '[j.chon,j.nguoi_quyet,j.ly_do,j.usd,!isNaN(Date.parse(j.at)),j.loai].join("|")')" = "dang|fable|video dat|0.31|true|duyet-dang" ] \
  && ok "done-du-truong" || bad "done-du-truong $(head -c 300 "$DF" 2>/dev/null)"
dn answer "$ID_DANG" --chon hoan --nguoi-quyet anh --ly-do "lan 2" > "$T/a4" 2>&1; rc=$?
[ $rc -ne 0 ] && [ "$(jx "$DF" 'j.chon')" = dang ] && ok "da-quyet-khong-quyet-lai" || bad "quyet-lai rc=$rc"
ID_R3B="$(idof r3b-khai-dung)"
dn answer "$ID_R3B" --chon giao-task --nguoi-quyet team --ly-do x > "$T/a5" 2>&1; rc=$?
[ $rc -eq 1 ] && grep -q nguoi-quyet-khong-du-quyen "$T/a5" && ok "r3b-chi-anh" || bad "r3b-team rc=$rc"
dn answer "$ID_R3B" --chon hoan --nguoi-quyet tick --ly-do "het han" > "$T/a6" 2>&1; rc=$?
[ $rc -eq 0 ] && ok "hoan-ai-cung-duoc" || bad "hoan-tick rc=$rc"
dn answer "../../etc/passwd" --chon hoan --nguoi-quyet anh --ly-do x > "$T/a7" 2>&1; rc=$?
[ $rc -eq 1 ] && grep -q id-sai "$T/a7" && ok "answer-id-ban-bi-loai" || bad "answer-id-ban rc=$rc"
dn answer "$ID1" --chon giao-lai-task-hep-hon --nguoi-quyet dsh-truc-ca --ly-do "hep hon" > "$T/a8" 2>&1; rc=$?
[ $rc -eq 0 ] && ok "fail2-r1-dsh-quyet-duoc" || bad "fail2-r1-dsh rc=$rc"

# 5. Claim: 8 tiến trình tranh 1 phiếu → đúng 1 thắng; answer khi bị giữ → exit 3; lock cũ được tiếp quản
ID_C="$(idof gt-ok)"
for i in 1 2 3 4 5 6 7 8; do dn claim "$ID_C" --owner "w$i" > "$T/c$i" 2>&1 & done; wait
wins=0; for i in 1 2 3 4 5 6 7 8; do [ "$(jx "$T/c$i" 'j.ok' 2>/dev/null)" = true ] && wins=$((wins+1)); done
[ "$wins" = 1 ] && ok "claim-8-tien-trinh-1-thang" || bad "claim-song-song thang=$wins"
# 5b. API claim() đồng loạt: 12 tiến trình chờ cùng một mốc giờ rồi claim cùng lúc, lặp 6 phiếu → mỗi phiếu đúng 1 thắng
cat > "$T/race.mjs" <<EOF
import { claim } from '$D';
const [id, at] = [process.argv[2], Number(process.argv[3])];
while (Date.now() < at) {}
const r = claim(id, { root: '$R', owner: 'r' + process.pid });
console.log(JSON.stringify({ ok: !!(r && r.ok) }));
EOF
race_bad=0
for k in 1 2 3 4 5 6; do
  RID="20261201-0600$(printf '%02d' $k)-giao-task-abcde$k"
  AT="$(node -e 'console.log(Date.now()+1500)')"
  for i in $(seq 1 12); do node "$T/race.mjs" "$RID" "$AT" > "$T/race-$k-$i" 2>&1 & done; wait
  w="$(cat "$T"/race-$k-* | grep -c '"ok":true')"; [ "$w" = 1 ] || race_bad=$((race_bad+1))
done
[ "$race_bad" = 0 ] && ok "claim-api-dong-loat-6x12" || bad "claim-api-dong-loat sai=$race_bad/6"
dn answer "$ID_C" --chon hoan --nguoi-quyet anh --ly-do x > "$T/c9" 2>&1; rc=$?
[ $rc -eq 3 ] && [ -f "$R/.agents/decisions/pending/$ID_C.json" ] && ok "answer-khi-bi-giu-exit3" || bad "answer-khi-bi-giu rc=$rc"
ID_S="$(idof chon-dsh-ok)"
dn claim "$ID_S" --owner cu --ttl-ms 1 > "$T/s1o" 2>&1; sleep 0.3
dn claim "$ID_S" --owner moi > "$T/s2o" 2>&1; rc=$?
[ $rc -eq 0 ] && [ "$(jx "$T/s2o" 'j.ok')" = true ] && ok "claim-cu-het-han-tiep-quan" || bad "claim-tiep-quan rc=$rc"
TOK="$(jx "$T/s2o" 'j.token' 2>/dev/null)"
dn release "$ID_S" --token "sai-token" > /dev/null 2>&1; rcw=$?
dn release "$ID_S" --token "$TOK" > /dev/null 2>&1; rcr=$?
[ $rcw -ne 0 ] && [ $rcr -eq 0 ] && ok "release-dung-token" || bad "release rcw=$rcw rcr=$rcr"
# 6 answer song song trên 1 phiếu → đúng 1 thành công, sổ đúng 1 dòng quyet
ID_P="$(idof xoa-khong-khai)"
for i in 1 2 3 4 5 6; do dn answer "$ID_P" --chon hoan --nguoi-quyet team --ly-do "p$i" > "$T/q$i" 2>&1 & done; wait
okn=0; for i in 1 2 3 4 5 6; do [ "$(jx "$T/q$i" 'j.ok' 2>/dev/null)" = true ] && okn=$((okn+1)); done
nq="$(grep -c "\"$ID_P\"" "$L" 2>/dev/null | tr -d ' ')"
nqd="$(node -e 'const ls=require("fs").readFileSync(process.argv[1],"utf8").split("\n").filter(Boolean).map(l=>JSON.parse(l));
  console.log(ls.filter(x=>x.id===process.argv[2]&&x.su_kien==="quyet").length)' "$L" "$ID_P" 2>/dev/null)"
[ "$okn" = 1 ] && [ "$nqd" = 1 ] && [ -f "$R/.agents/decisions/done/$ID_P.json" ] && ok "answer-song-song-1-lan" || bad "answer-song-song ok=$okn quyet=$nqd"

# 6. Sổ nối đuôi: mọi dòng là JSON hợp lệ, có at/su_kien/id; đủ loại sự kiện; chỉ thêm, không sửa
node -e '
const ls=require("fs").readFileSync(process.argv[1],"utf8").split("\n").filter(Boolean);
const kinds=new Set();let bad=0;
for(const l of ls){let j;try{j=JSON.parse(l)}catch{bad++;continue}
 if(!["tao","trung","loai_bo","quyet"].includes(j.su_kien)||isNaN(Date.parse(j.at))||!("id" in j))bad++;kinds.add(j.su_kien);}
const need=["tao","trung","loai_bo","quyet"].filter(k=>!kinds.has(k));
if(bad||need.length){console.log("bad="+bad+" thieu="+need);process.exit(1)}' "$L" > "$T/l1" 2>&1 \
  && ok "so-jsonl-hop-le-du-su-kien" || bad "so-jsonl $(head -c 200 "$T/l1")"
HEAD_BYTES="$(wc -c < "$L" | tr -d ' ')"; head -c "$HEAD_BYTES" "$L" > "$T/ledger-head"
dn create --file "$T/r3-khai-r1.json" > /dev/null 2>&1
cmp -s "$T/ledger-head" <(head -c "$HEAD_BYTES" "$L") && [ "$(wc -c < "$L" | tr -d ' ')" -gt "$HEAD_BYTES" ] \
  && ok "so-chi-noi-duoi" || bad "so-chi-noi-duoi"

# 7. --root không ghi vào sổ thật của $WS
[ "$(snap_ws)" = "$WS_BEFORE" ] && ok "khong-ghi-vao-ws-that" || bad "khong-ghi-vao-ws-that"

# 8. Test của worker chạy xanh
node --test tools/brain/decisions.test.mjs > "$T/t" 2>&1 && ok "node-test" || { bad "node-test"; tail -5 "$T/t"; }

[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"
exit $fail
