"""Đọc thông số media bằng ffprobe và tách audio 16k mono cho whisper."""
from __future__ import annotations

import json
import subprocess
from dataclasses import dataclass
from pathlib import Path


@dataclass
class MediaInfo:
    path: Path
    duration: float
    fps: float
    width: int
    height: int
    audio_rate: int
    audio_channels: int


def _run(cmd: list[str]) -> str:
    return subprocess.run(cmd, capture_output=True, text=True, check=True).stdout


def probe(path: Path) -> MediaInfo:
    path = Path(path)
    raw = _run(
        [
            "ffprobe", "-v", "error", "-print_format", "json",
            "-show_format", "-show_streams", str(path),
        ]
    )
    data = json.loads(raw)
    duration = float(data["format"]["duration"])
    video = next((s for s in data["streams"] if s.get("codec_type") == "video"), None)
    audio = next((s for s in data["streams"] if s.get("codec_type") == "audio"), None)

    fps = 0.0
    width = height = 0
    if video:
        width = int(video.get("width") or 0)
        height = int(video.get("height") or 0)
        num, _, den = (video.get("r_frame_rate") or "0/1").partition("/")
        fps = float(num) / float(den or 1) if float(den or 1) else 0.0
        rotation = 0
        for item in video.get("side_data_list") or []:
            if item.get("rotation") is not None:
                rotation = int(float(item["rotation"]))
        if not rotation:
            rotation = int(float((video.get("tags") or {}).get("rotate") or 0))
        if abs(rotation) % 180 == 90:
            width, height = height, width

    return MediaInfo(
        path=path,
        duration=duration,
        fps=fps,
        width=width,
        height=height,
        audio_rate=int(audio.get("sample_rate") or 0) if audio else 0,
        audio_channels=int(audio.get("channels") or 0) if audio else 0,
    )


def extract_audio(src: Path, dst: Path) -> Path:
    dst = Path(dst)
    dst.parent.mkdir(parents=True, exist_ok=True)
    _run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", str(src),
            "-vn", "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", str(dst),
        ]
    )
    return dst


def detect_silences(audio: Path, noise_db: float = -35.0, min_duration: float = 0.35) -> list[tuple[float, float]]:
    """Khoảng lặng thật trong audio (ffmpeg silencedetect), không phải khoảng trống trong transcript."""
    result = subprocess.run(
        ["ffmpeg", "-v", "info", "-i", str(audio), "-af",
         f"silencedetect=noise={noise_db}dB:d={min_duration}", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    )
    spans: list[tuple[float, float]] = []
    start = None
    for line in result.stderr.splitlines():
        if "silence_start:" in line:
            start = float(line.split("silence_start:")[1].split()[0])
        elif "silence_end:" in line and start is not None:
            end = float(line.split("silence_end:")[1].split()[0])
            spans.append((start, end))
            start = None
    return spans
