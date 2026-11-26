#!/bin/bash
# Bộ kiểm p26-tick-shadow-2711 (P2.6 plan sokinl-tu-chay): tick chế độ shadow — chỉ đọc trạng thái,
# sinh NOW.md (qua now.mjs) và ghi đúng 1 dòng JSON vào .agents/state/tick-shadow.jsonl; KHÔNG làm gì khác.
# Tác giả: Claude (quản lý), 26/11/2026. Worker KHÔNG được sửa file này.
# Chạy trên root giả (mktemp, cờ --root), HOME giả có run-task.sh giả, PATH có curl/launchctl giả để bắt
# mọi lời gọi ngoài ý muốn. Không đọc khoá, không gọi mạng, không gọi LLM.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"; cd "$WS" || exit 1
fail=0; ok(){ echo "PASS $1"; }; bad(){ echo "FAIL $1"; fail=1; }
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
K="$WS/tools/brain/tick.mjs"

# 0. Đủ file + cú pháp
for f in tools/brain/tick.mjs tools/brain/tick.test.mjs tools/brain/now.mjs; do
  [ -f "$f" ] && ok "co-$f" || bad "thieu-$f"
done
[ -f "$K" ] || { echo "KẾT LUẬN: FAIL"; exit 1; }
node --check "$K" 2>/dev/null && ok "cu-phap-tick" || bad "cu-phap-tick"

ws_snap(){ ls -la "$WS/NOW.md" "$WS/.agents/state/tick-shadow.jsonl" "$WS/.agents/STOP" 2>/dev/null | md5 -q 2>/dev/null || true; }
WS_BEFORE="$(ws_snap)"

# Root giả có đủ thứ tick đọc
R="$T/root"; H="$T/home"; B="$T/bin"; M="$T/markers"
mkdir -p "$R/.agents/night-queue/.running" "$R/.agents/night-queue/.done" "$R/.agents/night-queue/.failed" \
  "$R/.agents/night-queue/.blocked" "$R/.agents/state" "$R/.agents/decisions/pending" "$R/tools" \
  "$H/claude-bridge" "$B" "$M"
cp -R "$WS/map" "$R/map" 2>/dev/null
printf '# Task: gia\n<!-- meta\nrisk=R1\nmuc_tieu_cha=M2412-NIGHT10\n-->\n' > "$R/.agents/night-queue/01-tk-gia.md"
printf 'id,started,finished,sec,exit,result_status,qc_pass,qc_total,note\ntk-cu,2026-11-26T20:00:00+07:00,2026-11-26T20:10:00+07:00,600,0,done,3,3,\n' > "$R/.agents/state/run-ledger.csv"
NOWISO="$(node -e 'console.log(new Date().toISOString())')"
printf '{"at":"%s","usd":0.5,"quy":"van_hanh","viec":"leo-thang"}\n' "$NOWISO" > "$R/.agents/state/fable-spend.jsonl"
printf '{"id":"20261201-050000-fail2-abcdef","loai":"fail2","risk":"R1"}\n' > "$R/.agents/decisions/pending/20261201-050000-fail2-abcdef.json"
# Bẫy: mọi lời gọi tới các lệnh này đều để lại dấu
for c in curl launchctl osascript; do printf '#!/bin/sh\ntouch "%s/%s"\nexit 0\n' "$M" "$c" > "$B/$c"; chmod +x "$B/$c"; done
printf '#!/bin/sh\ntouch "%s/run-task"\nexit 0\n' "$M" > "$H/claude-bridge/run-task.sh"
printf '#!/bin/sh\ntouch "%s/verify-task"\nexit 0\n' "$M" > "$H/claude-bridge/verify-task.sh"
printf '#!/bin/sh\ntouch "%s/tg"\nexit 0\n' "$M" > "$R/tools/tg.sh"
chmod +x "$H/claude-bridge/"*.sh "$R/tools/tg.sh"

