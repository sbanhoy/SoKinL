#!/usr/bin/env python3
"""Cut the single narration take into per-segment voice files and build the
frame-accurate timeline + karaoke captions (CONTRACTS §2.4 / §2.5 / §3.3).

Pipeline:
  1. map the script's narration tokens onto the whisper word alignment
     (SequenceMatcher, interpolating unmatched tokens) -> per-word times in the take
  2. find the silence gap between consecutive segments (ffmpeg silencedetect,
     word-timing midpoint as fallback) and cut assets/audio/voice/<id>.wav there
     (PCM, no fades)
  3. budget frames: chapter = 42 card + voice + tail(18-30), intro = 30 lead +
     voice + 18 tail, title/credits absorb the rest so SUM = 18000 frames exactly
  4. karaoke captions: global absolute times, word `w` lowercase without
     punctuation, lines <= 44 chars, monotonic and non-overlapping

Usage (dry-run names first, final names later):
    ~/.agentvid/py/bin/python3 scripts/audio/build-timeline.py \
        --timeline-out data/timeline.draft.json --captions-out data/captions.draft.json \
        --voice-dir assets/audio/voice/draft
"""
from __future__ import annotations

import argparse
import json
import math
import re
import subprocess
import time
from difflib import SequenceMatcher
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FPS = 30
TOTAL_FRAMES = 18000
CARD_FRAMES = 42
INTRO_LEAD = 30
INTRO_TAIL = 18
TAIL_MIN, TAIL_MAX = 18, 30
TITLE_MIN, TITLE_MAX = 600, 1080   # 20-36 s (CONTENT-SPEC targets 28 s)
CREDITS_MIN, CREDITS_MAX = 480, 1500  # 16-32 s (CONTENT-SPEC targets 32 s)
FFMPEG = "/opt/homebrew/bin/ffmpeg"
FFPROBE = "/opt/homebrew/bin/ffprobe"
MAX_LINE_CHARS = 44
LINE_WORDS_MAX = 14

_WORD_RE = re.compile(r"[0-9A-Za-zÀ-ỹĐđ]")

# whisper writes spoken numbers as digits ("mười một nghìn" -> "11 .000", "không
# phẩy hai" -> "0,2"), which can never match a token-level comparison. We report
# the strict match and a "spelled-number adjusted" coverage separately.
NUM_WORDS = set("không linh lẻ một hai ba bốn tư năm sáu bảy tám chín mười mươi "
                "mốt lăm trăm nghìn ngàn triệu tỷ tỉ phẩy rưỡi".split())


def is_number_part(part: str) -> bool:
    return part in NUM_WORDS or part.replace(".", "").replace(",", "").isdigit()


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


def detect_silences(path: Path, noise_db: float = -32.0, min_dur: float = 0.18) -> list[tuple[float, float]]:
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


def script_tokens(script: dict) -> tuple[list[dict], list[dict]]:
    """Flat display tokens (in segment order) + segment list (voiced + silent)."""
    pronounce = script.get("pronounce") or {}
    tokens: list[dict] = []
    segments: list[dict] = []
    for seg in script.get("chapters") or script.get("segments") or []:
        narration = (seg.get("narration") or "").strip()
        seg_tokens = []
        if narration:
            for w in narration.split():
                display = w
                spoken = apply_pronounce(strip_punct(w), pronounce)
                # a pronunciation like "Nê-an-đơ-tan" is heard by ASR as 4 words:
                # match on the expanded parts, then map the times back to 1 display token.
                parts = [norm_word(x) for x in spoken.split("-") if norm_word(x)]
                seg_tokens.append({"display": display, "clean": strip_punct(display).lower(),
                                   "match_parts": parts or [norm_word(spoken)], "seg": seg["id"]})
        segments.append({"id": seg["id"], "kind": seg.get("kind", "chapter"),
                         "number": seg.get("number"), "title": seg.get("title", ""),
                         "tokenStart": len(tokens), "tokenCount": len(seg_tokens),
                         "voiced": bool(seg_tokens)})
        tokens.extend(seg_tokens)
    return tokens, segments


