#!/usr/bin/env python3
"""Word-level alignment of the narration take (CONTRACTS §3.2).

Runs the local faster-whisper `transcribe-words-local.py` on
assets/audio/voice/take.wav. To keep the wait short the take is cut into
`--chunks` pieces at real silence gaps (ffmpeg silencedetect), the pieces are
transcribed in PARALLEL, and the chunk offsets are added back exactly
(cut position = silence centre, sample-accurate slice).

Writes data/audio-align.json = [{"t": word, "s": start, "e": end}, ...] with
absolute seconds over the whole take. The boundary is verified: no word may
straddle a cut (a cut inside silence must never do that) and the words around
the cut are reported, so a bad split is caught before build-timeline runs.

Usage:
    ~/.agentvid/vieneu-env/bin/python scripts/audio/align-words.py
    ... --chunks 1          # single pass (~18 min for a 510 s take)
    ... --chunks 2          # default: 2 parallel passes (~half the wait)
"""
from __future__ import annotations

import argparse
import json
import math
import os
import re
import subprocess
import sys
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SKILL = Path.home() / ".claude/skills/agentvid-motion-tech-brief-9x16/scripts"
DEFAULT_ASR = SKILL / "transcribe-words-local.py"
DEFAULT_VPY = Path.home() / ".agentvid/vieneu-env/bin/python"
TAKE = ROOT / "assets/audio/voice/take.wav"
TEXT = ROOT / "data/audio-tts-text.txt"
OUT = ROOT / "data/audio-align.json"

SR = 48000


def log(msg: str) -> None:
    print(f"[{time.strftime('%H:%M:%S')}] {msg}", flush=True)


def read_json(path: Path):
    return json.loads(path.read_text(encoding="utf8"))


def ffprobe_duration(path: Path) -> float:
    r = subprocess.run(["/opt/homebrew/bin/ffprobe", "-v", "error", "-show_entries",
                        "format=duration", "-of", "json", str(path)], capture_output=True, text=True)
    return float(json.loads(r.stdout)["format"]["duration"])


def detect_silences(path: Path, noise_db: float = -32.0, min_dur: float = 0.30) -> list[tuple[float, float]]:
    """ffmpeg silencedetect -> [(start, end), ...] (seconds)."""
    r = subprocess.run(["/opt/homebrew/bin/ffmpeg", "-hide_banner", "-nostats", "-i", str(path),
                        "-af", f"silencedetect=noise={noise_db}dB:d={min_dur}", "-f", "null", "-"],
                       capture_output=True, text=True)
    starts = [float(m) for m in re.findall(r"silence_start: ([\d.]+)", r.stderr)]
    ends = [float(m) for m in re.findall(r"silence_end: ([\d.]+)", r.stderr)]
    pairs = []
    for s, e in zip(starts, ends):
        if e > s:
            pairs.append((s, e))
    return pairs


def load_take(path: Path):
    import soundfile as sf
    audio, sr = sf.read(str(path), dtype="float32", always_2d=False)
    if audio.ndim > 1:
        audio = audio.mean(axis=1)
    return audio, sr


def norm_word(w: str) -> str:
    return re.sub(r"[^\wÀ-ỹĐđ]+", "", w, flags=re.UNICODE).lower()


def expected_tokens(text_path: Path, script_path: Path | None) -> list[str]:
    """The token sequence whisper is expected to hear (pronounce map applied)."""
    if text_path.exists():
        text = text_path.read_text(encoding="utf8")
    elif script_path and script_path.exists():
        script = read_json(script_path)
        text = "\n".join((s.get("narration") or "").strip() for s in script.get("chapters", [])
                         if (s.get("narration") or "").strip())
    else:
        raise SystemExit("need data/audio-tts-text.txt (run tts-take.py first)")
    return [norm_word(t) for t in text.split() if norm_word(t)]


