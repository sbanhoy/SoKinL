#!/bin/bash
# Chấm bài kiểm định thị giác P17: so answers.json của DSH với đáp án. Tác giả: Claude (quản lý), 24/11/2026.
# Worker KHÔNG được đọc/sửa file này hay ~/claude-bridge/checks/p17-truth.json.
#   bash tools/night/checks/check-p17-vision.sh            # chấm, in độ chính xác; exit 0 nếu answers hợp lệ
#   bash tools/night/checks/check-p17-vision.sh --strict   # exit 1 nếu sai bất kỳ ảnh nào
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"
python3 - "$WS" "${1:-}" <<'PY'
import json, sys, unicodedata, re, os
ws, mode = sys.argv[1], sys.argv[2]
truth = json.load(open(os.path.expanduser("~/claude-bridge/checks/p17-truth.json")))
ap = os.path.join(ws, ".agents/runs/p17-vision-eval/answers.json")
try:
    ans = json.load(open(ap))
except Exception as e:
    print(f"FAIL answers.json không đọc được: {e}"); sys.exit(1)
if not isinstance(ans, dict) or set(ans) != set(truth):
    print(f"FAIL answers.json phải là object đúng {len(truth)} khoá {sorted(truth)}"); sys.exit(1)
def norm(s):
    s = unicodedata.normalize("NFC", str(s)).strip()
    s = s.replace("–", "-").replace("—", "-").replace("•", "·")
    return re.sub(r"\s+", " ", s)
right = 0
for k, want in truth.items():
    got = ans.get(k, "")
    if norm(got) == norm(want):
        right += 1; print(f"ĐÚNG {k}")
    else:
        print(f"SAI  {k}: đọc '{got}' — đúng là '{want}'")
print(f"ĐỘ CHÍNH XÁC: {right}/{len(truth)}")
sys.exit(1 if (mode == "--strict" and right < len(truth)) else 0)
PY