def asr_words(align: list[dict]) -> tuple[list[dict], list[str]]:
    words, norms = [], []
    for w in align:
        t = str(w.get("t", "")).strip()
        if not t:
            continue
        n = norm_word(t)
        s, e = float(w["s"]), float(w["e"])
        if e < s:
            s, e = e, s
        words.append({"t": t, "s": s, "e": e})
        norms.append(n)
    return words, norms


def assign_word_times(tokens: list[dict], asr: list[dict]) -> tuple[list[tuple[float, float]], dict]:
    """Match the expanded spoken tokens against the ASR words, then fold the
    sub-token times back onto one display token; unmatched parts are interpolated."""
    expected: list[str] = []
    owner: list[int] = []          # index of the display token each expected part belongs to
    for i, tok in enumerate(tokens):
        for part in tok["match_parts"]:
            expected.append(part)
            owner.append(i)
    heard = [norm_word(w["t"]) for w in asr]
    sm = SequenceMatcher(a=expected, b=heard, autojunk=False)
    part_times: list[tuple[float, float] | None] = [None] * len(expected)
    matched = 0
    blocks = list(sm.get_matching_blocks())
    for block in blocks:
        for k in range(block.size):
            w = asr[block.b + k]
            part_times[block.a + k] = (w["s"], w["e"])
            matched += 1

    def durations_avg() -> float:
        ds = [t[1] - t[0] for t in part_times if t is not None]
        return sum(ds) / len(ds) if ds else 0.30

    def fill(i0: int, i1: int) -> None:
        if i0 >= i1:
            return
        prev = part_times[i0 - 1] if i0 > 0 else None
        nxt = part_times[i1] if i1 < len(part_times) else None
        weights = [max(1, len(expected[i])) for i in range(i0, i1)]
        tot = float(sum(weights))
        if prev is not None and nxt is not None:
            start, end = prev[1], nxt[0]
            if end <= start:
                end = start + 0.12 * (i1 - i0)
            span = end - start
            acc = 0.0
            for i, wgt in zip(range(i0, i1), weights):
                a = start + span * acc / tot
                acc += wgt
                b = start + span * acc / tot
                part_times[i] = (a, b)
        elif nxt is not None:
            avg = durations_avg()
            start = max(0.0, nxt[0] - avg * (i1 - i0))
            for k, i in enumerate(range(i0, i1)):
                part_times[i] = (start + k * avg, start + (k + 1) * avg)
        elif prev is not None:
            avg = durations_avg()
            start = prev[1]
            for k, i in enumerate(range(i0, i1)):
                part_times[i] = (start + k * avg, start + (k + 1) * avg)
        else:
            for i in range(i0, i1):
                part_times[i] = (0.0, 0.0)

    for a, b in zip(blocks[:-1], blocks[1:]):
        fill(a.a + a.size, b.a)

    # fold parts -> display tokens
    out: list[tuple[float, float]] = []
    for i in range(len(tokens)):
        ts = [part_times[j] for j in range(len(expected)) if owner[j] == i and part_times[j] is not None]
        if ts:
            out.append((min(t[0] for t in ts), max(t[1] for t in ts)))
        else:
            out.append((0.0, 0.0))
    # fill display tokens that got no part at all (e.g. punctuation-only), then repair order
    for i in range(len(out)):
        if out[i] == (0.0, 0.0):
            prev = out[i - 1] if i > 0 else None
            nxt = next((out[j] for j in range(i + 1, len(out)) if out[j] != (0.0, 0.0)), None)
            if prev is not None and nxt is not None and nxt[0] > prev[1]:
                out[i] = (prev[1], nxt[0])
            elif prev is not None:
                out[i] = (prev[1], prev[1] + 0.10)
    for i in range(1, len(out)):
        ps, pe = out[i - 1]
        s, e = out[i]
        if s < pe:
            s = pe + 0.001
        if e < s + 0.05:
            e = s + 0.08
        out[i] = (s, e)
    stats = {"expectedParts": len(expected), "displayTokens": len(tokens),
             "asrWords": len(asr), "matchedParts": matched,
             "matchPct": round(100.0 * matched / max(1, len(expected)), 2)}
    return out, stats


