#!/usr/bin/env python3
"""One narration take for "TỪ VƯỢN ĐẾN NGƯỜI" - VieNeu TTS, voice "Thiền Tâm Đức".

Reads data/script.json, applies the `pronounce` map, joins the narration of the
voiced segments (intro + ch1..ch7 + outro) into ONE text - one paragraph per
segment, separated by a newline plus a closing full stop - and synthesises a
single take: assets/audio/voice/take.wav, 48 kHz mono PCM.

Why one take: the same reading pass keeps the timbre, pace and room tone
identical across chapter boundaries (VieNeu chunks long text internally at
sentence boundaries, so this is still a single document read).

Progress goes to stdout with timings (run it as a background job):
    ~/.agentvid/vieneu-env/bin/python scripts/audio/tts-take.py

Also writes data/audio-tts-text.txt (the exact text read - used as the whisper
prompt) and data/audio-tts-meta.json (syllables, durations, realtime factor).
"""
from __future__ import annotations

import argparse
import json
import re
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "data"
VOICE_DIR = ROOT / "assets" / "audio" / "voice"
TAKE = VOICE_DIR / "take.wav"
TEXT_OUT = DATA / "audio-tts-text.txt"
META_OUT = DATA / "audio-tts-meta.json"
DEFAULT_VOICE = "Thiền Tâm Đức"

# word boundary that also understands Vietnamese diacritics
_WORD = r"[0-9A-Za-zÀ-ỹĐđ]"
_WORD_RE = re.compile(rf"(?<!{_WORD})%s(?!{_WORD})", re.IGNORECASE)


def read_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf8"))


def write_json(path: Path, data) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf8")


def strip_punct(token: str) -> str:
    return re.sub(r"[^\wÀ-ỹĐđ]+", "", token, flags=re.UNICODE)


