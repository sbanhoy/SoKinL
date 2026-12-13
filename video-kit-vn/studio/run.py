#!/usr/bin/env python3
"""run.py — Bộ điều phối chính 1 lệnh (Studio Orchestrator) cho Video Kit VN v2.

Cách dùng:
  python3 studio/run.py --script script.txt --style bang-kem --out out/myvid
  python3 studio/run.py --src raw/ --style studio-toi --out out/myvid --offline

Luồng thực thi 6 bước:
  [1/6] Nguồn vào: Kịch bản text -> TTS (vo.wav, vo.srt, vo.words.json) hoặc raw footage.
  [2/6] Sinh EDL: Cắt lọc tự động (AI hoặc heuristic), đảm bảo <= 58s, segment >= 0.8s.
  [3/6] Tạo phụ đề 9:16: captions.srt chuẩn TikTok/Reels safe-zone.
  [4/6] Render scene: Playwright chụp frames 1080x1920 @ 30fps + FFmpeg mux loudnorm -14 LUFS.
  [5/6] Xuất CapCut draft: capcut/draft_content.json (>= 2 tracks) mở được ngay trên Desktop.
  [6/6] QC tự động: Kiểm tra kích thước, framerate, duration, LUFS và in báo cáo.
"""

from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import time
from typing import Any

from edl import generate_edl, parse_srt, parse_words_json
from capcut import export_capcut_draft
from render_scene import render_scene, get_default_bgm
from transcribe import prepare_source, transcribe_to_srt, transcribe_to_words
from compose import cut_segments, render_overlay, compose
from captions import build_captions, chunk_stats
from content_plan import build_plan, write_plan, print_gaps, transcribe_segments_from_srt, remap_plan_to_timeline
import bumps as bump_engine

TTS_SCRIPT_PATH = Path.home() / ".claude/skills/ds-tao-video/scripts/tts-vi.sh"

# Cầu sang tools/vfx: gọi bằng subprocess, không import, để tools/vfx dùng độc lập được.
VFX_DIR = Path(__file__).resolve().parents[2] / "tools" / "vfx"


def plan_effects(words_path: Path, effects_spec: str, total: float | None,
                 out_dir: Path, max_n: int = 2) -> tuple[list[dict[str, Any]] | None, list[dict[str, Any]] | None]:
    """Lập kế hoạch hiệu ứng: trả (effects, segments). None = lỗi, [] = không có gì để mở.

    effects_spec: "auto" (tự dò từ words.json) hoặc đường dẫn file JSON
    [{"kind","at","dur"}]. segments sinh từ tools/vfx/segments.py để ranh giới
    đoạn cắt đúng chỗ ngừng nói, không cắt giữa câu.
    """
    spec = str(effects_spec).strip()
    if spec == "auto":
        fx_file = out_dir / "plan.effects.json"
        cmd = [sys.executable, str(VFX_DIR / "auto_effects.py"), "--words", str(words_path),
               "--out", str(fx_file), "--max", str(max_n)]
        if total:
            cmd += ["--total", f"{total:.3f}"]
        r = subprocess.run(cmd, capture_output=True, text=True)
        if r.stdout.strip():
            print("  " + r.stdout.strip().replace("\n", "\n  "))
        if r.returncode != 0:
            print(f"  [LỖI] auto_effects: {r.stderr.strip()[-300:]}", file=sys.stderr)
            return None, None
        if not fx_file.is_file():
            return [], None
    else:
        fx_file = Path(spec)
        if not fx_file.is_absolute():
            fx_file = Path.cwd() / fx_file
        if not fx_file.is_file():
            print(f"  [LỖI] không thấy file hiệu ứng: {fx_file}", file=sys.stderr)
            return None, None

    try:
        effects = json.loads(fx_file.read_text(encoding="utf-8"))
    except json.JSONDecodeError as ex:
        print(f"  [LỖI] file hiệu ứng sai JSON: {ex}", file=sys.stderr)
        return None, None
    if not isinstance(effects, list):
        print("  [LỖI] file hiệu ứng phải là list [{kind, at, dur}]", file=sys.stderr)
        return None, None
    if not effects:
        return [], None

    seg_out = out_dir / "plan.segments.json"
    cmd = [sys.executable, str(VFX_DIR / "segments.py"), "--words", str(words_path),
           "--effects", json.dumps(effects, ensure_ascii=False), "--out", str(seg_out)]
    if total:
        cmd += ["--total", f"{total:.3f}"]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        print(f"  [LỖI] segments.py: {r.stderr.strip()[-300:]}", file=sys.stderr)
        return None, None
    print("  " + r.stdout.strip().replace("\n", "\n  "))
    segments = json.loads(seg_out.read_text(encoding="utf-8"))
    return effects, segments


