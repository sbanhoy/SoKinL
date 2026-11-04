#!/usr/bin/env python3
"""post.py — Hậu kỳ v9 cho "Con tập đánh vần" (footage-bum).

Khác bản v8 ở 4 chỗ, đều là thứ đo được:
  1. GRADE theo số đo thật của footage: Y 127–138 → chuẩn hoá ~134 từng đoạn (khớp phơi sáng),
     bù ám vàng (U≈122 / V≈132,5), +8% contrast, +12% saturation, S-curve nhả highlight, unsharp.
  2. MOTION: push-in 3,5% có easing smoothstep (v8: 6% tuyến tính — đúng lỗi "zoom thấy được").
  3. AUDIO: highpass 90 Hz → dip 320 Hz → afftdn → compressor → fade từng đoạn (chống click ở mối cắt),
     nhạc nền duck bằng sidechain theo giọng, 3 điểm SFX (whoosh ở cut, pop ở card, ting ở "Giỏi"),
     loudnorm 2 pass về −14 LUFS / −1,5 dBTP.
  4. Xuất: crf 18, bt709, overlay tái dùng từ kit.

Dùng:
  python3 post.py --stage video          # chỉ dựng video (nhanh, để soi grade/motion)
  python3 post.py --stage audio
  python3 post.py --stage all            # video + audio + overlay + master
"""
from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
KIT = HERE.parent / "video-kit-vn" / "studio"
sys.path.insert(0, str(KIT))

FPS = 30
W, H = 1080, 1920
TARGET_Y = 130.0

# Đo bằng signalstats trên footage-in/source.mp4 (2026-11-02): YAVG / UAVG / VAVG / SATAVG
MEASURED = {
    0: (137.9, 122.3, 132.9, 12.3),
    1: (135.3, 122.5, 132.7, 12.4),
    2: (133.2, 122.7, 132.6, 12.9),
    3: (132.6, 122.6, 132.7, 12.7),
    4: (127.3, 122.1, 133.2, 13.7),
    5: (131.6, 122.7, 132.6, 12.9),
    6: (129.1, 122.1, 133.0, 12.9),
}


def run(cmd: list[str], what: str) -> None:
    res = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"{what} lỗi:\n{(res.stderr or '')[-1500:]}")


def brightness_for(idx: int) -> float:
    y = MEASURED.get(idx, (TARGET_Y,))[0]
    return round(max(-0.06, min(0.06, (TARGET_Y - y) / 255.0)), 4)


def grade_filter(idx: int) -> str:
    """Chain grade + khớp phơi sáng cho 1 đoạn."""
    b = brightness_for(idx)
    return (
        f"scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,"
        f"crop={W}:{H},fps={FPS},"
        f"eq=brightness={b}:contrast=1.06:saturation=1.10:gamma=1.0,"
        "colorchannelmixer=bb=1.09:rr=0.995,"
        "curves=master='0/0.03 0.25/0.23 0.5/0.51 0.75/0.775 0.92/0.90 1/0.95',"
        "vibrance=intensity=0.06,"
        "unsharp=5:5:0.3:5:5:0"
    )


def zoom_expr(idx: int, frames: int, amount: float = 0.035) -> str:
    """Push-in/out có easing smoothstep, bắt đầu sau 2 frame và kết thúc trước 2 frame."""
    span = max(2, frames - 4)
    u = f"clip((on-2)/{span},0,1)"
    s = f"({u}*{u}*(3-2*{u}))"
    if idx % 2 == 0:
        return f"1+{amount}*{s}"
    return f"{1 + amount}-{amount}*{s}"


def build_video(src: Path, edl: dict, work: Path) -> Path:
    seg_dir = work / "seg"
    seg_dir.mkdir(parents=True, exist_ok=True)
    files = []
    for i, seg in enumerate(edl["segments"]):
        dur = float(seg["dur"])
        frames = max(2, int(round(dur * FPS)))
        z = zoom_expr(i, frames)
        vf = (
            f"{grade_filter(i)},"
            f"zoompan=z='{z}':d=1:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s={W}x{H}:fps={FPS}"
        )
        out = seg_dir / f"seg_{i:02d}.mp4"
        run([
            "ffmpeg", "-y", "-ss", f"{float(seg['src_start']):.3f}", "-t", f"{dur:.3f}",
            "-i", str(src), "-an", "-vf", vf,
            "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
            "-r", str(FPS), str(out),
        ], f"cắt+grade đoạn {i}")
        files.append(out)

    lst = work / "video_list.txt"
    lst.write_text("".join(f"file 'seg/{f.name}'\n" for f in files), encoding="utf-8")
    cut = work / "cut-graded.mp4"
    run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(cut)],
        "ghép video")
    return cut


