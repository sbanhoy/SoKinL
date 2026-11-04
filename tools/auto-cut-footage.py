#!/usr/bin/env python3

from __future__ import annotations

import argparse
import json
import math
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
from typing import Sequence

NUMBER = r"[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?"
SILENCE_START_RE = re.compile(rf"silence_start:\s*({NUMBER})")
SILENCE_END_RE = re.compile(rf"silence_end:\s*({NUMBER})")


def seconds(value: str) -> float:
    try:
        parsed = float(value)
    except ValueError as exc:
        raise argparse.ArgumentTypeError("must be a number") from exc
    if not math.isfinite(parsed) or parsed <= 0:
        raise argparse.ArgumentTypeError("must be greater than 0")
    return parsed


def nonnegative_seconds(value: str) -> float:
    try:
        parsed = float(value)
    except ValueError as exc:
        raise argparse.ArgumentTypeError("must be a number") from exc
    if not math.isfinite(parsed) or parsed < 0:
        raise argparse.ArgumentTypeError("must be 0 or greater")
    return parsed


def decibels(value: str) -> float:
    normalized = re.sub(r"\s*dB$", "", value, flags=re.IGNORECASE)
    try:
        parsed = float(normalized)
    except ValueError as exc:
        raise argparse.ArgumentTypeError("must be a number such as -30 or -30dB") from exc
    if not math.isfinite(parsed) or parsed > 0:
        raise argparse.ArgumentTypeError("must be 0 dB or lower")
    return parsed


def normalize_argv(argv: Sequence[str]) -> list[str]:
    normalized: list[str] = []
    index = 0
    while index < len(argv):
        token = argv[index]
        if token == "--silence-threshold" and index + 1 < len(argv):
            value = argv[index + 1]
            if value.startswith("-"):
                normalized.append(f"{token}={value}")
                index += 2
                continue
        normalized.append(token)
        index += 1
    return normalized


def parse_args(argv: Sequence[str]) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Remove long silences from talking-head footage with FFmpeg jump cuts."
    )
    parser.add_argument("--input", required=True, type=Path, help="input video path")
    parser.add_argument("--output", required=True, type=Path, help="trimmed output video path")
    parser.add_argument(
        "--silence-threshold",
        default=-30.0,
        type=decibels,
        metavar="DB",
        help="silence threshold in dB (default: -30dB)",
    )
    parser.add_argument(
        "--min-silence",
        default=0.4,
        type=seconds,
        metavar="SEC",
        help="minimum silence duration to remove (default: 0.4)",
    )
    parser.add_argument(
        "--margin",
        default=0.08,
        type=nonnegative_seconds,
        metavar="SEC",
        help="speech padding kept around each cut (default: 0.08)",
    )
    parser.add_argument(
        "--export-timestamps",
        type=Path,
        metavar="JSON_PATH",
        help="write retained source ranges as a JSON array",
    )
    return parser.parse_args(normalize_argv(argv))


def require_binary(name: str) -> str:
    path = shutil.which(name)
    if not path:
        raise RuntimeError(f"required binary not found: {name}")
    return path


def probe_media(ffprobe: str, input_path: Path) -> float:
    command = [
        ffprobe,
        "-v",
        "error",
        "-show_entries",
        "format=duration:stream=codec_type",
        "-of",
        "json",
        str(input_path),
    ]
    result = subprocess.run(command, capture_output=True, text=True, check=False)
    if result.returncode != 0:
        raise RuntimeError(f"ffprobe failed: {last_lines(result.stderr)}")
    try:
        data = json.loads(result.stdout)
        duration = float(data["format"]["duration"])
        stream_types = {stream.get("codec_type") for stream in data.get("streams", [])}
    except (KeyError, TypeError, ValueError, json.JSONDecodeError) as exc:
        raise RuntimeError("ffprobe returned invalid media metadata") from exc
    if "video" not in stream_types:
        raise RuntimeError("input has no video stream")
    if "audio" not in stream_types:
        raise RuntimeError("input has no audio stream for silence detection")
    if not math.isfinite(duration) or duration <= 0:
        raise RuntimeError("input duration is unavailable or invalid")
    return duration


def detect_silences(
    ffmpeg: str,
    input_path: Path,
    threshold_db: float,
    min_silence: float,
    duration: float,
) -> list[tuple[float, float]]:
    command = [
        ffmpeg,
        "-hide_banner",
        "-nostdin",
        "-i",
        str(input_path),
        "-map",
        "0:a:0",
        "-af",
        f"silencedetect=noise={threshold_db:g}dB:d={min_silence:g}",
        "-f",
        "null",
        "-",
    ]
    result = subprocess.run(
        command,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.PIPE,
        text=True,
        check=False,
    )
    if result.returncode != 0:
        raise RuntimeError(f"FFmpeg silencedetect failed: {last_lines(result.stderr)}")

    silences: list[tuple[float, float]] = []
    open_start: float | None = None
    for line in result.stderr.splitlines():
        start_match = SILENCE_START_RE.search(line)
        if start_match:
            open_start = float(start_match.group(1))
        end_match = SILENCE_END_RE.search(line)
        if end_match and open_start is not None:
            silences.append((open_start, float(end_match.group(1))))
            open_start = None
    if open_start is not None:
        silences.append((open_start, duration))
    return normalize_ranges(silences, duration)