def fuzzy_match_stats(expected_parts: list[str], heard: list[str]) -> dict:
    """Exact token hits + near-miss hits (edit-similarity >= 0.72, order preserving).

    whisper medium on Vietnamese gets most words but misspells some (tr/ch, d/gi,
    wrong tone). Timing still lands on the right audio word; we report both the
    strict match and the near-match so QC can see the real coverage.
    """
    from difflib import SequenceMatcher as SM
    sm = SM(a=expected_parts, b=heard, autojunk=False)
    exact = sum(b.size for b in sm.get_matching_blocks())
    near = 0
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op not in ("replace", "delete"):
            continue
        left = list(range(i1, i2))
        right = list(range(j1, j2))
        k = 0
        for li in left:
            best_j, best_r = None, 0.0
            for jj in range(k, min(len(right), k + 4)):
                r = SM(None, expected_parts[li], heard[right[jj]]).ratio()
                if r > best_r:
                    best_j, best_r = jj, r
            if best_j is not None and best_r >= 0.72:
                near += 1
                k = best_j + 1
    matched_a = [block.a + k for block in sm.get_matching_blocks() for k in range(block.size)]
    return {"exactParts": exact, "fuzzyParts": exact + near, "nearParts": near,
            "matchedA": matched_a}


def choose_cut(mid: float, silences: list[tuple[float, float]]) -> tuple[float, str]:
    for s, e in silences:
        if s - 0.02 <= mid <= e + 0.02:
            cut = min(max(mid, s + 0.02), e - 0.02)
            return cut, f"silence {s:.2f}-{e:.2f}"
    # no silence at the midpoint: take the closest gap edge within 0.5 s
    best = min(silences, key=lambda se: min(abs(se[0] - mid), abs(se[1] - mid)), default=None)
    if best and min(abs(best[0] - mid), abs(best[1] - mid)) < 0.5:
        return (best[0] + best[1]) / 2.0, f"nearest silence {best[0]:.2f}-{best[1]:.2f}"
    return mid, "word-timing midpoint"


def cut_voice(take: Path, out: Path, start: float, end: float) -> float:
    out.parent.mkdir(parents=True, exist_ok=True)
    cmd = [FFMPEG, "-hide_banner", "-loglevel", "error", "-y", "-i", str(take),
           "-ss", f"{start:.4f}", "-to", f"{end:.4f}", "-c:a", "pcm_s16le", str(out)]
    subprocess.run(cmd, check=True)
    return ffprobe_duration(out)


def allocate_frames(voice_frames: list[int], n_chapters: int = 7,
                    voiced_budget: int = TOTAL_FRAMES) -> dict:
    """Voice-driven chapters, title+credits absorb the remainder.

    Preference order pinned by the Lead:
      chapter tail 18 (contract min) -> title 840 (28 s) -> credits >= 540 (18 s).
    If the take runs long: tail 18 -> 12 first, then title 840 -> 720, credits
    540 -> 480 (absolute floors). Never cuts narration.
    """
    voice = sum(voice_frames)

    def spare_for(tail: int) -> int:
        intro = INTRO_LEAD + INTRO_TAIL                     # 30 + 18
        chapters = n_chapters * (CARD_FRAMES + tail)
        outro = 18
        return voiced_budget - voice - intro - chapters - outro

    for tail in (18, 12):
        spare = spare_for(tail)
        if spare >= 840 + 540:                              # content-spec layout fits
            title, credits = 840, spare - 840
            if credits > 1200:                              # lots of room: grow title, then credits
                title = min(960, spare - 960)
                credits = spare - title
            return {"tailFrames": tail, "titleFrames": title, "creditsFrames": credits,
                    "spareFrames": spare}
        if spare >= 720 + 540:                              # squeeze title, keep credits >= 540
            title = max(720, min(840, spare - 540))
            return {"tailFrames": tail, "titleFrames": title, "creditsFrames": spare - title,
                    "spareFrames": spare}
        if spare >= 720 + 480:                              # absolute floors
            return {"tailFrames": tail, "titleFrames": 720, "creditsFrames": spare - 720,
                    "spareFrames": spare}
    raise SystemExit(
        f"voice too long: {voice} frames of narration leaves only {spare_for(12)} frames for "
        f"title+credits (floors 720+480) - trim narration below ~1635 syllables")


