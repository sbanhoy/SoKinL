#!/usr/bin/env bash
# retention.sh — dọn bản sao lưu LOCAL cũ, chỉ xoá khi đủ CẢ 3 điều kiện (P0.4 plan sokinl-tu-chay):
#   1. trên Drive có bản cùng sha256
#   2. bản đó đã nằm trên Drive ≥ 24 giờ
#   3. restore-test gần nhất xanh và còn mới (≤ 7 ngày)
#
#   bash tools/itops/retention.sh --dry-run   # mặc định: chỉ in DU/GIU, không xoá
#   bash tools/itops/retention.sh --apply     # xoá bản DU + ghi sổ .agents/state/retention-ledger.tsv
#
# Chỉ đụng file trong $WS/.agents/backups/. Không bao giờ gọi API xoá của Drive.
# Không có ứng viên cũ hơn 3 ngày → không gọi Drive.
set -uo pipefail
SELF="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
ROOT="$(cd "$SELF/../.." && pwd -P)"
BK="$ROOT/.agents/backups"
STATE="$ROOT/.agents/state"
ST="$STATE/restore-test.json"
LEDGER="$STATE/retention-ledger.tsv"
CLIENT="$SELF/../gdrive/backup-client.mjs"

MODE=dry-run
case "${1:-}" in
  ""|--dry-run) MODE=dry-run ;;
  --apply) MODE=apply ;;
  *) echo "tham số lạ: $1 (dùng --dry-run hoặc --apply)" >&2; exit 2 ;;
esac
if [ $# -gt 1 ]; then echo "quá nhiều tham số" >&2; exit 2; fi

NOW="$(date +%s)"
CUT=$((NOW - 3 * 86400))

# ứng viên: bản trong .agents/backups/drive/ và bản trong thư mục <YYYY-MM-DD-HHMM>/
CANDS=()
BK_REAL="$BK"
if [ -d "$BK" ]; then
  BK_REAL="$(cd "$BK" && pwd -P)"
  while IFS= read -r p; do [ -n "$p" ] && CANDS+=("$p"); done < <(
    find "$BK/drive" -maxdepth 1 \( -type f -o -type l \) \( -name 'studio-*.tgz' -o -name 'backup-*.tar.gz' \) 2>/dev/null | LC_ALL=C sort
  )
  while IFS= read -r p; do
    case "$p" in
      "$BK"/[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]-[0-9][0-9][0-9][0-9]/backup-*.tar.gz) CANDS+=("$p") ;;
    esac
  done < <(
    find "$BK" -mindepth 2 -maxdepth 2 \( -type f -o -type l \) -name 'backup-*.tar.gz' 2>/dev/null | LC_ALL=C sort
  )
fi
N_LOCAL="${#CANDS[@]}"

