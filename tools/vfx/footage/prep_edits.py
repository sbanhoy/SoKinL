#!/usr/bin/env python3
"""Khoảng cắt theo `<job>/input/edits.json`: `[{"src":[s0,s1],"why":"..."}]`.

Mốc giây trên footage gốc. Dùng chung cho bước asr (bỏ từ) và bước cut (chặn biên đoạn),
để hai bước không lệch nhau về chỗ nào bị xoá.
"""
import json
from pathlib import Path


def load(job):
    try:
        doc = json.load(open(Path(job) / "input" / "edits.json", encoding="utf-8"))
    except (OSError, ValueError):
        return []
    out = []
    for e in doc if isinstance(doc, list) else []:
        r = e.get("src") if isinstance(e, dict) else e
        try:
            a, b = float(r[0]), float(r[1])
        except (TypeError, IndexError, ValueError, KeyError):
            continue
        if b > a:
            out.append((max(0.0, a), b))
    return sorted(out)


def inside(t, edits):
    return any(a <= t <= b for a, b in edits)


def trim(s, e, edits):
    """Bỏ phần giao với khoảng đã xoá; None nếu đoạn nằm trọn trong đó."""
    for a, b in edits:
        if e <= a or s >= b:
            continue
        if s < a and e > b:
            return None
        if s < a:
            e = a
        elif e > b:
            s = b
        else:
            return None
    return (s, e) if e - s > 0.05 else None


def drop_words(words, edits):
    """Bỏ từ có mốc giữa nằm trong khoảng đã xoá -> bước cut không còn gì để cắt."""
    if not edits:
        return words, 0
    keep = [w for w in words if not inside((w["s"] + w["e"]) / 2.0, edits)]
    return keep, len(words) - len(keep)
