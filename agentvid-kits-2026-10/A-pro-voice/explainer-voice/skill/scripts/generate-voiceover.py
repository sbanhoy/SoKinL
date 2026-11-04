#!/usr/bin/env python3
"""Generate voiceover, word alignments, timings.json, index.html audio wiring, and captions.srt for Explainer kit.

Usage:
  python generate-voiceover.py --project <project_dir> [--voice "Hải Đăng"] [--bgm <file> | --no-bgm]
"""
import argparse
import json
import os
import pathlib
import re
import subprocess
import sys
import tempfile
import time

VIENEU_PYTHON = pathlib.Path(os.environ.get("AGENTVID_HOME", pathlib.Path.home() / ".agentvid")) / "vieneu-env/bin/python"


def ensure_vieneu_env():
    """Ensure this script runs inside the vieneu-env virtual environment where Vieneu and faster-whisper are installed."""
    if VIENEU_PYTHON.exists() and pathlib.Path(sys.executable).resolve() != VIENEU_PYTHON.resolve():
        cmd = [str(VIENEU_PYTHON)] + sys.argv
        os.execv(str(VIENEU_PYTHON), cmd)


def media_duration(path: pathlib.Path) -> float:
    try:
        out = subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
            text=True
        ).strip()
        return float(out)
    except Exception as e:
        print(f"ffprobe error on {path}: {e}", file=sys.stderr)
        return 0.0


def align_words(orig_words, asr_words, total_duration):
    """Align original script words with ASR timestamps to preserve original spelling and monotonic timings."""
    if not orig_words:
        return []
    if not asr_words:
        step = (total_duration - 0.2) / len(orig_words)
        return [{"w": w, "start": round(0.1 + i * step, 3), "end": round(0.1 + (i + 0.9) * step, 3)} for i, w in enumerate(orig_words)]

    def clean(s):
        return re.sub(r"[^\w]", "", s.lower())

    out = []
    asr_idx = 0
    t_cursor = 0.05
    for i, ow in enumerate(orig_words):
        target = clean(ow)
        matched = None
        for j in range(asr_idx, min(asr_idx + 4, len(asr_words))):
            if clean(asr_words[j]["w"]) == target or target in clean(asr_words[j]["w"]):
                matched = asr_words[j]
                asr_idx = j + 1
                break
        if matched:
            t0 = max(t_cursor, matched["start"])
            t1 = max(t0 + 0.06, min(total_duration, matched["end"]))
            out.append({"w": ow, "start": round(t0, 3), "end": round(t1, 3)})
            t_cursor = t1
        else:
            frac = i / len(orig_words)
            next_frac = (i + 1) / len(orig_words)
            t0 = max(t_cursor, round(0.08 + frac * (total_duration - 0.16), 3))
            t1 = max(t0 + 0.06, round(0.08 + next_frac * (total_duration - 0.16), 3))
            out.append({"w": ow, "start": round(t0, 3), "end": round(min(total_duration, t1), 3)})
            t_cursor = t1
    return out


