"""CLI: run | edl | render | qc."""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from edl import build_edl, format_edl_md, load_edl, write_edl
from probe import MediaInfo, detect_silences, extract_audio, probe
from qc import qc
from render import render_long
from rules import (
    Cut,
    find_false_starts,
    find_fillers,
    find_repeats,
    find_silences,
    find_stumbles,
)
from takes import apply_patch, match_patch
from transcribe import Sentence, Word, transcribe


def _words_path(out: Path) -> Path:
    return out / "words.json"


def _load_words(out: Path) -> list[Word]:
    path = _words_path(out)
    if not path.exists():
        return []
    return [Word(**item) for item in json.loads(path.read_text(encoding="utf-8"))]


def parse_range(text: str) -> tuple[float, float]:
    def seconds(token: str) -> float:
        head, _, tail = token.strip().partition(":")
        return float(head) * 60 + float(tail) if tail else float(head)

    start, _, end = text.partition("-")
    return seconds(start), seconds(end)


def _patch_at(edl: dict, patch_media: MediaInfo, span: tuple[float, float]) -> dict:
    from takes import PatchMatch

    return apply_patch(edl, patch_media, PatchMatch(base_start=span[0], base_end=span[1], score=1.0))


def _analyse(
    info: MediaInfo,
    words: list[Word],
    sentences: list[Sentence],
    silence_gap: float = 0.60,
    audio_silences: list[tuple[float, float]] | None = None,
    drops: list[tuple[float, float]] | None = None,
) -> dict:
    cuts: list[Cut] = []
    cuts += [Cut(start=a, end=b, reason="manual") for a, b in (drops or [])]
    cuts += find_silences(words, min_gap=silence_gap, audio_silences=audio_silences)
    cuts += find_fillers(words)
    cuts += find_repeats(sentences)
    cuts += find_false_starts(sentences)
    cuts += find_stumbles(words)
    return build_edl(words, sentences, cuts, info)


def _apply_patches(edl: dict, patches: list[Path], out: Path, model: str, language: str) -> dict:
    for patch_path in patches:
        info = probe(patch_path)
        audio = extract_audio(patch_path, out / f"audio-{patch_path.stem}.wav")
        patch_words, patch_sentences = transcribe(
            audio, model=model, language=language, cache_dir=out, backend="whisper"
        )
        base_words = _load_words(out)
        base_sentences = [Sentence(**item) for item in json.loads(
            (out / "sentences.json").read_text(encoding="utf-8"))] if (out / "sentences.json").exists() else []
        match, warning = match_patch(patch_sentences, base_sentences)
        if match is None:
            edl.setdefault("warnings", []).append(f"{warning}:{patch_path.name}")
            continue
        info.path = patch_path
        edl = apply_patch(edl, info, match)
    return edl


def cmd_run(args: argparse.Namespace) -> int:
    video = Path(args.video)
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)

    info = probe(video)
    if info.audio_channels == 0:
        print("lỗi: file không có tiếng (không có audio stream)", file=sys.stderr)
        return 2
    audio = extract_audio(video, out / "audio-16k.wav")
    words, sentences = transcribe(
        audio, model=args.model, language=args.language, cache_dir=out, backend=args.backend
    )
    if not words:
        print("lỗi: không có lời nói trong file (transcript rỗng), không cắt", file=sys.stderr)
        return 2

    _words_path(out).write_text(
        json.dumps([w.__dict__ for w in words], ensure_ascii=False), encoding="utf-8"
    )
    (out / "sentences.json").write_text(
        json.dumps([s.__dict__ for s in sentences], ensure_ascii=False), encoding="utf-8"
    )

    try:
        audio_silences = detect_silences(audio) if not args.no_audio_check else None
        drops = [parse_range(item) for item in args.drop]
        edl = _analyse(info, words, sentences, silence_gap=args.silence_gap,
                       audio_silences=audio_silences, drops=drops)
    except ValueError as exc:
        print(f"lỗi: {exc}", file=sys.stderr)
        return 2
    if args.patch_at:
        patches = [Path(p) for p in args.patch]
        if len(patches) != 1:
            print("lỗi: --patch-at cần đúng một --patch", file=sys.stderr)
            return 2
        patch_info = probe(patches[0])
        edl = _patch_at(edl, patch_info, parse_range(args.patch_at))
    elif args.patch:
        edl = _apply_patches(edl, [Path(p) for p in args.patch], out, args.model, args.language)
    write_edl(edl, out)

    if args.dry_run:
        print(format_edl_md(edl), end="")
        return 0

    output = out / "long.mp4"
    render_long(edl, output, mode=args.cuts, encoder=args.encoder)
    result = qc(output, edl, words)
    (out / "qc.json").write_text(json.dumps(result, ensure_ascii=False, indent=1), encoding="utf-8")
    print(json.dumps(result, ensure_ascii=False))
    return 0 if result["pass"] else 1