def normalize_ranges(
    ranges: Sequence[tuple[float, float]], duration: float
) -> list[tuple[float, float]]:
    clipped = sorted(
        (max(0.0, start), min(duration, end))
        for start, end in ranges
        if end > start
    )
    merged: list[tuple[float, float]] = []
    for start, end in clipped:
        if not merged or start > merged[-1][1] + 1e-6:
            merged.append((start, end))
        else:
            merged[-1] = (merged[-1][0], max(merged[-1][1], end))
    return merged


def retained_ranges(
    silences: Sequence[tuple[float, float]], duration: float, margin: float
) -> list[tuple[float, float]]:
    if not silences:
        return [(0.0, duration)]

    retained: list[tuple[float, float]] = []
    cursor = 0.0
    for silence_start, silence_end in silences:
        if silence_start > cursor + 1e-6:
            retained.append(
                (max(0.0, cursor - margin), min(duration, silence_start + margin))
            )
        cursor = max(cursor, silence_end)
    if cursor < duration - 1e-6:
        retained.append((max(0.0, cursor - margin), duration))
    return normalize_ranges(retained, duration)


def filter_graph(ranges: Sequence[tuple[float, float]]) -> str:
    filters: list[str] = []
    inputs: list[str] = []
    for index, (start, end) in enumerate(ranges):
        filters.append(
            f"[0:v:0]trim=start={start:.6f}:end={end:.6f},"
            f"setpts=PTS-STARTPTS[v{index}]"
        )
        filters.append(
            f"[0:a:0]atrim=start={start:.6f}:end={end:.6f},"
            f"asetpts=PTS-STARTPTS[a{index}]"
        )
        inputs.append(f"[v{index}][a{index}]")
    filters.append(
        f"{''.join(inputs)}concat=n={len(ranges)}:v=1:a=1[outv][outa]"
    )
    return ";\n".join(filters)


def render_output(
    ffmpeg: str,
    input_path: Path,
    output_path: Path,
    ranges: Sequence[tuple[float, float]],
) -> None:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_suffix = output_path.suffix or ".mp4"
    output_fd, temporary_output_name = tempfile.mkstemp(
        prefix=f".{output_path.stem}-",
        suffix=output_suffix,
        dir=output_path.parent,
    )
    os.close(output_fd)
    temporary_output = Path(temporary_output_name)

    try:
        command = [
            ffmpeg,
            "-hide_banner",
            "-nostdin",
            "-y",
            "-i",
            str(input_path),
            "-filter_complex",
            filter_graph(ranges),
            "-map",
            "[outv]",
            "-map",
            "[outa]",
            "-c:v",
            "libx264",
            "-preset",
            "medium",
            "-crf",
            "18",
            "-pix_fmt",
            "yuv420p",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
        ]
        if output_suffix.lower() in {".mp4", ".mov", ".m4v"}:
            command.extend(["-movflags", "+faststart"])
        command.append(str(temporary_output))
        result = subprocess.run(
            command,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.PIPE,
            text=True,
            check=False,
        )
        if result.returncode != 0:
            raise RuntimeError(f"FFmpeg render failed: {last_lines(result.stderr)}")
        os.replace(temporary_output, output_path)
    finally:
        temporary_output.unlink(missing_ok=True)


def write_timestamps(path: Path, ranges: Sequence[tuple[float, float]]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    payload = [
        {"start": round(start, 6), "end": round(end, 6)} for start, end in ranges
    ]
    temporary = path.with_name(f".{path.name}.{os.getpid()}.tmp")
    try:
        temporary.write_text(
            json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        os.replace(temporary, path)
    finally:
        temporary.unlink(missing_ok=True)


def last_lines(text: str, count: int = 12) -> str:
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    return " | ".join(lines[-count:]) or "no diagnostic output"


def ensure_distinct_paths(args: argparse.Namespace) -> None:
    input_path = args.input.expanduser().resolve()
    output_path = args.output.expanduser().resolve()
    if input_path == output_path:
        raise RuntimeError("input and output paths must be different")
    if args.export_timestamps:
        timestamp_path = args.export_timestamps.expanduser().resolve()
        if timestamp_path in {input_path, output_path}:
            raise RuntimeError("timestamp JSON path must differ from input and output")


def main(argv: Sequence[str] | None = None) -> int:
    args = parse_args(sys.argv[1:] if argv is None else argv)
    args.input = args.input.expanduser()
    args.output = args.output.expanduser()
    if args.export_timestamps:
        args.export_timestamps = args.export_timestamps.expanduser()

    try:
        ensure_distinct_paths(args)
        if not args.input.is_file():
            raise RuntimeError(f"input file not found: {args.input}")
        ffmpeg = require_binary("ffmpeg")
        ffprobe = require_binary("ffprobe")
        duration = probe_media(ffprobe, args.input)
        silences = detect_silences(
            ffmpeg,
            args.input,
            args.silence_threshold,
            args.min_silence,
            duration,
        )
        retained = retained_ranges(silences, duration, args.margin)
        if not retained:
            raise RuntimeError("no non-silent footage remains with the selected settings")
        render_output(ffmpeg, args.input, args.output, retained)
        if args.export_timestamps:
            write_timestamps(args.export_timestamps, retained)
        retained_duration = sum(end - start for start, end in retained)
        removed_duration = max(0.0, duration - retained_duration)
        print(
            f"Created {args.output}: {len(retained)} segment(s), "
            f"kept {retained_duration:.3f}s, removed {removed_duration:.3f}s."
        )
        if args.export_timestamps:
            print(f"Timestamps: {args.export_timestamps}")
        return 0
    except RuntimeError as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
