# Nạp chung cho 3 kit 3D/sơ đồ (machine-sim-3d, machine-teardown-3d, seecode-diagram).
# Studio chạy lệnh trong thư mục dự án work/studio/<slug>, nên mọi đường dẫn tính từ ROOT.
# Pro dựng 19/12/2026, anh Long cho phép sửa sokinl-ai lượt này.
set -euo pipefail
ROOT="${SOKINL_WORKSPACE:-$(git rev-parse --show-toplevel 2>/dev/null || true)}"
[ -n "$ROOT" ] && [ -d "$ROOT/sokinl-ai" ] || { echo "kit-env: không tìm thấy gốc workspace (đặt SOKINL_WORKSPACE)" >&2; exit 2; }
ENG="$ROOT/sokinl-ai/kits/_shared/engines"
CHROME_BIN="${CHROMIUM:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
FONT_VN="$ROOT/assets/reusable/fonts/instrument-serif-vn"
PROJ="$PWD"
mkdir -p "$PROJ/build" "$PROJ/out"

kit_check() { # kit_check <engine-dir-có-node_modules...>
  local ok=1
  for b in node ffmpeg ffprobe python3; do command -v "$b" >/dev/null || { echo "THIẾU $b"; ok=0; }; done
  [ -x "$CHROME_BIN" ] || { echo "THIẾU Chrome ở $CHROME_BIN (đặt CHROMIUM)"; ok=0; }
  for d in "$@"; do [ -d "$ENG/$d/node_modules/playwright" ] || { echo "THIẾU node_modules ở $ENG/$d (chạy: cd \"$ENG/$d\" && npm install)"; ok=0; }; done
  local free; free=$(df -g "$PROJ" | awk 'NR==2{print $4}')
  [ "${free:-0}" -ge 4 ] || { echo "Ổ đĩa còn ${free} GiB < 4 GiB"; ok=0; }
  local locks; locks=$(ls "$ROOT/.claims/render" 2>/dev/null | wc -l | tr -d ' ')
  [ "$locks" = 0 ] || { echo "Đang có $locks khoá render ở .claims/render, chờ xong rồi chạy"; ok=0; }
  [ $ok = 1 ] && echo "OK: công cụ đủ, ổ đĩa ${free} GiB, không có khoá render" || exit 1
}

kit_qc() { # kit_qc <kit-id> <giây>
  node "$ROOT/tools/kit-gate/qc-kit.mjs" "$PROJ/out/master-9x16.mp4" --kit "$1" --expect-sec "$2" --aspect 9:16 --out "$PROJ/out/qc.json"
}

kit_shot() { # kit_shot <html> <png>: chụp HTML nền trong suốt 1080x1920
  node "$ENG/bin/shot.mjs" "$1" "$2"
}
