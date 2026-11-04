#!/usr/bin/env bash
# cc-use-ds — 1 lệnh đổi DSH sang DeepSeek V4.1 Flash của Command Code (cả 3 profile:
# desktop + web + headless), theo .agents/config/cc-routing.json (default).
#
# PHẢI chạy NGOÀI sandbox của DSH (Terminal của anh) vì ghi vào ~/.dsh/profiles:
#   bash .agents/bin/cc-use-ds.sh
#
# Sau khi chạy: mở lại DSH (hoặc chat mới) để patch có hiệu lực.
# Hoàn tác: giữ backup .bak-cc-sync-* trong ~/.dsh/profiles/<profile>/ , hoặc đổi model trong UI.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"

echo "== 1/3 sync routing vào profile DSH =="
bash "$ROOT/.agents/bin/cc-dsh-sync"

echo "== 2/3 validate YAML 3 profile =="
python3 - <<'PY'
import os, sys
try:
    import yaml
except ImportError:
    print("  (bỏ qua: thiếu pyyaml)"); sys.exit(0)
ok = True
for p in ("desktop", "web", "headless"):
    f = os.path.expanduser(f"~/.dsh/profiles/{p}/cordis.patch.yml")
    try:
        data = yaml.safe_load(open(f, encoding="utf-8"))
        print(f"  {p:<9} OK ({len(data or [])} entries)")
    except Exception as e:
        ok = False
        print(f"  {p:<9} FAIL: {e}")
sys.exit(0 if ok else 1)
PY

echo "== 3/3 trạng thái =="
bash "$ROOT/.agents/bin/cmdcode status"

echo
echo "Xong. Mở lại DSH để phiên mới chạy deepseek/deepseek-v4.1-flash (Command Code)."
