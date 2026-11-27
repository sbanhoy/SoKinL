#!/bin/bash
# Bộ kiểm p39-truc-ca-shadow-2711: tools/brain/truc-ca.mjs sinh task `truc-ca-<ngày-giờ>` cho DSH trực ca chạy SHADOW.
#   - tao --shadow: task R1, muc_tieu_cha=M-NEN, write_scope chỉ vào thư mục shadow của chính ca, qc= bộ kiểm đầu ra.
#   - Trần 6 ca/ngày (sổ .agents/state/truc-ca.jsonl), trùng id từ chối, STOP/BRAIN_OFF không làm gì,
#     thiếu --shadow từ chối (chưa bật L1). Có kế hoạch ngày thì trỏ vào nó.
# Tác giả: Claude (quản lý), 27/11/2026. Worker KHÔNG được sửa file này.
# Chạy trong repo tạm (--root). Không gọi DSH, không mạng, không LLM, không đụng .agents/ thật.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"; cd "$WS" || exit 1
fail=0; ok(){ echo "PASS $1"; }; bad(){ echo "FAIL $1"; fail=1; }
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
TC=tools/brain/truc-ca.mjs
export TZ=Asia/Ho_Chi_Minh

[ -f "$TC" ] && ok "co-truc-ca.mjs" || { bad "thieu-$TC"; echo "KẾT LUẬN: FAIL"; exit 1; }
[ -f tools/brain/truc-ca.test.mjs ] && ok "co-test" || bad "thieu-truc-ca.test.mjs"
node --check "$TC" 2>/dev/null && ok "cu-phap" || bad "cu-phap"

R="$T/ws"; mkdir -p "$R/.agents/tasks" "$R/.agents/state" "$R/map/kenh"; cp map/kenh/lo-trinh.md "$R/map/kenh/"
tc(){ node "$TC" "$@" --root "$R" > "$T/o" 2> "$T/e"; echo $? > "$T/rc"; }
rc(){ cat "$T/rc"; }
jf(){ node -e 'try{const j=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));const v=j[process.argv[2]];process.stdout.write(v===undefined?"":String(v))}catch{process.stdout.write("JSON-HONG")}' -- "$T/o" "$1"; }
ntask(){ ls "$R/.agents/tasks" | grep -c '^truc-ca-' ; }

# 1. Ca đầu: đúng id, đúng file
tc tao --shadow --now 2026-11-27T10:00:00+07:00
ID=truc-ca-20261127-1000; F="$R/.agents/tasks/$ID.md"
[ "$(rc)" = 0 ] && [ "$(jf ok)" = true ] && [ "$(jf id)" = "$ID" ] && [ "$(jf task)" = ".agents/tasks/$ID.md" ] && [ "$(jf shadow)" = true ] && [ -f "$F" ] \
  && ok "tao-ca-dau" || bad "tao-ca-dau rc=$(rc) out=$(head -c 200 "$T/o")"

# 2. Meta đúng từng dòng
for l in "risk=R1" "approved_by=tick" "muc_tieu_cha=M-NEN" \
  "write_scope=.agents/night-queue-shadow/$ID/**" "write_scope=.agents/decisions/shadow-truc-ca/$ID/**" "write_scope=.agents/runs/$ID/**" \
  "qc=node tools/night/checks/check-truc-ca-output.mjs --queue .agents/night-queue-shadow/$ID --phieu .agents/decisions/shadow-truc-ca/$ID"; do
  grep -qxF "$l" "$F" 2>/dev/null && ok "meta: $l" || bad "meta-thieu: $l"
done
n_ws=$(sed -n '/<!-- meta/,/-->/p' "$F" 2>/dev/null | grep -c '^write_scope=')
[ "$n_ws" = 3 ] && ok "dung-3-write_scope" || bad "write_scope=$n_ws (phai 3)"
tm=$(sed -n '/<!-- meta/,/-->/p' "$F" 2>/dev/null | sed -n 's/^timeout_min=//p' | head -1)
[ -n "$tm" ] && [ "$tm" -ge 5 ] 2>/dev/null && [ "$tm" -le 30 ] && ok "timeout_min-5..30" || bad "timeout_min=$tm"
node tools/night/checks/check-parent-goal.mjs --since 2000-01-01 --dir "$R/.agents/tasks" --lo-trinh "$R/map/kenh/lo-trinh.md" >/dev/null 2>&1 \
  && ok "qua-check-parent-goal" || bad "qua-check-parent-goal"

