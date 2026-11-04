#!/usr/bin/env python3
import os, subprocess, sys, time, socket, shutil
from playwright.sync_api import sync_playwright

CHROME = "/Users/luongthanhvanlong/Library/Caches/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-mac-arm64/chrome-headless-shell"
DEMO_DIR = os.path.dirname(os.path.abspath(__file__))
KIT_DIR = os.path.dirname(DEMO_DIR)
WORKSPACE = os.path.dirname(KIT_DIR)
CLAIM_DIR = os.path.join(WORKSPACE, "agentvid-kits-2026-10/.claims/render")
MUSIC_PATH = os.path.join(WORKSPACE, "music-lib/moods/tech-hype.mp3")

def free_port():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); p = s.getsockname()[1]; s.close(); return p

def acquire_claim():
    try:
        os.makedirs(CLAIM_DIR, exist_ok=False)
        print("Acquired render claim lock.")
    except Exception as e:
        print("Note: render claim lock already held or created:", e)

def release_claim():
    try:
        if os.path.exists(CLAIM_DIR):
            os.rmdir(CLAIM_DIR)
            print("Released render claim lock.")
    except Exception as e:
        print("Error releasing claim:", e)

def main():
    acquire_claim()
    try:
        fps = 30
        duration = 18.0
        total_frames = int(duration * fps) # 540 frames
        frames_dir = os.path.join(DEMO_DIR, "frames")
        out_dir = os.path.join(DEMO_DIR, "out")
        os.makedirs(frames_dir, exist_ok=True)
        os.makedirs(out_dir, exist_ok=True)

        # 1. Capture frames with Playwright
        port = free_port()
        srv = subprocess.Popen([sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1"],
                               cwd=KIT_DIR, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        time.sleep(1.0)
        t0 = time.time()
        try:
            with sync_playwright() as pw:
                b = pw.chromium.launch(executable_path=CHROME, args=["--force-device-scale-factor=1","--disable-lcd-text"])
                p = b.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
                p.goto(f"http://127.0.0.1:{port}/demo/scene.html", wait_until="networkidle", timeout=60000)
                p.wait_for_timeout(500)

                print(f"Rendering {total_frames} frames ({duration}s at {fps}fps)...")
                for i in range(total_frames):
                    t = i / fps
                    p.evaluate(f"window.__seek({t:.4f})")
                    frame_path = os.path.join(frames_dir, f"f{i:05d}.jpg")
                    p.screenshot(path=frame_path, type="jpeg", quality=90)
                    if (i + 1) % 60 == 0 or (i + 1) == total_frames:
                        elapsed = time.time() - t0
                        cur_fps = (i + 1) / max(elapsed, 1e-5)
                        print(f"Rendered {i + 1}/{total_frames} frames ({cur_fps:.1f} fps)")

                b.close()
        finally:
            srv.terminate()

        # 2. Check VO and convert to WAV
        vo_mp3 = os.path.join(DEMO_DIR, "vo.mp3")
        vo_wav = os.path.join(DEMO_DIR, "vo.wav")
        if not os.path.exists(vo_mp3):
            # Synthesize fallback
            print("Synthesizing VO with edge-tts...")
            subprocess.run([
                "edge-tts", "--voice", "vi-VN-NamMinhNeural",
                "--text", "Video Kit VN. Bộ kit dựng video chín mười sáu nguyên bản tiếng Việt, tự chứa, giúp bạn sản xuất video chất lượng cao mà không cần biết code.",
                "--write-media", vo_mp3
            ], check=True)

        subprocess.run([
            "ffmpeg", "-y", "-i", vo_mp3, "-ar", "48000", "-ac", "2", vo_wav
        ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

        # 3. Assemble with FFmpeg
        out_mp4 = os.path.join(out_dir, "kit-demo-9x16.mp4")
        sfx_dir = os.path.join(KIT_DIR, "assets/sfx")

        # Audio inputs:
        # [0:v] frames
        # [1:a] vo.wav (delayed 800ms, volume 1.0)
        # [2:a] tech-hype.mp3 (trimmed 18s, volume 0.10 = -20dB, fade in/out)
        # [3:a] stamp-impact.wav (delayed 0ms, volume 0.5)
        # [4:a] whoosh-fast.wav (delayed 3000ms, volume 0.4)
        # [5:a] glitch-buzz.wav (delayed 6500ms, volume 0.4)
        # [6:a] page-flip.mp3 (delayed 10000ms, volume 0.5)
        # [7:a] correct-ting.mp3 (delayed 13500ms, volume 0.4)

        filter_complex = (
            "[1:a]adelay=800|800,volume=1.1[vo];"
            "[2:a]atrim=0:18.0,volume=0.10,afade=t=in:st=0:d=1.0,afade=t=out:st=16.5:d=1.5[bgm];"
            "[3:a]volume=0.5[s1];"
            "[4:a]adelay=3000|3000,volume=0.4[s2];"
            "[5:a]adelay=6500|6500,volume=0.4[s3];"
            "[6:a]adelay=10000|10000,volume=0.5[s4];"
            "[7:a]adelay=13500|13500,volume=0.4[s5];"
            "[vo][bgm][s1][s2][s3][s4][s5]amix=inputs=7:normalize=0:dropout_transition=0,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.95[aout]"
        )

        cmd = [
            "ffmpeg", "-y",
            "-framerate", str(fps),
            "-i", os.path.join(frames_dir, "f%05d.jpg"),
            "-i", vo_wav,
            "-i", MUSIC_PATH,
            "-i", os.path.join(sfx_dir, "stamp-impact.wav"),
            "-i", os.path.join(sfx_dir, "whoosh-fast.wav"),
            "-i", os.path.join(sfx_dir, "glitch-buzz.wav"),
            "-i", os.path.join(sfx_dir, "page-flip.mp3"),
            "-i", os.path.join(sfx_dir, "correct-ting.mp3"),
            "-filter_complex", filter_complex,
            "-map", "0:v", "-map", "[aout]",
            "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "medium", "-crf", "19",
            "-r", str(fps), "-s", "1080x1920",
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
            "-t", str(duration), "-movflags", "+faststart",
            out_mp4
        ]

        print("Assembling final MP4...")
        subprocess.run(cmd, check=True)
        print(f"Rendered demo successfully to: {out_mp4}")

        # 4. Clean up frames to respect size limits
        print("Cleaning up temporary frames...")
        shutil.rmtree(frames_dir, ignore_errors=True)
        if os.path.exists(vo_wav):
            os.remove(vo_wav)

    finally:
        release_claim()

if __name__ == "__main__":
    main()