def build_captions(tokens: list[dict], word_times: list[tuple[float, float]],
                   segments: list[dict], timeline_segments: list[dict]) -> dict:
    by_id = {s["id"]: s for s in segments}
    tl = {s["id"]: s for s in timeline_segments}
    words_out: list[dict] = []
    for tok, (s, e) in zip(tokens, word_times):
        seg = by_id[tok["seg"]]
        if not seg["voiced"]:
            continue
        segTl = tl[tok["seg"]]
        lead = segTl["leadFrames"] / FPS
        seg_start = segTl["startFrame"] / FPS
        audio_base = segTl["audioStartSec"]
        gs = seg_start + lead + (s - audio_base)
        ge = seg_start + lead + (e - audio_base)
        gs = max(0.0, min(600.0, gs))
        ge = max(gs + 0.06, min(600.0, ge))
        w = tok["clean"] if tok["clean"] else strip_punct(tok["display"]).lower()
        if not w:
            continue
        words_out.append({"w": w, "s": round(gs, 3), "e": round(ge, 3), "seg": tok["seg"]})
    # repair monotonicity
    prev_e = 0.0
    for w in words_out:
        if w["s"] < prev_e:
            w["s"] = round(min(prev_e, 599.6), 3)
        if w["e"] <= w["s"]:
            w["e"] = round(w["s"] + 0.06, 3)
        prev_e = w["e"]
    # lines <= 44 chars, never cross a segment boundary
    lines: list[dict] = []
    cur: list[dict] = []
    cur_tokens: list[str] = []

    def flush() -> None:
        nonlocal cur, cur_tokens
        if not cur:
            return
        text = " ".join(cur_tokens)
        lines.append({"s": round(cur[0]["s"], 3), "e": round(cur[-1]["e"], 3),
                      "seg": cur[0]["seg"], "text": text,
                      "words": [{"w": w["w"], "s": w["s"], "e": w["e"]} for w in cur]})
        cur, cur_tokens = [], []

    for tok, w in zip([t for t in tokens if strip_punct(t["display"])],
                      words_out):
        if cur and (w["seg"] != cur[0]["seg"] or len(cur) >= LINE_WORDS_MAX):
            flush()
        candidate = " ".join(cur_tokens + [tok["display"]])
        if cur and len(candidate) > MAX_LINE_CHARS:
            flush()
        cur.append(w)
        cur_tokens.append(tok["display"])
    flush()
    # monotonic line times
    prev_e = 0.0
    for ln in lines:
        if ln["s"] < prev_e:
            ln["s"] = round(prev_e, 3)
        if ln["e"] <= ln["s"]:
            ln["e"] = round(ln["s"] + 0.4, 3)
        prev_e = ln["e"]
    return {"words": words_out, "lines": lines}


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--script", type=Path, default=ROOT / "data/script.json")
    ap.add_argument("--align", type=Path, default=ROOT / "data/audio-align.json")
    ap.add_argument("--take", type=Path, default=ROOT / "assets/audio/voice/take.wav")
    ap.add_argument("--timeline-out", type=Path, default=ROOT / "data/timeline.json")
    ap.add_argument("--captions-out", type=Path, default=ROOT / "data/captions.json")
    ap.add_argument("--voice-dir", type=Path, default=ROOT / "assets/audio/voice")
    ap.add_argument("--music", default="assets/audio/music/bgm.wav")
    ap.add_argument("--fps", type=int, default=FPS)
    ap.add_argument("--segments", type=Path, default=ROOT / "data/audio-segments.json",
                    help="boundaries from align-segments.py (skips the silence search)")
    args = ap.parse_args()

    script = read_json(args.script)
    align = read_json(args.align)
    take_dur = ffprobe_duration(args.take)
    tokens, segments = script_tokens(script)
    asr, _ = asr_words(align)
    log(f"script: {len(tokens)} display tokens / {len(asr)} ASR words | take {take_dur:.2f} s")

    word_times, stats = assign_word_times(tokens, asr)
    heard = [norm_word(w["t"]) for w in asr]
    expected_parts = [p for tok in tokens for p in tok["match_parts"]]
    fz = fuzzy_match_stats(expected_parts, heard)
    matched_set = set(fz["matchedA"])
    unmatched = [i for i in range(len(expected_parts)) if i not in matched_set]
    num_parts = [i for i in range(len(expected_parts)) if is_number_part(expected_parts[i])]
    unmatched_number = [i for i in unmatched if is_number_part(expected_parts[i])]
    # display-token coverage: a caption word counts as covered if any of its spoken
    # sub-parts matched, or if it is a spelled-number token (whisper renders those
    # as digits; their timing comes from the surrounding anchors via interpolation).
    owner = [ti for ti, tok in enumerate(tokens) for _ in tok["match_parts"]]
    display_matched = [False] * len(tokens)
    for pi in matched_set:
        display_matched[owner[pi]] = True
    token_is_number = [all(is_number_part(pp) for pp in tok["match_parts"]) for tok in tokens]
    unmatched_display = [i for i, ok in enumerate(display_matched) if not ok]
    unmatched_number_display = [i for i in unmatched_display if token_is_number[i]]
    coverage_adj = round(100.0 * (sum(display_matched) + len(unmatched_number_display)) / max(1, len(tokens)), 2)
    stats.update({"exactParts": fz["exactParts"], "fuzzyMatchedParts": fz["fuzzyParts"],
                  "nearParts": fz["nearParts"], "numberParts": len(num_parts),
                  "numberArtifactParts": len(unmatched_number_display),
                  "displayMatchedTokens": sum(display_matched),
                  "coverageAdjustedPct": coverage_adj,
                  "matchPct": round(100.0 * fz["exactParts"] / max(1, len(expected_parts)), 2),
                  "fuzzyMatchPct": round(100.0 * fz["fuzzyParts"] / max(1, len(expected_parts)), 2)})
    # number-aware coverage (canonical digits on both sides) from textmatch.py
    import sys as _sys
    _sys.path.insert(0, str(Path(__file__).resolve().parent))
    import textmatch as _tm
    display_tokens_all = [tok["display"] for tok in tokens]
    ts = _tm.segment_stats(display_tokens_all, asr, script.get("pronounce") or {})
    stats.update({"numberArtifactParts": ts["numberTokensCovered"],
                  "numberRuns": ts["numberRuns"], "numberRunsMatched": ts["numberRunsMatched"],
                  "coverageAdjustedPct": ts["coveragePct"],
                  "displayCoveredTokens": ts["coveredTokens"],
                  "displayTokensCount": ts["displayTokens"]})
    log(f"alignment: exact parts {fz['exactParts']}/{len(expected_parts)} ({stats['matchPct']}%) | "
        f"number-aware coverage {ts['coveredTokens']}/{ts['displayTokens']} = {ts['coveragePct']}% "
        f"(number runs {ts['numberRunsMatched']}/{ts['numberRuns']}) | {stats['asrWords']} ASR words")

    # --- segment boundaries ------------------------------------------------
    voiced = [s for s in segments if s["voiced"]]
    cut_info: list[dict] = []
    segdata = read_json(args.segments) if (args.segments and args.segments.exists()) else None
    if segdata:
        cuts = [0.0] + [float(c) for c in segdata["cuts"]] + [take_dur]
        cut_info = segdata.get("boundaryInfo", [])
        log(f"using pre-cut boundaries from {args.segments.relative_to(ROOT)} "
            f"({len(cuts) - 1} voice files, {len(cut_info)} cuts)")
    else:
        silences = detect_silences(args.take)
        log(f"silencedetect: {len(silences)} pauses")
        cuts = [0.0]
        for k in range(len(voiced) - 1):
            cur, nxt = voiced[k], voiced[k + 1]
            last_i = cur["tokenStart"] + cur["tokenCount"] - 1
            first_i = nxt["tokenStart"]
            mid = (word_times[last_i][1] + word_times[first_i][0]) / 2.0
            cut, how = choose_cut(mid, silences)
            cuts.append(cut)
            cut_info.append({"after": cur["id"], "before": nxt["id"], "midpoint": round(mid, 3),
                             "cut": round(cut, 3), "how": how})
            log(f"  cut {cur['id']}->{nxt['id']}: midpoint {mid:.3f}s -> cut {cut:.3f}s ({how})")
        cuts.append(take_dur)

    # --- cut voice files ---------------------------------------------------
    args.voice_dir.mkdir(parents=True, exist_ok=True)
    voice_files: dict[str, dict] = {}
    for idx, seg in enumerate(voiced):
        start, end = cuts[idx], cuts[idx + 1]
        out = args.voice_dir / f"{seg['id']}.wav"
        dur = cut_voice(args.take, out, start, end)
        voice_files[seg["id"]] = {"audioStartSec": round(start, 3), "audioDurationSec": round(dur, 3),
                                  "file": str(out.relative_to(ROOT))}
        log(f"  voice {seg['id']:<7} {start:7.3f}-{end:7.3f} ({dur:6.2f} s) -> {out.relative_to(ROOT)}")

    # --- frame allocation --------------------------------------------------
    voice_frames = {sid: int(round(v["audioDurationSec"] * args.fps)) for sid, v in voice_files.items()}
    alloc = allocate_frames(list(voice_frames.values()), n_chapters=sum(1 for s in segments if s["kind"] == "chapter"))
    log(f"alloc: chapter tail {alloc['tailFrames']}f, title {alloc['titleFrames']}f "
        f"({alloc['titleFrames'] / 30:.1f} s), credits {alloc['creditsFrames']}f "
        f"({alloc['creditsFrames'] / 30:.1f} s) | voice frames {sum(voice_frames.values())} | "
        f"spare {alloc['spareFrames']}f")

    timeline_segments: list[dict] = []
    cursor = 0
    for seg in segments:
        sid, kind = seg["id"], seg["kind"]
        if sid in voice_files:
            v = voice_files[sid]
            if kind == "intro":
                lead, card, tail = INTRO_LEAD, 0, INTRO_TAIL
            elif kind == "chapter":
                lead, card, tail = 0, CARD_FRAMES, alloc["tailFrames"]
            else:                                  # outro: no card, short tail
                lead, card, tail = 0, 0, 18
            frames = lead + card + voice_frames[sid] + tail
            timeline_segments.append({
                "id": sid, "kind": kind, "number": seg.get("number"), "title": seg.get("title"),
                "startFrame": cursor, "durationFrames": frames,
                "audioFile": v["file"], "audioStartSec": v["audioStartSec"],
                "audioDurationSec": v["audioDurationSec"],
                "cardFrames": card, "leadFrames": lead, "tailFrames": tail,
            })
        else:
            frames = alloc["titleFrames"] if kind == "title" else alloc["creditsFrames"]
            timeline_segments.append({
                "id": sid, "kind": kind, "number": seg.get("number"), "title": seg.get("title"),
                "startFrame": cursor, "durationFrames": frames,
                "audioFile": None, "audioStartSec": None, "audioDurationSec": None,
                "cardFrames": 0, "leadFrames": 0, "tailFrames": frames,
            })
        cursor += frames
    if cursor != TOTAL_FRAMES:
        raise SystemExit(f"timeline sums to {cursor} frames, expected {TOTAL_FRAMES} (-{TOTAL_FRAMES - cursor})")
    log(f"timeline: {len(timeline_segments)} segments, sum = {cursor} frames = {cursor / args.fps:.3f} s")

    # --- sfx cues ----------------------------------------------------------
    sec_of = {s["id"]: s["startFrame"] / args.fps for s in timeline_segments}
    end_of = {s["id"]: (s["startFrame"] + s["durationFrames"]) / args.fps for s in timeline_segments}
    sfx: list[dict] = []

    def cue(name: str, at: float, gain: float) -> None:
        if 0.0 <= at < 600.0:
            sfx.append({"file": f"assets/audio/sfx/{name}.wav", "atSec": round(at, 3),
                        "gainDb": gain, "kind": name})
    for seg in timeline_segments:
        sid, kind = seg["id"], seg["kind"]
        t = sec_of[sid]
        if kind == "chapter":
            if t - 2.5 > 0:
                cue("riser", t - 2.5, -17.0)
            cue("boom", t + 0.03, -11.0)
            cue("page", t + 0.55, -25.0)
            cue("whoosh", t + seg["cardFrames"] / args.fps - 0.10, -15.0)
        elif kind == "title":
            cue("boom", t + 0.40, -13.0)
            cue("shimmer", t + 6.0, -22.0)
        elif kind == "intro":
            cue("shimmer", 0.7, -21.0)
            cue("whoosh", end_of[sid] - 0.55, -17.0)
        elif kind == "outro":
            cue("shimmer", t + 0.7, -20.0)
        elif kind == "credits":
            cue("boom", t + 0.05, -15.0)
            cue("page", t + 0.9, -24.0)
    cue("whoosh", end_of["outro"], -16.0)
    sfx.sort(key=lambda c: c["atSec"])

    timeline = {
        "fps": args.fps, "width": 1920, "height": 1080,
        "totalSeconds": TOTAL_FRAMES / args.fps, "totalFrames": TOTAL_FRAMES,
        "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
        "segments": timeline_segments,
        "music": {"file": args.music, "fadeInSec": 3, "fadeOutSec": 5},
        "sfx": sfx,
    }
    write_json(args.timeline_out, timeline)
    log(f"timeline -> {args.timeline_out} ({len(timeline_segments)} segments, {len(sfx)} sfx cues)")

    captions = build_captions(tokens, word_times, segments, timeline_segments)
    write_json(args.captions_out, captions)
    log(f"captions -> {args.captions_out} ({len(captions['words'])} words, {len(captions['lines'])} lines)")

    meta = {
        "take": str(args.take.relative_to(ROOT)), "takeSeconds": round(take_dur, 3),
        "timeline": str(args.timeline_out.relative_to(ROOT)),
        "captions": str(args.captions_out.relative_to(ROOT)),
        "alignment": stats, "voiceFiles": voice_files, "cutInfo": cut_info,
        "allocation": alloc, "totalFrames": cursor,
        "voiceSeconds": round(sum(v["audioDurationSec"] for v in voice_files.values()), 3),
        "captionWords": len(captions["words"]), "captionLines": len(captions["lines"]),
        "sfxCues": len(sfx), "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
    }
    meta_path = args.timeline_out.with_name(args.timeline_out.stem + "-meta.json")
    write_json(meta_path, meta)
    log(f"meta -> {meta_path}")
    print(f"TIMELINE_READY segments={len(timeline_segments)} frames={cursor} "
          f"voice_seconds={meta['voiceSeconds']} words={len(captions['words'])} "
          f"lines={len(captions['lines'])} match={stats['matchPct']}%", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
