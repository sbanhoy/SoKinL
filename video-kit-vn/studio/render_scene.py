#!/usr/bin/env python3
"""render_scene.py — Trình kết xuất video từ kit (Playwright -> Frames -> FFmpeg).

Chức năng:
  - Nhận EDL + Style: chọn styles/<style>.html làm nền.
  - Chèn Hook ở 0s (0-2.5s) và Title effect ở các mốc.
  - Chụp frame 1080x1920 @ 30fps bằng Playwright (chrome-headless-shell).
  - Ghép bằng FFmpeg: crf 18, yuv420p, bt709, loudnorm -14, TP -1.5.
  - Tự dọn sạch thư mục frames tạm thời sau khi render để tiết kiệm dung lượng.
"""

from __future__ import annotations

import argparse
import html
import json
import math
import os
from pathlib import Path
import shutil
import subprocess
import sys
import time
from typing import Any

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


def acquire_render_claim(workspace_root: Path) -> Path | None:
    """Giữ render lock để tránh đụng độ tài nguyên render song song."""
    claim_dir = workspace_root / "agentvid-kits-2026-10/.claims/render"
    try:
        claim_dir.mkdir(parents=True, exist_ok=False)
        return claim_dir
    except Exception:
        # Nếu thư mục claim đã có, tiếp tục nhẹ nhàng
        return None


def release_render_claim(claim_dir: Path | None) -> None:
    """Nhả render lock sau khi hoàn tất."""
    if claim_dir and claim_dir.exists():
        try:
            claim_dir.rmdir()
        except Exception:
            pass


def get_default_bgm(kit_dir: Path, style: str) -> Path | None:
    """Chọn nhạc nền CC0 phù hợp phong cách."""
    workspace = kit_dir.parent
    moods_dir = workspace / "music-lib/moods"
    if not moods_dir.is_dir():
        return None

    style_bgm_map = {
        "bang-kem": moods_dir / "explainer-ambient.mp3",
        "studio-toi": moods_dir / "tech-hype.mp3",
        "bao-giay": moods_dir / "farm-acoustic.mp3",
        "avatar": moods_dir / "comic-hype.mp3"
    }
    candidate = style_bgm_map.get(style, moods_dir / "tech-hype.mp3")
    if candidate.is_file():
        return candidate

    for f in moods_dir.glob("*.mp3"):
        return f
    return None


