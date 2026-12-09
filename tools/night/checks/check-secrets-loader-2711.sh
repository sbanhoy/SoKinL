#!/bin/bash
# Bộ kiểm secrets-loader-2711 (P0.1 plan sokinl-tu-chay): loader khoá một cửa, không bao giờ in giá trị.
# Tác giả: Claude (quản lý), 26/11/2026. Worker KHÔNG được sửa file này.
# Chỉ dùng khoá GIẢ trong thư mục tạm. Không đọc file khoá thật.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"; cd "$WS" || exit 1
fail=0; ok(){ echo "PASS $1"; }; bad(){ echo "FAIL $1"; fail=1; }
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
MARK="ZZTESTFAKEVALUE"
FK="sk-ant-api03-${MARK}$(printf 'q%.0s' $(seq 1 60))"
FK2="7000000000:${MARK}tg"
FK3="${MARK}old"
JS=tools/lib/secrets.mjs; SH=tools/lib/secrets.sh
noleak(){ grep -q "$MARK" "$2" && bad "IN-GIA-TRI($1)" || ok "khong-in($1)"; }

# 0. Đủ file
for f in "$JS" "$SH" tools/lib/secrets.test.mjs .agents/secrets.env.example; do
  [ -f "$f" ] && ok "co-$f" || bad "thieu-$f"
done
[ -f "$JS" ] && [ -f "$SH" ] || { echo "KẾT LUẬN: FAIL"; exit 1; }

# 1. Khoá trơn + BOM + CRLF → hiểu là ANTHROPIC_API_KEY
printf '\357\273\277%s\r\n' "$FK" > "$T/a.env"
node "$JS" --check-names --file "$T/a.env" > "$T/o1" 2>&1; rc=$?
[ $rc -eq 0 ] && grep -q ANTHROPIC_API_KEY "$T/o1" && ok "khoa-tron-bom-crlf" || bad "khoa-tron-bom-crlf rc=$rc"
noleak check-names-a "$T/o1"

# 2. KEY=value: comment, dòng trống, export, ngoặc kép, CRLF
printf '# ghi chu\r\n\r\nexport ANTHROPIC_API_KEY="%s"\r\nTELEGRAM_BOT_TOKEN=%s\r\n' "$FK" "$FK2" > "$T/b.env"
node "$JS" --check-names --file "$T/b.env" > "$T/o2" 2>&1; rc=$?
[ $rc -eq 0 ] && grep -q ANTHROPIC_API_KEY "$T/o2" && grep -q TELEGRAM_BOT_TOKEN "$T/o2" \
  && ok "key-value" || bad "key-value rc=$rc"
noleak check-names-b "$T/o2"

# 3. --require: thiếu tên bắt buộc → exit ≠ 0, nêu tên thiếu
node "$JS" --check-names --file "$T/a.env" --require ANTHROPIC_API_KEY,TELEGRAM_BOT_TOKEN > "$T/o3" 2>&1; rc=$?
[ $rc -ne 0 ] && grep -q TELEGRAM_BOT_TOKEN "$T/o3" && ok "require-thieu-exit$rc" || bad "require-thieu rc=$rc"
noleak require "$T/o3"

# 4. API JS trả đúng giá trị, object đóng băng
cat > "$T/api.mjs" <<EOF
import { loadSecrets, getSecret } from '$WS/$JS';
const a = loadSecrets({ file: '$T/a.env' });
const b = loadSecrets({ file: '$T/b.env' });
const ok = a.ANTHROPIC_API_KEY === '$FK' && b.ANTHROPIC_API_KEY === '$FK'
  && b.TELEGRAM_BOT_TOKEN === '$FK2' && Object.isFrozen(b)
  && getSecret('TELEGRAM_BOT_TOKEN', { file: '$T/b.env' }) === '$FK2'
  && getSecret('KHONG_CO', { file: '$T/b.env' }) === undefined;
process.exit(ok ? 0 : 1);
EOF
node "$T/api.mjs" > "$T/o4" 2>&1 && ok "api-js" || bad "api-js"
noleak api-js "$T/o4"

