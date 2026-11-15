#!/usr/bin/env python3
"""Áp `<job>/input/fixes.json` vào danh sách từ ASR (F2a-2).

Hai luật:
1. Từ gốc bị thay = mọi từ có mốc BẮT ĐẦU trong [s0, s1) - kể cả từ kéo qua s1.
2. Lời mới nằm trong đúng các khoảng có tiếng của các từ bị thay (trừ vùng edits),
   chia theo độ dài ký tự -> không rải chữ vào chỗ lặng, bước cut không cắt mất chữ.
"""
from bisect import bisect_right

MIN_LEN = 0.02
MAX_JOIN = 0.30   # hai cụm có tiếng hở nhau <= 0.30 s thì nối làm một


def _subtract(iv, edits):
    """Bỏ phần giao với các khoảng edits khỏi (s, e)."""
    parts = [(iv[0], iv[1])]
    for a, b in edits:
        nxt = []
        for s, e in parts:
            if e <= a or s >= b:
                nxt.append((s, e))
                continue
            if s < a:
                nxt.append((s, a))
            if e > b:
                nxt.append((b, e))
        parts = nxt
    return [(s, e) for s, e in parts if e - s > MIN_LEN]


def blocks_of(words, idx, edits=()):
    """Gộp khoảng thời gian của các từ bị thay thành cụm liền tiếng (đã trừ edits)."""
    ivs = []
    for i in idx:
        ivs.extend(_subtract((words[i]["s"], words[i]["e"]), edits))
    ivs.sort()
    out = []
    for s, e in ivs:
        if out and s - out[-1][1] <= MAX_JOIN:
            out[-1] = (out[-1][0], max(out[-1][1], e))
        else:
            out.append((s, e))
    return out


def _weight(tok):
    return max(1, len(tok))


def place(tokens, blocks):
    """Chia token vào các cụm theo độ dài ký tự; mỗi token nằm trọn trong 1 cụm."""
    if not blocks or not tokens:
        return []
    total_d = float(sum(e - s for s, e in blocks))
    ws = [_weight(t) for t in tokens]
    total_w = float(sum(ws))
    edges, acc = [0.0], 0.0
    for s, e in blocks:
        acc += e - s
        edges.append(acc)
    groups = [[] for _ in blocks]
    cw = 0.0
    for tok, w in zip(tokens, ws):
        mid = total_d * (cw + w / 2.0) / total_w
        k = min(max(bisect_right(edges, mid) - 1, 0), len(blocks) - 1)
        groups[k].append(tok)
        cw += w
    out = []
    for (s, e), toks in zip(blocks, groups):
        if not toks:
            continue
        ws2 = [_weight(t) for t in toks]
        tot = float(sum(ws2))
        cur, run = s, 0.0
        for tok, w in zip(toks, ws2):
            run += w
            end = s + (e - s) * run / tot
            out.append({"w": tok, "s": round(cur, 3),
                        "e": round(max(cur + MIN_LEN, end), 3)})
            cur = end
    return out


def apply_fixes(words, fixes, edits=()):
    """fixes.json: [{"src":[s0,s1],"text":"..."}] - thay lời trong khoảng giây gốc."""
    changes = []
    for fx in fixes or []:
        try:
            s0, s1 = float(fx["src"][0]), float(fx["src"][1])
        except (KeyError, IndexError, TypeError, ValueError):
            continue
        text = str(fx.get("text", "")).strip()
        if not text or s1 <= s0:
            continue
        idx = [i for i, w in enumerate(words) if s0 <= w["s"] < s1]
        if idx:
            a, b = idx[0], idx[-1]
            old = " ".join(words[i]["w"] for i in idx)
            blocks = blocks_of(words, idx, edits)
            left = words[:a] + words[b + 1:]
        else:
            old = "<không có từ>"
            blocks = _subtract((s0, s1), edits)
            left = list(words)
        pos = 0
        while pos < len(left) and left[pos]["s"] < s0:
            pos += 1
        lo = left[pos - 1]["e"] if pos else 0.0
        hi = left[pos]["s"] if pos < len(left) else float("inf")
        blocks = [(max(s, lo), min(e, hi)) for s, e in blocks if e > lo and s < hi]
        blocks = [(s, e) for s, e in blocks if e - s > MIN_LEN]
        if not blocks:
            changes.append("fix %.2f-%.2f BỎ (không còn khoảng có tiếng): %s"
                           % (s0, s1, text))
            continue
        new = place(text.split(), blocks)
        words = left[:pos] + new + left[pos:]
        changes.append("fix %.2f-%.2f %s -> %s" % (s0, s1, old, text))
    return words, changes