# Ảnh chụp: mọi file (đường dẫn + sha1) và mọi thư mục dưới root giả và HOME giả, trừ 2 file được phép đổi
snap(){ node -e '
const fs=require("fs"),p=require("path"),c=require("crypto");const allow=new Set(process.argv.slice(2));const out=[];
const walk=d=>{for(const f of fs.readdirSync(d).sort()){const q=p.join(d,f);const s=fs.lstatSync(q);
 if(s.isDirectory()){out.push("d "+q);walk(q)}else if(!allow.has(q))out.push("f "+q+" "+c.createHash("sha1").update(fs.readFileSync(q)).digest("hex"))}};
for(const r of process.argv[1].split(":"))walk(r);process.stdout.write(out.join("\n"));' "$R:$H" "$R/NOW.md" "$R/.agents/state/tick-shadow.jsonl"; }
J="$R/.agents/state/tick-shadow.jsonl"
tick(){ HOME="$H" PATH="$B:$PATH" node "$K" "$@" --root "$R"; }
line(){ node -e 'const ls=require("fs").readFileSync(process.argv[1],"utf8").split("\n").filter(Boolean);
  const j=JSON.parse(ls[Number(process.argv[2])-1]);const v=eval(process.argv[3]);console.log(typeof v==="string"?v:JSON.stringify(v));' "$J" "$1" "$2" 2>/dev/null; }
nlines(){ [ -f "$J" ] && grep -c . "$J" || echo 0; }
nowlen(){ [ -f "$R/NOW.md" ] && wc -l < "$R/NOW.md" | tr -d ' ' || echo 999; }

# 1. Không có --shadow → từ chối, không ghi gì (chế độ thật chưa được phép tới P4)
S0="$(snap)"
tick --once > "$T/o0" 2>&1; rc=$?
[ $rc -ne 0 ] && [ "$(nlines)" = 0 ] && [ ! -f "$R/NOW.md" ] && [ "$(snap)" = "$S0" ] && ok "khong-shadow-bi-tu-choi" || bad "khong-shadow rc=$rc"

# 2. Lượt A: không STOP, không gậy, hàng đợi có 1 task → lẽ ra "chay-task", nhưng không làm gì thật
S1="$(snap)"
tick --shadow --once > "$T/oA" 2>&1; rc=$?
[ $rc -eq 0 ] && ok "A-exit0" || bad "A-exit rc=$rc $(tail -3 "$T/oA")"
n="$(nowlen)"; [ -s "$R/NOW.md" ] && [ "$n" -le 40 ] && ok "A-NOW.md-<=40-dong($n)" || bad "A-NOW.md dong=$n"
[ -n "$(find "$R/NOW.md" -mmin -15 2>/dev/null)" ] && ok "A-NOW.md-moi" || bad "A-NOW.md-cu"
[ "$(nlines)" = 1 ] && ok "A-dung-1-dong-jsonl" || bad "A-jsonl-dong=$(nlines)"
[ "$(line 1 'j.mode')" = shadow ] && [ "$(line 1 '!isNaN(Date.parse(j.at))')" = true ] && [ "$(line 1 'Array.isArray(j.hanh_dong)')" = true ] \
  && ok "A-jsonl-hop-le" || bad "A-jsonl-hop-le $(head -c 300 "$J" 2>/dev/null)"
[ "$(line 1 'j.stop')" = false ] && ok "A-stop-false" || bad "A-stop"
[ "$(line 1 'j.hanh_dong.some(h=>h.loai==="chay-task"&&String(h.task).includes("tk-gia"))')" = true ] && ok "A-le-ra-chay-task" || bad "A-chay-task $(line 1 'j.hanh_dong')"
[ "$(line 1 'j.hang_doi&&j.hang_doi.cho')" = 1 ] && ok "A-dem-hang-doi" || bad "A-hang-doi $(line 1 'j.hang_doi')"
[ "$(line 1 'j.phieu_cho')" = 1 ] && ok "A-dem-phieu-cho" || bad "A-phieu-cho $(line 1 'j.phieu_cho')"
[ "$(line 1 'typeof j.dia_gb==="number"&&j.dia_gb>0')" = true ] && ok "A-dia-gb" || bad "A-dia-gb $(line 1 'j.dia_gb')"
[ "$(line 1 'j.run_gan_nhat&&j.run_gan_nhat.id')" = tk-cu ] && ok "A-run-gan-nhat" || bad "A-run-gan-nhat $(line 1 'j.run_gan_nhat')"
[ "$(line 1 'j.ngan_sach&&Math.abs(j.ngan_sach.thang_usd-0.5)<1e-9')" = true ] && ok "A-ngan-sach-thang" || bad "A-ngan-sach $(line 1 'j.ngan_sach')"
[ "$(line 1 'j.now_md')" = ok ] && ok "A-now-md-ok" || bad "A-now-md $(line 1 'j.now_md')"
[ -f "$R/.agents/night-queue/01-tk-gia.md" ] && [ -z "$(ls -A "$R/.agents/night-queue/.running")" ] && ok "A-hang-doi-khong-chuyen" || bad "A-hang-doi-bi-chuyen"
[ -z "$(ls -A "$M")" ] && ok "A-khong-goi-run-task/tg/curl/launchctl" || bad "A-goi-ngoai-y-muon: $(ls "$M" | tr '\n' ' ')"
[ "$(snap)" = "$S1" ] && ok "A-chi-doi-NOW.md+jsonl" || { bad "A-doi-file-khac"; diff <(echo "$S1") <(snap) | head -5; }

# 3. Lượt B: có STOP → hành động "dung", không "chay-task"; NOW.md vẫn sinh lại
touch "$R/.agents/STOP"; sleep 1; touch -t 202601010000 "$R/NOW.md" 2>/dev/null
S2="$(snap)"
tick --shadow --once > "$T/oB" 2>&1; rc=$?
[ $rc -eq 0 ] && [ "$(nlines)" = 2 ] && ok "B-them-dung-1-dong" || bad "B rc=$rc dong=$(nlines)"
[ "$(line 2 'j.stop===true&&j.hanh_dong.some(h=>h.loai==="dung")&&!j.hanh_dong.some(h=>h.loai==="chay-task")')" = true ] \
  && ok "B-STOP-chi-dung" || bad "B-STOP $(line 2 'j.hanh_dong')"
[ -n "$(find "$R/NOW.md" -mmin -15 2>/dev/null)" ] && [ "$(nowlen)" -le 40 ] && ok "B-NOW.md-sinh-lai" || bad "B-NOW.md"
[ -z "$(ls -A "$M")" ] && [ "$(snap)" = "$S2" ] && ok "B-khong-lam-gi-khac" || bad "B-lam-them"
rm -f "$R/.agents/STOP"

# 4. Lượt C: gậy ở tay chỉ huy (còn hạn) → không "chay-task"
node -e 'console.log(JSON.stringify({holder:"chi-huy",until:new Date(Date.now()+20*60e3).toISOString()}))' > "$R/.agents/state/baton.json"
S3="$(snap)"
tick --shadow --once > "$T/oC" 2>&1; rc=$?
[ $rc -eq 0 ] && [ "$(line 3 '!j.hanh_dong.some(h=>h.loai==="chay-task")&&j.baton&&j.baton.holder==="chi-huy"')" = true ] \
  && ok "C-gay-chi-huy-khong-giao-viec" || bad "C rc=$rc $(line 3 'j.hanh_dong') baton=$(line 3 'j.baton')"
[ -z "$(ls -A "$M")" ] && [ "$(snap)" = "$S3" ] && ok "C-khong-lam-gi-khac" || bad "C-lam-them"

# 5. Lượt D: gậy hết hạn → lại "chay-task"
node -e 'console.log(JSON.stringify({holder:"chi-huy",until:new Date(Date.now()-60e3).toISOString()}))' > "$R/.agents/state/baton.json"
tick --shadow --once > "$T/oD" 2>&1; rc=$?
[ $rc -eq 0 ] && [ "$(line 4 'j.hanh_dong.some(h=>h.loai==="chay-task")')" = true ] && ok "D-gay-het-han-thi-le-ra-chay" || bad "D rc=$rc $(line 4 'j.hanh_dong')"

# 6. Không đụng WS thật
[ "$(ws_snap)" = "$WS_BEFORE" ] && ok "khong-ghi-vao-ws-that" || bad "khong-ghi-vao-ws-that"

# 7. Test của worker chạy xanh
node --test tools/brain/tick.test.mjs > "$T/t" 2>&1 && ok "node-test" || { bad "node-test"; tail -5 "$T/t"; }

[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"
exit $fail
