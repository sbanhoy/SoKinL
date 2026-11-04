#!/usr/bin/env python3
"""Tự chọn cửa sổ hiệu ứng từ words.json — chỉ bám vào chỗ có số liệu thật.

Không bịa hiệu ứng: không tìm thấy số thì trả rỗng.

Dùng:
  python auto_effects.py --words footage-in/words.json --dry-run
  python auto_effects.py --words w.json --out plan.effects.json --max 2
"""
import argparse, json, re, sys
from pathlib import Path

MIN_MAG = 100.0        # số nhỏ hơn (1 câu, 2 bước) không đáng mở hiệu ứng
CLUSTER_GAP = 1.2      # giây, hai số cách nhau dưới ngưỡng này = cùng một cụm
MIN_SEP = 6.0          # giây, hai cửa sổ hiệu ứng phải cách nhau
DUR_MIN, DUR_MAX = 3.0, 5.0
LEAD = 0.4             # vào sớm hơn lúc nói số

UNIT = {"k": 1e3, "nghìn": 1e3, "ngàn": 1e3, "m": 1e6, "triệu": 1e6,
        "tỷ": 1e9, "tỉ": 1e9, "%": 1.0}
DIGIT = {"không": 0, "một": 1, "mốt": 1, "hai": 2, "ba": 3, "bốn": 4, "tư": 4,
         "năm": 5, "lăm": 5, "sáu": 6, "bảy": 7, "tám": 8, "chín": 9}
SCALE_WORD = {"mươi": 10, "trăm": 100, "nghìn": 1e3, "ngàn": 1e3,
              "triệu": 1e6, "tỷ": 1e9, "tỉ": 1e9}
SO = {"xếp hạng", "top", "chọn", "so sánh", "hơn", "đứng đầu", "nhất"}

NUM_RE = re.compile(r"\d+(?:[.,]\d+)?")
TAIL = re.compile(r"[^\w%.,]+$")


def clean(w):
    return TAIL.sub("", str(w).strip())


def mag_of(digits, unit):
    """'71,8' + 'k' -> 71800. Dấu phẩy là dấu thập phân kiểu Việt."""
    s = digits.replace(".", "").replace(",", ".") if digits.count(",") == 1 and digits.count(".") == 0 \
        else digits.replace(",", "")
    try:
        v = float(s)
    except ValueError:
        return None
    return v * UNIT.get((unit or "").lower(), 1.0)


def word_number(tokens):
    """Đọc số viết bằng chữ: 'ba triệu' -> 3e6, 'hai mươi' -> 20. None nếu không phải số."""
    val, cur, seen = 0.0, 0.0, False
    for t in tokens:
        t = t.lower()
        if t in DIGIT:
            cur = DIGIT[t]; seen = True
        elif t in SCALE_WORD:
            sc = SCALE_WORD[t]
            if sc in (10, 100):
                cur = (cur or 1) * sc
            else:
                val += (cur or 1) * sc
                cur = 0.0
            seen = True
        else:
            return None
    return (val + cur) if seen else None


def load_words(path):
    d = json.load(open(path))
    items = d if isinstance(d, list) else d.get("words", [])
    out = []
    for w in items:
        s = w.get("start", w.get("s")); e = w.get("end", w.get("e"))
        if s is None or e is None:
            continue
        out.append({"w": clean(w.get("word", w.get("w", ""))), "s": float(s), "e": float(e)})
    out.sort(key=lambda x: x["s"])
    return out


def find_numbers(words):
    """[(start, end, magnitude, text)] cho mọi mốc số liệu."""
    hits, i = [], 0
    while i < len(words):
        tok = words[i]["w"]
        m = NUM_RE.search(tok)
        if m:
            rest = tok[m.end():].strip(" .,;:")
            unit = (rest.split()[0].lower() if rest.split() else "")
            if unit not in UNIT:      # "5 và 6 GHz" không phải số liệu có đơn vị
                unit = ""
            mag = mag_of(m.group(0), unit)
            if mag is not None and (mag >= MIN_MAG or unit):
                hits.append([words[i]["s"], words[i]["e"], mag, tok[:40]])
            i += 1
            continue
        # số viết bằng chữ, tối đa 2 token
        for n in (2, 1):
            chunk = [x["w"] for x in words[i:i + n]]
            v = word_number(chunk)
            if v is not None and v >= MIN_MAG:
                hits.append([words[i]["s"], words[i + n - 1]["e"], v, " ".join(chunk)])
                i += n
                break
        else:
            i += 1
    return hits


def cluster(hits):
    groups, cur = [], []
    for h in hits:
        if cur and h[0] - cur[-1][1] > CLUSTER_GAP:
            groups.append(cur); cur = []
        cur.append(h)
    if cur:
        groups.append(cur)
    return groups


def kind_for(g, groups, words, total):
    ctx = " ".join(w["w"].lower() for w in words
                   if g[0][0] - 3 <= w["s"] <= g[-1][1] + 3)
    if any(k in ctx for k in SO):
        return "tier-list"
    near = [o for o in groups if o is not g and abs(o[0][0] - g[0][0]) <= 3.0]
    if near:
        return "over-the-shoulder"
    if max(h[2] for h in g) >= MIN_MAG and len(g) == 1:
        return "glass-graph"
    return None


def detect(words, max_n=2, total=None):
    if not words:
        return []
    hits = find_numbers(words)
    if not hits:
        return []
    total = total or words[-1]["e"]
    groups = cluster(hits)
    cand = []
    for g in groups:
        kind = kind_for(g, groups, words, total)
        if not kind:
            continue
        start = max(0.0, g[0][0] - LEAD)
        end = min(total, g[-1][1] + 1.2)
        dur = min(DUR_MAX, max(DUR_MIN, end - start))
        start = min(start, max(0.0, total - dur))
        mag = max(h[2] for h in g)
        label = ", ".join(h[3] for h in g[:3])
        cand.append({"kind": kind, "at": round(start, 2), "dur": round(dur, 2),
                     "_mag": mag, "why": f"nói «{label}» lúc {g[0][0]:.1f}s"})
    cand.sort(key=lambda c: -c["_mag"])
    out = []
    for c in cand:
        if len(out) >= max_n:
            break
        if any(abs(c["at"] - o["at"]) < MIN_SEP for o in out):
            continue
        c.pop("_mag")
        out.append(c)
    out.sort(key=lambda c: c["at"])
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--words", required=True)
    ap.add_argument("--out", default=None)
    ap.add_argument("--max", type=int, default=2)
    ap.add_argument("--total", type=float, default=None)
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()
    if not Path(a.words).exists():
        sys.exit(f"không thấy words.json: {a.words}")
    try:
        words = load_words(a.words)
    except (json.JSONDecodeError, KeyError) as ex:
        sys.exit(f"words.json không đọc được: {ex}")
    if not words:
        sys.exit("words.json không có mốc từ nào (cần khoá 'words' hoặc list [{w,s,e}])")
    fx = detect(words, a.max, a.total)
    if not fx:
        print("không tìm thấy mốc số liệu nào — không mở hiệu ứng (đúng luật: không bịa)")
        return 0
    if not a.dry_run and a.out:
        Path(a.out).parent.mkdir(parents=True, exist_ok=True)
        json.dump([{k: f[k] for k in ("kind", "at", "dur", "why")} for f in fx],
                  open(a.out, "w"), ensure_ascii=False, indent=1)
        print("ghi", a.out)
    print(f"{'at':>7} {'dur':>5}  kind                why")
    for f in fx:
        print(f"{f['at']:7.2f} {f['dur']:5.2f}  {f['kind']:18s}  {f['why']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
