#!/usr/bin/env python3
"""remap_plan.py — đổi plan.json (giờ FOOTAGE GỐC) sang plan-render.json (giờ BẢN CẮT).

Vì sao cần: `run.py --plan <file>` nạp plan nguyên xi, KHÔNG gọi remap_plan_to_timeline
(chỉ nhánh tự lập plan mới remap — run.py dòng 377-381). Hệ quả: bump đặt theo giây footage
sẽ hiện lệch trên bản đã cắt bỏ khoảng lặng.

EDL ở đây dựng đúng theo cách run.py dựng: mỗi cue SRT = 1 đoạn, nối liền nhau.
Chạy sau build_inputs.py, trước run.py:
    python3 du-an-02/build_inputs.py && python3 du-an-02/remap_plan.py
"""
from __future__ import annotations
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
STUDIO = ROOT.parent / "video-kit-vn" / "studio"
sys.path.insert(0, str(STUDIO))
from content_plan import remap_plan_to_timeline  # noqa: E402


def srt_seconds(x: str) -> float:
    h, m, rest = x.replace(",", ".").split(":")
    return int(h) * 3600 + int(m) * 60 + float(rest)


def main() -> int:
    blocks = (ROOT / "src-cut.srt").read_text(encoding="utf-8").strip().split("\n\n")
    segments, t = [], 0.0
    for blk in blocks:
        lines = [l for l in blk.splitlines() if l.strip()]
        tline = next(l for l in lines if "-->" in l)
        a, b = (srt_seconds(p.strip()) for p in tline.split("-->"))
        segments.append({"start": round(t, 3), "src_start": a, "src_end": b})
        t += b - a
    edl = {"duration": round(t, 3), "segments": segments}

    plan = json.loads((ROOT / "plan.json").read_text(encoding="utf-8"))
    out = remap_plan_to_timeline(plan, edl)
    (ROOT / "plan-render.json").write_text(
        json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8"
    )
    lost = len(plan.get("bumps", [])) - len(out.get("bumps", []))
    print(f"EDL {edl['duration']}s · beats {len(out.get('beats', []))} · bumps {len(out.get('bumps', []))} (rơi {lost})")
    for b in out.get("bumps", []):
        print(f"  {b['id']:>3} {b['start']:6.2f}–{b['start']+b['dur']:6.2f}  {b.get('title','')}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
