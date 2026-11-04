#!/usr/bin/env python3
"""Test beatcut trên nhạc thật trong music-lib/ (bỏ qua nếu thiếu file).

Đo thứ thực sự quan trọng với dựng video: mốc cắt phải nằm trên LƯỚI NHỊP —
khoảng cách 2 mốc là bội số nguyên của phách, sai số < 75 ms.
Chạy: python3 tools/beat-sync/test_real.py
"""

from __future__ import annotations

import glob
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import beatcut  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TOL = 0.075


def check(path: str) -> tuple[bool, str]:
    r = beatcut.analyze(path, min_cut=1.0)
    per = 60.0 / r["bpm"]
    gaps = [b - a for a, b in zip(r["cuts"], r["cuts"][1:])]
    if not gaps:
        return False, "không có đủ cut"
    errs = sorted(abs(g - max(1, round(g / per)) * per) for g in gaps)
    med = errs[len(errs) // 2]
    bad = sum(1 for e in errs if e > TOL)
    ok = r["cuts_count"] >= 4 and med <= 0.040 and bad <= max(1, len(errs) // 5)
    return ok, (f"{os.path.basename(path):24s} {r['bpm']:6.1f} bpm "
                f"cuts={r['cuts_count']:3d} lệch lưới med={med * 1000:.0f}ms "
                f"max={errs[-1] * 1000:.0f}ms ({bad}/{len(errs)} gap > {int(TOL * 1000)}ms)")


def main() -> int:
    files = sorted(glob.glob(os.path.join(ROOT, "music-lib", "moods", "*.mp3")))
    if not files:
        print("SKIP: không thấy music-lib/moods/*.mp3")
        return 0
    bad = 0
    for f in files:
        try:
            ok, msg = check(f)
        except Exception as e:  # noqa: BLE001
            ok, msg = False, f"{os.path.basename(f):24s} EXCEPTION {e}"
        print(("PASS " if ok else "FAIL ") + msg)
        bad += 0 if ok else 1
    print(f"\n{len(files) - bad}/{len(files)} pass")
    return 0 if bad == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
