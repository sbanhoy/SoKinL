#!/usr/bin/env bash
# release.sh — lên live có kiểm soát cho studio.
#   bash tools/studio-ci/release.sh [--home /studio-next.html] [--stage a|b|c] [--restart] [--dry-run] [--note "..."]
# (1) sao lưu app/web/data · (1b) đóng dấu ?v= theo nội dung file (trang mới) · (2) CI trên bản thử (proxy 4399)
# (3) restart có kiểm soát (--restart) · (4) ghi data/site.json · (5) kiểm sau live (asset-versions,ui-next,ui-progress,
# health,ui-contract), FAIL thì tự rollback · (6) CHANGELOG + tag studio-release-*.
# --stage mặc định c (biến STUDIO_CI_STAGE vẫn là dự phòng).
# --dry-run: in từng bước, chạy bước (2) thật ở chế độ chỉ đọc; không sao lưu/ghi/restart/tag.
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT" || exit 1

HOME_PATH="/studio-next.html"
HOME_SET=0
RESTART=0
DRY=0
NOTE=""
STAGE=""
while [ $# -gt 0 ]; do
  case "$1" in
    --home) HOME_PATH="/${2#/}"; HOME_SET=1; shift 2 ;;
    --stage) STAGE="${2:-}"; shift 2 ;;
    --restart) RESTART=1; shift ;;
    --dry-run) DRY=1; shift ;;
    --note) NOTE="${2:-}"; shift 2 ;;
    -h|--help) sed -n '2,8p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "release: tham số lạ: $1" >&2; exit 64 ;;
  esac
done

# --stage chỉ nhận a|b|c; không truyền thì đọc STUDIO_CI_STAGE (dự phòng), cuối cùng là c.
STAGE="${STAGE:-${STUDIO_CI_STAGE:-c}}"
case "$STAGE" in
  a|b|c) ;;
  *) echo "release: --stage chỉ nhận a|b|c (nhận '$STAGE')" >&2; exit 64 ;;
esac

BASE="http://127.0.0.1:4317"
PROXY_PORT=4399
STAGING="http://127.0.0.1:$PROXY_PORT"
PROXY_PID=""
mkdir -p tmp/ci

say() { printf '%s\n' "$*"; }
step() { printf '\n== %s\n' "$*"; }

start_staging() { # $1 = home
  node tools/studio-ci/staging-proxy.mjs --port "$PROXY_PORT" --target "$BASE" --home "$1" > tmp/ci/staging-proxy.log 2>&1 &
  PROXY_PID=$!
  for _ in $(seq 1 50); do
    curl -sf -m 1 -o /dev/null "$STAGING/api/health" && return 0
    kill -0 "$PROXY_PID" 2>/dev/null || break
    sleep 0.2
  done
  say "LỖI: staging-proxy không lên (xem tmp/ci/staging-proxy.log)"
  return 1
}

stop_staging() {
  [ -n "$PROXY_PID" ] || return 0
  kill -TERM "$PROXY_PID" 2>/dev/null
  wait "$PROXY_PID" 2>/dev/null
  PROXY_PID=""
}

trap 'stop_staging' EXIT
trap 'stop_staging; exit 130' INT TERM

OLD_HOME=""
if [ -f sokinl-ai/data/site.json ]; then
  OLD_HOME="$(node -e 'try{process.stdout.write(String(JSON.parse(require("fs").readFileSync("sokinl-ai/data/site.json","utf8")).home||""))}catch{}')"
fi
[ -n "$OLD_HOME" ] || OLD_HOME="/studio-3d-live.html"

# Chọn trang để THỬ: dry-run không chỉ định --home thì thử trên trang đang live;
# còn lại thử đúng trang đích (trang mới chưa có thì dry-run lùi về trang cũ).
EFF_HOME="$HOME_PATH"
if [ "$DRY" = "1" ] && [ "$HOME_SET" = "0" ]; then
  EFF_HOME="$OLD_HOME"
elif [ ! -f "sokinl-ai/web/$(basename "$HOME_PATH")" ]; then
  say "Chú ý: chưa có sokinl-ai/web/$(basename "$HOME_PATH") — dùng /studio-3d-live.html cho bước thử."
  [ "$DRY" = "1" ] || { say "LỖI: trang đích không tồn tại, dừng (không đổi gì)."; exit 1; }
  EFF_HOME="/studio-3d-live.html"
fi
TS="$(date +%Y%m%d-%H%M%S)"
TAG="studio-release-$(date +%Y%m%d-%H%M)"
BK="sokinl-ai/backup/release-$TS.tgz"

