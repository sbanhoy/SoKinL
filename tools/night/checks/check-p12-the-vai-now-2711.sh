#!/bin/bash
# Bộ kiểm p12-the-vai-now-2711 (P1.2 plan sokinl-tu-chay): 5 thẻ vai, card-size.mjs,
# sections.mjs dùng chung với brief.mjs, now.mjs sinh NOW.md ≤ 40 dòng.
# Tác giả: Claude (quản lý), 26/11/2026. Worker KHÔNG được sửa file này.
# Dữ liệu giả trong mktemp. now.mjs chạy --no-net (trừ 1 lần đo thời gian). Không gọi LLM, không đọc file khoá.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"; cd "$WS" || exit 1
fail=0; ok(){ echo "PASS $1"; }; bad(){ echo "FAIL $1"; fail=1; }
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
ROLES=(truc-ca tho chi-huy team-nen fable)
NOWJS=tools/brain/now.mjs; SEC=tools/brain/sections.mjs; CS=tools/brain/card-size.mjs

# 0. Đủ file
for f in "$NOWJS" "$SEC" "$CS" tools/brain/now.test.mjs; do
  [ -f "$f" ] && ok "co-$f" || bad "thieu-$f"
done
for r in "${ROLES[@]}"; do
  [ -f ".agents/roles/$r/CARD.md" ] && ok "co-the-$r" || bad "thieu-the-$r"
done
[ -f "$NOWJS" ] && [ -f "$SEC" ] && [ -f "$CS" ] || { echo "KẾT LUẬN: FAIL"; exit 1; }

# 1. Thẻ vai: kích thước, khung mục, nội dung bắt buộc, không nhắc thứ cấm, không có chuỗi giống khoá
need(){ local r="$1" c s; shift; c=".agents/roles/$r/CARD.md"; [ -f "$c" ] || return 0
  for s in "$@"; do grep -qF -- "$s" "$c" && ok "the-$r[$s]" || bad "the-$r-thieu[$s]"; done; }
for r in "${ROLES[@]}"; do
  c=".agents/roles/$r/CARD.md"; [ -f "$c" ] || continue
  b=$(wc -c < "$c" | tr -d ' ')
  [ "$b" -ge 800 ] && [ "$b" -le 8000 ] && ok "the-$r-${b}B" || bad "the-$r-kich-thuoc-${b}B(800..8000)"
  head -1 "$c" | grep -qx "# Thẻ vai: $r" && ok "the-$r-dong1" || bad "the-$r-dong1(phải là '# Thẻ vai: $r')"
  for h in "## Vai" "## Được làm" "## Cấm" "## Đầu vào" "## Đầu ra" "## Khi kẹt"; do
    grep -qx "$h" "$c" && ok "the-$r[$h]" || bad "the-$r-thieu-muc[$h]"
  done
  need "$r" "NOW.md" "R3"
  grep -qiE 'ds-gu-anh-long|LENH-ANH-LONG-2026-11-13' "$c" && bad "the-$r-nhac-thu-cam" || ok "the-$r-khong-nhac-thu-cam"
  grep -qE 'sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|xox[bp]-[A-Za-z0-9-]{10,}|AIza[0-9A-Za-z_-]{30,}|[Bb]earer [A-Za-z0-9._-]{24,}' "$c" \
    && bad "the-$r-nghi-khoa" || ok "the-$r-khong-khoa"
done
need truc-ca "muc_tieu_cha" ".agents/night-queue/" ".agents/decisions/pending/" "6 lần/ngày" "R0" "R1" "mac_dinh"
need tho "write_scope" "RESULT.json" "Lệch spec" "qc=" ".agents/WORKER.md"
need chi-huy "run-task.sh" "verify-task.sh" "baton.json" "BATON_AS" "scope-claim"
need team-nen "chon" "tu_tin" "--max-turns 15" "team-usage.jsonl" "05:30" "leo thang"
need fable "duyet-dang" "ke-hoach-tuan" "leo-thang" "kiem-toan-thang" "max_tokens" "fable-spend.jsonl" "refusal"

