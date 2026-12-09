#!/bin/bash
# P03 — thay khoá Command Code cũ bằng khoá mới ở mọi file cấu hình DSH đang dùng nó.
# Soạn: Claude (Mac), 24/11/2026. Anh Long chạy SAU KHI đã tạo khoá mới trên Command Code.
#
#   bash tools/secrets/p03-rotate-cc-key.sh --dry   # chỉ đếm chỗ chứa khoá cũ, không in khoá, không ghi
#   bash tools/secrets/p03-rotate-cc-key.sh         # hỏi khoá mới (gõ ẩn), sao lưu từng file rồi thay
#
# Khoá cũ được đọc từ .agents/config/dsh-headless-cc.yml. Chỉ thay đúng giá trị bằng khoá cũ,
# các khoá khác trong cùng file giữ nguyên. Không bao giờ in khoá ra màn hình hay log.
# Thử nghiệm: đặt P03_TARGETS="file1:file2" và P03_SOURCE=<file nguồn> để chạy trên bản sao.
set -euo pipefail
WS="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
SRC="${P03_SOURCE:-$WS/.agents/config/dsh-headless-cc.yml}"
TARGETS="${P03_TARGETS:-$SRC:$HOME/.dsh/profiles/desktop/cordis.patch.yml:$HOME/.dsh/profiles/web/cordis.patch.yml}"
MODE="apply"; [ "${1:-}" = "--dry" ] && MODE="dry"
[ -f "$SRC" ] || { echo "không thấy file nguồn: $SRC"; exit 2; }

NEW=""
if [ "$MODE" = "apply" ]; then
  if [ -n "${P03_NEW_KEY:-}" ]; then NEW="$P03_NEW_KEY"; else
    read -r -s -p "Dán khoá Command Code MỚI (không hiện chữ) rồi Enter: " NEW; echo
    read -r -s -p "Dán lại lần nữa để xác nhận: " NEW2; echo
    [ "$NEW" = "$NEW2" ] || { echo "Hai lần dán không khớp, dừng."; exit 1; }
  fi
  NEW="$(printf '%s' "$NEW" | tr -d '[:space:]')"
  [ ${#NEW} -ge 32 ] || { echo "Khoá mới quá ngắn (${#NEW} ký tự), dừng."; exit 1; }
fi

P03_MODE="$MODE" P03_NEW="$NEW" P03_SRC="$SRC" P03_LIST="$TARGETS" python3 - <<'PY'
import os, re, shutil, stat, sys, time

AUTH = re.compile(r'Authorization:\s*"Bearer[^"]*"')

def norm(raw):
    """Giá trị Bearer sau khi bỏ nối dòng YAML (\\ + xuống dòng) và khoảng trắng."""
    body = raw.split("Bearer", 1)[1].rstrip('"')
    return re.sub(r"\\\s*\n\s*|\s+", "", body)

src = open(os.environ["P03_SRC"]).read()
olds = {norm(m.group(0)) for m in AUTH.finditer(src)}
olds = {o for o in olds if len(o) >= 32}
if len(olds) != 1:
    print(f"file nguồn phải có đúng 1 khoá Bearer, đang thấy {len(olds)} — dừng"); sys.exit(1)
old = olds.pop()
mode, new = os.environ["P03_MODE"], os.environ["P03_NEW"]
if mode == "apply" and new == old:
    print("khoá mới trùng khoá cũ — dừng"); sys.exit(1)

ts = time.strftime("%Y%m%d-%H%M%S")
total = 0
for path in [p for p in os.environ["P03_LIST"].split(":") if p]:
    if not os.path.isfile(path):
        print(f"bỏ qua (không có): {path}"); continue
    text = open(path).read()
    hits = [m for m in AUTH.finditer(text) if norm(m.group(0)) == old]
    total += len(hits)
    print(f"{len(hits)} chỗ khoá cũ: {path}")
    if mode != "apply" or not hits:
        continue
    bak = f"{path}.bak-p03-{ts}"
    shutil.copy2(path, bak); os.chmod(bak, stat.S_IRUSR | stat.S_IWUSR)
    out = AUTH.sub(lambda m: f'Authorization: "Bearer {new}"' if norm(m.group(0)) == old else m.group(0), text)
    tmp = f"{path}.tmp-p03"
    with open(tmp, "w") as f: f.write(out)
    shutil.copymode(path, tmp); os.replace(tmp, path)
    left = sum(1 for m in AUTH.finditer(out) if norm(m.group(0)) == old)
    print(f"   -> đã thay, sao lưu {os.path.basename(bak)}, còn khoá cũ: {left}")
    if left: sys.exit(1)
print(f"TỔNG: {total} chỗ khoá cũ ({'chưa ghi gì' if mode != 'apply' else 'đã thay hết'})")
PY