say "release: $OLD_HOME → $HOME_PATH  (thử bằng $EFF_HOME)  note='${NOTE}'  dry-run=$DRY restart=$RESTART"

# ---------- (1) sao lưu ----------
step "(1) sao lưu code vào $BK, giữ 10 bản mới nhất"
if [ "$DRY" = "1" ]; then
  say "  [dry-run] tar -czf $BK -C sokinl-ai app web data (bỏ media lớn)"
  say "  [dry-run] bản cũ hơn 10 bản sẽ chuyển sang sokinl-ai/backup/old/"
else
  mkdir -p sokinl-ai/backup/old
  if tar -czf "$BK" -C sokinl-ai \
      --exclude='app/node_modules' --exclude='web/media' --exclude='data/media' \
      --exclude='*.mp4' --exclude='*.mov' --exclude='*.m4v' --exclude='*.webm' \
      --exclude='*.wav' --exclude='*.mp3' --exclude='*.m4a' --exclude='*.gif' \
      app web data; then
    say "  đã sao lưu: $BK ($(du -h "$BK" | cut -f1))"
  else
    say "  LỖI: sao lưu thất bại, dừng (không đổi gì)."; exit 1
  fi
  n=0
  for f in $(ls -1t sokinl-ai/backup/release-*.tgz 2>/dev/null); do
    n=$((n + 1))
    [ "$n" -gt 10 ] && mv "$f" sokinl-ai/backup/old/ && say "  chuyển bản cũ: $f → backup/old/"
  done
fi

# ---------- (1b) đóng dấu ?v= theo nội dung file ----------
# Server trả file có ?v= với cache immutable 1 năm: sửa js/css mà quên đổi ?v= thì trình duyệt cũ giữ bản cũ.
# Chỉ trang mới (studio-next.html) dùng cách đóng dấu tự động; trang cũ đóng tay là nợ cũ, không đụng.
step "(1b) đóng dấu ?v= theo nội dung file cho $EFF_HOME"
STAMP_PAGE="$(basename "$EFF_HOME")"
STAMP_FILE="sokinl-ai/web/$STAMP_PAGE"
case "$STAMP_PAGE" in
  studio-next.html)
    if [ ! -f "$STAMP_FILE" ]; then
      say "  LỖI: không thấy $STAMP_FILE — dừng (không đổi gì)."; exit 1
    fi
    if [ "$DRY" = "1" ]; then
      say "  [dry-run] node tools/studio-ci/stamp-versions.mjs $STAMP_FILE --check  (không ghi)"
      if node tools/studio-ci/stamp-versions.mjs "$STAMP_FILE" --check; then
        say "  ?v= khớp nội dung file."
      else
        say "  CẢNH BÁO: ?v= đang lệch nội dung; release thật sẽ đóng dấu lại trước khi chạy CI."
      fi
    else
      node tools/studio-ci/stamp-versions.mjs "$STAMP_FILE" || { say "  LỖI: không đóng dấu được — dừng (không đổi gì)."; exit 1; }
      node tools/studio-ci/stamp-versions.mjs "$STAMP_FILE" --check || { say "  LỖI: đóng dấu xong vẫn lệch — dừng (không đổi gì)."; exit 1; }
      say "  đã đóng dấu ?v= theo nội dung file."
    fi
    ;;
  *)
    say "  $EFF_HOME không dùng ?v= tự đóng dấu (chỉ áp cho studio-next.html) — bỏ qua."
    ;;
esac

# ---------- (2) CI trên bản thử ----------
step "(2) chạy CI trên bản thử: $STAGING (home $EFF_HOME)"
start_staging "$EFF_HOME" || exit 1
# server-smoke kiểm server live: trên proxy 4399 nó thấy cổng bận, nên bỏ ở bước thử.
SKIPS="server-smoke"
if [ "$EFF_HOME" != "$HOME_PATH" ]; then SKIPS="$SKIPS,ui-next"; fi
CI_ARGS=(--base "$STAGING" --home "$EFF_HOME" --stage "$STAGE" --skip "$SKIPS" --json "tmp/ci/staging-report.json")
bash tools/studio-ci/ci.sh "${CI_ARGS[@]}"
CI_RC=$?
stop_staging
if [ "$CI_RC" != "0" ]; then
  say "CI trên bản thử FAIL (rc=$CI_RC) — dừng, không đổi gì."
  exit 1
fi

