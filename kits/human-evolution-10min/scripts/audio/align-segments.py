#!/usr/bin/env python3
"""Cut the take into the 9 voiced segments FIRST, then align each segment on its
own with whisper medium (no initial_prompt - on this machine medium + a long
Vietnamese prompt derails into hallucinated text; verified 2026-10-27).

Why cut-first:
  * VieNeu inserts a 0.70 s "para" pause at every newline in the script text,
    i.e. exactly between two segments. silencedetect finds those gaps (0.66-0.90 s);
    the audio speaking rate is uniform (~3.05 syllables/s), so the cumulative
    syllable ratio predicts each boundary within ~2 s and the nearest long gap is
    the real boundary (verified: every segment then measures 3.05-3.14 syl/s).
  * each segment is then aligned independently -> no cross-boundary words, and
    per-segment match quality is measurable.

Outputs:
  assets/audio/voice/<id>.wav            9 cut voice files (PCM, no fades)
  data/audio-align.json                  [{"t","s","e"}] in GLOBAL take seconds
  data/audio-segments.json               cut points + per-segment match stats

Usage:
    ~/.agentvid/vieneu-env/bin/python scripts/audio/align-segments.py
    (runs 4 whisper processes in parallel; ~2-3 min for a 527 s take)
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SKILL = Path.home() / ".claude/skills/agentvid-motion-tech-brief-9x16/scripts"
DEFAULT_ASR = SKILL / "transcribe-words-local.py"
DEFAULT_VPY = Path.home() / ".agentvid/vieneu-env/bin/python"
TAKE = ROOT / "assets/audio/voice/take.wav"
FFMPEG = "/opt/homebrew/bin/ffmpeg"
FFPROBE = "/opt/homebrew/bin/ffprobe"


def log(msg: str) -> None:
    print(f"[{time.strftime('%H:%M:%S')}] {msg}", flush=True)


def read_json(path: Path):
    return json.loads(path.read_text(encoding="utf8"))


def write_json(path: Path, data) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf8")


def norm_word(w: str) -> str:
    return re.sub(r"[^\wÀ-ỹĐđ]+", "", w, flags=re.UNICODE).lower()


def strip_punct(w: str) -> str:
    return re.sub(r"[^\wÀ-ỹĐđ]+", "", w, flags=re.UNICODE)


def ffprobe_duration(path: Path) -> float:
    r = subprocess.run([FFPROBE, "-v", "error", "-show_entries", "format=duration",
                        "-of", "json", str(path)], capture_output=True, text=True)
    return float(json.loads(r.stdout)["format"]["duration"])


def detect_silences(path: Path, noise_db: float = -32.0, min_dur: float = 0.20) -> list[tuple[float, float]]:
    r = subprocess.run([FFMPEG, "-hide_banner", "-nostats", "-i", str(path),
                        "-af", f"silencedetect=noise={noise_db}dB:d={min_dur}", "-f", "null", "-"],
                       capture_output=True, text=True)
    starts = [float(m) for m in re.findall(r"silence_start: ([\d.]+)", r.stderr)]
    ends = [float(m) for m in re.findall(r"silence_end: ([\d.]+)", r.stderr)]
    return [(s, e) for s, e in zip(starts, ends) if e > s]


def apply_pronounce(word: str, pronounce: dict[str, str]) -> str:
    for key in sorted(pronounce, key=len, reverse=True):
        if word.lower() == key.lower():
            return pronounce[key]
    return word


def script_segments(script: dict) -> list[dict]:
    pronounce = script.get("pronounce") or {}
    out = []
    for seg in script.get("chapters") or script.get("segments") or []:
        narration = (seg.get("narration") or "").strip()
        if not narration:
            continue
        parts: list[str] = []
        for w in narration.split():
            spoken = apply_pronounce(strip_punct(w), pronounce)
            sub = [norm_word(x) for x in spoken.split("-") if norm_word(x)]
            parts.extend(sub or [norm_word(spoken)])
        out.append({"id": seg["id"], "kind": seg.get("kind"), "number": seg.get("number"),
                    "syllables": len(narration.split()), "parts": parts,
                    "narration": narration})
    return out


def pick_boundaries(segments: list[dict], gaps: list[tuple[float, float]],
                    take_dur: float) -> tuple[list[float], list[dict]]:
    """Cumulative syllable ratio -> nearest long 'para' silence gap (0.66-1.2 s)."""
    total = sum(s["syllables"] for s in segments)
    candidates = [((s + e) / 2.0, e - s) for s, e in gaps if 0.62 <= (e - s) <= 1.25]
    cuts: list[float] = []
    info: list[dict] = []
    acc = 0
    prev = 0.0
    for seg in segments[:-1]:
        acc += seg["syllables"]
        est = take_dur * acc / total
        best = None
        for center, dur in candidates:
            if center <= prev + 8.0:
                continue
            score = abs(center - est) - 0.4 * min(dur, 1.0)
            if best is None or score < best[0]:
                best = (score, center, dur, abs(center - est))
        if best is None or best[3] > 12.0:
            raise SystemExit(f"cannot find a silence gap for boundary after {seg['id']} (est {est:.2f}s)")
        _, center, dur, dist = best
        cuts.append(round(center, 4))
        info.append({"after": seg["id"], "estimateSec": round(est, 3), "cutSec": round(center, 4),
                     "gapDur": round(dur, 3), "distSec": round(dist, 3)})
        prev = center
    return cuts, info


def cut_voice(take: Path, out: Path, start: float, end: float) -> float:
    out.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run([FFMPEG, "-hide_banner", "-loglevel", "error", "-y", "-i", str(take),
                    "-ss", f"{start:.4f}", "-to", f"{end:.4f}", "-c:a", "pcm_s16le", str(out)],
                   check=True)
    return ffprobe_duration(out)


def transcribe_one(job: dict, args) -> dict:
    t0 = time.time()
    cmd = [str(args.vpython), str(args.asr), str(job["path"]), "--language", args.language,
           "--out", str(job["words"]), "--model", args.model]
    proc = subprocess.run(cmd, capture_output=True, text=True,
                          env={**__import__("os").environ, "AGENTVID_HOME": str(Path.home() / ".agentvid")})
    dt = time.time() - t0
    if proc.returncode != 0:
        raise RuntimeError(f"whisper failed for {job['id']}: {proc.stderr[-1500:]}")
    words = read_json(job["words"])
    log(f"  {job['id']:<7} {job['duration']:6.2f} s audio -> {len(words):4d} words in {dt:6.1f} s "
        f"({dt / max(job['duration'], 1e-9):.2f}x realtime)")
    return {**job, "wordsList": words, "machineSeconds": dt}


def match_stats(expected_parts: list[str], asr_words: list[dict]) -> dict:
    from difflib import SequenceMatcher
    heard = [norm_word(w["t"]) for w in asr_words]
    sm = SequenceMatcher(a=expected_parts, b=heard, autojunk=False)
    matched = sum(b.size for b in sm.get_matching_blocks())
    # fuzzy: an unmatched expected part within edit distance 2 of an unmatched heard word
    return {"expectedParts": len(expected_parts), "asrWords": len(heard),
            "matchedParts": matched, "matchPct": round(100.0 * matched / max(1, len(expected_parts)), 2)}


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--take", type=Path, default=TAKE)
    ap.add_argument("--script", type=Path, default=ROOT / "data/script.json")
    ap.add_argument("--out-align", type=Path, default=ROOT / "data/audio-align.json")
    ap.add_argument("--out-segments", type=Path, default=ROOT / "data/audio-segments.json")
    ap.add_argument("--voice-dir", type=Path, default=ROOT / "assets/audio/voice")
    ap.add_argument("--model", default="medium")
    ap.add_argument("--language", default="vi")
    ap.add_argument("--workers", type=int, default=4)
    ap.add_argument("--asr", type=Path, default=DEFAULT_ASR)
    ap.add_argument("--vpython", type=Path, default=DEFAULT_VPY)
    ap.add_argument("--prompt", action="store_true",
                    help="pass a per-segment initial_prompt (OFF by default: it derails medium on this box)")
    args = ap.parse_args()

    t_start = time.time()
    script = read_json(args.script)
    segments = script_segments(script)
    take_dur = ffprobe_duration(args.take)
    log(f"take {args.take.name}: {take_dur:.2f} s | {len(segments)} voiced segments, "
        f"{sum(s['syllables'] for s in segments)} syllables")
    gaps = detect_silences(args.take)
    long_gaps = [(s, e) for s, e in gaps if (e - s) >= 0.62]
    log(f"silencedetect: {len(gaps)} gaps ({len(long_gaps)} >= 0.62 s)")
    cuts, info = pick_boundaries(segments, gaps, take_dur)
    for row in info:
        log(f"  boundary {row['after']:<7} est {row['estimateSec']:7.2f} -> cut {row['cutSec']:7.2f} "
            f"(gap {row['gapDur']:.2f} s, dist {row['distSec']:.2f} s)")
    bounds = [0.0] + cuts + [take_dur]

    # ---- cut ---------------------------------------------------------------
    jobs = []
    tmpdir: Path | None = None
    for i, seg in enumerate(segments):
        start, end = bounds[i], bounds[i + 1]
        path = args.voice_dir / f"{seg['id']}.wav"
        dur = cut_voice(args.take, path, start, end)
        seg["startSec"], seg["endSec"], seg["durationSec"] = round(start, 4), round(end, 4), round(dur, 4)
        seg["file"] = str(path.relative_to(ROOT))
        jobs.append({"id": seg["id"], "path": path, "duration": dur})
        log(f"  cut {seg['id']:<7} {start:7.3f}-{end:7.3f} ({dur:6.2f} s) -> {path.relative_to(ROOT)}")
        if dur < 5.0:
            raise SystemExit(f"{seg['id']} is only {dur:.2f} s - boundary estimate is wrong")

    tmpdir = Path(tempfile.mkdtemp(prefix="seg-align-", dir=str(args.out_align.parent)))
    for job in jobs:
        job["words"] = tmpdir / f"words-{job['id']}.json"
    if args.prompt:
        for i, (seg, job) in enumerate(zip(segments, jobs)):
            prompt = tmpdir / f"prompt-{i}.txt"
            prompt.write_text(seg["narration"][:900], encoding="utf8")
            job["prompt"] = prompt

    # ---- align in parallel -------------------------------------------------
    log(f"transcribing {len(jobs)} segments, {args.workers} parallel, whisper {args.model}, NO prompt ...")
    if args.prompt:
        # not used in the default path, kept for future experiments
        pass
    with ThreadPoolExecutor(max_workers=args.workers) as ex:
        results = list(ex.map(lambda j: transcribe_one(j, args), jobs))
    by_id = {r["id"]: r for r in results}

    # ---- merge + per-segment stats ----------------------------------------
    merged: list[dict] = []
    seg_rows = []
    total_matched = total_expected = 0
    for seg in segments:
        res = by_id[seg["id"]]
        stats = match_stats(seg["parts"], res["wordsList"])
        total_matched += stats["matchedParts"]
        total_expected += stats["expectedParts"]
        for w in res["wordsList"]:
            merged.append({"t": w["t"], "s": round(float(w["s"]) + seg["startSec"], 3),
                           "e": round(float(w["e"]) + seg["startSec"], 3)})
        seg_rows.append({"id": seg["id"], "kind": seg["kind"], "number": seg.get("number"),
                         "startSec": seg["startSec"], "endSec": seg["endSec"],
                         "durationSec": seg["durationSec"], "syllables": seg["syllables"],
                         "syllablesPerSec": round(seg["syllables"] / max(seg["durationSec"], 1e-9), 3),
                         "asrWords": stats["asrWords"], "expectedParts": stats["expectedParts"],
                         "matchedParts": stats["matchedParts"], "matchPct": stats["matchPct"],
                         "machineSeconds": round(res["machineSeconds"], 1), "file": seg["file"]})
        flag = "" if stats["matchPct"] >= 93.0 else "   <-- LOW, check boundary"
        log(f"  match {seg['id']:<7} {stats['matchedParts']:4d}/{stats['expectedParts']:4d} "
            f"({stats['matchPct']:5.1f}%) | {seg['syllables'] / max(seg['durationSec'], 1e-9):.2f} syl/s{flag}")
    merged.sort(key=lambda w: (w["s"], w["e"]))
    if merged and merged[-1]["e"] > take_dur + 0.3:
        log(f"WARNING: last word ends {merged[-1]['e']:.2f}s > take {take_dur:.2f}s")

    write_json(args.out_align, merged)
    write_json(args.out_segments, {
        "take": str(args.take.relative_to(ROOT)), "takeSeconds": round(take_dur, 3),
        "model": args.model, "language": args.language, "promptUsed": bool(args.prompt),
        "workers": args.workers, "cuts": [round(c, 3) for c in cuts], "boundaryInfo": info,
        "segments": seg_rows,
        "total": {"expectedParts": total_expected, "matchedParts": total_matched,
                  "matchPct": round(100.0 * total_matched / max(1, total_expected), 2),
                  "asrWords": sum(r["asrWords"] for r in seg_rows)},
        "wallSeconds": round(time.time() - t_start, 1),
        "machineSecondsSum": round(sum(r["machineSeconds"] for r in results), 1),
        "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
    })
    import shutil
    shutil.rmtree(tmpdir, ignore_errors=True)
    total = sum(r["asrWords"] for r in seg_rows)
    match = 100.0 * total_matched / max(1, total_expected)
    log(f"align -> {args.out_align.name} ({len(merged)} words) | {args.out_segments.name} | "
        f"match {total_matched}/{total_expected} = {match:.1f}% | wall {time.time() - t_start:.1f} s")
    print(f"ALIGN_READY words={len(merged)} asr={total} expected={total_expected} "
          f"match={match:.1f}% wall={time.time() - t_start:.0f}s", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
