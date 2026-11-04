#!/usr/bin/env python3
"""srt-from-align.py — sinh captions.srt từ word-alignment của pipeline SoKinL AI.

    python3 tools/srt-from-align.py <project_dir> [--out out/captions.srt]
                                    [--max-chars 42] [--max-words 5] [--min-dur 0.8]

Đọc `<project>/data/align/s*.json` (bỏ file take), flatten words theo `from`, chia cue
2–5 từ, cắt khi gặp dấu câu / gap > 0.5s / vượt 42 ký tự, rồi ghi SRT UTF-8 LF.

Chỉ dùng dữ liệu có thật trong align: không bịa chữ, không bịa timing.
"""
import argparse
import glob
import json
import os
import re
import subprocess
import sys

PUNCT_END = re.compile(r"[.,!?…:;]$")
GAP_BREAK = 0.5


def video_duration(path):
    if not os.path.exists(path):
        return None
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=nw=1:nk=1", path],
        capture_output=True, text=True,
    )
    try:
        return float(out.stdout.strip())
    except ValueError:
        return None


def load_words(project):
    files = sorted(glob.glob(os.path.join(project, "data", "align", "*.json")))
    scenes = []
    for path in files:
        base = os.path.basename(path)
        if base.startswith("_take") or base.startswith("take"):
            continue
        try:
            with open(path, encoding="utf-8") as f:
                data = json.load(f)
        except (OSError, json.JSONDecodeError) as exc:
            print(f"[WARN] bỏ {base}: {exc}", file=sys.stderr)
            continue
        words = data.get("words") or []
        if not words:
            continue
        scenes.append({"from": float(data.get("from") or 0), "to": float(data.get("to") or 0),
                       "words": words, "file": base})
    scenes.sort(key=lambda s: s["from"])
    flat = []
    for scene in scenes:
        base = scene["from"]
        for w in scene["words"]:
            text = (w.get("t") or "").strip()
            if not text:
                continue
            # s/e trong align là giây TƯƠNG ĐỐI theo scene → cộng mốc `from`.
            flat.append({"t": text, "s": base + float(w["s"]), "e": base + float(w["e"])})
    flat.sort(key=lambda w: w["s"])
    end_cap = max((s["to"] for s in scenes), default=None)
    return flat, end_cap, scenes


def build_cues(words, max_chars=42, max_words=5, min_dur=0.8):
    cues = []
    cur = []

    def flush():
        nonlocal cur
        if cur:
            cues.append(cur)
            cur = []

    for i, w in enumerate(words):
        cur.append(w)
        nxt = words[i + 1] if i + 1 < len(words) else None
        text = " ".join(x["t"] for x in cur)
        gap = (nxt["s"] - w["e"]) if nxt else 0
        dur = w["e"] - cur[0]["s"]
        if (len(cur) >= max_words or PUNCT_END.search(w["t"]) or gap > GAP_BREAK
                or (nxt and len(text) + 1 + len(nxt["t"]) > max_chars) or dur >= 6.0):
            flush()
    flush()

    # Cue 1 từ: gộp với cue trước/sau nếu vẫn ≤ max_chars để đúng luật 2–5 từ.
    merged = []
    for cue in cues:
        if len(cue) == 1 and merged and len(" ".join(x["t"] for x in merged[-1] + cue)) <= max_chars \
                and len(merged[-1]) < max_words and cue[0]["s"] - merged[-1][-1]["e"] <= GAP_BREAK:
            merged[-1] = merged[-1] + cue
        else:
            merged.append(cue)
    return merged


def to_srt(cues, end_cap=None, min_dur=0.8):
    lines, prev_end = [], -1.0
    for n, cue in enumerate(cues, 1):
        start = cue[0]["s"]
        end = cue[-1]["e"]
        if start < prev_end + 0.04:
            start = prev_end + 0.04
        if end < start + min_dur:
            end = start + min_dur
        if n < len(cues):
            nxt = cues[n][0]["s"]
            if end > nxt - 0.04:
                end = max(start + 0.2, nxt - 0.04)
        prev_end = end
        if end_cap and end > end_cap:
            end = end_cap
            start = min(start, end - 0.3)
        text = " ".join(x["t"] for x in cue).strip()
        lines.append(f"{n}\n{ts(start)} --> {ts(end)}\n{text}\n")
    return "\n".join(lines)


def ts(sec):
    if sec < 0:
        sec = 0
    ms = int(round(sec * 1000))
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--out", default="out/captions.srt")
    ap.add_argument("--max-chars", type=int, default=42)
    ap.add_argument("--max-words", type=int, default=5)
    ap.add_argument("--min-dur", type=float, default=0.8)
    args = ap.parse_args()

    words, end_cap, scenes = load_words(args.project)
    if not words:
        print(f"KHÔNG CÓ ALIGN: {args.project}", file=sys.stderr)
        return 2
    cues = build_cues(words, args.max_chars, args.max_words, args.min_dur)
    srt = to_srt(cues, end_cap, args.min_dur)
    out = args.out if os.path.isabs(args.out) else os.path.join(args.project, args.out)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, "w", encoding="utf-8", newline="\n") as f:
        f.write(srt)
    dur = video_duration(os.path.join(args.project, "out", "master-9x16.mp4"))
    print(f"{args.project}: {len(scenes)} scene · {len(words)} từ · {len(cues)} cue"
          f" · {cues[-1][-1]['e']:.2f}s/{dur if dur else '?'}s → {out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
