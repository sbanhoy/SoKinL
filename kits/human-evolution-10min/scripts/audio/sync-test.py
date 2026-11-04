#!/usr/bin/env python3
"""SYNC TEST - do the karaoke caption times really point at the spoken word?

For N words per requested segment (default: 10 random words + 3 spelled-number
phrases from ch1/ch4/ch7) we map the caption's global time back into the take:
    take_t = audioStartSec + (global_t - segmentStartSec - leadSec)
cut 1.2 s of take around that point (0.25 s pre-roll), transcribe it with a fast
local whisper (small) and check that the expected word is heard at the expected
offset (target 0.25 s after clip start). A hit needs |offset| <= 300 ms.

Writes data/audio-sync-test.json and prints a per-word table.

Usage:
    ~/.agentvid/vieneu-env/bin/python scripts/audio/sync-test.py
"""
from __future__ import annotations

import argparse
import json
import math
import random
import re
import subprocess
import tempfile
import time
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[2]
SR = 48000
PRE = 0.25          # pre-roll before the word start
POST = 0.95         # window after the word start
TOLERANCE = 0.30    # hit if the word starts within +/- 300 ms of PRE


def log(msg: str) -> None:
    print(f"[{time.strftime('%H:%M:%S')}] {msg}", flush=True)


def read_json(p: Path):
    return json.loads(p.read_text(encoding="utf8"))


def write_json(p: Path, d) -> None:
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(d, ensure_ascii=False, indent=2), encoding="utf8")


def norm(w: str) -> str:
    return re.sub(r"[^\wÀ-ỹĐđ]+", "", w, flags=re.UNICODE).lower()


NUM_WORDS = set("không linh lẻ một hai ba bốn tư năm sáu bảy tám chín mười mươi "
                "mốt lăm trăm nghìn ngàn triệu tỷ tỉ phẩy rưỡi".split())


def is_num(w: str) -> bool:
    n = norm(w)
    return n in NUM_WORDS or n.isdigit()


def levenshtein(a: str, b: str, cap: int = 3) -> int:
    if abs(len(a) - len(b)) > cap:
        return cap + 1
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]