def build_voice(src: Path, edl: dict, work: Path) -> Path:
    seg_dir = work / "aseg"
    seg_dir.mkdir(parents=True, exist_ok=True)
    files = []
    for i, seg in enumerate(edl["segments"]):
        dur = float(seg["dur"])
        out = seg_dir / f"a_{i:02d}.wav"
        af = (
            "highpass=f=90,"
            "equalizer=f=320:width_type=q:w=1.2:g=-2,"
            "afftdn=nr=8:nf=-45,"
            "acompressor=threshold=-18dB:ratio=3:attack=8:release=150,"
            f"afade=t=in:st=0:d=0.04,afade=t=out:st={max(0.0, dur - 0.06):.3f}:d=0.06"
        )
        run([
            "ffmpeg", "-y", "-ss", f"{float(seg['src_start']):.3f}", "-t", f"{dur:.3f}",
            "-i", str(src), "-vn", "-af", af, "-ac", "2", "-ar", "48000",
            "-c:a", "pcm_s16le", str(out),
        ], f"xử lý tiếng đoạn {i}")
        files.append(out)

    lst = work / "audio_list.txt"
    lst.write_text("".join(f"file 'aseg/{f.name}'\n" for f in files), encoding="utf-8")
    voice = work / "voice.wav"
    run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(voice)],
        "ghép tiếng")
    return voice


def build_mix(voice: Path, bgm: Path, sfx: list[tuple[Path, float, float]], duration: float,
              work: Path) -> Path:
    """Trộn giọng + nhạc nền có ducking + SFX, chuẩn hoá −14 LUFS 2 pass."""
    cmd = ["ffmpeg", "-y", "-i", str(voice), "-i", str(bgm)]
    for p, _t, _v in sfx:
        cmd += ["-i", str(p)]

    parts = [
        f"[0:a]asplit=2[voice][key]",
        f"[1:a]volume=0.16,atrim=0:{duration:.3f},"
        f"afade=t=in:st=0:d=0.6,afade=t=out:st={max(0.0, duration - 1.4):.3f}:d=1.4[bg]",
        "[bg][key]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=350[bgd]",
    ]
    mix_inputs = ["[bgd]", "[voice]"]
    for k, (p, t, v) in enumerate(sfx):
        ms = int(round(t * 1000))
        parts.append(f"[{k + 2}:a]volume={v},adelay={ms}|{ms}[sx{k}]")
        mix_inputs.append(f"[sx{k}]")
    parts.append(
        "".join(mix_inputs) + f"amix=inputs={len(mix_inputs)}:normalize=0:dropout_transition=0[aout]"
    )

    pre = work / "mix-pre.wav"
    run(cmd + ["-filter_complex", ";".join(parts), "-map", "[aout]",
               "-ac", "2", "-ar", "48000", "-t", f"{duration:.3f}", str(pre)], "trộn audio")

    from compose import measure_loudness  # tái dùng pass đo của kit
    measured = measure_loudness(pre)
    if not measured:
        raise RuntimeError("Không đo được loudness")
    gain = round(-14.0 - float(measured["input_i"]), 2)
    print(f"  [Loudnorm] I={measured['input_i']} LUFS, TP={measured['input_tp']} dBTP → gain {gain:+.2f} dB")

    final = work / "mix.wav"
    run(["ffmpeg", "-y", "-i", str(pre),
         "-af", f"volume={gain}dB,alimiter=limit=0.84:level=false:attack=5:release=80",
         "-ac", "2", "-ar", "48000", str(final)], "áp gain")

    after = measure_loudness(final)
    if after:
        res = round(-14.0 - float(after["input_i"]), 2)
        if abs(res) >= 0.15:
            gain2 = round(gain + res, 2)
            print(f"  [Loudnorm] bù limiter {res:+.2f} dB")
            run(["ffmpeg", "-y", "-i", str(pre),
                 "-af", f"volume={gain2}dB,alimiter=limit=0.84:level=false:attack=5:release=80",
                 "-ac", "2", "-ar", "48000", str(final)], "áp gain (bù)")
    return final


