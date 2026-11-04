"""Render bản dài từ EDL: giữ render lock, một lượt filter_complex, loudnorm 2 lượt."""
from __future__ import annotations

import json
import re
import shutil
import subprocess
import tempfile
import time
from contextlib import contextmanager
from pathlib import Path

from probe import probe as probe_media

ROOT = Path(__file__).resolve().parents[2]
CLAIM = ROOT / "agentvid-kits-2026-10/.claims/render"
FADE = 0.0667
BATCH = 60
TARGET = "loudnorm=I=-14:TP=-1:LRA=11"


def _fps_str(fps: float) -> str:
    text = f"{float(fps or 30):.6f}".rstrip("0").rstrip(".")
    return text or "30"


def _resolve(source: str) -> Path:
    path = Path(source)
    return path if path.is_absolute() else (ROOT / path)


def render_lock(timeout: int = 1800):
    @contextmanager
    def _lock():
        deadline = time.time() + timeout
        while True:
            try:
                CLAIM.mkdir(parents=True)
                break
            except FileExistsError:
                if time.time() > deadline:
                    raise TimeoutError(f"render lock busy > {timeout}s")
                time.sleep(1)
        try:
            yield
        finally:
            shutil.rmtree(CLAIM, ignore_errors=True)

    return _lock()


def _sources(keep: list[dict], edl: dict) -> list[str]:
    ordered: list[str] = []
    for entry in keep:
        source = entry.get("source") or edl["source"]
        if source not in ordered:
            ordered.append(source)
    return ordered


def build_filtergraph(edl: dict, mode: str = "hard", fade: float = FADE) -> str:
    keep = edl["keep"]
    sources = _sources(keep, edl)
    parts: list[str] = []
    durations: list[float] = []

    for i, entry in enumerate(keep):
        source = entry.get("source") or edl["source"]
        index = sources.index(source)
        start, end = entry["start"], entry["end"]
        durations.append(end - start)
        parts.append(f"[{index}:v]trim=start={start}:end={end},setpts=PTS-STARTPTS[v{i}]")
        parts.append(f"[{index}:a]atrim=start={start}:end={end},asetpts=PTS-STARTPTS[a{i}]")

    count = len(keep)
    if mode == "hard" or count == 1:
        streams = "".join(f"[v{i}][a{i}]" for i in range(count))
        parts.append(f"{streams}concat=n={count}:v=1:a=1[vout][aout]")
        return ";".join(parts)

    offset = durations[0] - fade
    video = "[v0]"
    audio = "[a0]"
    for i in range(1, count):
        video_out = f"[vx{i}]"
        audio_out = f"[ax{i}]"
        parts.append(
            f"{video}[v{i}]xfade=transition=fade:duration={fade}:offset={offset:.4f}{video_out}"
        )
        parts.append(f"{audio}[a{i}]acrossfade=d={fade}:c1=tri:c2=tri{audio_out}")
        video, audio = video_out, audio_out
        offset += durations[i] - fade
    parts.append(f"{video}null[vout]")
    parts.append(f"{audio}anull[aout]")
    return ";".join(parts)


def _encode_args(encoder: str) -> list[str]:
    if encoder == "vt":
        return ["-c:v", "h264_videotoolbox", "-q:v", "55"]
    return ["-c:v", "libx264", "-crf", "19", "-preset", "veryfast"]


def _render_batch(keep: list[dict], edl: dict, out: Path, mode: str, encoder: str) -> Path:
    batch_edl = {**edl, "keep": keep}
    sources = _sources(keep, edl)
    cmd = ["ffmpeg", "-y", "-v", "error"]
    for source in sources:
        cmd += ["-i", str(_resolve(source))]
    cmd += ["-filter_complex", build_filtergraph(batch_edl, mode=mode)]
    cmd += ["-map", "[vout]", "-map", "[aout]", "-r", _fps_str(edl["fps"])]
    cmd += _encode_args(encoder)
    cmd += ["-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k"]
    cmd += ["-movflags", "+faststart", str(out)]
    subprocess.run(cmd, check=True, capture_output=True, text=True)
    return out


def _concat(parts: list[Path], out: Path) -> Path:
    listing = out.parent / f"{out.stem}-list.txt"
    listing.write_text("".join(f"file '{p.name}'\n" for p in parts), encoding="utf-8")
    cmd = [
        "ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0",
        "-i", str(listing), "-c", "copy", str(out),
    ]
    subprocess.run(cmd, check=True, capture_output=True, text=True)
    return out


def _measure(path: Path) -> dict:
    result = subprocess.run(
        ["ffmpeg", "-v", "info", "-i", str(path), "-af", f"{TARGET}:print_format=json", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    )
    match = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", result.stderr, re.S)
    if not match:
        return {}
    return json.loads(match.group(0))


def render_long(
    edl: dict,
    out: Path,
    mode: str = "hard",
    encoder: str = "auto",
    sources: dict[str, Path] | None = None,
) -> Path:
    out = Path(out)
    out.parent.mkdir(parents=True, exist_ok=True)
    keep = [dict(entry) for entry in edl["keep"]]
    if sources:
        for entry in keep:
            name = entry.get("source") or edl["source"]
            if name in sources:
                entry["source"] = str(Path(sources[name]).resolve())
    chosen = "x264" if encoder in ("auto", "x264") else encoder
    for source in _sources(keep, edl):
        if probe_media(_resolve(source)).audio_channels == 0:
            raise ValueError(f"nguồn không có tiếng (không có audio stream): {source}")
    started = time.time()

    with render_lock():
        with tempfile.TemporaryDirectory(dir=out.parent) as tmp:
            tmp_dir = Path(tmp)
            if mode != "hard" or len(keep) <= BATCH:
                silent = _render_batch(keep, edl, tmp_dir / "pass1.mp4", mode, chosen)
            else:
                chunks = [keep[i:i + BATCH] for i in range(0, len(keep), BATCH)]
                parts = [
                    _render_batch(chunk, edl, tmp_dir / f"part-{i:02d}.mp4", mode, chosen)
                    for i, chunk in enumerate(chunks)
                ]
                silent = _concat(parts, tmp_dir / "pass1.mp4")

            measured = _measure(silent)
            level = float(measured.get("input_i", -14.0)) if measured else -14.0
            chain: list[str] = []
            if level < -18.0:
                chain.append("acompressor=threshold=-30dB:ratio=4:attack=5:release=200")
            chain.append(f"{TARGET}:TP=-1.5:LRA=7")
            chain.append("alimiter=limit=0.891:level=false")
            audio_filter = ",".join(chain)

            subprocess.run(
                [
                    "ffmpeg", "-y", "-v", "error", "-i", str(silent),
                    "-map", "0:v", "-map", "0:a", "-c:v", "copy",
                    "-af", audio_filter,
                    "-c:a", "aac", "-b:a", "192k",
                    "-movflags", "+faststart", str(out),
                ],
                check=True, capture_output=True, text=True,
            )

    elapsed = time.time() - started
    if encoder == "auto" and elapsed > 2.5 * max(edl["duration"] - edl.get("removed_total", 0.0), 1.0):
        print(f"warning: render {elapsed:.0f}s > 2.5x độ dài, cân nhắc --encoder vt", flush=True)
    return out
