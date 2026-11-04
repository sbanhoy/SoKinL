#!/usr/bin/env python3
"""transcribe.py — Xử lý nguồn footage và chuyển âm thanh thành phụ đề SRT cho Video Kit VN v2.1.

Chức năng:
  - prepare_source(src, workdir) -> Path:
      + Nếu là folder: gom mọi file video (*.mp4, *.mov, *.m4v), concat qua ffmpeg concat demuxer thành work/raw.mkv (giữ hình, audio 48k).
      + Nếu là file: trả về đường dẫn file.
  - transcribe_to_srt(video, out_srt, model="small") -> Path | None:
      + Tách audio 16k mono bằng ffmpeg.
      + Chạy whisper local (python3.11 -m whisper <wav> --model small --language vi --output_format srt --output_dir work/).
      + Copy sang out_srt. Nếu whisper lỗi thì in cảnh báo tiếng Việt và trả None.
"""

from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
from typing import Any


def prepare_source(src: Path | str, workdir: Path | str) -> Path:
    """Chuẩn bị nguồn video: nếu là thư mục thì ghép các file lại thành raw.mkv, nếu là file thì trả về luôn."""
    src_path = Path(src).resolve()
    work_path = Path(workdir).resolve()
    work_path.mkdir(parents=True, exist_ok=True)

    if src_path.is_file():
        return src_path

    if not src_path.is_dir():
        raise FileNotFoundError(f"Nguồn footage không tồn tại: {src_path}")

    # Gom mọi file video theo thứ tự tên
    exts = {".mp4", ".mov", ".m4v", ".mkv", ".webm"}
    video_files = sorted([
        f for f in src_path.iterdir()
        if f.is_file() and f.suffix.lower() in exts and not f.name.startswith(".")
    ])

    if not video_files:
        raise FileNotFoundError(f"Không tìm thấy file video nào trong thư mục: {src_path}")

    if len(video_files) == 1:
        return video_files[0]

    raw_mkv = work_path / "raw.mkv"
    concat_list = work_path / "concat_list.txt"
    lines = [f"file '{f.resolve()}'" for f in video_files]
    concat_list.write_text("\n".join(lines) + "\n", encoding="utf-8")

    cmd = [
        "ffmpeg", "-y",
        "-f", "concat",
        "-safe", "0",
        "-i", str(concat_list),
        "-c:v", "copy",
        "-c:a", "aac",
        "-ar", "48000",
        str(raw_mkv)
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        # Nếu copy thất bại do không tương thích codec, fallback re-encode
        cmd_fallback = [
            "ffmpeg", "-y",
            "-f", "concat",
            "-safe", "0",
            "-i", str(concat_list),
            "-c:v", "libx264", "-preset", "ultrafast",
            "-c:a", "aac", "-ar", "48000",
            str(raw_mkv)
        ]
        res_fb = subprocess.run(cmd_fallback, capture_output=True, text=True)
        if res_fb.returncode != 0:
            raise RuntimeError(f"Lỗi khi ghép các video nguồn: {res_fb.stderr}")

    return raw_mkv


def transcribe_to_srt(
    video: Path | str,
    out_srt: Path | str,
    model: str = "small"
) -> Path | None:
    """Tách âm thanh từ video và chuyển thành phụ đề SRT bằng Whisper local."""
    video_path = Path(video).resolve()
    out_srt_path = Path(out_srt).resolve()
    out_srt_path.parent.mkdir(parents=True, exist_ok=True)

    if not video_path.is_file():
        print(f"[CẢNH BÁO] Video nguồn không tồn tại: {video_path}", file=sys.stderr)
        return None

    work_dir = out_srt_path.parent / "whisper_work"
    work_dir.mkdir(parents=True, exist_ok=True)
    audio_wav = work_dir / f"{video_path.stem}_16k.wav"

    # 1. Tách audio 16k mono bằng ffmpeg
    cmd_extract = [
        "ffmpeg", "-y",
        "-i", str(video_path),
        "-vn",
        "-ac", "1",
        "-ar", "16000",
        str(audio_wav)
    ]
    p_extract = subprocess.run(cmd_extract, capture_output=True, text=True)
    if p_extract.returncode != 0 or not audio_wav.is_file() or audio_wav.stat().st_size == 0:
        print(
            f"[CẢNH BÁO] Không thể trích xuất âm thanh từ video nguồn: {p_extract.stderr}\n"
            f"Vui lòng cung cấp file phụ đề có sẵn qua tham số: --srt <duong_dan.srt>",
            file=sys.stderr
        )
        return None

    # 2. Chạy Whisper local
    py_exec = "python3.11" if shutil.which("python3.11") else sys.executable
    cmd_whisper = [
        py_exec, "-m", "whisper",
        str(audio_wav),
        "--model", model,
        "--language", "vi",
        "--output_format", "srt",
        "--output_dir", str(work_dir)
    ]
    p_whisper = subprocess.run(cmd_whisper, capture_output=True, text=True)
    expected_srt = work_dir / f"{audio_wav.stem}.srt"

    if p_whisper.returncode != 0 or not expected_srt.is_file():
        print(
            f"[CẢNH BÁO] Whisper không thể nhận diện giọng nói từ video nguồn:\n"
            f"{p_whisper.stderr or p_whisper.stdout}\n"
            f"Vui lòng cung cấp file phụ đề có sẵn qua tham số: --srt <duong_dan.srt>",
            file=sys.stderr
        )
        return None

    shutil.copy2(expected_srt, out_srt_path)
    # Dọn dẹp thư mục tạm whisper_work
    shutil.rmtree(work_dir, ignore_errors=True)
    return out_srt_path


def transcribe_to_words(
    video: Path | str,
    out_json: Path | str,
    model: str = "medium",
    initial_prompt: str | None = None,
) -> Path | None:
    """Nhận diện giọng nói kèm MỐC THỜI GIAN TỪNG CHỮ (word_timestamps=True).

    Đây là nguồn sự thật duy nhất cho karaoke: chữ nào nói lúc nào là do máy nghe đo,
    không phải nội suy đều theo số chữ — chính là nguyên nhân lệch tiếng của bản v2.

    Kết quả JSON gọn: {"words": [{"w","s","e","p"}], "segments": [{"s","e","text"}]}
    """
    video_path = Path(video).resolve()
    out_json_path = Path(out_json).resolve()
    out_json_path.parent.mkdir(parents=True, exist_ok=True)

    if not video_path.is_file():
        print(f"[CẢNH BÁO] Video nguồn không tồn tại: {video_path}", file=sys.stderr)
        return None

    work_dir = out_json_path.parent / "whisper_words"
    work_dir.mkdir(parents=True, exist_ok=True)
    audio_wav = work_dir / f"{video_path.stem}_16k.wav"

    cmd_extract = [
        "ffmpeg", "-y", "-i", str(video_path), "-vn",
        "-ac", "1", "-ar", "16000", str(audio_wav),
    ]
    p_extract = subprocess.run(cmd_extract, capture_output=True, text=True)
    if p_extract.returncode != 0 or not audio_wav.is_file() or audio_wav.stat().st_size == 0:
        print(f"[CẢNH BÁO] Không tách được audio từ footage: {p_extract.stderr}", file=sys.stderr)
        return None

    py_exec = "python3.11" if shutil.which("python3.11") else sys.executable
    cmd = [
        py_exec, "-m", "whisper",
        str(audio_wav),
        "--model", model,
        "--language", "vi",
        "--word_timestamps", "True",
        "--output_format", "json",
        "--output_dir", str(work_dir),
    ]
    if initial_prompt:
        cmd.extend(["--initial_prompt", initial_prompt])

    p = subprocess.run(cmd, capture_output=True, text=True)
    raw_json = work_dir / f"{audio_wav.stem}.json"
    if p.returncode != 0 or not raw_json.is_file():
        print(
            f"[CẢNH BÁO] Whisper word-level thất bại:\n{(p.stderr or p.stdout)[-1200:]}",
            file=sys.stderr,
        )
        return None

    data = json.loads(raw_json.read_text(encoding="utf-8"))
    words: list[dict[str, Any]] = []
    segments: list[dict[str, Any]] = []
    for seg in data.get("segments", []):
        seg_words = seg.get("words") or []
        if seg_words:
            segments.append(
                {
                    "s": round(float(seg.get("start", 0.0)), 3),
                    "e": round(float(seg.get("end", 0.0)), 3),
                    "text": str(seg.get("text", "")).strip(),
                }
            )
        for w in seg_words:
            token = str(w.get("word", "")).strip()
            if not token:
                continue
            s = float(w.get("start", 0.0))
            e = float(w.get("end", s))
            if e <= s:
                e = s + 0.08
            item: dict[str, Any] = {"w": token, "s": round(s, 3), "e": round(e, 3)}
            prob = w.get("probability")
            if isinstance(prob, (int, float)):
                item["p"] = round(float(prob), 3)
            words.append(item)

    words.sort(key=lambda x: x["s"])
    out_json_path.write_text(
        json.dumps({"words": words, "segments": segments}, ensure_ascii=False, indent=1),
        encoding="utf-8",
    )
    shutil.rmtree(work_dir, ignore_errors=True)
    print(f"  ✓ Word-timestamp thật: {len(words)} chữ / {len(segments)} câu -> {out_json_path.name}")
    return out_json_path


def main() -> int:
    parser = argparse.ArgumentParser(description="transcribe.py — Xử lý footage và sinh phụ đề SRT bằng Whisper local")
    parser.add_argument("--src", type=Path, required=True, help="Đường dẫn file hoặc thư mục video nguồn")
    parser.add_argument("--out-srt", type=Path, required=True, help="Đường dẫn file SRT đầu ra")
    parser.add_argument("--model", default="small", help="Model Whisper (mặc định: small)")
    parser.add_argument("--workdir", type=Path, default=Path("work"), help="Thư mục làm việc tạm")
    parser.add_argument("--words-json", type=Path, help="Xuất thêm word-timestamp JSON (karaoke chính xác)")

    args = parser.parse_args()
    raw = prepare_source(args.src, args.workdir)
    print(f"✓ Đã chuẩn bị nguồn: {raw}")
    if args.words_json:
        res_w = transcribe_to_words(raw, args.words_json, model=args.model)
        print(f"✓ Word JSON: {res_w}")
    res = transcribe_to_srt(raw, args.out_srt, model=args.model)
    if res:
        print(f"✓ Đã xuất phụ đề: {res}")
        return 0
    return 1


if __name__ == "__main__":
    sys.exit(main())
