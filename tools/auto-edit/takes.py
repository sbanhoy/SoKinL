"""Ghép đoạn quay lại (patch) vào bản chính bằng so khớp câu."""
from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

from probe import MediaInfo
from rules import token_similarity
from transcribe import Sentence


@dataclass
class PatchMatch:
    base_start: float
    base_end: float
    score: float


def _windows(base: list[Sentence], width: int):
    for start in range(0, len(base) - width + 1):
        yield start, start + width


def match_patch(
    patch_sentences: list[Sentence],
    base_sentences: list[Sentence],
    threshold: float = 0.50,
) -> tuple[PatchMatch | None, str | None]:
    if not patch_sentences or not base_sentences:
        return None, "patch-not-found"

    patch_text = " ".join(s.text for s in patch_sentences)
    size = len(patch_sentences)
    scored: list[tuple[float, int, int]] = []
    for width in {max(1, size - 1), size, size + 1}:
        if width > len(base_sentences):
            continue
        for start, end in _windows(base_sentences, width):
            text = " ".join(s.text for s in base_sentences[start:end])
            scored.append((token_similarity(patch_text, text), start, end))

    if not scored:
        return None, "patch-not-found"

    scored.sort(key=lambda item: (-item[0], item[1], item[2]))
    best_score, best_start, best_end = scored[0]
    if best_score < threshold:
        return None, "patch-not-found"

    for score, start, end in scored[1:]:
        if score < threshold:
            break
        if end <= best_start or start >= best_end:
            return None, "patch-ambiguous"

    return (
        PatchMatch(
            base_start=base_sentences[best_start].start,
            base_end=base_sentences[best_end - 1].end,
            score=round(best_score, 3),
        ),
        None,
    )


def apply_patch(edl: dict, patch_media: MediaInfo, match: PatchMatch) -> dict:
    patched = {
        **edl,
        "keep": [],
        "cuts": [c for c in edl["cuts"] if c["end"] <= match.base_start or c["start"] >= match.base_end],
        "warnings": list(edl.get("warnings", [])),
    }
    patch_name = Path(patch_media.path).name
    patch_entry = {
        "start": 0.0,
        "end": round(patch_media.duration, 3),
        "source": str(patch_media.path),
        "reason": f"patch:{patch_name}",
    }
    inserted = False

    for entry in edl["keep"]:
        start, end = entry["start"], entry["end"]
        if end <= match.base_start:
            patched["keep"].append(dict(entry))
            continue
        if start >= match.base_end:
            if not inserted:
                patched["keep"].append(dict(patch_entry))
                inserted = True
            patched["keep"].append(dict(entry))
            continue
        if not inserted:
            if start < match.base_start:
                patched["keep"].append({**entry, "end": round(match.base_start, 3)})
            patched["keep"].append(dict(patch_entry))
            inserted = True
        if end > match.base_end:
            patched["keep"].append({**entry, "start": round(match.base_end, 3)})

    if not inserted:
        patched["keep"].append(dict(patch_entry))
    return patched
