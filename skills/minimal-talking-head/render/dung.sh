#!/bin/bash
# dung.sh — dựng hình P3 cho MỌI job, chạy trên VPS (Linux) lẫn Mac. Thay p3l2_render.sh (gắn cứng lượt 2 + đường Mac).
#   bash render/dung.sh --job <thư mục job> --comp <CompositionId> [--nhan v1] [--khung 0-149] [--bare] [--manifest]
# Mã Remotion: có <job>/remotion/src/index.ts thì dùng mã của job, không thì dùng mã của skill.
# Ra: <job>/remotion/out/<comp>.<nhãn>.mp4 (+ .bare.mp4, scene_manifest.json); log ở <job>/remotion/logs/. Không ghi vào skill.
# Cổng D1 giữ nguyên (checks/check-d1.sh); miễn khi <job>/MUC-DICH.md khai «loai: hieu-ung» (anh Long 18/12).
set -u
COMP=""; NHAN=v1; KHUNG=""; BARE=0; MANI=0; JOB="${JOB_DIR:-${MTH_JOB:-}}"
can() { [ -n "${2:-}" ] || { echo "LỖI: $1 thiếu giá trị" >&2; exit 2; }; }
while [ $# -gt 0 ]; do case "$1" in
  --job) can "$@"; JOB="$2"; shift 2;; --comp) can "$@"; COMP="$2"; shift 2;; --nhan) can "$@"; NHAN="$2"; shift 2;;
  --khung) can "$@"; KHUNG="$2"; shift 2;; --bare) BARE=1; shift;; --manifest) MANI=1; shift;;
  *) echo "LỖI: không hiểu cờ $1" >&2; exit 2;; esac; done
[ -n "$JOB" ] && [ -n "$COMP" ] || { echo "Dùng: dung.sh --job <job> --comp <CompositionId> [--nhan v1] [--khung a-b] [--bare] [--manifest]" >&2; exit 2; }
[ -d "$JOB" ] || { echo "LỖI: không có thư mục job $JOB" >&2; exit 2; }
JOB_DIR="$(cd "$JOB" && pwd -P)"
. "$(cd "$(dirname "$0")" && pwd -P)/job_env.sh" || exit $?
if ! grep -Eq '^loai: *hieu-ung' "$JOB_DIR/MUC-DICH.md" 2>/dev/null; then
  bash "$SKILL/checks/check-d1.sh" "$JOB_DIR" || exit 4
fi
CO=()
if [ "$(uname)" = Linux ]; then
  # Chrome đầy đủ làm rơi chữ ở khung lẻ (27/12) → bản headless-shell; swiftshader nhanh gấp 3–7 lần swangle (28/12)
  CHROME="${CHROME:-$(ls -d "$HOME"/.cache/ms-playwright/chromium_headless_shell-*/*/chrome-headless-shell 2>/dev/null | sort -V | tail -1)}"
  [ -x "$CHROME" ] || { echo "LỖI: thiếu chrome-headless-shell (npx -y playwright install chromium-headless-shell)" >&2; exit 5; }
  CO=(--browser-executable="$CHROME" --gl=swiftshader); export MTH_CHROME="$CHROME" MTH_GL=swiftshader
else export PATH="/opt/homebrew/bin:$PATH"; fi
if [ -f "$JOB_DIR/remotion/src/index.ts" ]; then
  M="$JOB_DIR/remotion"
  [ -e "$M/node_modules" ] || ln -s "$R/node_modules" "$M/node_modules"
  [ -e "$M/package.json" ] || cp "$R/package.json" "$M/"
else M="$R"; fi
KHOA=/tmp/mth-render.lock; co=0
for _ in $(seq 1 120); do mkdir "$KHOA" 2>/dev/null && { co=1; break; }; sleep 5; done
[ $co = 1 ] || { echo "DỪNG: render khác giữ $KHOA quá 10 phút" >&2; exit 6; }
TAM="$JOB_DIR/remotion/.tam-$$"; mkdir -p "$TAM"; export TMPDIR="$TAM"
trap 'rm -rf "$TAM"; rmdir "$KHOA" 2>/dev/null' EXIT
for i in $(seq 1 11); do
  pgrep -f "remotion render|remotion/cli.* render|hyperframes render" >/dev/null || break
  [ "$i" = 11 ] && { echo "DỪNG: máy đang dựng video khác quá 10 phút" >&2; exit 6; }
  sleep 60
done
[ "$(df -Pk "$JOB_DIR" | tail -1 | awk '{print $4}')" -gt 3000000 ] || { echo "DỪNG: ổ còn dưới 3 GB" >&2; exit 7; }
cd "$M" || exit 1
dung() { # $1 = tệp ra, $2 = log, còn lại = cờ thêm
  local ra="$1" log="$2" t0 e; shift 2; t0=$(date +%s)
  perl -e 'alarm 5400; exec @ARGV' npx remotion render src/index.ts "$COMP" "$ra" --codec=h264 --crf=18 --public-dir="$JP" \
    ${CO[@]+"${CO[@]}"} ${KHUNG:+--frames=$KHUNG} "$@" </dev/null >"$log" 2>&1; e=$?
  echo "$(basename "$ra") exit=$e $(( $(date +%s)-t0 ))s"
  [ $e = 0 ] || tail -15 "$log" >&2
  return $e
}
loi=0
dung "$JO/$COMP.$NHAN.mp4" "$JL/$COMP.$NHAN.log" || loi=1
[ $loi = 0 ] && [ $BARE = 1 ] && { dung "$JO/$COMP.$NHAN.bare.mp4" "$JL/$COMP.$NHAN.bare.log" --props='{"guBare":true}' || loi=1; }
if [ $loi = 0 ] && [ $MANI = 1 ]; then
  perl -e 'alarm 900; exec @ARGV' node src/gu/export-manifest.mjs "$COMP" "$JO/scene_manifest.json" </dev/null >"$JL/$COMP.manifest.log" 2>&1 || loi=1
  tail -1 "$JL/$COMP.manifest.log"
fi
exit $loi
