#!/usr/bin/env python3
"""VieNeu-TTS v3 Turbo local CLI (Vietnamese, male/female presets).

Uses the ONNX/CPU model in ~/.cache/vieneu-local. The upstream wrapper
forgets to pass codec_dir to the ONNX engine, so we patch it here.

Examples:
  python scripts/vieneu_tts.py --list
  python scripts/vieneu_tts.py --text "Bánh mì chấm sữa." --voice "Hải Đăng" --out /tmp/line.wav
"""
import argparse
import os
import sys
from pathlib import Path

ROOT = Path.home() / ".cache" / "vieneu-local"
ONNX_DIR = ROOT / "model" / "onnx_update"
CODEC_DIR = ROOT / "codec"


def load():
    if not ONNX_DIR.is_dir() or not CODEC_DIR.is_dir():
        raise SystemExit(
            f"Missing models in {ROOT}. Download:\n"
            "  huggingface-cli download pnnbao-ump/VieNeu-TTS-v3-Turbo --local-dir ~/.cache/vieneu-local/model --include 'onnx_update/*'\n"
            "  huggingface-cli download OpenMOSS-Team/MOSS-Audio-Tokenizer-Nano-ONNX --local-dir ~/.cache/vieneu-local/codec"
        )
    import vieneu._v3_turbo_engine.onnx_runtime_lite as orl

    orig = orl.OnnxV3LiteEngine

    class LocalEngine(orig):
        def __init__(self, *a, **kw):
            kw["codec_dir"] = str(CODEC_DIR)
            super().__init__(*a, **kw)

    orl.OnnxV3LiteEngine = LocalEngine
    from vieneu import Vieneu

    return Vieneu(onnx_dir=str(ONNX_DIR))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--text")
    ap.add_argument("--voice", default="Hải Đăng")
    ap.add_argument("--out", default="out.wav")
    ap.add_argument("--list", action="store_true")
    args = ap.parse_args()

    v = load()
    if args.list:
        for label, vid in v.list_preset_voices():
            print(f"{label}\t{vid}")
        return
    if not args.text:
        raise SystemExit("--text is required (or use --list)")

    audio = v.infer(args.text, voice=args.voice)
    Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    v.save(audio, args.out)
    print(f"saved {args.out} ({len(audio)/48000:.2f}s, 48kHz)")


if __name__ == "__main__":
    main()
