#!/usr/bin/env python3
"""Dời mốc thời gian của plan v1 sang bản cắt mới.

`retime_plan.py <plan_in> <words-final.json> <plan_out>`: mỗi sự kiện có `anchor`
được tìm từ cùng chữ gần mốc cũ nhất trong lời mới, rồi dời t0/t1/anchor.t và
`words[].t` cùng một độ lệch. Từ không tìm thấy thì giữ nguyên sự kiện và cảnh báo.
Ghi đè `words` trong plan bằng đường dẫn words-final mới.
"""
import json
import os
import re
import sys
import unicodedata
from pathlib import Path

WS = Path(__file__).resolve().parents[3]


def norm(s):
    s = unicodedata.normalize("NFC", str(s)).lower().strip()
    return re.sub(r"[^\w]+", "", s, flags=re.UNICODE)


def find_word(words, word, t_old):
    """Từ cùng chữ (đã chuẩn hoá) có mốc gần t_old nhất; None nếu không có."""
    key = norm(word)
    hits = [w for w in words if norm(w.get("w", "")) == key]
    if not hits:
        return None
    return min(hits, key=lambda w: abs(float(w.get("s", 0)) - float(t_old)))


def shift_event(ev, dt):
    for key in ("t0", "t1"):
        if isinstance(ev.get(key), (int, float)):
            ev[key] = round(float(ev[key]) + dt, 4)
    if isinstance(ev.get("anchor"), dict):
        ev["anchor"]["t"] = round(float(ev["anchor"]["t"]) + dt, 4)
    for item in ev.get("words") or []:
        if isinstance(item, dict) and isinstance(item.get("t"), (int, float)):
            item["t"] = round(float(item["t"]) + dt, 4)


def rel_to_ws(path):
    p = Path(path).resolve()
    try:
        return str(p.relative_to(WS))
    except ValueError:
        return str(p)


def main(argv):
    if len(argv) != 4:
        sys.stderr.write("usage: retime_plan.py <plan_in> <words-final.json> <plan_out>\n")
        return 2
    plan = json.load(open(argv[1], encoding="utf-8"))
    wj = json.load(open(argv[2], encoding="utf-8"))
    words = wj["words"] if isinstance(wj, dict) else wj
    moved = 0
    for ev in plan.get("events") or []:
        anchor = ev.get("anchor")
        if not isinstance(anchor, dict) or "t" not in anchor:
            continue
        hit = find_word(words, anchor.get("word", ""), anchor["t"])
        if hit is None:
            print(f"CANH BAO {ev.get('id')}: khong thay tu {anchor.get('word')!r}, giu nguyen moc")
            continue
        dt = float(hit["s"]) - float(anchor["t"])
        shift_event(ev, dt)
        moved += 1
        print(f"{ev.get('id')}: {dt:+.3f}s -> t0={ev['t0']:.3f} t1={ev['t1']:.3f}")
    plan["words"] = rel_to_ws(argv[2])
    Path(argv[3]).parent.mkdir(parents=True, exist_ok=True)
    Path(argv[3]).write_text(json.dumps(plan, ensure_ascii=False, indent=1) + "\n",
                             encoding="utf-8")
    print(f"retime_plan: {moved} su kien doi moc, words -> {plan['words']}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
