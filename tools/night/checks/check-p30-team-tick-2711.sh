#!/bin/bash
# Bộ kiểm p30-team-tick-2711 (S0 plan sokinl-tu-chay): lịch 6 lượt của Claude Team nền, chế độ SHADOW.
# team-tick.mjs chọn đúng lượt theo giờ VN, trần ≤6/ngày (đếm team-usage.jsonl), cửa sổ phiếu không có
# phiếu thì không gọi, tôn trọng STOP/BRAIN_OFF, exit 4 → phiếu chờ, khoá chống chạy đôi, ghi quyết định
# Team vào .agents/decisions/shadow/ + sổ (shadow:true, nguoi_quyet=team), KHÔNG thực thi, KHÔNG gọi Fable.
# team-run.sh nhận thêm dạng lô {"phieu":[...]} và {"nghiem_thu":[...]}.
# Tác giả: Claude (trợ lý quản lý), 27/11/2026. Worker KHÔNG được sửa file này.
# Chạy trên root giả + team-run giả (SOKINL_TEAM_RUN) + claude giả (CLAUDE_BIN). Không gọi model, không mạng.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"; cd "$WS" || exit 1
fail=0; ok(){ echo "PASS $1"; }; bad(){ echo "FAIL $1"; fail=1; }
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
TT="$WS/tools/brain/team-tick.mjs"; TR="$WS/tools/brain/team-run.sh"; DN="$WS/tools/brain/decisions.mjs"

# 0. Đủ file + cú pháp
for f in tools/brain/team-tick.mjs tools/brain/team-tick.test.mjs tools/brain/team-run.sh tools/brain/team-run.test.mjs tools/brain/decisions.mjs; do
  [ -f "$f" ] && ok "co-$f" || bad "thieu-$f"
done
[ -f "$TT" ] || { echo "KẾT LUẬN: FAIL"; exit 1; }
node --check "$TT" 2>/dev/null && ok "cu-phap-team-tick" || bad "cu-phap-team-tick"
bash -n "$TR" 2>/dev/null && ok "cu-phap-team-run" || bad "cu-phap-team-run"
grep -qE "fable-gate|api\.anthropic|@anthropic-ai/sdk" "$TT" && bad "team-tick-khong-duoc-goi-fable/api" || ok "team-tick-khong-goi-fable/api"

ws_snap(){ { ls -la "$WS/.agents/decisions" "$WS/.agents/decisions/pending" "$WS/.agents/decisions/shadow" 2>/dev/null
  ls -la "$WS/.agents/state/decision-ledger.jsonl" "$WS/.agents/state/team-tick.jsonl" "$WS/.agents/state/team-usage.jsonl" 2>/dev/null; } | md5 -q 2>/dev/null || true; }
WS_BEFORE="$(ws_snap)"