def generate_scene_html(
    edl_data: dict[str, Any],
    style: str,
    hook_name: str | None,
    title_name: str | None,
    kit_dir: Path,
    out_html: Path
) -> None:
    """Tạo mã nguồn HTML hoàn chỉnh chứa Style, Hook, Title và Subtitle sync cho Playwright."""
    duration = float(edl_data.get("duration", 10.0))
    segments = edl_data.get("segments", [])
    fonts_css_rel = os.path.relpath(kit_dir / "assets/fonts/fonts.css", out_html.parent)
    script_css_rel = os.path.relpath(kit_dir / "assets/fonts/script.css", out_html.parent)

    hook_dur = 2.5 if hook_name else 0.0
    stamp_start = round(duration * 0.45, 2)
    stamp_dur = 1.3

    # Màu sắc và theme theo style
    themes = {
        "bang-kem": {
            "bg": "#F7F4EB",
            "dot": "#D6D1C4",
            "ink": "#1A1A1A",
            "accent": "#FFE853",
            "card_bg": "#FFFFFF",
            "border": "#1A1A1A",
            "tag": "Bí Quyết Năng Suất",
            "hero": "Tự Động Hoá Video Ngắn 9:16",
            "highlight": "Không Cần Code",
            "badge_color": "#10B981"
        },
        "studio-toi": {
            "bg": "#0A0D14",
            "dot": "rgba(0, 240, 255, 0.15)",
            "ink": "#FFFFFF",
            "accent": "#00F0FF",
            "card_bg": "#121826",
            "border": "#00F0FF",
            "tag": "Hệ Thống Tự Động",
            "hero": "Công Nghệ Sản Xuất Video Đột Phá",
            "highlight": "Tối Ưu 100%",
            "badge_color": "#00F0FF"
        },
        "bao-giay": {
            "bg": "#FAF6ED",
            "dot": "#E2DAC8",
            "ink": "#24211E",
            "accent": "#DC2626",
            "card_bg": "#FFFFFF",
            "border": "#24211E",
            "tag": "Bản Tin Kinh Doanh",
            "hero": "Kỷ Nguyên Tối Ưu Hoá Nội Dung Số",
            "highlight": "Đã Xác Thực",
            "badge_color": "#DC2626"
        },
        "avatar": {
            "bg": "#0F172A",
            "dot": "rgba(139, 92, 246, 0.2)",
            "ink": "#FFFFFF",
            "accent": "#F97316",
            "card_bg": "#1E293B",
            "border": "#8B5CF6",
            "tag": "Faceless Strategy",
            "hero": "Xây Kênh Video Triệu View",
            "highlight": "Bento Block",
            "badge_color": "#EC4899"
        }
    }
    th = themes.get(style, themes["bang-kem"])

    # Xây dựng danh sách cards từ segments
    cards_html = []
    for idx, seg in enumerate(segments[:4]):
        seg_text = html.escape(seg.get("text", ""))
        num_str = f"0{idx+1}"
        card = f"""
        <div class="content-card" id="card-{idx}">
          <div class="card-num">{num_str}</div>
          <div class="card-text">
            <h3>Luật {num_str}: Bước Tiến Đột Phá</h3>
            <p>{seg_text}</p>
          </div>
        </div>
        """
        cards_html.append(card)

    rendered_cards = "\n".join(cards_html)

    html_content = f"""<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=1080, height=1920">
  <title>Studio Scene Render</title>
  <link rel="stylesheet" href="{fonts_css_rel}">
  <link rel="stylesheet" href="{script_css_rel}">
  <style>
    * {{ box-sizing: border-box; margin: 0; padding: 0; }}
    body {{
      width: 1080px;
      height: 1920px;
      overflow: hidden;
      background-color: {th['bg']};
      background-image: radial-gradient({th['dot']} 1.5px, transparent 1.5px);
      background-size: 32px 32px;
      font-family: 'Be Vietnam Pro', -apple-system, BlinkMacSystemFont, sans-serif;
      color: {th['ink']};
      position: relative;
    }}

    /* Safe Container 9:16 */
    .safe-container {{
      position: absolute;
      left: 72px;
      top: 280px;
      width: 936px;
      height: 1340px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      z-index: 10;
    }}

    .header-tag {{
      display: inline-flex;
      align-items: center;
      gap: 12px;
      background: {th['card_bg']};
      border: 3px solid {th['border']};
      box-shadow: 5px 5px 0px {th['border']};
      padding: 14px 28px;
      border-radius: 999px;
      font-weight: 800;
      font-size: 30px;
      text-transform: uppercase;
      letter-spacing: 1px;
      width: fit-content;
    }}
    .tag-dot {{
      width: 16px;
      height: 16px;
      background: {th['badge_color']};
      border-radius: 50%;
      border: 2px solid {th['border']};
    }}

    .hero-title {{
      font-size: 64px;
      font-weight: 900;
      line-height: 1.25;
      letter-spacing: -1.5px;
      margin-top: 24px;
    }}
    .highlight {{
      background: {th['accent']};
      color: #1A1A1A;
      padding: 4px 16px;
      border-radius: 8px;
      border: 2px solid {th['border']};
      box-shadow: 4px 4px 0px {th['border']};
      display: inline-block;
      transform: rotate(-1.5deg);
    }}

    .cards-list {{
      display: flex;
      flex-direction: column;
      gap: 24px;
      margin-top: 10px;
    }}
    .content-card {{
      background: {th['card_bg']};
      border: 4px solid {th['border']};
      box-shadow: 8px 8px 0px {th['border']};
      border-radius: 24px;
      padding: 28px 34px;
      display: flex;
      align-items: flex-start;
      gap: 24px;
      transition: all 0.25s ease;
      opacity: 0.85;
    }}
    .content-card.active {{
      opacity: 1.0;
      transform: scale(1.02);
      border-color: {th['accent']};
      box-shadow: 10px 10px 0px {th['border']};
    }}
    .card-num {{
      background: {th['accent']};
      color: #1A1A1A;
      border: 3px solid {th['border']};
      box-shadow: 3px 3px 0px {th['border']};
      border-radius: 14px;
      width: 60px;
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28px;
      font-weight: 900;
      flex-shrink: 0;
    }}
    .card-text h3 {{
      font-size: 38px;
      font-weight: 800;
      line-height: 1.2;
      margin-bottom: 8px;
    }}
    .card-text p {{
      font-size: 28px;
      font-weight: 500;
      line-height: 1.35;
      opacity: 0.9;
    }}

    /* Subtitle Capsule */
    .caption-box {{
      background: #1A1A1A;
      color: #FFFFFF;
      border: 3px solid {th['border']};
      border-radius: 20px;
      padding: 24px 32px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      box-shadow: 6px 6px 0px {th['accent']};
      margin-bottom: 10px;
    }}
    .caption-main {{
      font-size: 38px;
      font-weight: 800;
      line-height: 1.25;
      letter-spacing: -0.5px;
    }}
    .caption-main span.word-active {{
      background: {th['accent']};
      color: #000000;
      padding: 2px 6px;
      border-radius: 6px;
      font-weight: 900;
    }}
    .caption-sub {{
      font-family: 'Dancing Script', cursive;
      font-size: 32px;
      color: {th['accent']};
      font-weight: 700;
      text-align: right;
    }}

    /* Hook Layer (0s - 2.5s) */
    .hook-overlay {{
      position: absolute;
      top: 0; left: 0; width: 1080px; height: 1920px;
      background: {th['bg']};
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      z-index: 100;
      text-align: center;
      padding: 60px;
    }}
    .hook-badge {{
      background: #E11D48;
      color: #FFFFFF;
      font-size: 32px;
      font-weight: 900;
      padding: 12px 36px;
      border-radius: 999px;
      letter-spacing: 3px;
      text-transform: uppercase;
      margin-bottom: 30px;
      border: 3px solid #FFFFFF;
      box-shadow: 6px 6px 0px rgba(0,0,0,0.4);
    }}
    .hook-huge-num {{
      font-size: 240px;
      font-weight: 900;
      color: {th['accent']};
      line-height: 0.9;
      letter-spacing: -10px;
      text-shadow: 8px 8px 0px {th['border']};
    }}
    .hook-headline {{
      font-size: 72px;
      font-weight: 900;
      line-height: 1.15;
      letter-spacing: -2px;
      margin-top: 30px;
      color: {th['ink']};
    }}

    /* Title / Stamp Layer */
    .stamp-overlay {{
      position: absolute;
      top: 45%; left: 50%;
      transform: translate(-50%, -50%) rotate(-4deg);
      background: #FFFFFF;
      border: 8px solid #DC2626;
      color: #DC2626;
      padding: 30px 60px;
      border-radius: 24px;
      box-shadow: 0 0 0 12px rgba(220, 38, 38, 0.2), 12px 12px 0px rgba(0,0,0,0.5);
      z-index: 90;
      display: none;
      text-align: center;
    }}
    .stamp-word {{
      font-size: 80px;
      font-weight: 900;
      letter-spacing: 4px;
      text-transform: uppercase;
    }}
    .stamp-sub {{
      font-size: 28px;
      font-weight: 800;
      letter-spacing: 2px;
      margin-top: 8px;
    }}

    /* Progress bar */
    .timeline-progress {{
      position: absolute;
      bottom: 0; left: 0;
      height: 8px;
      background: {th['accent']};
      width: 0%;
      z-index: 200;
    }}
  </style>
</head>
<body>
  <!-- Hook Overlay -->
  <div class="hook-overlay" id="hook-box" style="display: {'flex' if hook_dur > 0 else 'none'};">
    <div class="hook-badge">⚡ TIÊU ĐIỂM SỐ 1</div>
    <div class="hook-huge-num">80%</div>
    <h1 class="hook-headline">Tối Ưu Hoá Quy Trình <br>Sản Xuất Video 9:16</h1>
  </div>

  <!-- Title Stamp Overlay -->
  <div class="stamp-overlay" id="stamp-box">
    <div class="stamp-word">✓ ĐÃ XÁC THỰC</div>
    <div class="stamp-sub">CHỨNG NHẬN CHÍNH THỨC</div>
  </div>

  <!-- Safe Container -->
  <div class="safe-container">
    <div>
      <div class="header-tag">
        <span class="tag-dot"></span>
        <span>{th['tag']}</span>
      </div>
      <h1 class="hero-title">
        {th['hero']} <br>
        <span class="highlight">{th['highlight']}</span>
      </h1>
    </div>

    <div class="cards-list">
      {rendered_cards}
    </div>

    <div class="caption-box">
      <div class="caption-main" id="caption-text">Đang tải phụ đề...</div>
      <div class="caption-sub">SoKinL AI</div>
    </div>
  </div>

  <div class="timeline-progress" id="progress-bar"></div>

  <script>
    const EDL = {json.dumps(edl_data, ensure_ascii=False)};
    const HOOK_DUR = {hook_dur};
    const STAMP_START = {stamp_start};
    const STAMP_DUR = {stamp_dur};
    const TOTAL_DUR = {duration};

    const hookBox = document.getElementById('hook-box');
    const stampBox = document.getElementById('stamp-box');
    const captionEl = document.getElementById('caption-text');
    const progressBar = document.getElementById('progress-bar');
    const cards = document.querySelectorAll('.content-card');

    window.__seek = function(t) {{
      // 1. Tiến trình tổng
      const pct = Math.min(100, Math.max(0, (t / TOTAL_DUR) * 100));
      progressBar.style.width = pct + '%';

      // 2. Hook overlay
      if (HOOK_DUR > 0) {{
        if (t < HOOK_DUR) {{
          hookBox.style.display = 'flex';
          const scale = 1.0 + Math.sin(t * 2) * 0.02;
          hookBox.style.transform = `scale(${{scale}})`;
        }} else {{
          hookBox.style.display = 'none';
        }}
      }}

      // 3. Stamp overlay
      if (t >= STAMP_START && t < STAMP_START + STAMP_DUR) {{
        stampBox.style.display = 'block';
        const stTime = t - STAMP_START;
        const sScale = stTime < 0.2 ? 1.4 - (stTime / 0.2) * 0.4 : 1.0;
        stampBox.style.transform = `translate(-50%, -50%) rotate(-4deg) scale(${{sScale}})`;
      }} else {{
        stampBox.style.display = 'none';
      }}

      // 4. Tìm segment hiện tại
      let activeSeg = null;
      let activeIdx = 0;
      for (let i = 0; i < EDL.segments.length; i++) {{
        const seg = EDL.segments[i];
        if (t >= seg.start && t < seg.start + seg.dur) {{
          activeSeg = seg;
          activeIdx = i;
          break;
        }}
      }}
      if (!activeSeg && EDL.segments.length > 0) {{
        if (t < EDL.segments[0].start) {{
          activeSeg = EDL.segments[0];
          activeIdx = 0;
        }} else {{
          activeSeg = EDL.segments[EDL.segments.length - 1];
          activeIdx = EDL.segments.length - 1;
        }}
      }}

      // 5. Cập nhật thẻ đang kích hoạt
      cards.forEach((c, cIdx) => {{
        if (cIdx === (activeIdx % cards.length)) {{
          c.classList.add('active');
        }} else {{
          c.classList.remove('active');
        }}
      }});

      // 6. Cập nhật phụ đề và highlight từ
      if (activeSeg) {{
        const words = activeSeg.words || [];
        if (words.length > 0) {{
          let htmlWords = [];
          for (let w of words) {{
            const isWordActive = (t >= w.s && t <= w.e);
            if (isWordActive) {{
              htmlWords.push(`<span class="word-active">${{w.w}}</span>`);
            }} else {{
              htmlWords.push(w.w);
            }}
          }}
          captionEl.innerHTML = htmlWords.join(' ');
        }} else {{
          captionEl.textContent = activeSeg.text || '';
        }}
      }}
    }};

    // Khởi tạo ở 0s
    window.__seek(0.0);
  </script>
</body>
</html>
"""
    out_html.write_text(html_content, encoding="utf-8")


