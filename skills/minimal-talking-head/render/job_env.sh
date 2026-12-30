# job_env.sh — nạp bằng `source`, KHÔNG chạy riêng (09/12/2026, tách skill / hàng dựng).
# Skill chỉ giữ CÁCH LÀM; mọi đầu ra render (mp4, png, manifest, log) nằm trong thư mục job.
# Vào: JOB_DIR (hoặc MTH_JOB) = thư mục job, tuyệt đối hoặc tương đối $WS. Ra biến:
#   SKILL  thư mục skill          R   $SKILL/remotion (mã Remotion, chạy npx ở đây)
#   JP     $JOB_DIR/remotion/public  -> truyền `--public-dir "$JP"`; fonts chép sẵn từ skill
#   JO     $JOB_DIR/remotion/out     JL  $JOB_DIR/remotion/logs
# Footage job đặt trong $JP/<MTH_LUOT>/... (đường staticFile giữ như cũ, vd luot2/preprocessed_9x16.mp4).
# 30/12/2026: tự tìm thư mục skill theo vị trí file này (chạy được cả Mac lẫn VPS), không viết cứng đường Mac nữa.
SKILL="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd -P)"
WS="${WS:-$(cd "$SKILL/../.." && pwd -P)}"
R="$SKILL/remotion"
JOB_DIR="${JOB_DIR:-${MTH_JOB:-}}"
if [ -z "$JOB_DIR" ]; then echo "LOI: thieu JOB_DIR (hoac MTH_JOB) - dau ra phai vao work/<ngay>-<viec>/" >&2; return 2 2>/dev/null || exit 2; fi
case "$JOB_DIR" in /*) ;; *) JOB_DIR="$WS/$JOB_DIR" ;; esac
case "$JOB_DIR/" in "$SKILL"/*) echo "LOI: JOB_DIR nam trong thu muc skill: $JOB_DIR" >&2; return 3 2>/dev/null || exit 3 ;; esac
JP="$JOB_DIR/remotion/public"; JO="$JOB_DIR/remotion/out"; JL="$JOB_DIR/remotion/logs"
mkdir -p "$JP/fonts" "$JO" "$JL"
for f in "$R/public/fonts/"*; do [ -e "$JP/fonts/$(basename "$f")" ] || cp -R "$f" "$JP/fonts/"; done
export JOB_DIR JP JO JL SKILL R
