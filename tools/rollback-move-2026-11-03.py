#!/usr/bin/env python3
"""Rollback lần chuẩn hoá thư mục 2026-11-03.

Đọc .agents/state/move-manifest-2026-11-03.json, đưa từng thư mục
kits/<x>, labs/<x> về lại root. Thư mục đã xoá (con-noi-i-very-like-2/-3,
dsadsadsadsad) không khôi phục được — script chỉ báo lại.

Dùng: python3 tools/rollback-move-2026-11-03.py [--dry]
"""
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MANIFEST = os.path.join(ROOT, ".agents/state/move-manifest-2026-11-03.json")
dry = "--dry" in sys.argv

moves = [m for m in json.load(open(MANIFEST)) if m["action"] == "move"]
deleted = [m["path"] for m in json.load(open(MANIFEST)) if m["action"] == "delete"]

errors, done = [], 0
for m in moves:
    src, dst = os.path.join(ROOT, m["to"]), os.path.join(ROOT, m["from"])
    if not os.path.isdir(src):
        errors.append(f"thiếu nguồn: {m['to']}")
        continue
    if os.path.lexists(dst):
        errors.append(f"đích đã có: {m['from']}")
        continue
    if not dry:
        os.rename(src, dst)
    done += 1

if not dry:
    for folder in ("kits", "labs"):
        p = os.path.join(ROOT, folder)
        if os.path.isdir(p) and not os.listdir(p):
            os.rmdir(p)

print(f"{'[dry] ' if dry else ''}đưa về root: {done}/{len(moves)}")
for e in errors:
    print("  lỗi:", e)
print("đã xoá vĩnh viễn, không khôi phục:", ", ".join(deleted))
print("nhớ: git checkout tools/kit-package-report.mjs tools/gsap-gate/baseline.json")
