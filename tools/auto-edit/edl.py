"""Hợp nhất các cắt thành EDL: guard, gộp, ghi edl.json + edl.md."""
from __future__ import annotations

import json
import math
from pathlib import Path

from probe import MediaInfo
from rules import Cut
from transcribe import Sentence, Word

VERSION = "auto-edit/1.0"


def _snap(value: float, words: list[Word], at_start: bool) -> float:
    """Mốc rơi vào trong một từ thì co về mép gần nhất phía trong khe, để không cắt vào từ."""
    for word in words:
        if word.s + 1e-9 < value < word.e - 1e-9:
            return word.e if at_start else word.s
    return value


def _align(value: float, fps: float, up: bool, words: list[Word] | None = None) -> float:
    """Đưa mốc về lưới frame nhưng không nới vào chỗ có tiếng: gặp từ thì co về mép từ."""
    words = words or []
    for word in words:
        if abs(value - word.s) <= 1e-3 or abs(value - word.e) <= 1e-3:
            return round(value, 6)
    if not fps:
        return round(value, 6)
    ticks = value * fps
    tick = math.ceil(ticks - 1e-9) if up else math.floor(ticks + 1e-9)
    candidate = round(tick / fps, 6)
    for word in words:
        if word.s + 1e-9 < candidate < word.e - 1e-9:
            return round(word.e, 6) if up else round(word.s, 6)
    return candidate


def _align_cuts(cuts: list[Cut], fps: float, words: list[Word] | None = None) -> list[Cut]:
    aligned: list[Cut] = []
    for cut in cuts:
        start = _align(cut.start, fps, up=True, words=words)
        end = _align(cut.end, fps, up=False, words=words)
        if end - start >= 0.05:
            aligned.append(Cut(start=start, end=end, reason=cut.reason, text=cut.text))
    return aligned


def _merge(cuts: list[Cut], merge_gap: float) -> list[Cut]:
    merged: list[Cut] = []
    for cut in sorted(cuts, key=lambda c: (c.start, c.end)):
        if merged and cut.start - merged[-1].end <= merge_gap:
            last = merged[-1]
            merged[-1] = Cut(start=last.start, end=max(last.end, cut.end), reason=last.reason, text=last.text)
        else:
            merged.append(cut)
    return merged


def _absorb_slivers(cuts: list[Cut], min_keep: float) -> list[Cut]:
    if len(cuts) < 2:
        return cuts
    result = [cuts[0]]
    for cut in cuts[1:]:
        if cut.start - result[-1].end < min_keep:
            result[-1] = Cut(start=result[-1].start, end=cut.end, reason=result[-1].reason, text=result[-1].text)
        else:
            result.append(cut)
    return result


def build_edl(
    words: list[Word],
    sentences: list[Sentence],
    cuts: list[Cut],
    info: MediaInfo,
    max_removed_ratio: float = 0.45,
    min_keep: float = 1.20,
    merge_gap: float = 0.30,
    guard_head: float = 1.5,
    guard_tail: float = 1.0,
) -> dict:
    duration = info.duration
    clamped: list[Cut] = []
    for cut in cuts:
        start = max(guard_head, min(cut.start, duration - guard_tail))
        end = max(guard_head, min(cut.end, duration - guard_tail))
        start = _snap(start, words, at_start=True)
        end = _snap(end, words, at_start=False)
        if end - start >= 0.05:
            clamped.append(Cut(start=round(start, 6), end=round(end, 6), reason=cut.reason, text=cut.text))

    merged = _merge(clamped, merge_gap)
    merged = _merge(_align_cuts(merged, info.fps, words), 0.0)
    merged = _absorb_slivers(merged, min_keep)

    keep: list[dict] = []
    cursor = 0.0
    for cut in merged:
        if cut.start - cursor > 0.001:
            keep.append({"start": round(cursor, 6), "end": round(cut.start, 6), "source": str(info.path)})
        cursor = max(cursor, cut.end)
    if duration - cursor > 0.001:
        keep.append({"start": round(cursor, 6), "end": round(duration, 6), "source": str(info.path)})

    removed_total = round(sum(c.end - c.start for c in merged), 3)
    ratio = removed_total / duration if duration else 0.0
    if ratio > max_removed_ratio:
        raise ValueError(f"removed ratio {ratio:.2f} > {max_removed_ratio:.2f}")

    return {
        "source": str(info.path),
        "fps": info.fps,
        "width": info.width,
        "height": info.height,
        "duration": info.duration,
        "generated_by": VERSION,
        "keep": keep,
        "cuts": [
            {"start": round(c.start, 6), "end": round(c.end, 6), "reason": c.reason, "text": c.text}
            for c in merged
        ],
        "removed_total": removed_total,
        "warnings": [],
    }


def format_edl_md(edl: dict) -> str:
    def tc(value: float) -> str:
        return f"{int(value // 60):02d}:{value % 60:06.3f}"

    lines = [
        f"# EDL — {edl['source']}",
        "",
        f"- Gốc: {tc(edl['duration'])} · giữ {len(edl['keep'])} đoạn · bỏ {edl['removed_total']:.1f}s "
        f"({edl['removed_total'] / edl['duration'] * 100:.1f}%)",
        f"- Xuất: {edl['duration'] - edl['removed_total']:.1f}s @ {edl['fps']:.0f}fps {edl['width']}×{edl['height']}",
        "",
        "| # | Cắt | Lý do | Chữ bị bỏ |",
        "|---|---|---|---|",
    ]
    for i, cut in enumerate(edl["cuts"], 1):
        text = (cut.get("text") or "").replace("|", "/")
        lines.append(f"| {i} | {tc(cut['start'])} → {tc(cut['end'])} | {cut['reason']} | {text} |")
    if edl.get("warnings"):
        lines += ["", "## Cảnh báo", *[f"- {w}" for w in edl["warnings"]]]
    return "\n".join(lines) + "\n"


def write_edl(edl: dict, out_dir: Path) -> None:
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "edl.json").write_text(
        json.dumps(edl, ensure_ascii=False, indent=1, sort_keys=True), encoding="utf-8"
    )
    (out_dir / "edl.md").write_text(format_edl_md(edl), encoding="utf-8")


def load_edl(path: Path) -> dict:
    path = Path(path)
    if path.is_dir():
        path = path / "edl.json"
    return json.loads(path.read_text(encoding="utf-8"))