def apply_pronounce(text: str, pronounce: dict[str, str]) -> tuple[str, list[str]]:
    """Whole-word, case-insensitive substitution; longest keys first."""
    hits: list[str] = []
    used: list[str] = []
    for key in sorted(pronounce, key=len, reverse=True):
        target = pronounce[key]
        pattern = _WORD_RE.pattern % re.escape(key)
        new_text, n = re.subn(pattern, target.replace("\\", "\\\\"), text, flags=re.IGNORECASE)
        if n:
            hits.append(key)
            used.append(f"{key} -> {target} x{n}")
            text = new_text
    return text, used


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--script", type=Path, default=DATA / "script.json")
    ap.add_argument("--out", type=Path, default=TAKE)
    ap.add_argument("--voice", default=DEFAULT_VOICE)
    ap.add_argument("--check", action="store_true", help="only build the text + stats, do not synthesise")
    ap.add_argument("--fallback-segments", action="store_true",
                    help="if the single infer() call fails, synthesise segment by segment and join")
    args = ap.parse_args()

    if not args.script.exists():
        raise SystemExit(f"missing {args.script} - content-writer has not written it yet")

    script = read_json(args.script)
    pronounce = script.get("pronounce") or {}
    voice = (script.get("voice") or {}).get("name") or args.voice

    parts: list[str] = []
    segs: list[dict] = []
    for seg in script.get("chapters") or script.get("segments") or []:
        narration = (seg.get("narration") or "").strip()
        if not narration:
            continue
        text, used = apply_pronounce(narration, pronounce)
        if not re.search(r"[.!?…]$", text):
            text += "."
        parts.append(text)
        segs.append({
            "id": seg["id"],
            "kind": seg.get("kind"),
            "syllables": len(narration.split()),
            "chars": len(text),
            "startChar": sum(len(p) + 1 for p in parts[:-1]),
            "endChar": sum(len(p) + 1 for p in parts[:-1]) + len(text),
            "pronounceApplied": used,
        })
    if not parts:
        raise SystemExit("script.json has no narration text")
    text = "\n".join(parts)
    total_syll = sum(s["syllables"] for s in segs)
    expected_audio = total_syll / 3.08

    DATA.mkdir(parents=True, exist_ok=True)
    TEXT_OUT.write_text(text, encoding="utf8")
    print(f"text: {len(segs)} voiced segments, {total_syll} syllables, {len(text)} chars "
          f"| expected audio ~{expected_audio:.1f} s @3.08 syl/s", flush=True)
    for s in segs:
        print(f"  {s['id']:<7} {s['syllables']:4d} syl  {s['chars']:4d} chars"
              + (f"  pronounce: {len(s['pronounceApplied'])} rule(s)" if s["pronounceApplied"] else ""), flush=True)
    if args.check:
        write_json(META_OUT, {"mode": "check", "voice": voice, "textFile": str(TEXT_OUT.relative_to(ROOT)),
                              "syllables": total_syll, "segments": segs})
        return 0

    # --- synthesise ---------------------------------------------------------
    t_load0 = time.time()
    print(f"loading VieNeu (voice {voice!r}) ...", flush=True)
    from vieneu import Vieneu  # late import so --check works without the TTS env
    tts = Vieneu()
    sr = int(getattr(tts, "sample_rate", 48000))
    print(f"  model ready in {time.time() - t_load0:.1f} s (native {sr} Hz)", flush=True)

    t_synth0 = time.time()
    print(f"synth: 1 take, {total_syll} syllables, ~{expected_audio:.0f} s audio ... (no progress bar; "
          f"watch this log for the finish line)", flush=True)
    try:
        audio = tts.infer(text, voice=voice)
        mode = "single-take"
    except Exception as exc:  # pragma: no cover - resilience for the long job
        print(f"!! single infer() failed: {type(exc).__name__}: {exc}", flush=True)
        if not args.fallback_segments:
            raise
        print("falling back to per-segment synthesis + concatenation", flush=True)
        import numpy as np
        import soundfile as sf
        chunks = []
        for i, seg in enumerate(segs):
            piece = tts.infer(parts[i], voice=voice)
            chunks.append(np.zeros(int(sr * 0.55), dtype=np.float32))
            chunks.append(piece)
            print(f"  segment {seg['id']} -> {len(piece) / sr:.1f} s", flush=True)
        audio = np.concatenate(chunks)
        mode = "fallback-segments"
    dt = time.time() - t_synth0
    dur = len(audio) / sr
    print(f"  synth done in {dt:.1f} s machine for {dur:.1f} s audio "
          f"({dt / max(dur, 1e-9):.2f}x realtime, {total_syll / max(dur, 1e-9):.2f} syl/s)", flush=True)

    VOICE_DIR.mkdir(parents=True, exist_ok=True)
    tts.save(audio, str(args.out))
    print(f"  take -> {args.out} ({dur:.2f} s, {sr} Hz mono PCM)", flush=True)

    # verify the written file with ffprobe
    import subprocess
    probe = subprocess.run(["/opt/homebrew/bin/ffprobe", "-v", "error", "-show_entries",
                            "stream=sample_rate,channels,codec_name,duration", "-of", "json", str(args.out)],
                           capture_output=True, text=True)
    stream = {}
    try:
        stream = json.loads(probe.stdout)["streams"][0]
    except Exception:
        pass

    meta = {
        "engine": "vieneu", "mode": mode, "voice": voice, "language": "vi",
        "sampleRate": int(stream.get("sample_rate", sr)), "channels": int(stream.get("channels", 1)),
        "codec": stream.get("codec_name"), "textFile": str(TEXT_OUT.relative_to(ROOT)),
        "takeFile": str(args.out.relative_to(ROOT)),
        "syllables": total_syll, "chars": len(text), "segmentsVoiced": len(segs),
        "expectedAudioSec": round(expected_audio, 2), "audioSeconds": round(dur, 3),
        "syllablesPerSecond": round(total_syll / max(dur, 1e-9), 3),
        "machineSeconds": round(dt, 2), "realtimeFactor": round(dt / max(dur, 1e-9), 3),
        "modelLoadSeconds": round(time.time() - t_load0 - dt, 1),
        "pronounceRules": len(pronounce), "segments": segs,
        "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
    }
    write_json(META_OUT, meta)
    print(f"meta -> {META_OUT}", flush=True)
    print(f"TAKE_READY audio_seconds={dur:.2f} syllables_per_sec={total_syll / max(dur, 1e-9):.2f} "
          f"realtime_factor={dt / max(dur, 1e-9):.2f}", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
