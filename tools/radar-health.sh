#!/usr/bin/env bash
# radar-health.sh — kiểm sức khoẻ radar phát hành (~/.dsh-browser) trước khi tin nó chạy được.
#
#   bash tools/radar-health.sh          # bảng ngắn: credential, cookie, queue, lần chạy cuối
#   bash tools/radar-health.sh --json
#
# Exit: 0 = đủ điều kiện chạy 1 vòng, 1 = thiếu (cookie/credential), 2 = không thấy thư mục radar.
set -uo pipefail
D="${RADAR_DIR:-$HOME/.dsh-browser}"
[ -d "$D" ] || { echo "không thấy $D" >&2; exit 2; }
JSON=0; [ "${1:-}" = "--json" ] && JSON=1

python3 - "$D" "$JSON" <<'PY'
import json, os, sys, time
D, as_json = sys.argv[1], sys.argv[2] == "1"
now = time.time()

def load(name):
    p = os.path.join(D, name)
    try:
        with open(p, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return None

creds = load("credentials.json") or {}
state = load("state.json") or {}
queue = load("queue.json") or []

# cookie còn hạn theo domain quan tâm
def cookie_status(domain_part):
    cs = [c for c in (state.get("cookies") or []) if domain_part in (c.get("domain") or "")]
    if not cs:
        return "không có", None
    exp = max((c.get("expires") or 0) for c in cs)
    if not exp:
        return "session", None
    left = exp - now
    return ("sống" if left > 0 else "hết hạn"), left

fb, fb_left = cookie_status("facebook")
tt, tt_left = cookie_status("tiktok")

inbox = os.path.join(D, "inbox")
last_inbox = None
if os.path.isdir(inbox):
    fs = [os.path.getmtime(os.path.join(inbox, f)) for f in os.listdir(inbox)]
    last_inbox = max(fs) if fs else None

dbg = os.path.join(D, "debug")
last_debug = None
if os.path.isdir(dbg):
    fs = []
    for root, _, files in os.walk(dbg):
        fs += [os.path.getmtime(os.path.join(root, f)) for f in files]
    last_debug = max(fs) if fs else None

def ago(ts):
    if not ts:
        return "—"
    h = (now - ts) / 3600
    return f"{h:.1f}h trước" if h < 48 else f"{h/24:.1f} ngày trước"

def days(left):
    return "—" if left is None else (f"còn {left/86400:.0f} ngày" if left > 0 else f"quá hạn {-left/86400:.0f} ngày")

ok = fb == "sống" and bool(creds.get("facebook")) and len(queue) > 0
out = {
    "radar_dir": D,
    "credentials": {k: bool(v) for k, v in creds.items()},
    "cookie_facebook": fb, "facebook_han": days(fb_left),
    "cookie_tiktok": tt, "tiktok_han": days(tt_left),
    "queue_bai": len(queue),
    "inbox_lan_cuoi": ago(last_inbox),
    "debug_lan_cuoi": ago(last_debug),
    "san_sang": ok,
}
if as_json:
    print(json.dumps(out, ensure_ascii=False, indent=2))
else:
    print(f"RADAR {D}")
    print(f"  credential : facebook={'có' if creds.get('facebook') else 'THIẾU'} · tiktok={'có' if creds.get('tiktok') else 'THIẾU'}")
    print(f"  cookie     : facebook={fb} ({days(fb_left)}) · tiktok={tt} ({days(tt_left)})")
    print(f"  queue      : {len(queue)} bài · inbox lần cuối {ago(last_inbox)} · debug lần cuối {ago(last_debug)}")
    print(f"  KẾT LUẬN   : {'SẴN SÀNG chạy 1 vòng' if ok else 'CHƯA CHẠY ĐƯỢC — cần cookie FB sống + credential + queue'}")
sys.exit(0 if ok else 1)
PY
