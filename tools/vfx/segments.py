#!/usr/bin/env python3
"""Chia timeline thành đoạn nói + đoạn hiệu ứng, cắt đúng ranh giới câu.

Input: words.json (word timestamps), danh sách hiệu ứng [{kind, at, dur}]
Output: segments.json [{id, type, start, end, src, kind}]
"""
import argparse, json, sys
from pathlib import Path

MIN_GAP = 0.12          # giây, khoảng lặng tối thiểu để cắt
SNAP = 0.35             # giây, bán kính bắt về mốc từ gần nhất
MIN_SEG = 1.5           # đoạn ngắn hơn thì gộp


def load_words(p):
    d = json.load(open(p))
    out = []
    items = d if isinstance(d, list) else d.get("words", [])
    for w in items:
        s = w.get("start", w.get("s"))
        e = w.get("end", w.get("e"))
        if s is None or e is None:
            continue
        out.append((float(s), float(e), w.get("word", w.get("w", ""))))
    out.sort()
    return out


def gaps(words):
    """Trả về các mốc cắt hợp lệ: giữa hai từ có khoảng lặng >= MIN_GAP."""
    cuts = []
    for (s0, e0, _), (s1, e1, _) in zip(words, words[1:]):
        if s1 - e0 >= MIN_GAP:
            cuts.append((e0 + s1) / 2)
    return cuts


def snap(t, cuts):
    if not cuts:
        return t
    c = min(cuts, key=lambda x: abs(x - t))
    return c if abs(c - t) <= SNAP else t


def build(words, effects, total=None):
    cuts = gaps(words)
    end_all = total or (words[-1][1] if words else 0)
    ev = []
    for i, fx in enumerate(effects):
        s = snap(float(fx["at"]), cuts)
        e = snap(float(fx["at"]) + float(fx.get("dur", 5)), cuts)
        if e - s < 1.0:
            e = s + float(fx.get("dur", 5))
        ev.append({"id": f"fx{i+1}", "type": "effect", "kind": fx["kind"],
                   "start": round(s, 3), "end": round(min(e, end_all), 3)})
    ev.sort(key=lambda x: x["start"])

    merged, cur = [], 0.0
    for e in ev:
        if e["start"] - cur >= MIN_SEG:
            merged.append({"type": "talk", "start": round(cur, 3), "end": round(e["start"], 3)})
        merged.append(e)
        cur = e["end"]
    if end_all - cur >= MIN_SEG:
        merged.append({"type": "talk", "start": round(cur, 3), "end": round(end_all, 3)})
    for i, s in enumerate(merged):
        s["id"] = s.get("id") or f"t{i+1}"
        s["dur"] = round(s["end"] - s["start"], 3)
    return merged


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--words", required=True)
    ap.add_argument("--effects", default="[]", help='JSON: [{"kind":"e1","at":20,"dur":5}]')
    ap.add_argument("--total", type=float, default=None)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    words = load_words(a.words)
    if not words:
        sys.exit("words.json rỗng hoặc sai định dạng")
    segs = build(words, json.loads(a.effects), a.total)
    Path(a.out).parent.mkdir(parents=True, exist_ok=True)
    json.dump(segs, open(a.out, "w"), ensure_ascii=False, indent=1)
    talk = sum(s["dur"] for s in segs if s["type"] == "talk")
    fx = sum(s["dur"] for s in segs if s["type"] == "effect")
    print(f"{len(segs)} đoạn · nói {talk:.1f}s · hiệu ứng {fx:.1f}s · tổng {talk+fx:.1f}s")
    for s in segs:
        print(f"  {s['id']:5s} {s['type']:6s} {s['start']:7.2f} → {s['end']:7.2f}  {s.get('kind','')}")


if __name__ == "__main__":
    main()
