#!/usr/bin/env python3
"""compose.py — Ghép footage thật vào timeline với lớp phủ overlay trong suốt.

Chức năng:
  - cut_segments(raw, edl, workdir, zoom): Cắt từng segment theo src_start/dur (dùng -ss trước -i),
    thêm punch-in nhẹ luân phiên để khung hình không đứng yên, ghép thành work/cut.mp4.
  - render_overlay(edl, style, hook, title, workdir, fps, plan, bump_list): Dựng HTML overlay
    trong suốt bằng Playwright (omitBackground=True), chụp chuỗi PNG work/ov/%05d.png.
  - compose(raw, cut, overlay_frames, audio, out_mp4, bgm): Footage scale/crop 1080x1920,
    overlay alpha, audio loudnorm 2-pass (đúng -14 LUFS, TP <= -1.5), yuv420p, bt709, AAC 192k.
  - Hoàn toàn offline, không cần mạng.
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

from render_scene import acquire_render_claim, release_render_claim, get_default_bgm
from overlay import generate_overlay_html as generate_overlay_html_new

def _resolve_chrome() -> str:
    """Đường Chrome để chụp khung: ưu tiên CHROME_BIN, rồi headless-shell của playwright, rồi Chrome hệ thống.
    Máy nào chưa cài chromium của playwright vẫn render được bằng Chrome có sẵn."""
    cands = [
        os.environ.get("CHROME_BIN", ""),
        "/Users/luongthanhvanlong/Library/Caches/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-mac-arm64/chrome-headless-shell",
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
        "/Applications/Chromium.app/Contents/MacOS/Chromium",
    ]
    for c in cands:
        if c and os.path.exists(c):
            return c
    return cands[1]


CHROME_BIN = _resolve_chrome()
DEFAULT_FPS = 30


def cut_segments(
    raw: Path | str,
    edl: Path | str | dict[str, Any],
    workdir: Path | str,
    zoom: bool = True,
    zoom_amount: float = 0.06,
    fps: int = DEFAULT_FPS,
) -> Path:
    """Cắt từng đoạn footage theo EDL, thêm punch-in nhẹ rồi ghép thành work/cut.mp4.

    Punch-in (zoom_amount ~6%) luân phiên vào/ra theo từng đoạn để khung hình không
    đứng yên suốt 1 phút — đây là phần "animation" cho footage, bổ sung cho lớp bump.
    """
    raw_path = Path(raw).resolve()
    work_path = Path(workdir).resolve()
    work_path.mkdir(parents=True, exist_ok=True)

    if isinstance(edl, (str, Path)):
        edl_data = json.loads(Path(edl).read_text(encoding="utf-8"))
    else:
        edl_data = edl

    segments = edl_data.get("segments", [])
    cut_mp4 = work_path / "cut.mp4"

    if not segments:
        shutil.copy2(raw_path, cut_mp4)
        return cut_mp4

    seg_dir = work_path / "segments"
    seg_dir.mkdir(parents=True, exist_ok=True)

    seg_files: list[Path] = []
    for idx, seg in enumerate(segments):
        start = float(seg.get("src_start", seg.get("start", 0.0)))
        dur = float(seg.get("dur", 1.0))
        seg_file = seg_dir / f"seg_{idx:05d}.mp4"

        if zoom:
            frames = max(2, int(round(dur * fps)))
            z_expr = (
                f"1+{zoom_amount}*on/{frames}" if idx % 2 == 0
                else f"{1 + zoom_amount}-{zoom_amount}*on/{frames}"
            )
            vf = (
                "scale=1080:1920:force_original_aspect_ratio=increase,"
                "crop=1080:1920,"
                f"fps={fps},"
                f"zoompan=z='{z_expr}':d=1:"
                "x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':"
                f"s=1080x1920:fps={fps}"
            )
            cmd = [
                "ffmpeg", "-y",
                "-ss", f"{start:.3f}",
                "-t", f"{dur:.3f}",
                "-i", str(raw_path),
                "-vf", vf,
                "-c:v", "libx264",
                "-preset", "veryfast",
                "-crf", "20",
                "-pix_fmt", "yuv420p",
                "-c:a", "aac",
                "-ar", "48000",
                "-r", str(fps),
                str(seg_file),
            ]
        else:
            cmd = [
                "ffmpeg", "-y",
                "-ss", f"{start:.3f}",
                "-t", f"{dur:.3f}",
                "-i", str(raw_path),
                "-c:v", "libx264",
                "-preset", "ultrafast",
                "-c:a", "aac",
                "-ar", "48000",
                str(seg_file),
            ]

        res = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)
        if res.returncode != 0 or not seg_file.is_file():
            print(f"[CẢNH BÁO] Lỗi khi cắt segment {idx}: {(res.stderr or '')[-300:]}", file=sys.stderr)
            continue
        seg_files.append(seg_file)

    if not seg_files:
        shutil.copy2(raw_path, cut_mp4)
        return cut_mp4

    concat_list = work_path / "cut_concat.txt"
    lines = [f"file '{f.resolve()}'" for f in seg_files]
    concat_list.write_text("\n".join(lines) + "\n", encoding="utf-8")

    cmd_concat = [
        "ffmpeg", "-y",
        "-f", "concat",
        "-safe", "0",
        "-i", str(concat_list),
        "-c", "copy",
        str(cut_mp4),
    ]
    res_concat = subprocess.run(cmd_concat, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)
    if res_concat.returncode != 0:
        cmd_reencode = [
            "ffmpeg", "-y",
            "-f", "concat",
            "-safe", "0",
            "-i", str(concat_list),
            "-c:v", "libx264", "-preset", "ultrafast",
            "-c:a", "aac", "-ar", "48000",
            str(cut_mp4),
        ]
        subprocess.run(cmd_reencode, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    return cut_mp4


def measure_loudness(audio_path: Path | str) -> dict[str, str]:
    """Pass 1 của loudnorm: đo Input I / TP / LRA / thresh để pass 2 chuẩn hoá chính xác."""
    cmd = [
        "ffmpeg", "-hide_banner", "-nostats",
        "-i", str(audio_path),
        "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
        "-f", "null", "-",
    ]
    res = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)
    err = res.stderr or ""
    start = err.rfind("{")
    end = err.rfind("}")
    if start < 0 or end < 0 or end <= start:
        return {}
    try:
        data = json.loads(err[start:end + 1])
    except json.JSONDecodeError:
        return {}
    keys = ("input_i", "input_tp", "input_lra", "input_thresh", "target_offset")
    if not all(k in data for k in keys):
        return {}
    return {k: str(data[k]) for k in keys}


def generate_overlay_html(
    edl_data: dict[str, Any],
    style: str,
    hook_name: str | None,
    title_name: str | None,
    kit_dir: Path,
    out_html: Path,
    plan: dict[str, Any] | None = None,
    bump_list: list[dict[str, Any]] | None = None,
) -> None:
    """Uỷ quyền cho overlay.py (caption cửa sổ + bump + watermark SoKinL AI).

    Giữ nguyên chữ ký cũ để script khác không phải sửa.
    """
    generate_overlay_html_new(
        edl_data=edl_data,
        style=style,
        hook_name=hook_name,
        title_name=title_name,
        kit_dir=kit_dir,
        out_html=out_html,
        plan=plan,
        bump_list=bump_list,
    )


def render_overlay(
    edl: Path | str | dict[str, Any],
    style: str,
    hook: str | None,
    title: str | None,
    workdir: Path | str,
    fps: int = DEFAULT_FPS,
    plan: dict[str, Any] | None = None,
    bump_list: list[dict[str, Any]] | None = None,
) -> Path:
    """Dựng HTML overlay nền trong suốt (Playwright omitBackground=True) và chụp chuỗi PNG work/ov/%05d.png."""
    if isinstance(edl, (str, Path)):
        edl_data = json.loads(Path(edl).read_text(encoding="utf-8"))
    else:
        edl_data = edl

    duration = float(edl_data.get("duration", 10.0))
    total_frames = max(30, int(round(duration * fps)))

    work_path = Path(workdir).resolve()
    ov_dir = work_path / "ov"
    ov_dir.mkdir(parents=True, exist_ok=True)

    kit_dir = Path(__file__).resolve().parent.parent
    overlay_html_path = work_path / "overlay_render.html"
    generate_overlay_html(
        edl_data, style, hook, title, kit_dir, overlay_html_path,
        plan=plan, bump_list=bump_list,
    )

    print(f"  [Playwright Overlay] Bắt đầu chụp {total_frames} khung hình PNG trong suốt ({duration}s @ {fps}fps)...")
    from playwright.sync_api import sync_playwright

    t0 = time.time()
    file_url = f"file://{overlay_html_path.resolve()}"
    errors: list[str] = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=CHROME_BIN,
            args=["--force-device-scale-factor=1", "--disable-lcd-text"],
        )
        page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(file_url, wait_until="load", timeout=30000)
        page.wait_for_timeout(300)

        for i in range(total_frames):
            t = i / float(fps)
            page.evaluate(f"window.__seek({t:.4f})")
            frame_file = ov_dir / f"{i:05d}.png"
            page.screenshot(path=str(frame_file), type="png", omit_background=True)
            if (i + 1) % 300 == 0 or (i + 1) == total_frames:
                elapsed = time.time() - t0
                speed = (i + 1) / max(elapsed, 1e-5)
                print(f"  [Overlay] Tiến độ: {i + 1}/{total_frames} frames ({speed:.1f} fps)")

        browser.close()

    if errors:
        print(f"[CẢNH BÁO] Lỗi JS trong overlay: {errors[:3]}", file=sys.stderr)
    if overlay_html_path.exists():
        overlay_html_path.unlink()

    return ov_dir


def compose(
    raw: Path | str | None,
    cut: Path | str | None,
    overlay_frames: Path | str,
    audio: Path | str | None,
    out_mp4: Path | str,
    bgm_path: Path | str | None = None,
    fps: int = DEFAULT_FPS,
) -> Path:
    """Ghép footage nền (scale/crop 9:16) và overlay PNG alpha, chuẩn hoá audio -14 LUFS 2 pass."""
    out_path = Path(out_mp4).resolve()
    out_path.parent.mkdir(parents=True, exist_ok=True)

    footage = Path(cut).resolve() if (cut and Path(cut).is_file()) else (Path(raw).resolve() if raw else None)
    if not footage or not footage.is_file():
        raise FileNotFoundError(f"Không tìm thấy file footage video: cut={cut}, raw={raw}")

    overlay_str = str(overlay_frames)
    if Path(overlay_str).is_dir():
        overlay_pattern = str(Path(overlay_str) / "%05d.png")
    else:
        overlay_pattern = overlay_str

    kit_dir = Path(__file__).resolve().parent.parent
    workspace = kit_dir.parent
    claim = acquire_render_claim(workspace)

    has_separate_audio = bool(audio and Path(audio).is_file())
    has_bgm = bool(bgm_path and Path(bgm_path).is_file())

    tmp_dir = out_path.parent / ".loudtmp"
    tmp_dir.mkdir(parents=True, exist_ok=True)
    try:
        # ---- Dựng track audio nguồn (có thể trộn BGM) để đo loudness ----
        audio_src = tmp_dir / "audio_src.wav"
        if has_bgm:
            mix_cmd = ["ffmpeg", "-y"]
            mix_cmd += ["-i", str(Path(audio).resolve())] if has_separate_audio else ["-i", str(footage)]
            mix_cmd += [
                "-i", str(Path(bgm_path).resolve()),
                "-filter_complex",
                ("[0:a]volume=1.0[vo];"
                 "[1:a]volume=0.12,afade=t=in:st=0:d=0.8[bgm];"
                 "[vo][bgm]amix=inputs=2:normalize=0:dropout_transition=0[aout]"),
                "-map", "[aout]", "-ac", "2", "-ar", "48000", str(audio_src),
            ]
            subprocess.run(mix_cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        elif has_separate_audio:
            subprocess.run(
                ["ffmpeg", "-y", "-i", str(Path(audio).resolve()),
                 "-vn", "-ac", "2", "-ar", "48000", str(audio_src)],
                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            )
        else:
            subprocess.run(
                ["ffmpeg", "-y", "-i", str(footage),
                 "-vn", "-ac", "2", "-ar", "48000", str(audio_src)],
                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            )

        # Loudnorm thanh chốt: đo LUFS thật rồi áp đúng gain (deterministic, không đoán như 1-pass)
        measured = measure_loudness(audio_src) if audio_src.is_file() else {}
        gain_db = 0.0
        if measured:
            gain_db = round(-14.0 - float(measured["input_i"]), 2)
            # Áp thử lên 1 bản audio nháp để bù sai số do limiter (thường 0.3-0.8 dB)
            pre_wav = tmp_dir / "audio_pre.wav"
            subprocess.run(
                ["ffmpeg", "-y", "-i", str(audio_src),
                 "-af", f"volume={gain_db}dB,alimiter=limit=0.84:level=false:attack=5:release=80",
                 "-ac", "2", "-ar", "48000", str(pre_wav)],
                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            )
            if pre_wav.is_file():
                after = measure_loudness(pre_wav)
                if after:
                    residual = round(-14.0 - float(after["input_i"]), 2)
                    if abs(residual) >= 0.15:
                        gain_db = round(gain_db + residual, 2)
                        print(f"  [Loudnorm] Bù sai số limiter {residual:+.2f} dB")
            print(f"  [Loudnorm] Đo được I={measured['input_i']} LUFS, TP={measured['input_tp']} dBTP "
                  f"-> áp gain {gain_db:+.2f} dB để về -14 LUFS")

        base_filter = (
            "[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30[bg];"
            "[bg][1:v]overlay=0:0:shortest=1[vout];"
        )

        def run_render(filter_complex: str, tag: str = "2-pass") -> bool:
            cmd = [
                "ffmpeg", "-y",
                "-i", str(footage),
                "-framerate", str(fps), "-start_number", "0",
                "-i", overlay_pattern,
                "-i", str(audio_src),
                "-filter_complex", filter_complex,
                "-map", "[vout]", "-map", "[aout]",
                "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-preset", "medium",
                "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                "-r", str(fps), "-s", "1080x1920",
                "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                "-shortest", "-movflags", "+faststart",
                str(out_path),
            ]
            res = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)
            if res.returncode != 0:
                print(f"[FFmpeg cảnh báo] Render {tag} lỗi: {(res.stderr or '')[-300:]}", file=sys.stderr)
                return False
            return True

        ok = run_render(
            f"{base_filter}[2:a]volume={gain_db}dB,alimiter=limit=0.84:level=false:attack=5:release=80[aout]"
        )
        if not ok:
            print("  -> Lùi về loudnorm 1 pass", file=sys.stderr)
            ok = run_render(
                f"{base_filter}[2:a]loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.84:level=false[aout]",
                tag="1-pass",
            )
        if not ok:
            print("  -> Lùi về audio im lặng (anullsrc)", file=sys.stderr)
            cmd_fallback = [
                "ffmpeg", "-y",
                "-i", str(footage),
                "-framerate", str(fps), "-start_number", "0",
                "-i", overlay_pattern,
                "-filter_complex", f"{base_filter}anullsrc=r=48000:cl=stereo[aout]",
                "-map", "[vout]", "-map", "[aout]",
                "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p",
                "-preset", "medium", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                "-r", str(fps), "-s", "1080x1920",
                "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                "-shortest", "-movflags", "+faststart",
                str(out_path),
            ]
            subprocess.run(cmd_fallback, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)
        release_render_claim(claim)

    return out_path


def main() -> int:
    parser = argparse.ArgumentParser(description="compose.py — Ghép footage và overlay alpha chuẩn 9:16")
    parser.add_argument("--raw", type=Path, required=True, help="Video footage gốc")
    parser.add_argument("--edl", type=Path, required=True, help="File edl.json")
    parser.add_argument("--out", type=Path, default=Path("master.mp4"), help="Đường dẫn xuất master.mp4")
    parser.add_argument("--style", default="bang-kem", choices=["bang-kem", "studio-toi", "bao-giay", "avatar"])
    parser.add_argument("--hook", default="number-slam")
    parser.add_argument("--title", default="stamp-hard")
    parser.add_argument("--audio", type=Path, help="File âm thanh (nếu có)")
    parser.add_argument("--workdir", type=Path, default=Path("work"))
    parser.add_argument("--fps", type=int, default=DEFAULT_FPS)
    parser.add_argument("--plan", type=Path, help="File plan.json (bump + hook)")
    parser.add_argument("--no-zoom", action="store_true", help="Tắt punch-in footage")

    args = parser.parse_args()
    work_dir = args.workdir.resolve()
    work_dir.mkdir(parents=True, exist_ok=True)

    plan = None
    if args.plan and args.plan.is_file():
        plan = json.loads(args.plan.read_text(encoding="utf-8"))

    cut_vid = cut_segments(args.raw, args.edl, work_dir, zoom=not args.no_zoom, fps=args.fps)
    ov_dir = render_overlay(
        args.edl, args.style, args.hook, args.title, work_dir,
        fps=args.fps, plan=plan, bump_list=(plan or {}).get("bumps"),
    )
    compose(args.raw, cut_vid, ov_dir / "%05d.png", args.audio, args.out, fps=args.fps)
    print(f"✓ Đã hoàn tất compose: {args.out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