def compose_final(cut: Path, overlay_dir: Path, mix: Path, out: Path, duration: float) -> None:
    pattern = str(overlay_dir / "%05d.png")
    fc = (
        f"[0:v]scale={W}:{H},fps={FPS}[bg];"
        "[bg][1:v]overlay=0:0:shortest=1[vout]"
    )
    run([
        "ffmpeg", "-y", "-i", str(cut),
        "-framerate", str(FPS), "-start_number", "0", "-i", pattern,
        "-i", str(mix),
        "-filter_complex", fc,
        "-map", "[vout]", "-map", "2:a",
        "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-r", str(FPS), "-t", f"{duration:.3f}",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
        "-movflags", "+faststart", str(out),
    ], "ghép master")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", type=Path, default=Path("../../footage-in/source.mp4"))
    ap.add_argument("--edl", type=Path, default=HERE / "out/edl.json")
    ap.add_argument("--plan", type=Path, default=HERE / "plan.json")
    ap.add_argument("--bgm", type=Path, default=HERE.parent / "footage-in/bgm-24s.mp3")
    ap.add_argument("--sfx-dir", type=Path, default=HERE.parent / "video-kit-vn/sfx")
    ap.add_argument("--work", type=Path, default=HERE / "out/work-v9")
    ap.add_argument("--out", type=Path, default=HERE / "out/danh-van.v9-hau-ky.mp4")
    ap.add_argument("--stage", choices=["video", "audio", "master", "all"], default="all")
    ap.add_argument("--force-overlay", action="store_true", help="Render lại overlay dù đã có khung")
    ap.add_argument("--style", default="bang-kem")
    ap.add_argument("--hook", default="number-slam")
    ap.add_argument("--title", default="stamp-hard")
    args = ap.parse_args()

    src = args.src.resolve()
    edl = json.loads(args.edl.read_text(encoding="utf-8"))
    plan = json.loads(args.plan.read_text(encoding="utf-8"))
    duration = float(edl["duration"])
    work = args.work.resolve()
    work.mkdir(parents=True, exist_ok=True)

    cut = work / "cut-graded.mp4"
    if args.stage in ("video", "all"):
        print("[1/4] Cắt + grade + push-in có easing…")
        cut = build_video(src, edl, work)
        print(f"      → {cut}")

    if args.stage == "video":
        return 0

    if args.stage == "master":
        mix = work / "mix.wav"
        cut = work / "cut-graded.mp4"
        if not (cut.is_file() and mix.is_file()):
            raise SystemExit("Thiếu cut-graded.mp4 hoặc mix.wav — chạy --stage video/audio trước")
        ov_dir = work / "ov"
        if not (ov_dir / "00000.png").is_file():
            from compose import render_overlay
            render_overlay(edl, args.style, args.hook, args.title, work,
                           fps=FPS, plan=plan, bump_list=plan.get("bumps"))
        out = args.out.resolve()
        compose_final(cut, ov_dir, mix, out, duration)
        print(f"✓ {out}")
        return 0

    print("[2/4] Xử lý tiếng + trộn nhạc ducking + SFX…")
    voice = build_voice(src, edl, work)

    sfx: list[tuple[Path, float, float]] = []
    sd = args.sfx_dir
    starts = [float(s["start"]) for s in edl["segments"]]
    # whoosh tại mối cắt (bỏ qua cut đầu), −20 dBFS đỉnh ≈ volume 0.1
    for st in starts[1:]:
        if (sd / "whoosh-cut.wav").is_file():
            sfx.append((sd / "whoosh-cut.wav", max(0.0, st - 0.14), 0.13))
    # pop khi card hiện
    for b in plan.get("bumps", []):
        if b.get("type") == "card" and (sd / "pop-flash.wav").is_file():
            sfx.append((sd / "pop-flash.wav", float(b.get("start", 0)), 0.16))
    # ting đúng chữ "Giỏi!"
    if (sd / "correct-ting.mp3").is_file():
        sfx.append((sd / "correct-ting.mp3", max(0.0, duration - 0.75), 0.22))

    mix = build_mix(voice, args.bgm.resolve(), sfx, duration, work)
    print(f"      → {mix}")

    if args.stage == "audio":
        return 0

    ov_dir = work / "ov"
    need_overlay = args.force_overlay or not (ov_dir / "00000.png").is_file()
    if need_overlay:
        print("[3/4] Render overlay (Playwright)…")
        from compose import render_overlay
        ov_dir = render_overlay(edl, args.style, args.hook, args.title, work,
                                fps=FPS, plan=plan, bump_list=plan.get("bumps"))
        print(f"      → {ov_dir}")
    else:
        print("[3/4] Dùng lại overlay đã render")


    print("[4/4] Ghép master…")
    out = args.out.resolve()
    out.parent.mkdir(parents=True, exist_ok=True)
    compose_final(cut, ov_dir, mix, out, duration)
    print(f"✓ {out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