def cmd_edl(args: argparse.Namespace) -> int:
    print(format_edl_md(load_edl(Path(args.dir))), end="")
    return 0


def cmd_render(args: argparse.Namespace) -> int:
    out = Path(args.dir)
    edl = load_edl(out)
    render_long(edl, out / "long.mp4", mode=args.cuts, encoder=args.encoder)
    return 0


def cmd_qc(args: argparse.Namespace) -> int:
    out = Path(args.dir)
    edl = load_edl(out)
    words = _load_words(out)
    result = qc(out / "long.mp4", edl, words)
    (out / "qc.json").write_text(json.dumps(result, ensure_ascii=False, indent=1), encoding="utf-8")
    print(json.dumps(result, ensure_ascii=False))
    return 0 if result["pass"] else 1


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="auto-edit", description="Gọt footage dài thành bản dài đã cắt.")
    sub = parser.add_subparsers(dest="command", required=True)

    run = sub.add_parser("run", help="phân tích + render + qc")
    run.add_argument("video")
    run.add_argument("--out", required=True)
    run.add_argument("--patch", nargs="*", default=[])
    run.add_argument("--patch-at", default=None)
    run.add_argument("--model", default="medium")
    run.add_argument("--drop", action="append", default=[], metavar="MM:SS-MM:SS",
                     help="bỏ tay một đoạn (lặp lại được), vd --drop 00:46-00:50")
    run.add_argument("--no-audio-check", action="store_true",
                     help="tắt đối chiếu lặng thật trong audio (chỉ dùng khi audio hỏng)")
    run.add_argument("--silence-gap", type=float, default=0.60,
                     help="khoảng lặng tối thiểu để cắt (giây, mặc định 0.60)")
    run.add_argument("--language", default="auto")
    run.add_argument("--backend", default="whisper", choices=["whisper", "mlx"])
    run.add_argument("--cuts", default="hard", choices=["hard", "dissolve"])
    run.add_argument("--encoder", default="auto", choices=["auto", "x264", "vt"])
    run.add_argument("--dry-run", action="store_true")
    run.set_defaults(func=cmd_run)

    edl_cmd = sub.add_parser("edl", help="in EDL dạng người đọc")
    edl_cmd.add_argument("dir")
    edl_cmd.set_defaults(func=cmd_edl)

    render_cmd = sub.add_parser("render", help="render lại từ edl.json")
    render_cmd.add_argument("dir")
    render_cmd.add_argument("--cuts", default="hard", choices=["hard", "dissolve"])
    render_cmd.add_argument("--encoder", default="auto", choices=["auto", "x264", "vt"])
    render_cmd.set_defaults(func=cmd_render)

    qc_cmd = sub.add_parser("qc", help="soát bản đã render")
    qc_cmd.add_argument("dir")
    qc_cmd.set_defaults(func=cmd_qc)
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    return args.func(args)


if __name__ == "__main__":
    raise SystemExit(main())
