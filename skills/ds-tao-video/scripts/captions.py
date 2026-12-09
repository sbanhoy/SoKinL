#!/usr/bin/env python3
"""captions.py — gom mốc thời gian cấp TỪ thành phụ đề 2-5 từ/cụm (9:16).

Vì sao: caption chỉ đẹp khi bám đúng giọng thật. Nguồn timing tốt nhất là
word-boundary của TTS (`tts-vi.sh`) hoặc word timestamps của whisper.

Vào:
  --input captions.raw.srt   # edge-tts --write-subtitles (mỗi cue = 1 từ)
  --input whisper.json       # whisper --output_format json (segments[].words[])
  --input whisper.srt        # SRT câu (không có timing từ) -> chia theo tỉ lệ ký tự
Ra:
  --out captions.srt         # cụm 2-5 từ, ≤2 dòng, ≤20 ký tự/dòng, không chồng nhau
  --words words.json         # từng từ + timing (Remotion / QC / karaoke)

Ví dụ:
  python3 captions.py --input out/vo.raw.srt --out out/captions.srt
  python3 captions.py --input out/vo.raw.srt --out out/captions.srt --chunk-max 4

Mã thoát: 0 = PASS, 1 = không đọc được / 0 cue.
"""
import argparse
import json
import re
import sys
from pathlib import Path

SRT_RE = re.compile(
    r"(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})[,.](\d{3})"
)
PUNCT = ".!?…;:"
MAX_LINES = 2


def parse_ts(groups):
    h, m, s, ms = (int(x) for x in groups)
    return h * 3600 + m * 60 + s + ms / 1000.0


def parse_srt(path):
    """Trả về list (start, end, text). Không tin thứ tự, sort theo start."""
    raw = Path(path).read_text(encoding="utf-8-sig", errors="replace")
    cues, cur = [], None
    for line in raw.splitlines():
        line = line.strip()
        if not line:
            continue
        m = SRT_RE.search(line)
        if m:
            cur = [parse_ts(m.groups()[:4]), parse_ts(m.groups()[4:]), ""]
            continue
        if cur is not None and not line.isdigit():
            cur[2] = (cur[2] + " " + line).strip()
            cues.append(tuple(cur))
            cur = None
    cues = [(s, e, t) for s, e, t in cues if t]
    cues.sort(key=lambda c: c[0])
    return cues


def parse_whisper_json(path):
    data = json.loads(Path(path).read_text(encoding="utf-8", errors="replace"))
    words = []
    if isinstance(data, dict) and data.get("segments"):
        for seg in data["segments"]:
            for w in seg.get("words") or []:
                t = (w.get("word") or "").strip()
                if t:
                    words.append((float(w["start"]), float(w["end"]), t))
    elif isinstance(data, dict) and data.get("words"):
        for w in data["words"]:
            t = (w.get("word") or w.get("text") or "").strip()
            if t:
                words.append((float(w["start"]), float(w["end"]), t))
    return sorted(words, key=lambda w: w[0])


def srt_to_words(cues):
    """SRT câu -> word list. Cue nhiều chữ: chia thời gian theo tỉ lệ ký tự."""
    words = []
    for s, e, text in cues:
        toks = text.split()
        if not toks:
            continue
        if len(toks) == 1:
            words.append((s, e, toks[0]))
            continue
        total = sum(len(t) for t in toks) or 1
        t = s
        for tok in toks:
            d = (e - s) * len(tok) / total
            words.append((t, t + d, tok))
            t += d
    return words


def flush(cur, cues, *, chunk_min, chunk_max, max_chars, min_dur, max_dur):
    """Đóng cụm hiện tại thành 1 cue; trả về cụm mới rỗng."""
    if not cur:
        return []
    start, end = cur[0][0], cur[-1][1]
    text = " ".join(w[2] for w in cur).strip()
    # gộp cụm quá ngắn vào cue trước nếu sát nhau (tránh nhấp nháy)
    if len(cur) < chunk_min and cues and (start - cues[-1][1]) < 0.15:
        ps, pe, pt = cues[-1]
        merged = pt + " " + text
        if len(merged) <= max_chars * MAX_LINES and len(cur) + len(pt.split()) <= chunk_max + 1:
            cues[-1] = (ps, min(max(end, pe), max_dur + ps), merged)
            return []
    end = min(end, start + max_dur)
    end = max(end, start + min_dur)
    if cues and start < cues[-1][1]:
        start = cues[-1][1]
    cues.append((start, end, text))
    return []