def pick_cuts(silences: list[tuple[float, float]], duration: float, chunks: int) -> list[float]:
    """Pick (chunks-1) cut points at silence centres, as close as possible to the n/chunks marks."""
    if chunks <= 1:
        return []
    candidates = [(s + e) / 2.0 for s, e in silences if e - s >= 0.30]
    chosen: list[float] = []
    for k in range(1, chunks):
        target = duration * k / chunks
        best, best_score = None, 1e9
        for c in candidates:
            if any(abs(c - x) < 2.0 for x in chosen):
                continue
            gap = 1e9
            for s, e in silences:
                if s <= c <= e:
                    gap = e - s
                    break
            score = abs(c - target) - 0.35 * min(gap, 2.0)
            if score < best_score:
                best, best_score = c, score
        if best is None or abs(best - target) > 20.0:
            log(f"  WARNING: no clean silence near {target:.1f}s - cutting at the mark anyway")
            best = target
        chosen.append(round(best, 4))
    return sorted(chosen)


def make_prompt_for_chunk(text: str, chunk_start: float, duration: float) -> str:
    """The helper keeps the LAST 600 chars of the prompt file, so size the slice to <=600."""
    if duration <= 0:
        return text[:600]
    frac = min(0.999, max(0.0, chunk_start / duration))
    start = int(len(text) * frac)
    # back up to a sentence-ish boundary so the prompt is not mid-word pile
    back = text.rfind(". ", max(0, start - 180), start)
    if back >= 0:
        start = back + 2
    slice_ = text[start:start + 600]
    return slice_ if slice_.strip() else text[:600]


