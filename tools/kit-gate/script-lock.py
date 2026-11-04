#!/usr/bin/env python3
"""script-lock.py — khoá chữ của 1 video: 3 engine khác nhau phải render đúng cùng một bộ chữ.

Dùng:
  python3 tools/kit-gate/script-lock.py lock scripts/lock-<id>.json            # tạo hash + in danh sách chuỗi
  python3 tools/kit-gate/script-lock.py check scripts/lock-<id>.json <storyboard.json> [...]
Exit 0 = khớp 100%, 1 = lệch (in rõ chuỗi nào lệch).
"""
import json, sys, hashlib

def strings(obj, out=None):
    """Mọi chuỗi hiển thị được, theo thứ tự xuất hiện (bỏ key kỹ thuật)."""
    if out is None: out = []
    skip = {"id", "type", "at", "tone", "handle", "captions", "duration", "keywords",
            "topic", "source", "engine", "voice", "tempo", "align"}
    if isinstance(obj, dict):
        for k, v in obj.items():
            if k in skip: continue
            strings(v, out)
    elif isinstance(obj, list):
        for v in obj: strings(v, out)
    elif isinstance(obj, str):
        s = obj.strip()
        if s: out.append(s)
    return out

def load(p):
    with open(p, encoding="utf-8") as f: return json.load(f)

def canon(p):
    d = load(p)
    sc = d.get("scenes") if "scenes" in d else d
    return strings(sc)

def main():
    if len(sys.argv) < 3: print(__doc__); return 2
    cmd, lock = sys.argv[1], sys.argv[2]
    if cmd == "lock":
        s = canon(lock)
        h = hashlib.sha256("\n".join(s).encode()).hexdigest()[:16]
        print(f"LOCK {lock}: {len(s)} chuỗi · sha256:{h}")
        for i, x in enumerate(s, 1): print(f"  {i:02d}. {x}")
        return 0
    if cmd != "check": print(__doc__); return 2
    base = canon(lock)
    bad = 0
    for p in sys.argv[3:]:
        cur = canon(p)
        if cur == base:
            print(f"OK   {p} — khớp 100% ({len(cur)} chuỗi)")
            continue
        bad += 1
        print(f"FAIL {p}")
        for i, (a, b) in enumerate(zip(base, cur)):
            if a != b: print(f"   #{i+1} lock={a!r}  file={b!r}")
        if len(cur) != len(base): print(f"   số chuỗi: lock={len(base)} file={len(cur)}")
    return 1 if bad else 0

if __name__ == "__main__":
    sys.exit(main())