# 2. card-size.mjs: đếm BYTE (không phải ký tự), biên ≤, thiếu thẻ, tham số sai
F="$T/roles"; mkdir -p "$F/a" "$F/b" "$F/c"
printf 'x%.0s' $(seq 1 100) > "$F/a/CARD.md"
head -c 8001 /dev/zero | tr '\0' 'y' > "$F/b/CARD.md"
node -e 'process.stdout.write("ệ".repeat(3000))' > "$F/c/CARD.md"   # 3000 ký tự = 9000 byte
node "$CS" --dir "$F" --max-bytes 8000 --require a,b,c > "$T/cs1" 2>&1; rc=$?
[ $rc -eq 1 ] && grep -qE '^PASS a( |$)' "$T/cs1" && grep -qE '^FAIL b( |$)' "$T/cs1" && grep -qE '^FAIL c( |$)' "$T/cs1" \
  && ok "card-size-bat-qua-tran-theo-byte" || { bad "card-size-bat-qua-tran rc=$rc"; head -5 "$T/cs1"; }
head -c 8000 /dev/zero | tr '\0' 'y' > "$F/b/CARD.md"; rm -rf "$F/c"
node "$CS" --dir "$F" --max-bytes 8000 --require a,b > "$T/cs2" 2>&1; rc=$?
[ $rc -eq 0 ] && grep -q 'KẾT LUẬN: PASS' "$T/cs2" && ok "card-size-bien-8000-qua" || { bad "card-size-bien rc=$rc"; head -5 "$T/cs2"; }
node "$CS" --dir "$F" --max-bytes 8000 --require a,b,khong-co > "$T/cs3" 2>&1; rc=$?
[ $rc -eq 1 ] && grep -qE '^FAIL khong-co( |$)' "$T/cs3" && ok "card-size-thieu-the" || bad "card-size-thieu-the rc=$rc"
node "$CS" --dir "$F" --max-bytes abc > /dev/null 2>&1; rc=$?
[ $rc -eq 2 ] && ok "card-size-tham-so-sai-exit2" || bad "card-size-tham-so-sai rc=$rc"
node "$CS" --max-bytes 8000 > "$T/cs4" 2>&1; rc=$?
[ $rc -eq 0 ] && [ "$(grep -c '^PASS ' "$T/cs4")" -ge 5 ] && ok "card-size-that-5-the" || { bad "card-size-that rc=$rc"; head -8 "$T/cs4"; }