if [ "$DRY" = "1" ]; then
  step "(3) [dry-run] chưa restart; sẽ kiểm /api/queue không có job running rồi launchctl kickstart -k gui/$(id -u)/com.sokinl.studio"
  step "(4) [dry-run] chưa ghi sokinl-ai/data/site.json = {home:$HOME_PATH, note:$NOTE}; giá trị cũ lưu vào site.prev.json"
  step "(5) [dry-run] sau live sẽ chạy ci.sh --only health,ui-contract,asset-versions,ui-next,ui-progress; FAIL thì rollback.sh"
  step "(6) [dry-run] nối CHANGELOG + tag git $TAG (không push)"
  say ""
  say "DRY-RUN OK: CI trên bản thử đạt, không thay đổi gì trên hệ thống."
  exit 0
fi

# ---------- (3) restart có kiểm soát ----------
if [ "$RESTART" = "1" ]; then
  step "(3) restart studio nếu queue rảnh"
  if ! node -e 'fetch(process.argv[1]+"/api/queue").then(r=>r.json()).then(q=>{const run=[...(q.heavy?.running||[]),...(q.light?.running||[])];if(run.length){console.error("đang có "+run.length+" job running: "+run.map(j=>j.jobId||j.id).join(", "));process.exit(1)}}).catch(e=>{console.error(e.message);process.exit(1)})' "$BASE"; then
    say "  Có job đang chạy hoặc không đọc được queue — KHÔNG restart, dừng."
    exit 1
  fi
  say "  queue rảnh, kickstart com.sokinl.studio"
  launchctl kickstart -k "gui/$(id -u)/com.sokinl.studio" || { say "  LỖI kickstart"; exit 1; }
  okh=0
  for _ in $(seq 1 60); do
    curl -sf -m 2 -o /dev/null "$BASE/api/health" && { okh=1; break; }
    sleep 1
  done
  if [ "$okh" != "1" ]; then
    say "  LỖI: /api/health không trả sau 60s — gọi rollback."
    bash tools/studio-ci/rollback.sh
    exit 1
  fi
  say "  /api/health đã trả sau restart"
else
  step "(3) không có --restart, bỏ qua restart"
fi

# ---------- (4) ghi site.json ----------
step "(4) ghi sokinl-ai/data/site.json"
node -e '
const fs=require("fs");
const [home,note]=process.argv.slice(1);
const p="sokinl-ai/data/site.json";
if(fs.existsSync(p)) fs.copyFileSync(p,"sokinl-ai/data/site.prev.json");
fs.writeFileSync(p, JSON.stringify({home,releasedAt:new Date().toISOString(),note},null,2)+"\n");
' "$HOME_PATH" "$NOTE"
say "  home=$HOME_PATH (bản cũ: $OLD_HOME, lưu ở site.prev.json)"

# ---------- (5) kiểm sau lên live ----------
step "(5) kiểm sau lên live: asset-versions + ui-next + ui-progress + health + ui-contract"
if ! bash tools/studio-ci/ci.sh --base "$BASE" --home / --only health,ui-contract,asset-versions,ui-next,ui-progress; then
  say "  KIỂM SAU LIVE FAIL — tự rollback."
  bash tools/studio-ci/rollback.sh
  exit 1
fi

# ---------- (6) CHANGELOG + tag ----------
step "(6) CHANGELOG + tag $TAG"
PREV_TAG="$(git tag --list 'studio-release-*' --sort=-creatordate | head -1)"
if [ -n "$PREV_TAG" ]; then
  DIFF="$(git diff --stat "$PREV_TAG" -- sokinl-ai/app sokinl-ai/web | tail -1)"
else
  DIFF="(chưa có tag studio-release-* trước đó)"
fi
[ -f sokinl-ai/CHANGELOG.md ] || { printf '# CHANGELOG studio\n\n' > sokinl-ai/CHANGELOG.md; }
{
  printf '\n## %s — %s\n' "$TS" "$TAG"
  printf -- '- note: %s\n' "${NOTE:-(không ghi chú)}"
  printf -- '- trang chủ: %s → %s\n' "$OLD_HOME" "$HOME_PATH"
  printf -- '- diff (app + web so với %s): %s\n' "${PREV_TAG:-lần đầu}" "${DIFF:-không đổi}"
  printf -- '- backup: %s\n' "$BK"
} >> sokinl-ai/CHANGELOG.md
say "  đã nối sokinl-ai/CHANGELOG.md"

if git rev-parse --git-dir >/dev/null 2>&1; then
  if git rev-parse -q --verify "refs/tags/$TAG" >/dev/null; then
    say "  tag $TAG đã tồn tại — không tạo lại (không push)."
  else
    git tag "$TAG" && say "  đã tạo tag cục bộ $TAG (không push)." || say "  CẢNH BÁO: không tạo được tag."
  fi
fi

say ""
say "RELEASE OK: $HOME_PATH (bản sao lưu $BK)."