def run_chunk(idx: int, path: Path, prompt_path: Path, out_path: Path, args,
              duration: float, take_duration: float) -> dict:
    t0 = time.time()
    cmd = [str(args.vpython), str(args.asr), str(path),
           "--language", args.language, "--out", str(out_path),
           "--model", args.model]
    if prompt_path.exists():
        cmd += ["--prompt-file", str(prompt_path)]
    log(f"chunk {idx}: {duration:.1f} s audio -> whisper {args.model} (pid start)")
    proc = subprocess.run(cmd, capture_output=True, text=True,
                          env={**os.environ, "AGENTVID_HOME": str(args.home)})
    dt = time.time() - t0
    if proc.returncode != 0:
        raise RuntimeError(f"chunk {idx} whisper failed rc={proc.returncode}\n{proc.stderr[-2000:]}")
    words = read_json(out_path)
    log(f"chunk {idx}: {len(words)} words in {dt:.1f} s ({dt / max(duration, 1e-9):.2f}x realtime) "
        f"| {proc.stdout.strip()}")
    return {"idx": idx, "path": str(path), "duration": duration, "machineSeconds": dt, "words": words}


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--take", type=Path, default=TAKE)
    ap.add_argument("--text", type=Path, default=TEXT)
    ap.add_argument("--script", type=Path, default=ROOT / "data/script.json")
    ap.add_argument("--out", type=Path, default=OUT)
    ap.add_argument("--model", default="medium")
    ap.add_argument("--language", default="vi")
    ap.add_argument("--chunks", type=int, default=2)
    ap.add_argument("--asr", type=Path, default=DEFAULT_ASR)
    ap.add_argument("--vpython", type=Path, default=DEFAULT_VPY)
    ap.add_argument("--home", type=Path, default=Path.home() / ".agentvid")
    args = ap.parse_args()

    t_start = time.time()
    if not args.take.exists():
        raise SystemExit(f"missing {args.take} (run tts-take.py first)")
    duration = ffprobe_duration(args.take)
    expected = expected_tokens(args.text, args.script)
    log(f"take {args.take.name}: {duration:.2f} s | expected tokens: {len(expected)} | chunks={args.chunks}")

    silences = detect_silences(args.take)
    log(f"silencedetect: {len(silences)} gaps, long ones: "
        + ", ".join(f"{s:.1f}-{e:.1f}" for s, e in sorted(silences, key=lambda x: x[1] - x[0], reverse=True)[:8]))
    cuts = pick_cuts(silences, duration, args.chunks)
    if cuts:
        log(f"cut points: {[round(c, 2) for c in cuts]}")

    audio, sr = load_take(args.take)
    bounds = [0.0] + cuts + [duration]
    text = args.text.read_text(encoding="utf8") if args.text.exists() else ""
    tmpdir = Path(tempfile.mkdtemp(prefix="align-", dir=str(args.out.parent)))
    jobs = []
    try:
        import soundfile as sf
        for i in range(len(bounds) - 1):
            a, b = bounds[i], bounds[i + 1]
            i0 = int(round(a * sr))
            i1 = int(round(b * sr))
            chunk_path = tmpdir / f"chunk{i}.wav"
            sf.write(str(chunk_path), audio[i0:i1], sr)
            prompt_path = tmpdir / f"prompt{i}.txt"
            prompt_path.write_text(make_prompt_for_chunk(text, a, duration), encoding="utf8")
            jobs.append((i, chunk_path, prompt_path, tmpdir / f"words{i}.json", b - a))
        if args.chunks > 1:
            log(f"transcribing {len(jobs)} chunks in parallel ...")
            with ThreadPoolExecutor(max_workers=len(jobs)) as ex:
                futures = [ex.submit(run_chunk, i, p, pr, o, args, d, duration) for i, p, pr, o, d in jobs]
                results = [f.result() for f in futures]
        else:
            results = [run_chunk(i, p, pr, o, args, d, duration) for i, p, pr, o, d in jobs]
    finally:
        pass

    # merge with exact offsets
    merged: list[dict] = []
    for res in sorted(results, key=lambda r: r["idx"]):
        offset = bounds[res["idx"]]
        for w in res["words"]:
            merged.append({"t": w["t"], "s": round(float(w["s"]) + offset, 3),
                           "e": round(float(w["e"]) + offset, 3)})
    merged.sort(key=lambda w: (w["s"], w["e"]))

    # boundary verification: no word may straddle a cut
    problems = []
    for c in cuts:
        for w in merged:
            if w["s"] < c - 1e-6 < c + 1e-6 < w["e"]:
                problems.append(f"word {w['t']!r} straddles cut {c:.2f}s")
        before = [w for w in merged if w["s"] < c][-1:]
        after = [w for w in merged if w["s"] >= c][:1]
        if before and after:
            gap = after[0]["s"] - before[0]["e"]
            log(f"verify cut {c:.2f}s: gap between '{before[0]['t']}' (e {before[0]['e']:.3f}) and "
                f"'{after[0]['t']}' (s {after[0]['s']:.3f}) = {gap:.3f} s")
            if gap < -0.05:
                problems.append(f"overlap at cut {c:.2f}s: {gap:.3f} s")

    words = [norm_word(w["t"]) for w in merged]
    words = [w for w in words if w]
    total_expected = len(expected)
    # token-level agreement via a cheap sequence matcher (report only, build-timeline refines)
    from difflib import SequenceMatcher
    sm = SequenceMatcher(a=expected, b=words, autojunk=False)
    matched = sum(block.size for block in sm.get_matching_blocks())
    log(f"words: {len(words)} ASR vs {total_expected} expected | token match {matched}/{total_expected} "
        f"({100.0 * matched / max(total_expected, 1):.1f}%)")
    if problems:
        for p in problems:
            log(f"!! {p}")
        log(f"!! {len(problems)} boundary problem(s) - not writing {args.out}")
        return 2

    if merged and merged[-1]["e"] > duration + 0.1:
        log(f"WARNING: last word ends at {merged[-1]['e']:.2f}s > take {duration:.2f}s")
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(merged, ensure_ascii=False), encoding="utf8")
    import shutil
    shutil.rmtree(tmpdir, ignore_errors=True)
    total_machine = sum(r["machineSeconds"] for r in results)
    meta = {
        "take": str(args.take.relative_to(ROOT)), "takeSeconds": round(duration, 3),
        "model": args.model, "language": args.language, "chunks": args.chunks,
        "cutPoints": [round(c, 3) for c in cuts], "asrWords": len(words),
        "expectedTokens": total_expected, "matchedTokens": matched,
        "matchPct": round(100.0 * matched / max(total_expected, 1), 2),
        "machineSecondsSum": round(total_machine, 1),
        "wallSeconds": round(time.time() - t_start, 1),
        "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
        "chunkSeconds": [round(r["duration"], 2) for r in results],
        "chunkMachineSeconds": [round(r["machineSeconds"], 1) for r in results],
    }
    meta_path = args.out.with_name("audio-align-meta.json")
    meta_path.write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf8")
    log(f"align -> {args.out} ({len(merged)} words, {meta['matchPct']}% token match) | meta {meta_path.name}")
    print(f"ALIGN_READY words={len(merged)} asr={len(words)} expected={total_expected} "
          f"match={meta['matchPct']}% chunks={args.chunks}", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