def main():
    ensure_vieneu_env()
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")

    ap = argparse.ArgumentParser(description="Voice pipeline for Explainer kit")
    ap.add_argument("--project", required=True, help="Project directory containing script.json")
    ap.add_argument("--voice", default="Hải Đăng", help="VieNeu voice name (default: Hải Đăng)")
    ap.add_argument("--whisper-model", default="small", help="faster-whisper model (default: small)")
    ap.add_argument("--bgm", help="Path to custom BGM track")
    ap.add_argument("--no-bgm", action="store_true", help="Disable BGM")
    ap.add_argument("--bgm-volume", type=float, default=None, help="BGM volume level")
    args = ap.parse_args()

    proj = pathlib.Path(args.project).resolve()
    script_path = proj / "script.json"
    if not script_path.exists():
        sys.exit(f"script.json not found in {proj}")

    script = json.loads(script_path.read_text(encoding="utf-8-sig"))
    lang = script.get("language", "vi")

    # Determine sections with narration
    # Format: [(sid, text)]
    todo_sections = []
    if "intro" in script and script["intro"].get("vo"):
        todo_sections.append(("intro", script["intro"]["vo"].strip()))
    for i, sc in enumerate(script.get("scenes", [])):
        sid = f"scene-{i + 1}"
        if sc.get("vo"):
            todo_sections.append((sid, sc["vo"].strip()))
    if "outro" in script and script["outro"].get("vo"):
        todo_sections.append(("outro", script["outro"]["vo"].strip()))

    if not todo_sections:
        print("No 'vo' fields found in script.json. Generating music-only plan.")
        sync_cmd = [sys.executable, str(pathlib.Path(__file__).parent / "sync-narration.py"), "--project", str(proj), "--music-only"]
        if args.bgm:
            sync_cmd += ["--bgm", args.bgm]
        if args.no_bgm:
            sync_cmd += ["--no-bgm"]
        subprocess.run(sync_cmd, check=True)
        return

    print(f"=== Explainer Voice Pipeline ===")
    print(f"Project: {proj.name}")
    print(f"Voice engine: VieNeu (voice: {args.voice})")
    print(f"ASR aligner: faster-whisper ({args.whisper_model})")
    print(f"Sections to voice: {len(todo_sections)}")

    # Load Vieneu TTS
    from vieneu import Vieneu
    t0 = time.time()
    tts = Vieneu()
    print(f"VieNeu model initialized in {time.time() - t0:.2f}s")

    # Load faster-whisper
    from faster_whisper import WhisperModel
    agentvid_home = pathlib.Path(os.environ.get("AGENTVID_HOME", pathlib.Path.home() / ".agentvid"))
    whisper_dir = agentvid_home / "models" / "whisper"
    t0 = time.time()
    whisper = WhisperModel(args.whisper_model, device="cpu", compute_type="int8", download_root=str(whisper_dir))
    print(f"faster-whisper initialized in {time.time() - t0:.2f}s")

    audio_dir = proj / "assets" / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)

    timing_sections = []
    for sid, text in todo_sections:
        print(f"\n--- Voicing {sid} ---")
        print(f"Text: \"{text}\"")
        t_start = time.time()

        # 1. Synthesize audio
        with tempfile.TemporaryDirectory() as tmpdir:
            raw_wav = pathlib.Path(tmpdir) / "raw.wav"
            tts_res = tts.infer(text, voice=args.voice)
            tts.save(tts_res, str(raw_wav))

            dest_wav = audio_dir / f"vo-{sid}.wav"
            subprocess.run(
                ["ffmpeg", "-v", "error", "-y", "-i", str(raw_wav), "-ar", "48000", "-ac", "1", str(dest_wav)],
                check=True
            )

        duration = media_duration(dest_wav)
        print(f"WAV generated: {dest_wav.name} ({duration:.2f}s)")

        # 2. Transcribe word timings
        segments, _ = whisper.transcribe(
            str(dest_wav),
            language=lang,
            word_timestamps=True,
            initial_prompt=text,
            condition_on_previous_text=False,
            beam_size=5
        )
        asr_words = []
        for seg in segments:
            for w in (seg.words or []):
                w_str = w.word.strip()
                if w_str:
                    asr_words.append({
                        "w": w_str,
                        "start": float(round(w.start, 3)),
                        "end": float(round(w.end, 3))
                    })

        # 3. Align with original script words
        orig_words = [w for w in re.split(r"\s+", text) if w]
        aligned = align_words(orig_words, asr_words, duration)
        print(f"Aligned {len(aligned)} words ({time.time() - t_start:.2f}s)")

        timing_sections.append({
            "id": sid,
            "file": f"assets/audio/vo-{sid}.wav",
            "duration": round(duration, 3),
            "words": aligned
        })

    # Save timings.json
    timings_data = {"sections": timing_sections}
    (proj / "timings.json").write_text(json.dumps(timings_data, ensure_ascii=False, indent=2), encoding="utf8")
    print(f"\nWrote {proj / 'timings.json'}")

    # Run sync-narration.py
    print("\nRunning sync-narration.py...")
    sync_py = pathlib.Path(__file__).parent / "sync-narration.py"
    sync_cmd = [sys.executable, str(sync_py), "--project", str(proj)]
    if args.bgm:
        sync_cmd += ["--bgm", args.bgm]
    if args.no_bgm:
        sync_cmd += ["--no-bgm"]
    if args.bgm_volume is not None:
        sync_cmd += ["--bgm-volume", str(args.bgm_volume)]
    subprocess.run(sync_cmd, check=True)

    # Run gen-srt.py
    print("\nGenerating captions.srt...")
    gen_srt_py = pathlib.Path(__file__).parent / "gen-srt.py"
    subprocess.run([sys.executable, str(gen_srt_py), "--project", str(proj)], check=True)

    print("\n✓ Explainer Voice Pipeline completed successfully!")


if __name__ == "__main__":
    main()