# loại ngay bản không đủ tư cách: symlink / ngoài vùng / mới hơn 3 ngày
OLD=()
if [ "$N_LOCAL" -gt 0 ]; then
  for p in "${CANDS[@]}"; do
    rel="${p#"$ROOT"/}"
    if [ -L "$p" ] || [ ! -f "$p" ]; then
      echo "GIU $rel symlink"
      continue
    fi
    d_real="$(cd "$(dirname "$p")" 2>/dev/null && pwd -P)"
    case "$d_real/" in
      "$BK_REAL"/*) ;;
      *) echo "GIU $rel symlink"; continue ;;
    esac
    m="$(stat -f %m "$p" 2>/dev/null || echo 0)"
    if [ "$m" -ge "$CUT" ]; then
      echo "GIU $rel moi"
      continue
    fi
    OLD+=("$p")
  done
fi

if [ "${#OLD[@]}" -eq 0 ]; then
  echo "RETENTION: 0 DU / $N_LOCAL ban local · 0 byte · che-do=$MODE"
  exit 0
fi

# danh sách Drive: gọi 1 lần; lỗi thì dừng, không xoá gì
TMPD="$(mktemp -d)"
trap 'rm -rf "$TMPD"' EXIT
if ! node "$CLIENT" list --json > "$TMPD/list.json" 2> "$TMPD/err"; then
  echo "RETENTION: loi doc Drive — khong xoa gi"
  head -5 "$TMPD/err" | sed 's/^/  /'
  exit 1
fi
node -e '
let s = "";
process.stdin.on("data", (d) => (s += d));
process.stdin.on("end", () => {
  let rows = [];
  try { rows = JSON.parse(s || "[]"); } catch { rows = []; }
  const m = new Map();
  for (const x of rows) {
    const e = Math.floor(Date.parse(x.createdTime || "") / 1000);
    const h = String(x.sha256 || "").toLowerCase();
    if (!isFinite(e) || !/^[0-9a-f]{64}$/.test(h)) continue;
    const p = m.get(h);
    if (!p || e > p.e) m.set(h, { e, n: x.name, i: x.id });
  }
  let out = "";
  for (const [h, v] of m) out += [h, v.e, v.n, v.i].join("\t") + "\n";
  process.stdout.write(out);
});
' < "$TMPD/list.json" > "$TMPD/map.tsv" || {
  echo "RETENTION: loi doc danh sach Drive — khong xoa gi"
  exit 1
}

# cổng restore-test: ok:true và epoch trong 7 ngày
RT_OK=0
RT_EPOCH=0
if [ -f "$ST" ]; then
  IFS=' ' read -r RT_OK RT_EPOCH <<< "$(
    node -e '
try {
  const j = JSON.parse(require("node:fs").readFileSync(process.argv[1], "utf8"));
  process.stdout.write((j.ok === true ? "1" : "0") + " " + Math.floor(Number(j.epoch) || 0));
} catch { process.stdout.write("0 0"); }
' "$ST" 2>/dev/null
  )"
fi
FRESH=0
if [ "$RT_OK" = 1 ] && [ "$RT_EPOCH" -gt 0 ] && [ $((NOW - RT_EPOCH)) -le $((7 * 86400)) ]; then
  FRESH=1
fi

DU_N=0
DU_BYTES=0
DU_PATHS=()
DU_REL=()
DU_SIZE=()
DU_SHA=()
DU_ID=()
for p in "${OLD[@]}"; do
  rel="${p#"$ROOT"/}"
  bytes="$(stat -f %z "$p" 2>/dev/null || echo 0)"
  sha="$(shasum -a 256 "$p" 2>/dev/null | cut -d' ' -f1)"
  line=""
  if [ -n "$sha" ]; then
    line="$(awk -F'\t' -v s="$sha" '$1==s { print; exit }' "$TMPD/map.tsv" 2>/dev/null)"
  fi
  if [ -z "$line" ]; then
    echo "GIU $rel khong-co-tren-drive"
    continue
  fi
  IFS=$'\t' read -r _sha d_epoch d_name d_id <<< "$line"
  age=$((NOW - d_epoch))
  if [ "$age" -lt 86400 ]; then
    echo "GIU $rel drive-chua-24h"
    continue
  fi
  if [ "$FRESH" != 1 ]; then
    echo "GIU $rel restore-test-chua-xanh"
    continue
  fi
  echo "DU $rel $bytes drive=$d_name $((age / 3600))h"
  DU_N=$((DU_N + 1))
  DU_BYTES=$((DU_BYTES + bytes))
  DU_PATHS+=("$p")
  DU_REL+=("$rel")
  DU_SIZE+=("$bytes")
  DU_SHA+=("$sha")
  DU_ID+=("$d_id")
done

# xoá: chỉ bản DU; thư mục <ngày> chỉ xoá cả thư mục khi không còn file lạ
del_one() {
  local p="$1" dir others
  case "$p" in
    "$BK"/[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]-[0-9][0-9][0-9][0-9]/backup-*.tar.gz)
      dir="$(dirname "$p")"
      others="$(find "$dir" -mindepth 1 -maxdepth 1 ! -name "$(basename "$p")" ! -name 'manifest.txt' ! -name 'sha256.txt' 2>/dev/null | head -1)"
      if [ -z "$others" ]; then rm -rf "$dir"; else rm -f "$p"; fi
      ;;
    *) rm -f "$p" ;;
  esac
}

if [ "$MODE" = apply ] && [ "$DU_N" -gt 0 ]; then
  mkdir -p "$STATE"
  for i in "${!DU_PATHS[@]}"; do
    if del_one "${DU_PATHS[$i]}"; then
      printf '%s\t%s\t%s\t%s\t%s\n' \
        "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "${DU_REL[$i]}" "${DU_SIZE[$i]}" "${DU_SHA[$i]}" "${DU_ID[$i]}" >> "$LEDGER"
    fi
  done
fi

echo "RETENTION: $DU_N DU / $N_LOCAL ban local · $DU_BYTES byte · che-do=$MODE"
