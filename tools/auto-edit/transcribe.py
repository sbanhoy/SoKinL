"""Transcribe bằng whisper CLI, cache theo file+model, và chia câu từ word timestamps."""
from __future__ import annotations

import hashlib
import json
import os
import subprocess
from dataclasses import dataclass
from pathlib import Path

TERMINAL = (".", "?", "!")
ROOT = Path(__file__).resolve().parents[2]
MLX_BIN = ROOT / ".venv-mlx/bin/mlx_whisper"
MLX_MODEL = "mlx-community/whisper-large-v3-turbo"
NO_SPEECH_MAX = 0.60
COMPRESSION_MAX = 2.4


@dataclass
class Word:
    w: str
    s: float
    e: float
    p: float


@dataclass
class Sentence:
    text: str
    start: float
    end: float
    word_ids: list[int]


def _has_text(text: str) -> bool:
    return any(ch.isalnum() for ch in text)


def segment_sentences(words: list[Word], pause: float = 0.35) -> list[Sentence]:
    sentences: list[Sentence] = []
    current: list[int] = []

    def flush() -> None:
        if not current:
            return
        chunk = [words[i] for i in current]
        sentences.append(
            Sentence(
                text=" ".join(w.w for w in chunk).strip(),
                start=chunk[0].s,
                end=chunk[-1].e,
                word_ids=list(current),
            )
        )
        current.clear()

    for i, word in enumerate(words):
        current.append(i)
        ends_sentence = _has_text(word.w) and word.w.rstrip().endswith(TERMINAL)
        next_gap = words[i + 1].s - word.e if i + 1 < len(words) else None
        if ends_sentence or (next_gap is not None and next_gap >= pause):
            flush()
    flush()
    return sentences


def _cache_key(audio: Path, model: str, language: str, backend: str = "whisper") -> str:
    stat = audio.stat()
    raw = f"{audio.name}:{stat.st_size}:{int(stat.st_mtime)}:{model}:{language}:{backend}"
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()[:16]


def _sanitize(words: list[Word]) -> list[Word]:
    clean = [w for w in words if w.e - w.s > 0.001]
    clean.sort(key=lambda w: (w.s, w.e))
    result: list[Word] = []
    for word in clean:
        if result and word.s < result[-1].e:
            word = Word(w=word.w, s=round(result[-1].e, 3), e=word.e, p=word.p)
            if word.e - word.s <= 0.001:
                continue
        result.append(word)
    return result


def _parse_whisper_json(payload: dict) -> list[Word]:
    words: list[Word] = []
    for segment in payload.get("segments", []):
        if float(segment.get("no_speech_prob") or 0.0) > NO_SPEECH_MAX:
            continue
        if float(segment.get("compression_ratio") or 0.0) > COMPRESSION_MAX:
            continue
        for item in segment.get("words", []) or []:
            text = (item.get("word") or "").strip()
            if not text:
                continue
            words.append(
                Word(
                    w=text,
                    s=float(item.get("start") or 0.0),
                    e=float(item.get("end") or 0.0),
                    p=float(item.get("probability") or 0.0),
                )
            )
    return _sanitize(words)


def _run_whisper(audio: Path, model: str, language: str, out_dir: Path) -> None:
    cmd = [
        "whisper", str(audio),
        "--model", model,
        "--word_timestamps", "True",
        "--output_format", "json",
        "--output_dir", str(out_dir),
        "--fp16", "False",
    ]
    if language != "auto":
        cmd += ["--language", language]
    subprocess.run(cmd, capture_output=True, text=True, check=True)


def _run_mlx(audio: Path, model: str, language: str, out_dir: Path) -> None:
    if not MLX_BIN.exists():
        raise RuntimeError(f"không thấy mlx_whisper: {MLX_BIN} (tạo bằng python3.12 -m venv .venv-mlx)")
    cmd = [
        str(MLX_BIN), str(audio),
        "--model", MLX_MODEL if model in ("medium", "large-v3", "") else model,
        "--word-timestamps", "True",
        "--output-format", "json",
        "--output-dir", str(out_dir),
    ]
    if language != "auto":
        cmd += ["--language", language]
    env = {**os.environ, "HF_HOME": str(ROOT / "tmp/hf")}
    subprocess.run(cmd, capture_output=True, text=True, check=True, env=env)


def transcribe(
    audio: Path,
    model: str = "medium",
    language: str = "auto",
    cache_dir: Path | None = None,
    backend: str = "whisper",
) -> tuple[list[Word], list[Sentence]]:
    audio = Path(audio)
    cache_dir = Path(cache_dir or audio.parent)
    cache_dir.mkdir(parents=True, exist_ok=True)
    cache_file = cache_dir / f"transcript-{_cache_key(audio, model, language, backend)}.json"

    if cache_file.exists():
        data = json.loads(cache_file.read_text(encoding="utf-8"))
        words = [Word(**w) for w in data["words"]]
        sentences = [Sentence(**s) for s in data["sentences"]]
        return words, sentences

    if backend == "mlx":
        _run_mlx(audio, model, language, cache_dir)
    else:
        _run_whisper(audio, model, language, cache_dir)

    raw = json.loads((cache_dir / f"{audio.stem}.json").read_text(encoding="utf-8"))
    words = _parse_whisper_json(raw)
    sentences = segment_sentences(words)
    cache_file.write_text(
        json.dumps(
            {
                "words": [w.__dict__ for w in words],
                "sentences": [s.__dict__ for s in sentences],
            },
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )
    return words, sentences