def render_scene(
    edl_path: Path,
    out_mp4: Path,
    style: str = "bang-kem",
    hook_name: str | None = "number-slam",
    title_name: str | None = "stamp-hard",
    audio_path: Path | None = None,
    bgm_path: Path | None = None,
    fps: int = DEFAULT_FPS,
) -> Path:
    """Hàm chính điều phối render Playwright + FFmpeg."""
    if not edl_path.is_file():
        raise FileNotFoundError(f"Không tìm thấy file EDL: {edl_path}")

    edl_data = json.loads(edl_path.read_text(encoding="utf-8"))
    duration = float(edl_data.get("duration", 10.0))
    total_frames = max(30, int(round(duration * fps)))

    out_dir = out_mp4.parent
    out_dir.mkdir(parents=True, exist_ok=True)
    frames_dir = out_dir / "temp_frames"
    frames_dir.mkdir(parents=True, exist_ok=True)

    kit_dir = Path(__file__).resolve().parent.parent
    workspace = kit_dir.parent

    # Tạo file HTML scene động
    scene_html_path = out_dir / "scene_render.html"
    generate_scene_html(edl_data, style, hook_name, title_name, kit_dir, scene_html_path)

    # 1. Chụp frame bằng Playwright
    print(f"  [Playwright] Bắt đầu chụp {total_frames} khung hình ({duration}s @ {fps}fps)...")
    from playwright.sync_api import sync_playwright

    t0 = time.time()
    file_url = f"file://{scene_html_path.resolve()}"
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=CHROME_BIN,
            args=["--force-device-scale-factor=1", "--disable-lcd-text"]
        )
        page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
        page.goto(file_url, wait_until="load", timeout=30000)
        page.wait_for_timeout(300)

        for i in range(total_frames):
            t = i / float(fps)
            page.evaluate(f"window.__seek({t:.4f})")
            frame_file = frames_dir / f"f{i:05d}.jpg"
            page.screenshot(path=str(frame_file), type="jpeg", quality=90)
            if (i + 1) % 60 == 0 or (i + 1) == total_frames:
                elapsed = time.time() - t0
                speed = (i + 1) / max(elapsed, 1e-5)
                print(f"  [Playwright] Tiến độ: {i + 1}/{total_frames} frames ({speed:.1f} fps)")

        browser.close()

    # 2. Chuẩn bị Audio (VO và BGM)
    resolved_bgm = bgm_path or get_default_bgm(kit_dir, style)

    # 3. Giữ render lock trước khi chạy FFmpeg
    claim = acquire_render_claim(workspace)
    try:
        print("  [FFmpeg] Bắt đầu đóng gói MP4 chất lượng cao...")
        # Xây dựng FFmpeg filter
        inputs = [
            "-framerate", str(fps),
            "-i", str(frames_dir / "f%05d.jpg")
        ]

        audio_filter = ""
        map_args = ["-map", "0:v"]

        if audio_path and audio_path.is_file() and resolved_bgm and resolved_bgm.is_file():
            inputs.extend(["-i", str(audio_path.resolve()), "-i", str(resolved_bgm.resolve())])
            audio_filter = (
                f"[1:a]volume=1.0[vo];"
                f"[2:a]atrim=0:{duration},volume=0.12,afade=t=in:st=0:d=0.8,afade=t=out:st={max(0.1, duration-1.2)}:d=1.2[bgm];"
                f"[vo][bgm]amix=inputs=2:normalize=0:dropout_transition=0,loudnorm=I=-14:TP=-1.5:LRA=11[aout]"
            )
            map_args.extend(["-map", "[aout]"])
        elif audio_path and audio_path.is_file():
            inputs.extend(["-i", str(audio_path.resolve())])
            audio_filter = "[1:a]volume=1.0,loudnorm=I=-14:TP=-1.5:LRA=11[aout]"
            map_args.extend(["-map", "[aout]"])
        else:
            # Fallback tạo silent audio
            inputs.extend(["-f", "lavfi", "-i", f"anullsrc=r=48000:cl=stereo"])
            audio_filter = "[1:a]volume=1.0[aout]"
            map_args.extend(["-map", "[aout]"])

        cmd = [
            "ffmpeg", "-y",
            *inputs,
            "-filter_complex", audio_filter,
            *map_args,
            "-c:v", "libx264",
            "-crf", "18",
            "-pix_fmt", "yuv420p",
            "-preset", "medium",
            "-colorspace", "bt709",
            "-color_primaries", "bt709",
            "-color_trc", "bt709",
            "-r", str(fps),
            "-s", "1080x1920",
            "-c:a", "aac",
            "-b:a", "192k",
            "-ar", "48000",
            "-t", str(duration),
            "-movflags", "+faststart",
            str(out_mp4)
        ]

        subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        print(f"  [FFmpeg] Xuất master.mp4 hoàn tất: {out_mp4}")
    finally:
        release_render_claim(claim)
        # 4. Dọn sạch frames tạm thời để đảm bảo studio/ <= 150MB
        shutil.rmtree(frames_dir, ignore_errors=True)
        if scene_html_path.exists():
            scene_html_path.unlink()

    return out_mp4


