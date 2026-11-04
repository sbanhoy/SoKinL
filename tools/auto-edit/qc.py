"""Soát bản đã render bằng số: thời lượng, fps, mốc cắt trong từ, loudness."""
from __future__ import annotations

from pathlib import Path

from probe import probe
from render import _measure
from transcribe import Word

MIN_SEGMENT = 1.19


def _inside(value: float, words: list[Word]) -> bool:
    return any(word.s + 1e-6 < value < word.e - 1e-6 for word in words)


def qc(out_video: Path, edl: dict, words: list[Word]) -> dict:
    info = probe(Path(out_video))
    expected = sum(entry["end"] - entry["start"] for entry in edl["keep"])
    measured = _measure(Path(out_video))
    loudness = float(measured.get("input_i", -99.0)) if measured else -99.0
    true_peak = float(measured.get("input_tp", 0.0)) if measured else 0.0

    fps = float(edl.get("fps") or 0.0)
    tolerance = 0.05 + (min(len(edl["keep"]) / fps, 0.5) if fps else 0.0)

    problems: list[str] = []
    if abs(info.duration - expected) > tolerance:
        problems.append("duration_mismatch")
    if edl.get("fps") and abs(info.fps - float(edl["fps"])) > 0.01:
        problems.append("fps_mismatch")
    if any(_inside(cut["start"], words) or _inside(cut["end"], words) for cut in edl["cuts"]):
        problems.append("cut_inside_word")
    if any(entry["end"] - entry["start"] < MIN_SEGMENT for entry in edl["keep"]):
        problems.append("segment_too_short")
    if not (-16.0 <= loudness <= -12.0) or true_peak > -0.5:
        problems.append("loudness_out_of_range")

    return {
        "pass": not problems,
        "problems": problems,
        "details": {
            "duration": round(info.duration, 3),
            "expected_duration": round(expected, 3),
            "fps": info.fps,
            "size": [info.width, info.height],
            "segments": len(edl["keep"]),
            "cuts": len(edl["cuts"]),
            "loudness_lufs": loudness,
            "true_peak": true_peak,
        },
    }