def word_matches(expected: str, heard: str) -> bool:
    e, h = norm(expected), norm(heard)
    if not e or not h:
        return False
    if e == h:
        return True
    if len(e) >= 5 and len(h) >= 5 and levenshtein(e, h, 2) <= 1:
        return True
    return False


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--take", type=Path, default=ROOT / "assets/audio/voice/take.wav")
    ap.add_argument("--timeline", type=Path, default=ROOT / "data/timeline.json")
    ap.add_argument("--captions", type=Path, default=ROOT / "data/captions.json")
    ap.add_argument("--script", type=Path, default=ROOT / "data/script.json")
    ap.add_argument("--out", type=Path, default=ROOT / "data/audio-sync-test.json")
    ap.add_argument("--segments", default="ch1,ch4,ch7")
    ap.add_argument("--words-per-seg", type=int, default=3)
    ap.add_argument("--model", default="small")
    ap.add_argument("--seed", type=int, default=20261027)
    args = ap.parse_args()

    t_start = time.time()
    timeline = read_json(args.timeline)
    captions = read_json(args.captions)
    segs = {s["id"]: s for s in timeline["segments"]}
    fps = timeline["fps"]
    take, sr = sf.read(str(args.take), dtype="float32")
    if take.ndim > 1:
        take = take.mean(axis=1)
    if sr != SR:
        raise SystemExit(f"take {sr} Hz, expected {SR}")
    words = captions["words"]

    rng = random.Random(args.seed)
    rng.shuffle(words)
    wanted = [s.strip() for s in args.segments.split(",") if s.strip()]
    picks: list[dict] = []
    per_seg: dict[str, list[dict]] = {s: [] for s in wanted}
    for w in words:                       # normal words first
        if w["seg"] in per_seg and len(per_seg[w["seg"]]) < args.words_per_seg and not is_num(w["w"]):
            per_seg[w["seg"]].append(w)
    for w in words:                       # then one spelled-number token per segment
        if w["seg"] in per_seg and is_num(w["w"]) and len(per_seg[w["seg"]]) < args.words_per_seg + 1:
            if all(x["w"] != w["w"] for x in per_seg[w["seg"]]):
                per_seg[w["seg"]].append(w)
    for sid, ws in per_seg.items():
        for w in ws:
            picks.append({**w, "number": is_num(w["w"])})

    # load whisper once
    log(f"loading whisper {args.model} ...")
    from faster_whisper import WhisperModel
    model = WhisperModel(args.model, device="cpu", compute_type="int8",
                         download_root=str(Path.home() / ".agentvid/models/whisper"))

    tmpdir = Path(tempfile.mkdtemp(prefix="sync-", dir=str(ROOT / "data")))
    rows = []
    try:
        for p in picks:
            seg = segs[p["seg"]]
            lead = seg.get("leadFrames", 0) / fps
            seg_start = seg["startFrame"] / fps
            take_t = seg["audioStartSec"] + (p["s"] - seg_start - lead)
            i0 = max(0, int(round((take_t - PRE) * SR)))
            i1 = min(len(take), i0 + int(round((PRE + POST) * SR)))
            clip_path = tmpdir / "clip.wav"
            sf.write(str(clip_path), take[i0:i1], SR)
            t0 = time.time()
            segments, _ = model.transcribe(str(clip_path), language="vi", word_timestamps=True,
                                           condition_on_previous_text=False, beam_size=5)
            heard = [w for seg in segments for w in (seg.words or []) if w.word.strip()]
            infer = time.time() - t0
            # find the expected word (or the number group) and its offset
            hit, offset, heard_text = False, None, []
            for hw in heard:
                heard_text.append(hw.word.strip())
                if word_matches(p["w"], hw.word.strip()):
                    offset = float(hw.start) - PRE
                    hit = abs(offset) <= TOLERANCE
                    break
            rows.append({
                "seg": p["seg"], "word": p["w"], "number": p["number"],
                "captionStartSec": round(p["s"], 3), "takeSec": round(take_t, 3),
                "heard": " ".join(heard_text), "hit": hit,
                "offsetMs": None if offset is None else round(offset * 1000),
                "inferSeconds": round(infer, 2),
            })
            flag = "HIT " if hit else ("MISS" if offset is not None else "WORD NOT HEARD")
            log(f"  {p['seg']:<4} {p['w']:<16} caption {p['s']:7.3f}s -> take {take_t:7.3f}s | "
                f"{flag} offset {rows[-1]['offsetMs']} ms | heard: {' '.join(heard_text)[:80]}")
    finally:
        import shutil
        shutil.rmtree(tmpdir, ignore_errors=True)

    hits = sum(1 for r in rows if r["hit"])
    normal = [r for r in rows if not r["number"]]
    numbers = [r for r in rows if r["number"]]
    normal_hits = sum(1 for r in normal if r["hit"])
    offset_ms = [abs(r["offsetMs"]) for r in rows if r["offsetMs"] is not None]
    report = {
        "take": str(args.take.relative_to(ROOT)), "model": args.model,
        "windowSec": {"pre": PRE, "post": POST}, "toleranceMs": int(TOLERANCE * 1000),
        "segments": wanted, "tests": len(rows), "hits": hits,
        "hitPct": round(100.0 * hits / max(1, len(rows)), 1),
        "normalWords": {"tests": len(normal), "hits": normal_hits,
                        "hitPct": round(100.0 * normal_hits / max(1, len(normal)), 1)},
        "numberWords": {"tests": len(numbers), "hits": sum(1 for r in numbers if r["hit"]),
                        "hitPct": round(100.0 * sum(1 for r in numbers if r["hit"]) / max(1, len(numbers)), 1)},
        "meanAbsOffsetMs": round(float(np.mean(offset_ms)), 1) if offset_ms else None,
        "maxAbsOffsetMs": round(float(np.max(offset_ms)), 1) if offset_ms else None,
        "rows": rows, "wallSeconds": round(time.time() - t_start, 1),
        "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
    }
    write_json(args.out, report)
    log(f"sync: {hits}/{len(rows)} hits ({report['hitPct']}%) | normal {normal_hits}/{len(normal)} | "
        f"numbers {report['numberWords']['hits']}/{len(numbers)} | mean |offset| {report['meanAbsOffsetMs']} ms")
    print(f"SYNC_READY hits={hits}/{len(rows)} normal={normal_hits}/{len(normal)} "
          f"numbers={report['numberWords']['hits']}/{len(numbers)} mean_offset={report['meanAbsOffsetMs']}ms", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
