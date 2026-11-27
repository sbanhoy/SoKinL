#!/bin/bash
# Bộ kiểm p45-ky-uc-2711 (plan P3.3 kho nhớ chung, chạy ECC 2.2.3 từ ~/ECC, không cài -g):
#   - tools/brain/ecc.sh bọc `node ~/ECC/scripts/ecc.js`.
#   - tools/brain/import-learnings.mjs gom learnings.md + .agents/evolve/LEDGER.md + auto-memory → ecc memory (scope project),
#     khử trùng (kể cả với kho đã có), bỏ mục giống khoá, bỏ node_modules/.git/history/_archive.
# Fixture trong thư mục tạm; kho nhớ tạm qua ECC_MEMORY_PROJECT_ROOT. Không mạng, không LLM.
# Tác giả: Claude (quản lý), 27/11/2026. Worker KHÔNG được sửa file này.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"; cd "$WS" || exit 1
fail=0; ok(){ echo "PASS $1"; }; bad(){ echo "FAIL $1"; fail=1; }
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
E=tools/brain/ecc.sh; IL=tools/brain/import-learnings.mjs
for f in "$E" "$IL" tools/brain/import-learnings.test.mjs; do [ -f "$f" ] && ok "co-$f" || bad "thieu-$f"; done
[ -f "$IL" ] || { echo "KẾT LUẬN: FAIL"; exit 1; }
node --check "$IL" 2>/dev/null && ok "cu-phap" || bad "cu-phap"
bash "$E" memory --help 2>&1 | grep -q 'Memory Vault' && ok "ecc.sh-chay" || bad "ecc.sh-chay"

R="$T/ws"; M="$T/mem"; V="$T/vault"
mkdir -p "$R/a" "$R/b/content-kit" "$R/node_modules/x" "$R/history/h" "$R/.agents/evolve" "$M" "$V"
cat > "$R/a/learnings.md" <<'EOF'
# Bài học A
- Render 9:16 phải khoá fps 30 trước khi ghép nhạc nền
- Caption tiếng Việt cần font có đủ dấu, thử Be Vietnam Pro
- Nhạc nền thấp hơn giọng 15 dB thì nghe rõ
EOF
cat > "$R/b/content-kit/learnings.md" <<'EOF'
# Bài học B
- nhạc nền thấp hơn giọng   15 dB thì nghe rõ
- Khoá thử sk-abcdefghijklmnopqrstu1234 không được lưu
EOF
echo '- Bài học trong node_modules phải bị bỏ' > "$R/node_modules/x/learnings.md"
echo '- Bài học trong history phải bị bỏ' > "$R/history/h/learnings.md"
cat > "$R/.agents/evolve/LEDGER.md" <<'EOF'
# LEDGER
## 2026-11-01 cycle 1
Brief ngắn giúp DSH ít sửa tay hơn.
## 2026-11-08 cycle 2
Bộ kiểm có khoá chặn worker nới qc.
EOF
printf -- '---\nname: a\ndescription: x\n---\n\nKhông in giá trị khoá khi kiểm file bí mật.\n' > "$M/khong-in-khoa.md"
printf -- '---\nname: b\ndescription: y\n---\n\nPlan đã duyệt thì tự làm tới cùng.\n' > "$M/tu-lam.md"
echo '- [x](a.md) — mục lục' > "$M/MEMORY.md"

il(){ ECC_MEMORY_PROJECT_ROOT="$V" node "$IL" --root "$R" --memory-dir "$M" "$@" > "$T/o" 2> "$T/e"; echo $? > "$T/rc"; }
jf(){ node -e 'try{const j=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));process.stdout.write(String(j[process.argv[2]]))}catch{process.stdout.write("JSON-HONG")}' -- "$T/o" "$1"; }

# 1. --dry: đếm đúng, không ghi kho
il --dry --json
[ "$(cat "$T/rc")" = 0 ] && [ "$(jf muc)" = 9 ] && [ "$(jf trung)" = 1 ] && [ "$(jf khoa)" = 1 ] && [ "$(jf da_luu)" = 0 ] \
  && ok "dry-dem-dung" || bad "dry-dem rc=$(cat "$T/rc") muc=$(jf muc) trung=$(jf trung) khoa=$(jf khoa) da_luu=$(jf da_luu) $(head -c 160 "$T/e")"
[ -z "$(find "$V" -type f 2>/dev/null)" ] && ok "dry-khong-ghi" || bad "dry-da-ghi-kho"

# 2. Chạy thật: lưu 7
il --json
[ "$(cat "$T/rc")" = 0 ] && [ "$(jf da_luu)" = 7 ] && ok "luu-7" || bad "luu rc=$(cat "$T/rc") da_luu=$(jf da_luu) $(head -c 200 "$T/e")"
ECC_MEMORY_PROJECT_ROOT="$V" bash "$E" memory doctor > "$T/d" 2>&1 && ok "doctor-xanh" || bad "doctor $(tail -2 "$T/d" | tr '\n' '|')"
ECC_MEMORY_PROJECT_ROOT="$V" bash "$E" memory search "Vietnam" --json > "$T/s" 2>&1
grep -q 'Vietnam' "$T/s" && ok "search-thay" || bad "search-khong-thay"
grep -rq 'sk-abcdefghij' "$V" && bad "lot-khoa-vao-kho" || ok "khong-lot-khoa"
grep -rqi 'node_modules phải bị bỏ\|history phải bị bỏ' "$V" && bad "lot-thu-muc-cam" || ok "bo-thu-muc-cam"
grep -rq 'mục lục' "$V" && bad "lot-MEMORY.md" || ok "bo-MEMORY.md"

# 3. Chạy lại: không lưu trùng
il --json
[ "$(cat "$T/rc")" = 0 ] && [ "$(jf da_luu)" = 0 ] && ok "chay-lai-khong-trung" || bad "chay-lai da_luu=$(jf da_luu)"

node --test tools/brain/import-learnings.test.mjs > "$T/t" 2>&1 && ok "test-worker" || bad "test-worker $(tail -3 "$T/t" | tr '\n' '|')"
[ "$fail" = 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"
exit "$fail"