def chunk_words(words, *, chunk_min, chunk_max, max_chars, min_dur, max_dur, gap):
    cues, cur = [], []
    for i, w in enumerate(words):
        cur.append(w)
        text = " ".join(x[2] for x in cur)
        nxt_gap = (words[i + 1][0] - w[1]) if i + 1 < len(words) else 99.0
        hard_break = (
            len(cur) >= chunk_max
            or len(text) > max_chars * MAX_LINES
            or (w[2] and w[2][-1] in PUNCT)
            or nxt_gap > gap
        )
        if hard_break:
            cur = flush(cur, cues, chunk_min=chunk_min, chunk_max=chunk_max,
                        max_chars=max_chars, min_dur=min_dur, max_dur=max_dur)
    if cur:
        flush(cur, cues, chunk_min=chunk_min, chunk_max=chunk_max,
              max_chars=max_chars, min_dur=min_dur, max_dur=max_dur)
    return cues


def wrap(text, max_chars, max_lines=MAX_LINES):
    """Cân dòng: tránh kiểu 'đừng bắt đầu bằng' / 'phần' (dòng mồ côi)."""
    words = text.split()
    if len(text) <= max_chars or len(words) < 2 or max_lines < 2:
        return [text] if len(text) <= max_chars else [text[:max_chars], text[max_chars:]]
    best = None
    for i in range(1, len(words)):
        a = " ".join(words[:i])
        b = " ".join(words[i:])
        score = (max(len(a), len(b)), abs(len(a) - len(b)))
        if best is None or score < best[0]:
            best = (score, a, b)
    if best[0][0] <= max_chars:
        return [best[1], best[2]]
    # không cân được trong 2 dòng -> cắt tham lam
    lines, cur = [], ""
    for word in words:
        cand = (cur + " " + word).strip()
        if cur and len(cand) > max_chars:
            lines.append(cur)
            cur = word
        else:
            cur = cand
    if cur:
        lines.append(cur)
    return lines


def fmt_ts(t):
    ms = int(round(t * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def write_srt(cues, path, max_chars):
    out = []
    for i, (s, e, text) in enumerate(cues, 1):
        lines = wrap(text, max_chars)
        out.append(f"{i}\n{fmt_ts(s)} --> {fmt_ts(e)}\n" + "\n".join(lines) + "\n")
    Path(path).write_text("\n".join(out), encoding="utf-8")


def main():
    p = argparse.ArgumentParser(description="Word timings -> captions 9:16")
    p.add_argument("--input", required=True)
    p.add_argument("--out", required=True, help="captions.srt")
    p.add_argument("--words", default=None, help="words.json (tuỳ chọn)")
    p.add_argument("--chunk-min", type=int, default=2)
    p.add_argument("--chunk-max", type=int, default=5)
    p.add_argument("--max-chars", type=int, default=20, help="ký tự mỗi dòng")
    p.add_argument("--min-dur", type=float, default=0.6)
    p.add_argument("--max-dur", type=float, default=2.8)
    p.add_argument("--gap", type=float, default=0.6, help="ngắt cụm khi lặng > giây")
    a = p.parse_args()

    src = Path(a.input)
    if not src.exists():
        print(f"FAIL: không thấy {src}", file=sys.stderr)
        return 1
    if src.suffix.lower() == ".json":
        words = parse_whisper_json(src)
    elif src.suffix.lower() == ".srt":
        cues = parse_srt(src)
        words = srt_to_words(cues)
    else:
        print("FAIL: chỉ nhận .srt hoặc .json (whisper)", file=sys.stderr)
        return 1
    words = [w for w in words if w[1] > w[0]]
    if not words:
        print("FAIL: 0 từ có timing", file=sys.stderr)
        return 1

    cues = chunk_words(words, chunk_min=a.chunk_min, chunk_max=a.chunk_max,
                       max_chars=a.max_chars, min_dur=a.min_dur,
                       max_dur=a.max_dur, gap=a.gap)
    Path(a.out).parent.mkdir(parents=True, exist_ok=True)
    write_srt(cues, a.out, a.max_chars)
    if a.words:
        Path(a.words).write_text(
            json.dumps([{"start": round(s, 3), "end": round(e, 3), "text": t}
                        for s, e, t in words], ensure_ascii=False, indent=1),
            encoding="utf-8")

    durs = [e - s for s, e, _ in cues]
    chars = [len(t) for _, _, t in cues]
    total = max(e for _, e, _ in cues) - min(s for s, _, _ in cues)
    warn = sum(1 for d in durs if d < a.min_dur - 0.01) + sum(1 for d in durs if d > a.max_dur + 0.01)
    print(f"OK {Path(a.out).name}: {len(cues)} cụm / {total:.1f}s | "
          f"từ/cụm {len(words)/len(cues):.1f} | ký tự max {max(chars)} | "
          f"dài {min(durs):.2f}-{max(durs):.2f}s | WARN {warn}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
