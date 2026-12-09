#!/usr/bin/env python3
"""viet_style_check.py — DS Viết style checker.

Stdlib only. Flags clichés, abstract emotion words, long sentences,
repeated words and format issues. It does not judge taste; use the rubric.

Usage:
  python scripts/viet_style_check.py --mode prose --file draft.md
  python scripts/viet_style_check.py --mode poetry --file poem.md
  python scripts/viet_style_check.py --mode screenplay --file scene.md
  cat draft.md | python scripts/viet_style_check.py --mode prose
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from collections import Counter
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
REF = BASE / "references"

INTENSIFIERS = [
    "rất", "vô cùng", "quá", "lắm", "thật", "hết sức", "cực kỳ",
    "tuyệt vời", "hoàn hảo", "vô vàn", "muôn vàn", "khủng khiếp",
]

WORD_RE = re.compile(r"[^\W\d_]+", re.UNICODE)
SENT_SPLIT = re.compile(r"(?<=[.!?…])\s+|\n+")
SCENE_HEAD = re.compile(r"^\s*(INT|EXT|NỘI|NGOẠI|CẢNH|SCENE)\b", re.IGNORECASE)


def load_list(name: str) -> list[str]:
    path = REF / name
    if not path.exists():
        return []
    out: list[str] = []
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#"):
            out.append(line.casefold())
    return out


def words(text: str) -> list[str]:
    return [w.casefold() for w in WORD_RE.findall(text)]


def split_sentences(text: str, mode: str) -> list[str]:
    if mode == "poetry":
        lines = [line.strip() for line in text.splitlines() if line.strip()]
        if len(lines) > 1:
            return lines
    return [s.strip() for s in SENT_SPLIT.split(text) if s.strip()]


def cliche_hits(text: str, phrases: list[str]) -> list[dict]:
    hits: list[dict] = []
    for lineno, line in enumerate(text.splitlines(), 1):
        low = line.casefold()
        for phrase in phrases:
            start = low.find(phrase)
            while start != -1:
                hits.append({
                    "line": lineno,
                    "phrase": phrase,
                    "context": line[max(0, start - 35): start + len(phrase) + 35].strip(),
                })
                start = low.find(phrase, start + len(phrase))
    return hits


def metrics(text: str, mode: str) -> dict:
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    clean_lines = [re.sub(r"^[#*\s]+", "", line).strip() for line in lines]
    scene_heads = [line for line in clean_lines if SCENE_HEAD.match(line)]
    body_text = "\n".join(line for line in clean_lines if not SCENE_HEAD.match(line))
    ws = words(body_text)
    sents = split_sentences(body_text, mode)
    sent_lengths = [len(words(s)) for s in sents]
    word_count = len(ws)
    cliches = cliche_hits(text, load_list("cliches-vi.txt"))

    abstract_counts: Counter[str] = Counter()
    low = text.casefold()
    for phrase in load_list("abstract-vi.txt"):
        count = low.count(phrase)
        if count:
            abstract_counts[phrase] += count
    abstract_count = sum(abstract_counts.values())

    stops = set(load_list("stopwords-vi.txt"))
    content = [w for w in ws if w not in stops and len(w) > 1]
    repeated = Counter(content).most_common(8)
    intensifier_hits = [i for i in INTENSIFIERS if i.casefold() in low]

    # Dialogue: colon lines, or lines following an ALL-CAPS character cue.
    dialogue_count = 0
    for idx, raw in enumerate(lines):
        if raw.startswith("#"):
            continue
        line = raw.lstrip("*_>-| ").strip()
        line = line.replace("*", "").replace("_", "").replace("`", "").strip()
        if not line or SCENE_HEAD.match(line):
            continue
        if ":" in line:
            dialogue_count += 1
            continue
        cue = re.sub(r"\([^)]*\)", "", line).strip()
        if cue.isupper() and 1 <= len(words(cue)) <= 6:
            j = idx + 1
            while j < len(lines) and lines[j] and not lines[j].isupper():
                dialogue_count += 1
                j += 1

    parentheticals = re.findall(r"\([^)]*\)", text)

    return {
        "mode": mode,
        "characters": len(text),
        "words": word_count,
        "sentences": len(sents),
        "lines": len(lines),
        "avg_sentence_words": round(sum(sent_lengths) / len(sent_lengths), 1) if sent_lengths else 0,
        "max_sentence_words": max(sent_lengths) if sent_lengths else 0,
        "long_sentences": sum(1 for n in sent_lengths if n > 35),
        "cliches": cliches,
        "cliche_count": len(cliches),
        "abstract_hits": dict(abstract_counts.most_common()),
        "abstract_count": abstract_count,
        "abstract_density_100w": round(100 * abstract_count / word_count, 2) if word_count else 0,
        "intensifiers": intensifier_hits,
        "repeated": repeated,
        "scene_headings": len(scene_heads),
        "dialogue_lines": dialogue_count,
        "dialogue_ratio": round(dialogue_count / max(len(lines), 1), 2),
        "parentheticals": len(parentheticals),
    }


def warnings(m: dict) -> list[str]:
    out: list[str] = []
    if m["cliche_count"] > 2:
        out.append(f"Có {m['cliche_count']} cụm mòn/cliché. Cắt hoặc đổi thành hình cụ thể.")
    if m["abstract_density_100w"] > 3.0:
        out.append(
            f"Mật độ từ cảm xúc trừu tượng {m['abstract_density_100w']}/100 từ. "
            "Thay bằng hành động, đồ vật, cử chỉ."
        )
    if m["avg_sentence_words"] > 28:
        out.append(f"Câu trung bình {m['avg_sentence_words']} từ. Ngắt câu, đọc to.")
    if m["long_sentences"] > 0 and m["sentences"] and m["long_sentences"] / m["sentences"] > 0.25:
        out.append(f"{m['long_sentences']} câu >35 từ. Kiểm tra nhịp.")
    if m["repeated"]:
        top, count = m["repeated"][0]
        if count >= 4:
            out.append(f"Từ lặp nhiều: “{top}” ×{count}. Đa dạng hóa hoặc cắt.")
    if m["intensifiers"]:
        out.append("Có từ nhấn mạnh: " + ", ".join(m["intensifiers"]) + ". Bỏ bớt nếu không cần.")
    if m["mode"] == "poetry":
        if m["lines"] < 4:
            out.append("Dưới 4 dòng: quá ngắn để chấm nhịp; viết thêm bản khác.")
        if m["lines"] and m["words"] / m["lines"] > 14:
            out.append("Dòng trung bình >14 chữ: kiểm tra nhịp, cắt chữ.")
    if m["mode"] == "screenplay":
        if m["scene_headings"] == 0:
            out.append("Không thấy scene heading (INT./EXT./NỘI./NGOẠI.). Kiểm tra format.")
        if m["dialogue_lines"] == 0:
            out.append("Không thấy dòng thoại. Nếu là cảnh câm, ghi rõ.")
    return out


def render_markdown(m: dict, warns: list[str]) -> str:
    lines: list[str] = []
    lines.append(f"# Viet Style Check — {m['mode']}")
    lines.append("")
    lines.append("## Metrics")
    lines.append("")
    lines.append("| Metric | Value |")
    lines.append("|---|---:|")
    for key in [
        "characters", "words", "sentences", "lines", "avg_sentence_words",
        "max_sentence_words", "long_sentences", "cliche_count",
        "abstract_count", "abstract_density_100w", "scene_headings",
        "dialogue_lines", "dialogue_ratio", "parentheticals",
    ]:
        lines.append(f"| {key} | {m[key]} |")
    lines.append("")

    lines.append("## Cliché / cụm mòn")
    if m["cliches"]:
        for h in m["cliches"][:20]:
            lines.append(f"- dòng {h['line']}: “{h['phrase']}” — …{h['context']}…")
    else:
        lines.append("- Không phát hiện.")
    lines.append("")

    lines.append("## Từ cảm xúc trừu tượng")
    if m["abstract_hits"]:
        counts = list(m["abstract_hits"].items())[:12]
        lines.append("- " + ", ".join(f"{w} ×{c}" for w, c in counts))
        lines.append(f"- Mật độ: {m['abstract_density_100w']}/100 từ.")
    else:
        lines.append("- Không phát hiện.")
    lines.append("")

    lines.append("## Từ lặp")
    if m["repeated"]:
        lines.append("- " + ", ".join(f"{w} ×{c}" for w, c in m["repeated"]))
    else:
        lines.append("- Không có.")
    lines.append("")

    lines.append("## Cảnh báo")
    if warns:
        for w in warns:
            lines.append(f"- {w}")
    else:
        lines.append("- Không có cảnh báo cơ học. Vẫn phải chấm rubric và đọc to.")
    lines.append("")

    lines.append("## Gợi ý sửa")
    lines.append("1. Cắt 20–30% chữ; bắt đầu từ câu dài nhất.")
    lines.append("2. Đổi 1 tính từ cảm xúc thành 1 hành động/đồ vật cụ thể.")
    lines.append("3. Đọc to; sửa chỗ phải lấy hơi giữa từ.")
    lines.append("4. Chấm rubric 6 tiêu chí; nếu cliché > 3, viết lại từ tứ.")
    return "\n".join(lines) + "\n"


def main() -> int:
    parser = argparse.ArgumentParser(description="DS Viết style checker")
    parser.add_argument("--mode", choices=["prose", "poetry", "screenplay"], default="prose")
    parser.add_argument("--file", help="Path to a UTF-8 text file")
    parser.add_argument("--text", help="Inline text")
    parser.add_argument("--json", action="store_true", help="Print JSON instead of Markdown")
    args = parser.parse_args()

    if args.text is not None:
        text = args.text
    elif args.file:
        text = Path(args.file).read_text(encoding="utf-8")
    else:
        text = sys.stdin.read()

    if not text.strip():
        print("No input. Pass --text, --file, or stdin.", file=sys.stderr)
        return 2

    m = metrics(text, args.mode)
    warns = warnings(m)

    if args.json:
        print(json.dumps({"metrics": m, "warnings": warns}, ensure_ascii=False, indent=2))
    else:
        print(render_markdown(m, warns))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