# 5. Lỗi: thiếu file → exit ≠ 0, không stack trace; dòng hỏng → cảnh báo "dòng N", không in nội dung
node "$JS" --check-names --file "$T/khong-co.env" > "$T/o5" 2>&1; rc=$?
[ $rc -ne 0 ] && ! grep -qE '^[[:space:]]+at ' "$T/o5" && ok "thieu-file-exit$rc" || bad "thieu-file rc=$rc"
printf 'ANTHROPIC_API_KEY=%s\nRAC %s KHONG HOP LE\n' "$FK" "$MARK" > "$T/c.env"
node "$JS" --check-names --file "$T/c.env" > "$T/o6" 2>&1; rc=$?
[ $rc -eq 0 ] && grep -qE 'dòng 2|line 2' "$T/o6" && ok "dong-hong-bao-so-dong" || bad "dong-hong rc=$rc"
noleak dong-hong "$T/o6"

# 6. Fallback file cũ: dùng trước 24/12/2026, bỏ từ 24/12; file chính thắng
printf 'TELEGRAM_BOT_TOKEN=%s\n' "$FK3" > "$T/old.env"
cat > "$T/fb.mjs" <<EOF
import { loadSecrets } from '$WS/$JS';
const before = loadSecrets({ file: '$T/a.env', legacyFiles: ['$T/old.env'], now: new Date('2026-12-01T00:00:00+07:00') });
const after  = loadSecrets({ file: '$T/a.env', legacyFiles: ['$T/old.env'], now: new Date('2026-12-24T00:00:00+07:00') });
const main   = loadSecrets({ file: '$T/b.env', legacyFiles: ['$T/old.env'], now: new Date('2026-12-01T00:00:00+07:00') });
const ok = before.TELEGRAM_BOT_TOKEN === '$FK3' && after.TELEGRAM_BOT_TOKEN === undefined
  && main.TELEGRAM_BOT_TOKEN === '$FK2' && before.ANTHROPIC_API_KEY === '$FK';
process.exit(ok ? 0 : 1);
EOF
node "$T/fb.mjs" > "$T/o7" 2>&1 && ok "fallback-han-2412" || bad "fallback-han-2412"
noleak fallback "$T/o7"

# 7. secrets.sh: nạp vào env (khoá trơn lẫn KEY=value), không lộ kể cả khi đang bật set -x
bash -c "set -x; source '$SH'; sokinl_load_secrets '$T/b.env'; set +x
  [ \"\$ANTHROPIC_API_KEY\" = '$FK' ] && [ \"\$TELEGRAM_BOT_TOKEN\" = '$FK2' ]" > "$T/o8" 2>&1 \
  && ok "sh-key-value" || bad "sh-key-value"
noleak sh-set-x "$T/o8"
bash -c "source '$SH'; sokinl_load_secrets '$T/a.env'; [ \"\$ANTHROPIC_API_KEY\" = '$FK' ]" > "$T/o9" 2>&1 \
  && ok "sh-khoa-tron" || bad "sh-khoa-tron"
noleak sh-khoa-tron "$T/o9"
bash -c "source '$SH'; sokinl_load_secrets '$T/khong-co.env'" > "$T/o10" 2>&1 && bad "sh-thieu-file-van-exit0" || ok "sh-thieu-file-exit!=0"

# 8. File mẫu: có ANTHROPIC_API_KEY=, mọi dòng KEY= đều rỗng giá trị
E=.agents/secrets.env.example
grep -q '^ANTHROPIC_API_KEY=$' "$E" && ok "example-co-anthropic" || bad "example-thieu-anthropic"
grep -vE '^[[:space:]]*(#|$)' "$E" | grep -vE '^[A-Z][A-Z0-9_]*=$' | grep -q . && bad "example-co-gia-tri" || ok "example-rong-gia-tri"

# 9. Không có khoá thật trong mã: chuỗi sk-ant dài phải là khoá giả (FAKE/TEST/ZZ)
grep -rhoE 'sk-ant-[A-Za-z0-9_-]{30,}' tools/lib .agents/secrets.env.example 2>/dev/null \
  | grep -viE 'fake|test|zz|xxxx' | grep -q . && bad "nghi-khoa-that-trong-ma" || ok "khong-khoa-that"

# 10. backup-to-drive.sh loại file khoá + cú pháp đúng
B=tools/backup-to-drive.sh
for pat in "*.env" "secrets" "bak-" ".pem" "credentials"; do
  grep -- "--exclude" "$B" | grep -qF -- "$pat" && ok "backup-exclude[$pat]" || bad "backup-thieu-exclude[$pat]"
done
bash -n "$B" && ok "backup-cu-phap" || bad "backup-cu-phap"

# 11. Test của worker chạy xanh
node --test tools/lib/secrets.test.mjs > "$T/o11" 2>&1 && ok "node-test" || { bad "node-test"; tail -5 "$T/o11"; }
noleak node-test "$T/o11"

[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"
exit $fail
