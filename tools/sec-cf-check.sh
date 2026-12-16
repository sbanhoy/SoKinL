#!/usr/bin/env bash
# sec-cf-check.sh — kiểm tra tư thế bảo mật Cloudflare của stack sokinl.io.vn (+ kimminso.com cũ còn song song) (chỉ đọc, thụ động).
# Không gửi payload, không dò mật khẩu, không gọi API Cloudflare → an toàn chạy định kỳ.
# Dùng: bash tools/sec-cf-check.sh [--json]
# Exit: 0 = không phát hiện lỗi mức cao; 1 = có cảnh báo (xem WARN).

set -uo pipefail
JSON=0
[ "${1:-}" = "--json" ] && JSON=1

HOSTS=(dsh.sokinl.io.vn house.sokinl.io.vn studio.sokinl.io.vn framejam.sokinl.io.vn dsh.kimminso.com house.kimminso.com studio.kimminso.com)
CF_CFG_DIR="$HOME/.cloudflared"
WARN=0
OUT=()

note() { OUT+=("$1"); [ "$JSON" -eq 0 ] && printf '%s\n' "$1"; }
warn() { WARN=$((WARN+1)); note "WARN  $1"; }
ok()   { note "OK    $1"; }

# 1. Edge: HTTPS + redirect + header bảo mật
for h in "${HOSTS[@]}"; do
  https_code=$(curl -sS -o /dev/null -w '%{http_code}' --max-time 10 "https://$h/" 2>/dev/null || echo 000)
  http_code=$(curl -sS -o /dev/null -w '%{http_code}' --max-time 10 "http://$h/" 2>/dev/null || echo 000)
  hdr=$(curl -sSI --max-time 10 "https://$h/" 2>/dev/null)

  [ "$https_code" = "000" ] && { warn "$h không phản hồi HTTPS"; continue; }
  case "$http_code" in 301|302|307|308) ok "$h http→https ($http_code)";; *) warn "$h KHÔNG redirect http→https (code $http_code)";; esac

  echo "$hdr" | grep -qi '^cf-ray:' || warn "$h không qua Cloudflare (thiếu cf-ray)"
  echo "$hdr" | grep -qi 'strict-transport-security' && ok "$h có HSTS" || warn "$h thiếu HSTS"

  # Hostname nội bộ (dsh/house/flow) phải đi qua Cloudflare Access
  gated=0
  case "$h" in
    dsh.*|house.*|flow.*)
      if curl -sS -o /dev/null -w '%{redirect_url}' --max-time 10 "https://$h/" 2>/dev/null | grep -qi 'cloudflareaccess.com'; then
        gated=1; ok "$h có Cloudflare Access (OTP)"
      else
        warn "$h KHÔNG thấy Cloudflare Access (302 về cloudflareaccess.com)"
      fi;;
  esac
  if [ "$gated" -eq 1 ]; then
    note "INFO  $h: CSP/XFO kiểm tra sau khi đăng nhập — bỏ qua ở tầng edge"
  else
    echo "$hdr" | grep -qi 'x-frame-options\|frame-ancestors' && ok "$h chống clickjacking" || warn "$h thiếu X-Frame-Options/frame-ancestors"
    echo "$hdr" | grep -qi 'content-security-policy' && ok "$h có CSP" || warn "$h thiếu CSP"
  fi
  # Trang đăng nhập cũng phải có header (redirect 302 thường quên)
  login_hdr=$(curl -sSI --max-time 10 "https://$h/login" 2>/dev/null)
  if echo "$login_hdr" | grep -qi '^HTTP/2 200'; then
    echo "$login_hdr" | grep -qi 'x-frame-options\|frame-ancestors' || warn "$h/login thiếu X-Frame-Options"
  fi
done

# 2. cloudflared: bản cũ + tiến trình
if command -v cloudflared >/dev/null; then
  ver=$(cloudflared --version 2>/dev/null | awk '{print $3}')
  note "INFO  cloudflared $ver (đối chiếu bản mới tại https://github.com/cloudflare/cloudflared/releases)"
  case "$ver" in
    2026.[0-9].*|2026.1[0-1].*) ;;
  esac
fi
running=$(pgrep -fl "cloudflared tunnel" 2>/dev/null | wc -l | tr -d ' ')
[ "$running" -ge 1 ] && ok "cloudflared đang chạy ($running tiến trình)" || warn "cloudflared không chạy"

# 3. Credential file mồ côi (tunnel đã xoá nhưng còn creds)
if [ -d "$CF_CFG_DIR" ]; then
  live_ids=$(cloudflared tunnel list 2>/dev/null | awk 'NR>1 && $1 ~ /^[0-9a-f-]{36}$/ {print $1}')
  for f in "$CF_CFG_DIR"/*.json; do
    [ -e "$f" ] || continue
    id=$(basename "$f" .json)
    if ! grep -qx "$id" <<<"$live_ids"; then
      warn "cred mồ côi: $(basename "$f") (tunnel không còn trong tài khoản — nên xoá)"
    fi
  done
  for c in "$CF_CFG_DIR"/cert.pem*; do
    [ -e "$c" ] || continue
    case "$(basename "$c")" in
      cert.pem) ok "cert.pem chính (quyền $(stat -f '%Sp' "$c"))";;
      *) warn "bản sao cert tài khoản: $(basename "$c") — nên xoá/khôi phục an toàn";;
    esac
  done
fi

# 4. Origin chỉ bind loopback?
for p in 3080 7787 4317; do
  line=$(lsof -nP -iTCP:"$p" -sTCP:LISTEN 2>/dev/null | awk 'NR==2')
  [ -z "$line" ] && { note "INFO  cổng $p không có tiến trình"; continue; }
  addr=$(awk '{print $9}' <<<"$line")
  case "$addr" in
    127.0.0.1:*|'[::1]':*) ok "cổng $p chỉ loopback ($addr)";;
    *) warn "cổng $p bind ra ngoài loopback ($addr)";;
  esac
done

# 5. Tổng kết
note "-----"
note "Tổng cảnh báo: $WARN"
if [ "$JSON" -eq 1 ]; then
  printf '%s\n' "${OUT[@]}" | python3 -c 'import sys,json;print(json.dumps([l.rstrip("\n") for l in sys.stdin],ensure_ascii=False,indent=2))'
fi
exit $([ "$WARN" -gt 0 ] && echo 1 || echo 0)