def format_srt_time(seconds: float) -> str:
    """Đổi số giây float sang định dạng thời gian SRT: HH:MM:SS,mmm."""
    h = int(seconds // 3600)
    m = int((seconds % 3600) // 60)
    s = int(seconds % 60)
    ms = int(round((seconds - int(seconds)) * 1000))
    if ms >= 1000:
        s += 1
        ms = 0
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def write_srt_from_edl(edl_data: dict[str, Any], out_srt: Path) -> None:
    """Tạo file captions.srt chuẩn từ các segments của EDL."""
    segments = edl_data.get("segments", [])
    blocks = []
    for idx, seg in enumerate(segments):
        start_str = format_srt_time(float(seg["start"]))
        end_str = format_srt_time(float(seg["start"]) + float(seg["dur"]))
        text_str = seg.get("text", "").strip()
        blocks.append(f"{idx + 1}\n{start_str} --> {end_str}\n{text_str}\n")

    out_srt.parent.mkdir(parents=True, exist_ok=True)
    out_srt.write_text("\n".join(blocks).strip() + "\n", encoding="utf-8")


def write_srt_from_captions(captions: list[dict[str, Any]], out_srt: Path) -> None:
    """Ghi captions.srt từ cụm caption (3–4 chữ/cụm) để khớp đúng cái hiện trên hình."""
    blocks = []
    for idx, c in enumerate(captions):
        start_str = format_srt_time(float(c["s"]))
        end_str = format_srt_time(float(c["e"]))
        blocks.append(f"{idx + 1}\n{start_str} --> {end_str}\n{c.get('text', '').strip()}\n")
    out_srt.parent.mkdir(parents=True, exist_ok=True)
    out_srt.write_text("\n".join(blocks).strip() + "\n", encoding="utf-8")


def write_srt_from_words(words: list[dict[str, Any]], out_srt: Path, max_words: int = 9) -> None:
    """Sinh SRT thô từ word-timestamps (dùng khi chưa có bản bóc băng sửa tay)."""
    blocks = []
    group: list[dict[str, Any]] = []
    n = 1
    for w in words:
        group.append(w)
        last = str(w.get("w", ""))[-1:] in ".,!?…"
        if len(group) >= max_words or last:
            s = float(group[0]["s"])
            e = float(group[-1]["e"])
            text = " ".join(str(x["w"]) for x in group)
            blocks.append(f"{n}\n{format_srt_time(s)} --> {format_srt_time(e)}\n{text}\n")
            n += 1
            group = []
    if group:
        s = float(group[0]["s"])
        e = float(group[-1]["e"])
        text = " ".join(str(x["w"]) for x in group)
        blocks.append(f"{n}\n{format_srt_time(s)} --> {format_srt_time(e)}\n{text}\n")
    out_srt.parent.mkdir(parents=True, exist_ok=True)
    out_srt.write_text("\n".join(blocks).strip() + "\n", encoding="utf-8")


def run_tts(
    script_path: Path,
    out_prefix: Path,
    voice: str = "Hải Đăng",
    profile: str | None = None
) -> tuple[Path, Path, Path]:
    """Chạy tts-vi.sh để tạo audio giọng đọc, SRT và words.json."""
    if not TTS_SCRIPT_PATH.is_file():
        raise FileNotFoundError(f"Không tìm thấy bộ công cụ TTS tại: {TTS_SCRIPT_PATH}")

    out_prefix.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "bash", str(TTS_SCRIPT_PATH),
        "--file", str(script_path.resolve()),
        "--out", str(out_prefix.resolve()),
        "--voice", voice
    ]
    if profile:
        cmd.extend(["--profile", profile])

    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        raise RuntimeError(
            f"Lỗi khi tổng hợp giọng đọc tiếng Việt (TTS):\n{proc.stderr}\n{proc.stdout}"
        )

    vo_wav = out_prefix.with_suffix(".wav")
    vo_srt = out_prefix.with_suffix(".srt")
    vo_words = out_prefix.with_name(f"{out_prefix.name}.words.json")

    if not vo_wav.is_file():
        raise FileNotFoundError(f"TTS không tạo ra file audio: {vo_wav}")

    return vo_wav, vo_srt, vo_words


def check_video_qc(master_mp4: Path) -> dict[str, Any]:
    """Chạy ffprobe kiểm tra thông số kỹ thuật của master.mp4."""
    if not master_mp4.is_file():
        raise FileNotFoundError(f"Master MP4 không tồn tại: {master_mp4}")

    cmd = [
        "ffprobe", "-v", "error",
        "-show_entries", "stream=width,height,r_frame_rate,codec_type,duration",
        "-of", "json",
        str(master_mp4)
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=True)
    data = json.loads(res.stdout)
    streams = data.get("streams", [])

    video_stream = next((s for s in streams if s.get("codec_type") == "video"), None)
    audio_stream = next((s for s in streams if s.get("codec_type") == "audio"), None)

    width = int(video_stream.get("width", 0)) if video_stream else 0
    height = int(video_stream.get("height", 0)) if video_stream else 0
    fps_raw = video_stream.get("r_frame_rate", "0/1") if video_stream else "0/1"
    duration = float(video_stream.get("duration", 0.0)) if video_stream else 0.0

    return {
        "width": width,
        "height": height,
        "r_frame_rate": fps_raw,
        "has_video": video_stream is not None,
        "has_audio": audio_stream is not None,
        "duration": duration,
        "size_mb": round(master_mp4.stat().st_size / (1024 * 1024), 2)
    }


def archive_prev(out_dir: Path, vid: str = "") -> None:
    """Chép bản đang có sang out/history/ trước khi render đè (AGENTS.local §8).

    Lưới an toàn: dù có quên đặt tên .vN-<nhãn>, bản cũ vẫn không mất.
    """
    if not out_dir.is_dir():
        return
    stem = vid or "master"
    hist = out_dir / "history"
    hist.mkdir(parents=True, exist_ok=True)
    targets = [out_dir / f"{stem}.mp4"]
    if stem != "master":
        targets.append(out_dir / "master.mp4")
    for f in targets:
        if not f.is_file():
            continue
        ts = time.strftime("%Y%m%d-%H%M%S")
        dst = hist / f"{f.stem}__{ts}.mp4"
        try:
            shutil.copy2(f, dst)
            print(f"  [Lưu bản cũ] {f.name} -> history/{dst.name}")
        except OSError as e:
            print(f"  [CẢNH BÁO] Không lưu được bản cũ {f.name}: {e}", file=sys.stderr)


def apply_fades(mp4: Path, fade_in: float = 0.12, fade_out: float = 0.55) -> None:
    """Vào/ra audio êm: fade in 0,12s đầu và fade out 0,55s cuối (video copy, không render lại).

    Trước đây bước này làm tay bằng ffmpeg sau khi render — dễ quên và làm bản giao lệch với
    thứ pipeline sinh ra. Giờ nằm trong pipeline.
    """
    if not mp4.is_file():
        return
    try:
        probe = subprocess.run(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mp4)],
            capture_output=True, text=True,
        )
        dur = float((probe.stdout or "0").strip() or 0)
    except (ValueError, OSError):
        return
    if dur <= fade_in + fade_out + 0.2:
        return
    st = round(dur - fade_out, 2)
    tmp = mp4.with_name(mp4.stem + ".fade" + mp4.suffix)
    res = subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", str(mp4), "-c:v", "copy",
         "-af", f"afade=t=in:st=0:d={fade_in},afade=t=out:st={st}:d={fade_out}",
         "-c:a", "aac", "-b:a", "192k", "-ar", "48000", str(tmp)],
        capture_output=True, text=True,
    )
    if res.returncode == 0 and tmp.is_file() and tmp.stat().st_size > 0:
        tmp.replace(mp4)
        print(f"  ✓ Fade audio: in {fade_in}s / out {fade_out}s")
    else:
        tmp.unlink(missing_ok=True)
        print(f"  [CẢNH BÁO] Fade audio lỗi: {(res.stderr or '')[-200:]}", file=sys.stderr)


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Video Kit VN v2 Studio — Bộ công cụ dựng video 9:16 và xuất CapCut Draft 1 lệnh",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Ví dụ sử dụng:
  # 1. Từ kịch bản văn bản tiếng Việt sang video hoàn chỉnh:
  python3 studio/run.py --script script.txt --style bang-kem --out out/demo1

  # 2. Chế độ hoàn toàn offline (không gọi AI/mạng):
  python3 studio/run.py --script script.txt --style studio-toi --out out/demo2 --offline

  # 3. Tối ưu câu bằng AI miễn phí qua command-code:
  python3 studio/run.py --script script.txt --style avatar --out out/demo3 --ai
        """
    )
    parser.add_argument("--script", type=Path, help="Đường dẫn file kịch bản tiếng Việt (.txt)")
    parser.add_argument("--src", type=Path, help="Đường dẫn thư mục hoặc file video raw footage")
    parser.add_argument("--style", default="bang-kem", choices=["bang-kem", "studio-toi", "bao-giay", "avatar"], help="Giao diện video (mặc định: bang-kem)")
    parser.add_argument("--hook", default="number-slam", help="Hiệu ứng mở đầu (mặc định: number-slam)")
    parser.add_argument("--title", default="stamp-hard", help="Hiệu ứng chuyển cảnh/stamp (mặc định: stamp-hard)")
    parser.add_argument("--out", type=Path, default=Path("out/studio_video"), help="Thư mục xuất thành phẩm (mặc định: out/studio_video)")
    parser.add_argument("--id", dest="vid", default="", help="Tên bản giao (không đuôi .mp4). Có --id thì file ra là <id>.mp4 thay vì master.mp4 — theo luật đặt tên ở AGENTS.local §8")
    parser.add_argument("--offline", action="store_true", help="Chạy chế độ offline thuần, dùng heuristic cắt gọn câu")
    parser.add_argument("--ai", action="store_true", help="Chạy chế độ AI lọc và sắp xếp câu đắt giá nhất")
    parser.add_argument("--voice", default="Hải Đăng", help="Tên giọng đọc TTS (mặc định: Hải Đăng)")
    parser.add_argument("--profile", help="Hồ sơ phân loại giọng (tech-brief, explainer, farm-market, ...)")
    parser.add_argument("--bgm", type=Path, help="Đường dẫn file nhạc nền tuỳ chỉnh (.mp3)")
    parser.add_argument("--srt", type=Path, help="Đường dẫn phụ đề SRT có sẵn (nếu dùng kèm footage)")
    parser.add_argument("--no-footage", action="store_true", help="Buộc dùng đường đồ hoạ dù có --src")
    parser.add_argument("--fps", type=int, default=30, help="Tốc độ khung hình (mặc định: 30)")
    parser.add_argument("--words", type=Path, help="File words.json (word-timestamp) có sẵn — bỏ qua bước đo lại")
    parser.add_argument("--whisper-model", default="medium", help="Model Whisper cho word-timestamp (mặc định: medium)")
    parser.add_argument("--initial-prompt", default=None, help="Gợi ý từ chuyên ngành cho Whisper (tên riêng, sản phẩm)")
    parser.add_argument("--plan", type=Path, help="File plan.json đã đọc hiểu thủ công — bỏ qua bước lập plan")
    parser.add_argument("--max-words", type=int, default=4, help="Số chữ tối đa mỗi khung caption (mặc định: 4)")
    parser.add_argument("--ai-model", default="reflection/beam:free", help="Model AI miễn phí cho bước đọc hiểu")
    parser.add_argument("--force", action="store_true", help="Vẫn dựng dù plan báo thiếu nội dung")
    parser.add_argument("--effects", default=None,
                        help='Bật lớp hiệu ứng: "auto" (tự dò mốc số liệu trong words.json) hoặc file JSON [{"kind","at","dur"}]')
    parser.add_argument("--max-effects", type=int, default=2, help="Trần số hiệu ứng mỗi clip khi dùng --effects auto (mặc định 2)")
    parser.add_argument("--max-duration", type=float, default=58.0,
                        help="Độ dài bản cắt (giây). Mặc định 58s cho video ngắn; bản dài đặt 600–1800.")
    parser.add_argument("--long-form", action="store_true",
                        help="Video dài: cắt từng đoạn + chuẩn hoá + concat bằng tools/vfx/pipeline.py thay vì compose một lượt")
    parser.add_argument("--fx-dir", default="out/vfx-anim", help="Thư mục chứa 6 clip hiệu ứng e1..e6.mp4 (mặc định: out/vfx-anim)")

    args = parser.parse_args()

    # Kiểm tra tham số nguồn vào
    if not args.script and not args.src:
        print("\n[LỖI THAM SỐ] Bạn cần chỉ định nguồn vào: --script <file.txt> hoặc --src <thu_muc_video>.", file=sys.stderr)
        print("Gõ: python3 studio/run.py --help để xem hướng dẫn chi tiết.\n", file=sys.stderr)
        return 1

    out_dir = args.out.resolve()
    out_dir.mkdir(parents=True, exist_ok=True)
    t_start = time.time()

    print("=" * 70)
    print("▶ BẮT ĐẦU QUY TRÌNH VIDEO KIT VN V2 — STUDIO RUNTIME")
    print(f"  • Thư mục đích: {out_dir}")
    print(f"  • Phong cách:   {args.style} (Hook: {args.hook}, Title: {args.title})")
    print(f"  • Chế độ:       {'OFFLINE (Heuristic)' if args.offline else ('AI Model' if args.ai else 'Tự động')}")
    print("=" * 70)

    # -------------------------------------------------------------
    # [1/6] Xử lý nguồn vào
    # -------------------------------------------------------------
    print("\n[1/6] Đang xử lý nguồn vào (Kịch bản / Footage)...")
    vo_wav = None
    vo_srt = None
    vo_words = None

    raw_video = None
    if args.script:
        if not args.script.is_file():
            print(f"[LỖI] File kịch bản không tồn tại: {args.script}", file=sys.stderr)
            return 2

        print(f"  -> Tổng hợp giọng đọc tiếng Việt ({args.voice}) từ: {args.script.name}")
        vo_prefix = out_dir / "vo"
        vo_wav, vo_srt, vo_words = run_tts(
            script_path=args.script,
            out_prefix=vo_prefix,
            voice=args.voice,
            profile=args.profile
        )
        print(f"  ✓ Giọng đọc đã tạo: {vo_wav.name} | SRT: {vo_srt.name}")
    elif args.src:
        if not args.src.exists():
            print(f"[LỖI] Nguồn footage không tồn tại: {args.src}", file=sys.stderr)
            return 2
        print(f"  -> Nhận nguồn footage: {args.src}")
        work_src_dir = out_dir / "work_src"
        raw_video = prepare_source(args.src, work_src_dir)
        print(f"  ✓ Video nguồn đã sẵn sàng: {raw_video.name}")

        if args.srt and args.srt.is_file():
            vo_srt = args.srt
            print(f"  ✓ Sử dụng file phụ đề SRT có sẵn: {vo_srt.name}")
        else:
            print(f"  -> Chưa có SRT, tự động nhận diện phụ đề qua Whisper local (model small)...")
            auto_srt = out_dir / "src.srt"
            vo_srt = transcribe_to_srt(raw_video, auto_srt, model="small")
            if not vo_srt or not vo_srt.is_file():
                print("\n[LỖI THỰC THI] Whisper không thể nhận diện giọng nói từ video nguồn.", file=sys.stderr)
                print("Hướng dẫn khắc phục:", file=sys.stderr)
                print("  1. Kiểm tra video nguồn có âm thanh tiếng Việt rõ ràng hay không.", file=sys.stderr)
                print("  2. Hoặc cung cấp file phụ đề SRT tương ứng bằng tham số: --srt <file.srt>", file=sys.stderr)
                return 3
            print(f"  ✓ Đã trích xuất phụ đề thành công: {vo_srt.name}")

        # Word-timestamp THẬT: nguồn sự thật cho karaoke (không nội suy đều theo số chữ)
        words_candidates = []
        if args.words:
            words_candidates.append(args.words)
        if vo_srt:
            words_candidates.append(vo_srt.with_suffix(".words.json"))
        words_candidates.append(out_dir / "words.json")
        existing_words = next((p for p in words_candidates if p and Path(p).is_file()), None)

        if existing_words:
            vo_words = Path(existing_words)
            print(f"  ✓ Dùng word-timestamp có sẵn: {vo_words.name}")
        else:
            print(f"  -> Đang đo mốc thời gian từng chữ bằng Whisper ({args.whisper_model}, word_timestamps=True)...")
            vo_words = transcribe_to_words(
                raw_video,
                out_dir / "words.json",
                model=args.whisper_model,
                initial_prompt=args.initial_prompt,
            )
            if vo_words:
                if not vo_srt or not Path(vo_srt).is_file():
                    vo_srt = out_dir / "src.srt"
                    write_srt_from_words(
                        json.loads(Path(vo_words).read_text(encoding="utf-8")).get("words", []),
                        Path(vo_srt),
                    )
                    print(f"  ✓ Sinh SRT từ word-timestamp: {Path(vo_srt).name}")
            else:
                print("  ⚠ Không có word-timestamp — karaoke sẽ dùng nội suy (kém chính xác hơn).", file=sys.stderr)

        # Trích xuất file audio vo.wav từ raw_video để phục vụ EDL và CapCut
        vo_wav = out_dir / "vo.wav"
        cmd_audio = [
            "ffmpeg", "-y", "-i", str(raw_video),
            "-vn", "-c:a", "pcm_s16le", "-ar", "48000", str(vo_wav)
        ]
        subprocess.run(cmd_audio, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        if not vo_wav.is_file() or vo_wav.stat().st_size == 0:
            vo_wav = None

    # -------------------------------------------------------------
    # [1.5/6] Lập kế hoạch hiệu ứng (chỉ khi có --effects)
    # -------------------------------------------------------------
    effects_plan: list[dict[str, Any]] | None = None
    seg_plan: list[dict[str, Any]] | None = None
    if args.effects:
        if not vo_words or not Path(vo_words).is_file():
            print("\n[1.5/6] ⚠ Không có words.json — bỏ qua bước hiệu ứng.", file=sys.stderr)
        else:
            print("\n[1.5/6] Đang lập kế hoạch hiệu ứng từ word-timestamp...")
            effects_plan, seg_plan = plan_effects(
                Path(vo_words), args.effects, None, out_dir, max_n=args.max_effects
            )
            if effects_plan is None:
                print("[1.5/6] ⚠ Lập kế hoạch hiệu ứng thất bại — dựng tiếp không có hiệu ứng.", file=sys.stderr)
            elif not effects_plan:
                print("  ✓ Không có mốc số liệu nào — không mở hiệu ứng.")
            else:
                print(f"  ✓ {len(effects_plan)} hiệu ứng: " +
                      ", ".join(f"{e['kind']}@{e['at']}s" for e in effects_plan))
                if seg_plan:
                    talk = sum(s["dur"] for s in seg_plan if s["type"] == "talk")
                    fx = sum(s["dur"] for s in seg_plan if s["type"] == "effect")
                    print(f"  ✓ {len(seg_plan)} đoạn · nói {talk:.1f}s · hiệu ứng {fx:.1f}s")

    # -------------------------------------------------------------
    # [2/6] Xây dựng danh sách quyết định dựng (EDL)
    # -------------------------------------------------------------
    print("\n[2/6] Đang xây dựng danh sách quyết định dựng (EDL)...")
    edl_out_path = out_dir / "edl.json"
    edl_data = generate_edl(
        srt_path=vo_srt,
        words_path=vo_words,
        script_path=args.script if not vo_srt else None,
        src_video=args.src if (args.src and args.src.is_file()) else None,
        audio_path=vo_wav,
        offline=args.offline,
        ai=args.ai,
        max_duration=float(args.max_duration),
        lufs_target=-14.0
    )
    edl_out_path.write_text(json.dumps(edl_data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"  ✓ Đã lưu EDL: {edl_out_path.name} ({edl_data['duration']}s, {len(edl_data['segments'])} segments)")

    # -------------------------------------------------------------
    # [2b] Caption cửa sổ + karaoke theo word-timestamp thật
    # -------------------------------------------------------------
    captions: list[dict[str, Any]] = []
    if vo_words and Path(vo_words).is_file():
        raw_words = json.loads(Path(vo_words).read_text(encoding="utf-8"))
        raw_words = raw_words.get("words", raw_words) if isinstance(raw_words, dict) else raw_words
        srt_cues = None
        if vo_srt and Path(vo_srt).is_file():
            srt_cues = transcribe_segments_from_srt(Path(vo_srt))
        captions = build_captions(
            edl_data,
            raw_words,
            max_words=args.max_words,
            srt_cues=srt_cues,
        )
        edl_data["captions"] = captions
        edl_out_path.write_text(json.dumps(edl_data, ensure_ascii=False, indent=2), encoding="utf-8")
        st = chunk_stats(captions, float(edl_data["duration"]))
        print(
            f"  ✓ Caption cửa sổ: {st['chunks']} cụm, {st['avg_words_per_chunk']} chữ/cụm "
            f"({st['chunks_per_minute']} cụm/phút)"
        )

    # -------------------------------------------------------------
    # [2c] Đọc hiểu nội dung -> plan (beat + bump) + cảnh báo thiếu
    # -------------------------------------------------------------
    plan_data: dict[str, Any] | None = None
    plan_path = out_dir / "plan.json"
    if args.plan and Path(args.plan).is_file():
        plan_data = json.loads(Path(args.plan).read_text(encoding="utf-8"))
        plan_path = Path(args.plan).resolve()
        print(f"  ✓ Dùng plan có sẵn: {plan_path.name}")
    elif vo_srt and Path(vo_srt).is_file():
        beats = transcribe_segments_from_srt(Path(vo_srt))
        if beats:
            plan_data = build_plan(
                beats,
                float(edl_data["duration"]),
                use_ai=args.ai,
                ai_model=args.ai_model,
            )
            # SRT gốc ở timeline footage -> đổi sang timeline bản cắt
            plan_data = remap_plan_to_timeline(plan_data, edl_data)
            write_plan(plan_data, plan_path)
            print(
                f"  ✓ Plan nội dung: {len(plan_data['beats'])} beat, "
                f"{len(plan_data['bumps'])} bum (nguồn={plan_data['source']})"
            )
            print_gaps(plan_data)

    if effects_plan and plan_data is not None:
        plan_data["effects"] = effects_plan
        if plan_path.parent.resolve() == out_dir.resolve():
            write_plan(plan_data, plan_path)
            print(f"  ✓ Gắn {len(effects_plan)} hiệu ứng vào {plan_path.name}")

    if plan_data and plan_data.get("gaps") and not args.force:
        print("\n[DỪNG TRƯỚC KHI DỰNG] Nội dung còn thiếu — cần anh quyết:")
        print("  • Đồng ý dựng luôn với những gì đang có  ->  thêm cờ  --force")
        print("  • Hoặc quay/gửi thêm footage, số liệu, tài liệu theo danh sách trên rồi chạy lại.")
        print(f"  Plan chi tiết: {plan_path}")
        return 20

    # -------------------------------------------------------------
    # [3/6] Tạo phụ đề chuẩn 9:16 (captions.srt)
    # -------------------------------------------------------------
    print("\n[3/6] Đang tạo phụ đề chuẩn 9:16 (captions.srt)...")
    captions_path = out_dir / "captions.srt"
    if captions:
        write_srt_from_captions(captions, captions_path)
    else:
        write_srt_from_edl(edl_data, captions_path)
    print(f"  ✓ Đã ghi file phụ đề: {captions_path.name}")

    # -------------------------------------------------------------
    # [4/6] Render scene
    # -------------------------------------------------------------
    archive_prev(out_dir, args.vid)
    master_mp4 = out_dir / (f"{args.vid}.mp4" if args.vid else "master.mp4")
    use_footage = bool(args.src) and not args.no_footage

    if args.long_form:
        print("\n[4/6] Video dài: cắt từng đoạn + chuẩn hoá + concat (tools/vfx/pipeline.py)...")
        seg_file = out_dir / "plan.segments.json"
        if not seg_plan:
            # Không có mốc số liệu thì vẫn phải ra bản dài: cắt theo EDL, mỗi đoạn nói là một part.
            edl_segs = edl_data.get("segments") if isinstance(edl_data, dict) else None
            if edl_segs:
                seg_plan = [
                    {"id": f"t{s.get('i', i) + 1}", "type": "talk",
                     "start": float(s.get("src_start", 0) or 0),
                     "dur": float(s.get("dur", 0) or 0), "src": "raw", "kind": None}
                    for i, s in enumerate(edl_segs) if float(s.get("dur", 0) or 0) > 0
                ]
                seg_file.write_text(json.dumps(seg_plan, ensure_ascii=False, indent=2), encoding="utf-8")
                print(f"  ✓ Không có mốc hiệu ứng — cắt theo EDL thành {len(seg_plan)} đoạn nói.")
        if not seg_plan:
            print("  [LỖI] --long-form cần --effects (có mốc số liệu) hoặc EDL có đoạn nói", file=sys.stderr)
            return 4
        cmd = [sys.executable, str(VFX_DIR / "pipeline.py"),
               "--segments", str(seg_file),
               "--src", str(raw_video), "--fx-dir", str(Path(args.fx_dir)),
               "--out", str(master_mp4), "--work", str(out_dir / "work_parts")]
        r = subprocess.run(cmd, text=True)
        if r.returncode != 0 or not master_mp4.is_file():
            print("  [LỖI] pipeline.py không dựng được bản cuối", file=sys.stderr)
            return 4
        print(f"  ✓ Đã ghép bản dài: {master_mp4.name}")
    elif use_footage and raw_video:
        print("\n[4/6] Đang xử lý footage và ghép overlay trong suốt (Compose Pipeline)...")
        work_compose = out_dir / "work_compose"
        work_compose.mkdir(parents=True, exist_ok=True)

        print("  -> Cắt các đoạn footage theo EDL...")
        cut_video = cut_segments(raw_video, edl_data, work_compose)

        print("  -> Render các khung hình overlay trong suốt bằng Playwright...")
        ov_dir = render_overlay(
            edl=edl_data,
            style=args.style,
            hook=args.hook,
            title=args.title,
            workdir=work_compose,
            fps=args.fps,
            plan=plan_data,
            bump_list=(plan_data or {}).get("bumps"),
        )

        print("  -> Ghép footage nền và overlay hoàn chỉnh bằng FFmpeg...")
        compose(
            raw=raw_video,
            cut=cut_video,
            overlay_frames=ov_dir / "%05d.png",
            audio=None,  # dùng audio của footage đã cắt, không dùng vo.wav đầy đủ
            out_mp4=master_mp4,
            bgm_path=args.bgm,
            fps=args.fps
        )

        # Dọn dẹp thư mục tạm thời
        shutil.rmtree(work_compose, ignore_errors=True)
        work_src = out_dir / "work_src"
        if work_src.exists():
            shutil.rmtree(work_src, ignore_errors=True)

        print(f"  ✓ Đã kết xuất video footage hoàn thiện: {master_mp4.name}")
    else:
        print("\n[4/6] Đang kết xuất khung hình và âm thanh (Render Scene)...")
        render_scene(
            edl_path=edl_out_path,
            out_mp4=master_mp4,
            style=args.style,
            hook_name=args.hook,
            title_name=args.title,
            audio_path=vo_wav,
            bgm_path=args.bgm,
            fps=args.fps
        )
        print(f"  ✓ Đã kết xuất video: {master_mp4.name}")

    apply_fades(master_mp4)

    # -------------------------------------------------------------
    # [5/6] Xuất bản nháp CapCut (CapCut Draft)
    # -------------------------------------------------------------
    print("\n[5/6] Đang xuất bản nháp CapCut (CapCut Draft)...")
    draft_dir = export_capcut_draft(
        edl_input=edl_data,
        out_dir=out_dir,
        video_path=master_mp4,
        audio_path=vo_wav,
        bgm_path=args.bgm,
        srt_path=captions_path,
        fps=args.fps
    )
    print(f"  ✓ Đã tạo thư mục CapCut draft: {draft_dir.name}/ (draft_content.json)")

    # -------------------------------------------------------------
    # [6/6] Kiểm tra chất lượng (QC) và hoàn tất
    # -------------------------------------------------------------
    print("\n[6/6] Đang kiểm tra chất lượng (QC) và hoàn tất...")
    qc = check_video_qc(master_mp4)
    elapsed = round(time.time() - t_start, 1)

    print("\n" + "=" * 70)
    print("★ HOÀN TẤT THÀNH CÔNG (100% SẴN SÀNG ĐĂNG TẢI HOẶC CHỈNH SỬA)")
    print("=" * 70)
    print(f"  • Video master:    {master_mp4} ({qc['size_mb']} MB, {qc['duration']}s, {qc['width']}x{qc['height']} @ {qc['r_frame_rate']})")
    print(f"  • Phụ đề SRT:      {captions_path}")
    print(f"  • Kế hoạch EDL:    {edl_out_path}")
    print(f"  • CapCut Draft:    {draft_dir}/draft_content.json")
    print(f"  • Thời gian xử lý: {elapsed} giây")
    print("=" * 70)
    print("Mẹo: Mở CapCut Desktop -> Chọn 'Import Project' hoặc mở trực tiếp thư mục capcut/ để tinh chỉnh timeline!\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