# 3. Dựng workspace giả
FX="$T/ws"
mkdir -p "$FX/.agents/state" "$FX/.agents/runs/fx-fail-2" "$FX/.agents/night-queue/.blocked" "$FX/.agents/proposals" "$FX/map/kenh"
cat > "$T/mkfx.mjs" <<'EOF'
import fs from "node:fs"; import path from "node:path";
const root = process.argv[2], bulk = Number(process.argv[3] || 0);
const pad = (n) => String(n).padStart(2, "0");
const ts = (ago) => { const d = new Date(Date.now() - ago);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
const H = 3600e3;
const rows = ["id,started,finished,sec,exit,result,qcPass,qcTotal,note",
  `fx-done-1,${ts(2 * H)},${ts(1 * H)},300,0,done,3,3,ok`,
  `fx-fail-2,${ts(3 * H)},${ts(2 * H)},100,1,failed,1,3,x`,
  `fx-run-3,${ts(0.5 * H)},,,,,,,`,
  `fx-old-9,${ts(72 * H)},${ts(71 * H)},10,0,done,1,1,old`];
for (let i = 0; i < bulk; i++) rows.push(`fx-bulk-${i},${ts(H + i * 1000)},${ts(H)},5,0,done,1,1,bulk`);
fs.writeFileSync(path.join(root, ".agents/state/run-ledger.csv"), rows.join("\n") + "\n");
EOF
node "$T/mkfx.mjs" "$FX" 0
echo '{"failed":2,"total":3}' > "$FX/.agents/runs/fx-fail-2/QC.json"
touch "$FX/.agents/night-queue/.blocked/fx-blk.md" "$FX/.agents/proposals/fx-prop.md" \
      "$FX/.agents/night-queue/q1.md" "$FX/.agents/night-queue/q2.md"
cp map/kenh/lo-trinh.md "$FX/map/kenh/lo-trinh.md"

# 4. sections.mjs: export đủ hàm, nhận {root, now}, giữ đúng định dạng của brief.mjs
cat > "$T/sec.mjs" <<EOF
import * as S from "$WS/$SEC";
const names = ["sectionLedger","sectionQcRed","sectionHealth","sectionDisk","sectionLaunchAgents","sectionCi","sectionApproval"];
const miss = names.filter((n) => typeof S[n] !== "function");
if (miss.length) { console.log("thiếu export: " + miss.join(",")); process.exit(1); }
const root = "$FX", now = new Date();
const L = S.sectionLedger({ root, now }).join("\n");
const Q = S.sectionQcRed({ root, now }).join("\n");
const A = S.sectionApproval({ root, now }).join("\n");
const H = (await S.sectionHealth({ root, now, net: false })).join("\n");
const D = S.sectionDisk({ root, now });
const ok = L.startsWith("## 1. Việc chạy trong 24h") && /3 run/.test(L) && /done 1/.test(L) && /failed 1/.test(L)
  && /đang chạy 1/.test(L) && L.includes("fx-done-1") && L.includes("fx-fail-2") && L.includes("fx-run-3")
  && !L.includes("fx-old-9") && Q.includes("fx-fail-2 2/3 FAIL") && A.includes("fx-blk.md") && A.includes("fx-prop.md")
  && Array.isArray(D) && D[0].startsWith("## 4. Đĩa") && !/KHÔNG ĐỌC ĐƯỢC/.test(H);
if (!ok) console.log([L, Q, A, H].join("\n---\n"));
process.exit(ok ? 0 : 1);
EOF
node "$T/sec.mjs" > "$T/s1" 2>&1 && ok "sections-hanh-vi" || { bad "sections-hanh-vi"; head -20 "$T/s1"; }

# 5. now.mjs trên workspace giả
node "$NOWJS" --root "$FX" --out "$T/NOW.md" --no-net > "$T/n1" 2>&1; rc=$?
n=$(wc -l < "$T/NOW.md" 2>/dev/null | tr -d ' ')
[ $rc -eq 0 ] && [ -n "$n" ] && [ "$n" -le 40 ] && ok "now-fixture-${n}-dong" || { bad "now-fixture rc=$rc dong=${n:-?}"; head -5 "$T/n1"; }
head -1 "$T/NOW.md" 2>/dev/null | grep -qE '^# NOW [0-9]{4}-[0-9]{2}-[0-9]{2} [0-9]{2}:[0-9]{2}$' && ok "now-dong1" || bad "now-dong1"
grep -qx 'STOP: không' "$T/NOW.md" 2>/dev/null && ok "now-stop-khong" || bad "now-stop-khong"
grep -qx 'Gậy: trống' "$T/NOW.md" 2>/dev/null && ok "now-gay-trong" || bad "now-gay-trong"
grep -qx 'Hàng đợi: 2 task chờ' "$T/NOW.md" 2>/dev/null && ok "now-hang-doi" || bad "now-hang-doi"
grep -qE '^Mốc: .*M1208-TAP1.*M2412-NIGHT10.*M-NEN' "$T/NOW.md" 2>/dev/null && ok "now-moc" || bad "now-moc"
for s in fx-done-1 fx-fail-2 fx-run-3 "fx-fail-2 2/3 FAIL" fx-blk.md fx-prop.md; do
  grep -qF -- "$s" "$T/NOW.md" 2>/dev/null && ok "now-co[$s]" || bad "now-thieu[$s]"
done
grep -q 'fx-old-9' "$T/NOW.md" 2>/dev/null && bad "now-co-run-cu-72h" || ok "now-bo-run-cu-72h"

# 6. STOP bật, gậy còn hạn / hết hạn / hỏng
touch "$FX/.agents/STOP"
node -e 'require("fs").writeFileSync(process.argv[1], JSON.stringify({holder:"chi-huy",until:new Date(Date.now()+20*60e3).toISOString()}))' "$FX/.agents/state/baton.json"
node "$NOWJS" --root "$FX" --out "$T/NOW2.md" --no-net > /dev/null 2>&1
grep -qx 'STOP: có' "$T/NOW2.md" 2>/dev/null && ok "now-stop-co" || bad "now-stop-co"
grep -qE '^Gậy: chi-huy tới [0-9]{2}:[0-9]{2}$' "$T/NOW2.md" 2>/dev/null && ok "now-gay-con-han" || bad "now-gay-con-han"
node -e 'require("fs").writeFileSync(process.argv[1], JSON.stringify({holder:"chi-huy",until:new Date(Date.now()-60e3).toISOString()}))' "$FX/.agents/state/baton.json"
node "$NOWJS" --root "$FX" --out "$T/NOW3.md" --no-net > /dev/null 2>&1
grep -qx 'Gậy: trống' "$T/NOW3.md" 2>/dev/null && ok "now-gay-het-han-la-trong" || bad "now-gay-het-han"
echo '{hong' > "$FX/.agents/state/baton.json"
node "$NOWJS" --root "$FX" --out "$T/NOW4.md" --no-net > /dev/null 2>&1; rc=$?
[ $rc -eq 0 ] && grep -qx 'Gậy: lỗi đọc baton.json' "$T/NOW4.md" 2>/dev/null && ok "now-gay-hong-khong-chet" || bad "now-gay-hong rc=$rc"
rm -f "$FX/.agents/STOP" "$FX/.agents/state/baton.json"

# 7. Không có --out → ghi <root>/NOW.md
node "$NOWJS" --root "$FX" --no-net > /dev/null 2>&1; rc=$?
[ $rc -eq 0 ] && [ -f "$FX/NOW.md" ] && ok "now-mac-dinh-root-NOW.md" || bad "now-mac-dinh rc=$rc"

# 8. Dữ liệu lớn vẫn ≤ 40 dòng
node "$T/mkfx.mjs" "$FX" 200
for i in $(seq 1 50); do touch "$FX/.agents/night-queue/.blocked/b$i.md" "$FX/.agents/proposals/p$i.md" "$FX/.agents/night-queue/t$i.md"; done
for i in $(seq 1 30); do mkdir -p "$FX/.agents/runs/r$i"; echo '{"failed":1,"total":2}' > "$FX/.agents/runs/r$i/QC.json"; done
node "$NOWJS" --root "$FX" --out "$T/NOW5.md" --no-net > /dev/null 2>&1; rc=$?
n=$(wc -l < "$T/NOW5.md" 2>/dev/null | tr -d ' ')
[ $rc -eq 0 ] && [ -n "$n" ] && [ "$n" -le 40 ] && ok "now-du-lieu-lon-${n}-dong" || bad "now-du-lieu-lon rc=$rc dong=${n:-?}"

# 9. Workspace rỗng: không chết
mkdir -p "$T/empty"
node "$NOWJS" --root "$T/empty" --out "$T/NOW6.md" --no-net > /dev/null 2>&1; rc=$?
[ $rc -eq 0 ] && grep -qx 'STOP: không' "$T/NOW6.md" && grep -qx 'Gậy: trống' "$T/NOW6.md" \
  && grep -qx 'Mốc: (không đọc được map/kenh/lo-trinh.md)' "$T/NOW6.md" && ok "now-ws-rong" || bad "now-ws-rong rc=$rc"

# 10. Workspace thật (chỉ đọc, ghi ra thư mục tạm); có gọi studio thì vẫn phải xong < 20 giây
node "$NOWJS" --no-net --out "$T/NOW-real.md" > /dev/null 2>&1; rc=$?
n=$(wc -l < "$T/NOW-real.md" 2>/dev/null | tr -d ' ')
[ $rc -eq 0 ] && [ -n "$n" ] && [ "$n" -le 40 ] && grep -q '^Mốc: .*M1208-TAP1' "$T/NOW-real.md" && ok "now-ws-that-${n}-dong" || bad "now-ws-that rc=$rc"
s0=$SECONDS
perl -e 'alarm shift; exec @ARGV' 20 node "$NOWJS" --root "$FX" --out "$T/NOW7.md" > /dev/null 2>&1; rc=$?
[ $rc -eq 0 ] && [ $((SECONDS - s0)) -le 20 ] && ok "now-co-mang-xong-$((SECONDS - s0))s" || bad "now-co-mang rc=$rc"

# 11. brief.mjs vẫn chạy, và dùng chung sections.mjs (không còn bản sao hàm section)
node tools/night/brief.mjs --out "$T/brief.md" > "$T/b1" 2>&1; rc=$?
[ $rc -eq 0 ] && grep -q '^## 1. Việc chạy trong 24h' "$T/brief.md" && grep -q '^## 7. Chờ anh duyệt' "$T/brief.md" \
  && ok "brief-van-chay" || { bad "brief-van-chay rc=$rc"; head -5 "$T/b1"; }
grep -q 'brain/sections.mjs' tools/night/brief.mjs && ok "brief-import-sections" || bad "brief-khong-import-sections"
grep -qE '^(async )?function section' tools/night/brief.mjs && bad "brief-con-ban-sao-section" || ok "brief-khong-con-ban-sao"

# 12. NOW.md sinh ra không vào git; bản đồ có ghi
git check-ignore -q NOW.md && ok "NOW.md-gitignore" || bad "NOW.md-chua-gitignore"
M=map/quy-trinh/giao-viec-dsh.md
grep -q 'NOW.md' "$M" && grep -q 'CARD.md' "$M" && grep -q 'card-size.mjs' "$M" && ok "map-note" || bad "map-note-thieu"

# 13. Test của worker
node --test tools/brain/now.test.mjs > "$T/t1" 2>&1 && ok "node-test" || { bad "node-test"; tail -5 "$T/t1"; }

[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"
exit $fail
