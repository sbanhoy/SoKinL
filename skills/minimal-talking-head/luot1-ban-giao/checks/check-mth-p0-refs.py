#!/usr/bin/env python3
"""check-mth-p0-refs.py <skill_dir> - kiem dau vao Phase 0 (video mau + khung) cua skill minimal-talking-head.
PASS/FAIL tung dong, exit 0 neu khong FAIL.
"""
import json, os, subprocess, sys

root = sys.argv[1] if len(sys.argv) > 1 else "."
fails = 0


def check(ok, name, detail=""):
    global fails
    print("%s %s %s" % ("PASS" if ok else "FAIL", name, detail))
    fails += 0 if ok else 1


def probe(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type", "-of", "csv=p=0", path],
                       capture_output=True, text=True)
    kinds = r.stdout.split()
    return "video" in kinds and "audio" in kinds


refs_path = os.path.join(root, "refs.json")
check(os.path.exists(refs_path), "refs.json co mat")
refs = json.load(open(refs_path, encoding="utf-8")) if os.path.exists(refs_path) else []
check(len(refs) >= 50, "du >= 50 video", "n=%d" % len(refs))
ids = [r.get("id") for r in refs]
check(ids == ["ref_%02d" % i for i in range(1, len(refs) + 1)], "ma ref lien tuc ref_01..")
ts = [r.get("ts") or 0 for r in refs]
check(all(a >= b for a, b in zip(ts, ts[1:])), "xep moi nhat truoc")
check(all(t > 0 for t in ts), "moi video co ngay dang")
bad_file, bad_frames, bad_sheet, bad_shape = [], [], [], []
for r in refs:
    rid = r.get("id", "?")
    if not probe(os.path.join(root, "Reference folder", rid + ".mp4")):
        bad_file.append(rid)
    fdir = os.path.join(root, "skill_knowledge", "frames", rid)
    nf = len([x for x in os.listdir(fdir) if x.startswith("f_")]) if os.path.isdir(fdir) else 0
    nt = len([x for x in os.listdir(fdir) if x.startswith("t_")]) if os.path.isdir(fdir) else 0
    if nf != r.get("frames") or nf != nt or abs(nf - r.get("dur", 0)) > 2:
        bad_frames.append("%s(f=%d,t=%d,dur=%s)" % (rid, nf, nt, r.get("dur")))
    if not os.path.exists(os.path.join(root, "skill_knowledge", "frames", "sheets", rid + ".jpg")):
        bad_sheet.append(rid)
    if not (r.get("h", 0) > r.get("w", 1)):
        bad_shape.append("%s(%sx%s)" % (rid, r.get("w"), r.get("h")))
check(not bad_file, "ban 540p co hinh + tieng", ",".join(bad_file))
check(not bad_frames, "khung 1 khung/giay khop thoi luong", ",".join(bad_frames))
check(not bad_sheet, "du luoi tung video", ",".join(bad_sheet))
print("INFO video khong phai khung doc: %s" % (",".join(bad_shape) or "khong co"))
print("INFO tong thoi luong: %d s, tong khung: %d" % (sum(r.get("dur", 0) for r in refs), sum(r.get("frames", 0) for r in refs)))
sys.exit(1 if fails else 0)