# 3. Thân task: trỏ thẻ vai, NOW.md, tên người tạo phiếu, chưa có kế hoạch ngày
for s in ".agents/roles/truc-ca/CARD.md" "NOW.md" "dsh-truc-ca" "không có kế hoạch ngày" ".agents/night-queue-shadow/$ID/" ".agents/decisions/shadow-truc-ca/$ID/"; do
  grep -qF "$s" "$F" 2>/dev/null && ok "than-co: $s" || bad "than-thieu: $s"
done

# 4. Có kế hoạch ngày thì trỏ vào nó
mkdir -p "$R/.agents/state/team"; echo '{"ngay":"2026-11-27"}' > "$R/.agents/state/team/ke-hoach-2026-11-27.json"
tc tao --shadow --now 2026-11-27T10:05:00+07:00
F2="$R/.agents/tasks/truc-ca-20261127-1005.md"
[ "$(rc)" = 0 ] && grep -qF ".agents/state/team/ke-hoach-2026-11-27.json" "$F2" 2>/dev/null && ! grep -qF "không có kế hoạch ngày" "$F2" \
  && ok "tro-ke-hoach-ngay" || bad "tro-ke-hoach-ngay rc=$(rc)"

# 5. Sổ ca
L="$R/.agents/state/truc-ca.jsonl"
if [ "$(wc -l < "$L" 2>/dev/null | tr -d ' ')" = 2 ] && node -e '
  const ls=require("fs").readFileSync(process.argv[1],"utf8").trim().split("\n").map(JSON.parse);
  if(!ls.every(x=>x.ngay==="2026-11-27"&&/^truc-ca-20261127-10(00|05)$/.test(x.id)&&x.shadow===true&&typeof x.at==="string"))process.exit(1)' -- "$L" 2>/dev/null; then
  ok "so-ca-2-dong"; else bad "so-ca-2-dong"; fi

# 6. Trần 6/ngày; sang ngày mới thì lại được
for m in 10 15 20 25; do tc tao --shadow --now "2026-11-27T10:${m}:00+07:00"; [ "$(rc)" = 0 ] || bad "ca-$m rc=$(rc)"; done
tc tao --shadow --now 2026-11-27T10:35:00+07:00
[ "$(rc)" = 3 ] && [ "$(jf ok)" = false ] && [ "$(jf ly_do)" = "tran-ngay" ] && [ ! -f "$R/.agents/tasks/truc-ca-20261127-1035.md" ] \
  && ok "tran-6-ngay" || bad "tran-6-ngay rc=$(rc) out=$(head -c 160 "$T/o")"
tc tao --shadow --now 2026-11-28T09:00:00+07:00
[ "$(rc)" = 0 ] && [ -f "$R/.agents/tasks/truc-ca-20261128-0900.md" ] && ok "ngay-moi-mo-tran" || bad "ngay-moi-mo-tran rc=$(rc)"

# 7. Trùng id: từ chối, không ghi sổ
before=$(wc -l < "$L"); tc tao --shadow --now 2026-11-28T09:00:30+07:00
[ "$(rc)" = 1 ] && [ "$(jf ly_do)" = "trung-id" ] && [ "$(wc -l < "$L")" = "$before" ] && ok "trung-id" || bad "trung-id rc=$(rc)"

# 8. Thiếu --shadow: chưa bật L1
n0=$(ntask); tc tao --now 2026-11-28T11:00:00+07:00
[ "$(rc)" = 2 ] && [ "$(jf ly_do)" = "chua-bat-L1" ] && [ "$(ntask)" = "$n0" ] && ok "chua-bat-L1" || bad "chua-bat-L1 rc=$(rc)"

# 9. STOP / BRAIN_OFF: không làm gì, exit 0
for k in STOP BRAIN_OFF; do
  : > "$R/.agents/$k"; n0=$(ntask); before=$(wc -l < "$L")
  tc tao --shadow --now 2026-11-28T12:00:00+07:00
  [ "$(rc)" = 0 ] && [ "$(jf ok)" = false ] && [ "$(jf ly_do)" = "$k" ] && [ "$(ntask)" = "$n0" ] && [ "$(wc -l < "$L")" = "$before" ] \
    && ok "tat-$k" || bad "tat-$k rc=$(rc) out=$(head -c 120 "$T/o")"
  rm -f "$R/.agents/$k"
done

# 10. qc= của ca chạy được với thư mục rỗng (ca không đề xuất gì vẫn hợp lệ)
node tools/night/checks/check-truc-ca-output.mjs --root "$R" --queue ".agents/night-queue-shadow/$ID" --phieu ".agents/decisions/shadow-truc-ca/$ID" >/dev/null 2>&1 \
  && ok "qc-ca-rong-xanh" || bad "qc-ca-rong-xanh"

[ "$fail" = 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"
exit "$fail"