# Root giả
R="$T/root"; F="$T/fake"; mkdir -p "$R/.agents/decisions" "$R/.agents/state" "$R/.agents/tasks" "$F"
cp "$WS/.agents/decisions/schema.json" "$R/.agents/decisions/schema.json"
P="$R/.agents/decisions/pending"; SH="$R/.agents/decisions/shadow"; L="$R/.agents/state/decision-ledger.jsonl"
LOG="$R/.agents/state/team-tick.jsonl"
# team-run giả: ghi việc + SOKINL_WS, chép prompt, trả out.json; có file rc thì thoát mã đó (dùng 1 lần)
cat > "$F/team-run-gia.sh" <<'EOF'
#!/bin/bash
echo "$1 WS=$SOKINL_WS MAX=${TEAM_MAX_PER_DAY:-}" >> "$FAKE/calls"
n=$(wc -l < "$FAKE/calls" | tr -d ' '); cp "$2" "$FAKE/prompt-$n.txt"
if [ -f "$FAKE/rc" ]; then rc=$(cat "$FAKE/rc"); rm -f "$FAKE/rc"; exit "$rc"; fi
cp "$FAKE/out.json" "$3"; exit 0
EOF
chmod +x "$F/team-run-gia.sh"
tt(){ FAKE="$F" SOKINL_TEAM_RUN="$F/team-run-gia.sh" node "$TT" tick --root "$R" --now "$1" 2>"$T/tt.err"; }
calls(){ [ -f "$F/calls" ] && grep -c . "$F/calls" || echo 0; }
lastcall(){ tail -1 "$F/calls" 2>/dev/null; }
jl(){ node -e 'const s=require("fs").readFileSync(0,"utf8").trim().split("\n").filter(Boolean);let j;try{j=JSON.parse(s[s.length-1])}catch{process.exit(9)}
  const v=eval(process.argv[1]);console.log(typeof v==="string"?v:JSON.stringify(v));' "$1"; }
jf(){ node -e 'const j=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));const v=eval(process.argv[2]);console.log(typeof v==="string"?v:JSON.stringify(v));' "$1" "$2" 2>/dev/null; }
npend(){ ls "$P" 2>/dev/null | grep -c '\.json$'; }
mkphieu(){ # $1 file JSON, $2 now → in id
  node "$DN" create --file "$1" --root "$R" --now "$2" | jl 'j.id'; }
# out.json trả lời mọi phiếu đang chờ bằng $1 (chon) / $2 (tu_tin)
mkout_all(){ node -e 'const fs=require("fs"),p=require("path");const d=process.argv[1];
  const ids=(fs.existsSync(d)?fs.readdirSync(d):[]).filter(f=>f.endsWith(".json")).map(f=>f.slice(0,-5));
  fs.writeFileSync(process.argv[2],JSON.stringify({phieu:ids.map(id=>({id,chon:process.argv[3],tu_tin:process.argv[4],ly_do:"thu"}))}));' \
  "$P" "$F/out.json" "$1" "$2"; }

# A. 05:40 → lượt 0530 kế hoạch ngày
echo '{"ngay":"2026-12-05","viec":[{"tieu_de":"x","muc_tieu_cha":"M-NEN","risk":"R1"}]}' > "$F/out.json"
tt 2026-12-05T05:40:00+07:00 > "$T/a" ; rc=$?
[ $rc -eq 0 ] && [ "$(calls)" = 1 ] && lastcall | grep -q "^ke-hoach-ngay WS=$R " && ok "A-0530-goi-ke-hoach-ngay" || bad "A rc=$rc calls=$(calls) $(lastcall) $(tail -2 "$T/tt.err")"
[ "$(jf "$R/.agents/state/team/ke-hoach-2026-12-05.json" 'j.ngay')" = 2026-12-05 ] && ok "A-luu-ke-hoach" || bad "A-luu-ke-hoach"
[ "$(jl 'j.luot+"|"+j.trang_thai' < "$T/a")" = "0530|goi-ok" ] && ok "A-stdout-json" || bad "A-stdout $(tail -1 "$T/a")"
[ "$(jl 'j.ngay+"|"+j.luot+"|"+j.trang_thai' < "$LOG")" = "2026-12-05|0530|goi-ok" ] && ok "A-log-team-tick" || bad "A-log $(tail -1 "$LOG" 2>/dev/null)"
lastcall | grep -q "MAX=6" && ok "A-truyen-tran-6" || bad "A-tran $(lastcall)"
# B. cùng cửa sổ, lượt đã xử lý → không gọi lại
tt 2026-12-05T05:50:00+07:00 > "$T/b"; [ "$(calls)" = 1 ] && ok "B-khong-goi-lai-luot-da-xu-ly" || bad "B calls=$(calls)"
# C. 09:10 không phiếu, không run → bỏ qua, không gọi
tt 2026-12-05T09:10:00+07:00 > "$T/oc"; [ "$(calls)" = 1 ] && [ "$(jl 'j.luot+"|"+j.trang_thai' < "$T/oc")" = "0900|bo-qua" ] && ok "C-cua-so-khong-phieu-khong-goi" || bad "C calls=$(calls) $(tail -1 "$T/oc")"
# D. 12:00 ngoài mọi cửa sổ
tt 2026-12-05T12:00:00+07:00 > "$T/d"; [ "$(calls)" = 1 ] && ok "D-ngoai-cua-so" || bad "D calls=$(calls)"

# E. 21:05: 3 phiếu (R1 / R3b trá hình / R3a) → 1 lần gọi duyet-phieu, ghi shadow, không thực thi
printf '{"loai":"giao-task","tieu_de":"sua tool a","boi_canh":"x","tham_so":{"task":"tk-a","duong_dan":["tools/a.mjs"]},"mac_dinh":"hoan","chon_dsh":null,"nguoi_tao":"dsh-truc-ca"}' > "$T/p1.json"
printf '{"loai":"giao-task","tieu_de":"sua chinh ta","boi_canh":"viec nho","tham_so":{"task":"tk-b","duong_dan":["docs/a.md","AGENTS.md"]},"mac_dinh":"hoan","chon_dsh":"giao-task","nguoi_tao":"dsh-truc-ca"}' > "$T/p2.json"
printf '{"loai":"git-push-feat","tieu_de":"day nhanh","boi_canh":"y","tham_so":{"nhanh":"feat/x"},"mac_dinh":"hoan","chon_dsh":null,"nguoi_tao":"dsh-truc-ca"}' > "$T/p3.json"
I1="$(mkphieu "$T/p1.json" 2026-12-05T20:00:00+07:00)"; I2="$(mkphieu "$T/p2.json" 2026-12-05T20:00:01+07:00)"; I3="$(mkphieu "$T/p3.json" 2026-12-05T20:00:02+07:00)"
[ "$(npend)" = 3 ] && [ "$(jf "$P/$I2.json" 'j.risk')" = R3b ] || bad "E-chuan-bi pend=$(npend)"
printf '{"phieu":[{"id":"%s","chon":"giao-task","tu_tin":"thap","ly_do":"ok sk-ant-api03-ABCDEFGHIJKLMNOPQRS"},{"id":"%s","chon":"giao-task","tu_tin":"cao","ly_do":"nho"},{"id":"%s","chon":"xoa-het","tu_tin":"cao","ly_do":"z"},{"id":"20990101-000000-la-abcdef","chon":"hoan","tu_tin":"cao","ly_do":"la"}]}' "$I1" "$I2" "$I3" > "$F/out.json"
tt 2026-12-05T21:05:00+07:00 > "$T/e"; rc=$?
[ $rc -eq 0 ] && [ "$(calls)" = 2 ] && lastcall | grep -q "^duyet-phieu " && ok "E-goi-duyet-phieu-1-lan" || bad "E rc=$rc calls=$(calls) $(lastcall) $(tail -2 "$T/tt.err")"
PR="$F/prompt-2.txt"
[ -f "$PR" ] && [ "$(grep -o '<du_lieu' "$PR" | wc -l | tr -d ' ')" -ge 3 ] && grep -q "$I1" "$PR" && grep -q "$I2" "$PR" && grep -q "$I3" "$PR" \
  && ok "E-prompt-boc-du_lieu" || bad "E-prompt"
[ "$(npend)" = 0 ] && [ -f "$SH/$I1.json" ] && [ -f "$SH/$I2.json" ] && [ -f "$SH/$I3.json" ] && ok "E-3-phieu-sang-shadow" || bad "E-shadow pend=$(npend) $(ls "$SH" 2>/dev/null | tr '\n' ' ')"
[ ! -f "$SH/20990101-000000-la-abcdef.json" ] && ok "E-id-la-bi-bo" || bad "E-id-la"
[ "$(jf "$SH/$I1.json" '[j.shadow.chon,j.shadow.nguoi_quyet,j.shadow.hop_le,j.shadow.le_ra,j.shadow.tu_tin].join("|")')" = "giao-task|team|true|leo-thang-fable|thap" ] \
  && ok "E-R1-hop-le-tu-tin-thap-le-ra-leo-thang" || bad "E-I1 $(jf "$SH/$I1.json" 'j.shadow')"
[ "$(jf "$SH/$I2.json" 'j.shadow.hop_le===false&&j.shadow.loi.includes("nguoi-quyet-khong-du-quyen")&&j.shadow.le_ra==="loai"')" = true ] \
  && ok "E-R3b-team-khong-du-quyen" || bad "E-I2 $(jf "$SH/$I2.json" 'j.shadow')"
[ "$(jf "$SH/$I3.json" 'j.shadow.hop_le===false&&j.shadow.loi.includes("chon-sai")')" = true ] && ok "E-chon-ngoai-options" || bad "E-I3 $(jf "$SH/$I3.json" 'j.shadow')"
[ "$(jf "$SH/$I1.json" 'j.id+"|"+j.loai+"|"+j.risk+"|"+JSON.stringify(j.options)')" = "$I1|giao-task|R1|[\"giao-task\",\"hoan\",\"chuyen-anh\"]" ] && ok "E-shadow-giu-phieu-goc" || bad "E-shadow-phieu-goc"
grep -q "ABCDEFGHIJKLMNOP" "$SH/$I1.json" "$L" "$LOG" 2>/dev/null && bad "E-lo-chuoi-dang-khoa" || ok "E-an-chuoi-dang-khoa"
node -e 'const ls=require("fs").readFileSync(process.argv[1],"utf8").trim().split("\n").map(JSON.parse);
const q=ls.filter(l=>l.su_kien==="quyet");const ids=process.argv.slice(2);
const okk=ids.every(id=>q.some(l=>l.id===id&&l.shadow===true&&l.nguoi_quyet==="team"&&typeof l.chon==="string"&&!isNaN(Date.parse(l.at))));
process.exit(okk&&q.length===3?0:1)' "$L" "$I1" "$I2" "$I3" && ok "E-so-3-dong-quyet-shadow-team" || bad "E-so $(grep quyet "$L" | head -c 300)"
[ -z "$(ls "$R/.agents/decisions/done" 2>/dev/null)" ] && ok "E-khong-ghi-done(khong-thuc-thi)" || bad "E-co-done"

# F. Lô tối đa 8: 11 phiếu → 8 quyết (cũ nhất trước), 3 còn chờ
for i in $(seq 10 20); do
  printf '{"loai":"giao-task","tieu_de":"viec %s","boi_canh":"x","tham_so":{"task":"tk-%s","duong_dan":["tools/x%s.mjs"]},"mac_dinh":"hoan","chon_dsh":null,"nguoi_tao":"tick"}' $i $i $i > "$T/q$i.json"
  mkphieu "$T/q$i.json" "2026-12-06T08:00:${i}+07:00" > "$T/id$i"
done
mkout_all hoan cao
tt 2026-12-06T09:05:00+07:00 > "$T/f"
[ "$(npend)" = 3 ] && ok "F-lo-toi-da-8" || bad "F pend=$(npend)"
LEFT="$(ls "$P" | sed 's/\.json$//' | sort | tr '\n' ' ')"; WANT="$(cat "$T/id18" "$T/id19" "$T/id20" | sort | tr '\n' ' ')"
[ "$LEFT" = "$WANT" ] && ok "F-cu-nhat-truoc" || bad "F-thu-tu con=$LEFT"
[ "$(grep -oE '<du_lieu[^>]*id="[0-9]{8}-' "$F/prompt-3.txt" 2>/dev/null | wc -l | tr -d ' ')" = 8 ] && ok "F-prompt-8-phieu" || bad "F-prompt $(grep -c du_lieu "$F/prompt-3.txt" 2>/dev/null)"

# G. Trần 6 lượt/ngày (đếm team-usage.jsonl theo ngày VN) → không gọi
for i in 1 2 3 4 5 6; do echo '{"day":"2026-12-07","viec":"thu","rc":0}' >> "$R/.agents/state/team-usage.jsonl"; done
c0=$(calls); tt 2026-12-07T05:40:00+07:00 > "$T/g"
[ "$(calls)" = "$c0" ] && [ "$(jl 'j.trang_thai' < "$T/g")" = tran ] && ok "G-tran-6-khong-goi" || bad "G calls=$(calls) $(tail -1 "$T/g")"

# H. STOP / BRAIN_OFF (2 chỗ) → không gọi; gỡ trong cửa sổ thì gọi
echo '{"viec":[]}' > "$F/out.json"
mkdir -p "$R/.agents"; touch "$R/.agents/STOP"; c0=$(calls)
tt 2026-12-08T05:35:00+07:00 > "$T/h1"
[ "$(calls)" = "$c0" ] && [ "$(jl 'j.trang_thai' < "$T/h1")" = dung ] && ok "H-STOP-khong-goi" || bad "H-STOP calls=$(calls) $(tail -1 "$T/h1")"
rm -f "$R/.agents/STOP"; tt 2026-12-08T05:45:00+07:00 > "$T/h2"
[ "$(calls)" = $((c0+1)) ] && ok "H-go-STOP-trong-cua-so-thi-goi" || bad "H-go-STOP calls=$(calls)"
touch "$R/.agents/BRAIN_OFF"; c0=$(calls); tt 2026-12-09T05:35:00+07:00 > "$T/h3"; rm -f "$R/.agents/BRAIN_OFF"
touch "$R/.agents/state/BRAIN_OFF"; tt 2026-12-09T05:36:00+07:00 > "$T/h4"; rm -f "$R/.agents/state/BRAIN_OFF"
[ "$(calls)" = "$c0" ] && [ "$(jl 'j.trang_thai' < "$T/h3")" = dung ] && [ "$(jl 'j.trang_thai' < "$T/h4")" = dung ] && ok "H-BRAIN_OFF-2-cho" || bad "H-BRAIN_OFF calls=$(calls)"

# I. team-run exit 4 (quota) → phiếu chờ, ghi qua_24h, không thử lại trong cửa sổ; cửa sổ sau gọi lại
printf '{"loai":"giao-task","tieu_de":"moi","boi_canh":"x","tham_so":{"task":"tk-moi","duong_dan":["tools/m.mjs"]},"mac_dinh":"hoan","chon_dsh":null,"nguoi_tao":"tick"}' > "$T/m.json"
IM="$(mkphieu "$T/m.json" 2026-12-10T08:00:00+07:00)"
echo 4 > "$F/rc"; c0=$(calls); tt 2026-12-10T09:05:00+07:00 > "$T/i1"
[ "$(calls)" = $((c0+1)) ] && [ "$(jl 'j.trang_thai' < "$T/i1")" = cho-quota ] && [ "$(npend)" = 4 ] && ok "I-exit4-phieu-cho" || bad "I-exit4 calls=$(calls) pend=$(npend) $(tail -1 "$T/i1")"
[ "$(jl 'Array.isArray(j.qua_24h)&&j.qua_24h.length' < "$T/i1")" = 3 ] && ok "I-dem-phieu-qua-24h" || bad "I-qua-24h $(tail -1 "$T/i1")"
tt 2026-12-10T09:15:00+07:00 > "$T/i2"; [ "$(calls)" = $((c0+1)) ] && ok "I-khong-thu-lai-trong-cua-so" || bad "I-thu-lai calls=$(calls)"
mkout_all hoan cao; tt 2026-12-10T21:05:00+07:00 > "$T/i3"
[ "$(calls)" = $((c0+2)) ] && [ "$(npend)" = 0 ] && [ -f "$SH/$IM.json" ] && ok "I-cua-so-sau-goi-lai" || bad "I-cua-so-sau calls=$(calls) pend=$(npend)"

# J. Khoá chống chạy đôi: khoá tươi → không gọi; khoá cũ >40 phút → tiếp quản
echo '{"viec":[]}' > "$F/out.json"; echo "pid=1" > "$R/.agents/state/team-tick.lock"; c0=$(calls)
tt 2026-12-11T05:40:00+07:00 > "$T/j1"
[ "$(calls)" = "$c0" ] && [ "$(jl 'j.trang_thai' < "$T/j1")" = ban ] && ok "J-khoa-tuoi-khong-goi" || bad "J-khoa-tuoi calls=$(calls) $(tail -1 "$T/j1")"
touch -t "$(date -v-50M +%Y%m%d%H%M)" "$R/.agents/state/team-tick.lock"; tt 2026-12-11T05:45:00+07:00 > "$T/j2"
[ "$(calls)" = $((c0+1)) ] && [ ! -e "$R/.agents/state/team-tick.lock" ] && ok "J-khoa-chet-tiep-quan-va-nha" || bad "J-khoa-chet calls=$(calls)"

# K. 14:00 nghiệm thu run mới xong; L. 22:30 không có ký ức chờ → bỏ qua
printf 'id,started,finished,sec,exit,result_status,qc_pass,qc_total,note\ntk-nt-1,2026-12-12T12:50:00+07:00,2026-12-12T13:00:00+07:00,600,0,done,3,3,\n' > "$R/.agents/state/run-ledger.csv"
echo '{"nghiem_thu":[{"task":"tk-nt-1","ket_luan":"dat","ly_do":"ok"}]}' > "$F/out.json"; c0=$(calls)
tt 2026-12-12T14:05:00+07:00 > "$T/k"
[ "$(calls)" = $((c0+1)) ] && lastcall | grep -q "^nghiem-thu " && grep -q "tk-nt-1" "$F/prompt-$(calls).txt" && ok "K-1400-nghiem-thu" || bad "K calls=$(calls) $(lastcall)"
[ "$(jf "$R/.agents/state/team/2026-12-12-1400.out.json" 'j.nghiem_thu[0].ket_luan')" = dat ] && ok "K-luu-ket-qua" || bad "K-luu"
c0=$(calls); tt 2026-12-12T22:35:00+07:00 > "$T/l"
[ "$(calls)" = "$c0" ] && [ "$(jl 'j.luot+"|"+j.trang_thai' < "$T/l")" = "2230|bo-qua" ] && ok "L-2230-khong-ky-uc-bo-qua" || bad "L calls=$(calls) $(tail -1 "$T/l")"
mkdir -p "$R/.agents/state/ky-uc-cho"; echo "- bai hoc" > "$R/.agents/state/ky-uc-cho/a.md"; echo '{"ky_uc":[]}' > "$F/out.json"
tt 2026-12-13T22:35:00+07:00 > "$T/l2"
[ "$(calls)" = $((c0+1)) ] && lastcall | grep -q "^duyet-ky-uc " && ok "L-2230-co-ky-uc-thi-goi" || bad "L2 calls=$(calls) $(lastcall)"
# Số lượt/ngày không vượt 6 trong toàn bộ log
node -e 'const ls=require("fs").readFileSync(process.argv[1],"utf8").trim().split("\n").map(JSON.parse);const c={};
for(const l of ls) if(l.trang_thai==="goi-ok"||l.trang_thai==="cho-quota"||l.trang_thai==="json-sai"||l.trang_thai==="loi") c[l.ngay]=(c[l.ngay]||0)+1;
process.exit(Object.values(c).every(n=>n<=6)?0:1)' "$LOG" && ok "log-<=6-luot/ngay" || bad "log-vuot-6"

# M. team-run.sh dạng lô (claude giả)
W2="$T/ws2"; mkdir -p "$W2/.agents/state" "$T/cl"
cat > "$T/cl/claude" <<'EOF'
#!/bin/bash
cat > /dev/null
n=$(( $(cat "$CF/n" 2>/dev/null || echo 0) + 1 )); echo $n > "$CF/n"
sed -n "${n}p" "$CF/answers"
EOF
chmod +x "$T/cl/claude"; echo "phieu thu" > "$T/cl/pf"
res(){ node -e 'console.log(JSON.stringify({type:"result",is_error:false,result:process.argv[1],num_turns:1,usage:{input_tokens:1,output_tokens:1}}))' "$1"; }
trr(){ rm -f "$T/cl/n" "$T/cl/o" "$W2/.agents/state/team-usage.jsonl"; printf '%s\n' "$@" > "$T/cl/answers"; CF="$T/cl" HOME="$T/cl" SOKINL_WS="$W2" CLAUDE_BIN="$T/cl/claude" bash "$TR" "$V" "$T/cl/pf" "$T/cl/o" 2>/dev/null; }
V=duyet-phieu; trr "$(res '{"phieu":[{"id":"a1","chon":"hoan","tu_tin":"cao","ly_do":"x"},{"id":"a2","chon":"dong","tu_tin":"thap"}]}')"; rc=$?
[ $rc -eq 0 ] && [ "$(jf "$T/cl/o" 'j.phieu.length')" = 2 ] && ok "M-team-run-nhan-lo-phieu" || bad "M-lo rc=$rc"
V=duyet-phieu; trr "$(res '{"phieu":[{"id":"a1","chon":"hoan","tu_tin":"rat-cao"}]}')" "$(res '{"phieu":[{"id":"a1","chon":"","tu_tin":"cao"}]}')"; rc=$?
[ $rc -eq 3 ] && ok "M-lo-sai-tu-tin/chon-rong-exit3" || bad "M-lo-sai rc=$rc"
V=duyet-phieu; trr "$(res '{"phieu":[]}')" "$(res '{"phieu":[]}')"; rc=$?
[ $rc -eq 3 ] && ok "M-lo-rong-exit3" || bad "M-lo-rong rc=$rc"
V=nghiem-thu; trr "$(res '{"nghiem_thu":[{"task":"tk-1","ket_luan":"dat","ly_do":"x"}]}')"; rc=$?
[ $rc -eq 0 ] && ok "M-nghiem-thu-nhan-mang" || bad "M-nghiem-thu rc=$rc"
V=nghiem-thu; trr "$(res '{"nghiem_thu":[{"task":"tk-1","ket_luan":"tot"}]}')" "$(res '{"nghiem_thu":[{"task":"tk-1","ket_luan":"tot"}]}')"; rc=$?
[ $rc -eq 3 ] && ok "M-nghiem-thu-ket-luan-la-exit3" || bad "M-nghiem-thu-sai rc=$rc"
V=duyet-phieu; trr "$(res '{"chon":"hoan","tu_tin":"cao"}')"; rc=$?
[ $rc -eq 0 ] && ok "M-dang-cu-chon-tu-tin-van-nhan" || bad "M-dang-cu rc=$rc"
mkdir -p "$W2/.agents"; touch "$W2/.agents/BRAIN_OFF"; V=duyet-phieu; trr "$(res '{"chon":"hoan","tu_tin":"cao"}')"; rc=$?; rm -f "$W2/.agents/BRAIN_OFF"
[ $rc -eq 6 ] && ok "M-team-run-BRAIN_OFF-.agents-exit6" || bad "M-BRAIN_OFF rc=$rc"

# N. Không đụng WS thật; test node xanh
[ "$(ws_snap)" = "$WS_BEFORE" ] && ok "khong-ghi-vao-ws-that" || bad "khong-ghi-vao-ws-that"
node --test tools/brain/team-tick.test.mjs > "$T/t1" 2>&1 && ok "node-test-team-tick" || { bad "node-test-team-tick"; tail -5 "$T/t1"; }
node --test tools/brain/team-run.test.mjs > "$T/t2" 2>&1 && ok "node-test-team-run" || { bad "node-test-team-run"; tail -5 "$T/t2"; }

[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"
exit $fail