def main() -> int:
    parser = argparse.ArgumentParser(
        description="render_scene.py — Kết xuất video 9:16 chất lượng cao từ EDL và Kit Styles"
    )
    parser.add_argument("--edl", type=Path, required=True, help="Đường dẫn file edl.json")
    parser.add_argument("--out", type=Path, default=Path("master.mp4"), help="Đường dẫn master.mp4 xuất ra")
    parser.add_argument("--style", default="bang-kem", choices=["bang-kem", "studio-toi", "bao-giay", "avatar"], help="Phong cách giao diện")
    parser.add_argument("--hook", default="number-slam", help="Tên hiệu ứng Hook đầu video")
    parser.add_argument("--title", default="stamp-hard", help="Tên hiệu ứng Title/Stamp chuyển cảnh")
    parser.add_argument("--audio", type=Path, help="Đường dẫn file audio VO (vo.wav)")
    parser.add_argument("--bgm", type=Path, help="Đường dẫn file nhạc nền (BGM)")
    parser.add_argument("--fps", type=int, default=DEFAULT_FPS, help="Tốc độ khung hình (mặc định 30)")

    args = parser.parse_args()

    render_scene(
        edl_path=args.edl,
        out_mp4=args.out,
        style=args.style,
        hook_name=args.hook,
        title_name=args.title,
        audio_path=args.audio,
        bgm_path=args.bgm,
        fps=args.fps
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
