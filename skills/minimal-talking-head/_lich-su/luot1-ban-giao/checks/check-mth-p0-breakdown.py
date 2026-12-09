#!/usr/bin/env python3
"""check-mth-p0-breakdown.py <p0_dir> [Pxx ...] - kiem cac ban Breakdown cua sub agent (chay duoc tren PC lan Mac).
Moi Pxx: Pxx.md du 7 muc, bang dong thoi gian phu kin thoi luong, animations.json hop le, ma loai canh dung.
"""
import json, os, re, sys

root = sys.argv[1]
pids = sys.argv[2:] or sorted(d for d in os.listdir(root) if re.match(r"^P\d\d$", d))
CODES = {"HOOK", "BODY", "BR1", "BR2", "BR3", "BR4", "IMG1", "IMG2", "FS1", "FS2", "FS3", "FS4"}
SECTIONS = ["## 1.", "## 2.", "## 3.", "## 4.", "## 5.", "## 6.", "## 7."]
fails = 0


def check(ok, name, detail=""):
    global fails
    print("%s %s %s" % ("PASS" if ok else "FAIL", name, detail))
    fails += 0 if ok else 1


for pid in pids:
    d = os.path.join(root, pid)
    md_path, an_path = os.path.join(d, pid + ".md"), os.path.join(d, "animations.json")
    meta = json.load(open(os.path.join(d, "meta.json"), encoding="utf-8"))
    board = json.load(open(os.path.join(d, "board.json"), encoding="utf-8"))
    if not os.path.exists(md_path) or not os.path.exists(an_path):
        check(False, pid + " co du 2 file")
        continue
    md = open(md_path, encoding="utf-8").read()
    lines = md.splitlines()
    missing = [s for s in SECTIONS if not any(l.startswith(s) for l in lines)]
    check(not missing, pid + " du 7 muc", ",".join(missing))
    check(60 <= len(lines) <= 420, pid + " do dai hop ly", "dong=%d" % len(lines))
    # bang dong thoi gian: lay cac dong bang trong muc 3
    i3 = next((i for i, l in enumerate(lines) if l.startswith("## 3.")), 0)
    i4 = next((i for i, l in enumerate(lines) if l.startswith("## 4.")), len(lines))
    rows = [l for l in lines[i3:i4] if l.startswith("|") and re.match(r"^\|\s*~?\d", l)]
    ends = []
    for l in rows:
        m = re.match(r"^\|\s*~?([\d.,]+)\s*[–\-—]\s*~?([\d.,]+)", l)
        if m:
            ends.append(float(m.group(2).replace(",", ".")))
    need = max(4, int(meta["dur"] / 6))
    check(len(rows) >= need, pid + " bang thoi gian du dong", "dong=%d can>=%d" % (len(rows), need))
    check(bool(ends) and max(ends) >= meta["dur"] - 3, pid + " bang phu toi cuoi video", "max=%s dur=%s" % (max(ends) if ends else None, meta["dur"]))
    try:
        an = json.load(open(an_path, encoding="utf-8"))
    except ValueError as e:
        check(False, pid + " animations.json doc duoc", str(e)[:80])
        continue
    check(isinstance(an, list) and len(an) >= max(3, len(meta["cuts"]) // 3), pid + " so animation hop ly", "n=%d cuts=%d" % (len(an), len(meta["cuts"])))
    bad_type = sorted({a.get("type", "?") for a in an if a.get("type") not in CODES and not str(a.get("type", "")).startswith("OTHER:")})
    check(not bad_type, pid + " ma loai canh dung", ",".join(bad_type))
    bad_keys = [a.get("id", "?") for a in an if not all(k in a for k in ("id", "type", "t0", "t1", "still", "recipe", "liked"))]
    check(not bad_keys, pid + " du truong", ",".join(bad_keys[:5]))
    bad_t = [a.get("id", "?") for a in an if not (0 <= float(a.get("t0", -1)) <= float(a.get("t1", -1)) <= meta["dur"] + 1.5)]
    check(not bad_t, pid + " moc gio trong video", ",".join(bad_t[:5]))
    ids_in_md = set(re.findall(r"%s-A\d+" % pid, md))
    check({a.get("id") for a in an} <= ids_in_md, pid + " animation co trong md", "")
    if board:
        liked = sum(1 for a in an if a.get("liked"))
        check(liked >= 1, pid + " co danh dau khung anh Long chon", "liked=%d board=%d" % (liked, len(board)))
        check(all(str(b["sec"]) in "".join(lines[next((i for i, l in enumerate(lines) if l.startswith("## 6.")), 0):]) for b in board[:3]),
              pid + " muc 6 nhac toi khung anh chon")
    hexes = re.findall(r"#[0-9A-Fa-f]{6}\b", md)
    check(len(set(hexes)) >= 3, pid + " co ma mau hex", "n=%d" % len(set(hexes)))
sys.exit(1 if fails else 0)
