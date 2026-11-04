#!/usr/bin/env bash
# assemble_final.sh — Ghép các clip Veo 3.1 + Giọng đọc Tiếng Việt (VO) khớp thời lượng từng cảnh + Nhạc nền CC0 (-14 LUFS)
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p out/qc out/synced

BGM="../agentvid-kits-2026-10/audio-cc0/music/bgm-raw.mp3"
if [[ ! -f "$BGM" ]]; then
  BGM="../video-lib/audio/assets/music/lofi-focus.mp3"
fi

# 1. Đảm bảo đã có 6 file giọng đọc thành phần
if [[ ! -f "out/audio/vo-01-hook.wav" ]]; then
  bash scripts/generate_vo_mac.sh
fi

# 2. Khớp thời lượng từng clip Veo với đúng câu thoại của cảnh đó
python3 - << 'PYEOF'
import subprocess, pathlib

scenes = ["01-hook", "02-photoroom", "03-claude", "04-chat", "05-cost", "06-printer"]
concat_lines = []

for s in scenes:
    clip = pathlib.Path(f"out/clips/{s}.mp4")
    vo = pathlib.Path(f"out/audio/vo-{s}.wav")
    synced = pathlib.Path(f"out/synced/{s}.mp4")
    if not clip.exists():
        raise SystemExit(f"❌ Thiếu clip: {clip} — hãy chạy xong generate_veo_flow.sh trước.")

    vo_dur = float(subprocess.check_output([
        "/opt/homebrew/bin/ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", str(vo)
    ], text=True).strip())
    target_dur = vo_dur + 0.20

    # Lặp mượt hoặc cắt clip Veo khớp chuẩn thời lượng câu thoại + scale 1080x1920 @ 30fps
    subprocess.run([
        "/opt/homebrew/bin/ffmpeg", "-y", "-v", "error",
        "-stream_loop", "-1", "-i", str(clip),
        "-i", str(vo),
        "-filter_complex",
        f"[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setsar=1,trim=0:{target_dur:.2f},setpts=PTS-STARTPTS[v];"
        f"[1:a]aresample=48000,aformat=channel_layouts=stereo,apad=pad_dur=0.20,atrim=0:{target_dur:.2f}[a]",
        "-map", "[v]", "-map", "[a]",
        "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
        str(synced)
    ], check=True)
    print(f"  ✓ Đã đồng bộ cảnh {s}: {target_dur:.2f}s")
    concat_lines.append(f"file '{synced.name}'\n")

pathlib.Path("out/synced/concat.txt").write_text("".join(concat_lines), encoding="utf-8")
PYEOF

# 3. Nối 6 cảnh đã đồng bộ và trộn nhạc nền Auto-Ducking + chuẩn hoá âm lượng -14 LUFS
/opt/homebrew/bin/ffmpeg -y -v error \
  -f concat -safe 0 -i out/synced/concat.txt \
  -stream_loop -1 -i "$BGM" \
  -filter_complex "\
[0:a]asplit=2[vo_main][vo_side];\
[1:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.14[bgm];\
[bgm][vo_side]sidechaincompress=threshold=0.08:ratio=4:attack=20:release=350[bgm_ducked];\
[vo_main][bgm_ducked]amix=inputs=2:duration=first:dropout_transition=2,loudnorm=I=-14:TP=-1.0:LRA=9[aout]" \
  -map 0:v -map "[aout]" \
  -c:v copy -c:a aac -b:a 192k -ar 48000 \
  -movflags +faststart out/master-9x16.mp4

/opt/homebrew/bin/ffmpeg -y -v error -ss 2.0 -i out/master-9x16.mp4 -frames:v 1 -q:v 2 out/poster.jpg
echo "✅ Đã xuất video hoàn chỉnh: out/master-9x16.mp4 và out/poster.jpg"
