#!/bin/bash
# Chuyển URL callback OAuth (trang lỗi 127.0.0.1:8901 trên trình duyệt PC) về máy chờ đang chạy trên Mac.
# Dùng khi `node tools/youtube/upload.mjs --auth` đang chờ, mà trình duyệt nằm ở máy khác.
#   bash tools/secrets/oauth-callback.sh     # rồi dán nguyên URL trên thanh địa chỉ, Enter
# Không in URL (chứa code) ra màn hình.
set -euo pipefail
PORT="${YT_OAUTH_PORT:-8901}"
read -r -s -p "Dán nguyên địa chỉ trang lỗi (bắt đầu bằng http://127.0.0.1:$PORT hoặc http://localhost:$PORT) rồi Enter: " U; echo
U="$(printf '%s' "$U" | tr -d '[:space:]')"
case "$U" in
  "http://127.0.0.1:$PORT/"*|"http://localhost:$PORT/"*|"http://127.0.0.1:$PORT?"*|"http://localhost:$PORT?"*) ;;
  *) echo "Địa chỉ không đúng dạng http://127.0.0.1:$PORT/?code=… — dừng."; exit 1 ;;
esac
case "$U" in *"code="*) ;; *) echo "Địa chỉ không có code= — có thể anh bấm Từ chối. Dừng."; exit 1 ;; esac
U="${U/http:\/\/localhost:/http://127.0.0.1:}"
if curl -s -m 15 -o /dev/null -w '%{http_code}' "$U" | grep -q '^200$'; then
  echo "Đã chuyển callback cho máy chờ. Xem tab đang chạy --auth để biết kết quả."
else
  echo "Không gửi được: máy chờ --auth có đang chạy ở cổng $PORT không?"; exit 1
fi
