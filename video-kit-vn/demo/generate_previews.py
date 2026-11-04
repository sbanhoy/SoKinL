import os, subprocess, sys, time, socket
from playwright.sync_api import sync_playwright

CHROME = "/Users/luongthanhvanlong/Library/Caches/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-mac-arm64/chrome-headless-shell"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) # video-kit-vn

def free_port():
    s = socket.socket()
    s.bind(("127.0.0.1", 0))
    p = s.getsockname()[1]
    s.close()
    return p

def main():
    port = free_port()
    srv = subprocess.Popen([sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1"],
                           cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1.0)
    try:
        with sync_playwright() as pw:
            b = pw.chromium.launch(executable_path=CHROME, args=["--force-device-scale-factor=1", "--disable-lcd-text"])
            page = b.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)

            # 1. Styles (4)
            styles = ["bang-kem", "studio-toi", "bao-giay", "avatar"]
            os.makedirs(os.path.join(ROOT, "styles/preview"), exist_ok=True)
            for s in styles:
                url = f"http://127.0.0.1:{port}/styles/{s}.html"
                page.goto(url, wait_until="networkidle", timeout=30000)
                page.wait_for_timeout(800)
                try:
                    page.evaluate("if (window.__seek) window.__seek(1.5);")
                except:
                    pass
                page.wait_for_timeout(200)
                out_path = os.path.join(ROOT, "styles/preview", f"{s}.jpg")
                page.screenshot(path=out_path, type="jpeg", quality=92)
                print(f"Captured style preview: {out_path}")

            # 2. Hooks (8)
            hooks = [
                "fan-out", "giant-word", "done-wall", "profile-scroll",
                "wall-to-one", "sticker-stack", "number-slam", "question-hold"
            ]
            os.makedirs(os.path.join(ROOT, "hooks/preview"), exist_ok=True)
            for h in hooks:
                url = f"http://127.0.0.1:{port}/hooks/{h}.html"
                page.goto(url, wait_until="networkidle", timeout=30000)
                page.wait_for_timeout(800)
                try:
                    page.evaluate("if (window.__seek) window.__seek(1.5);")
                except:
                    pass
                page.wait_for_timeout(200)
                out_path = os.path.join(ROOT, "hooks/preview", f"{h}.jpg")
                page.screenshot(path=out_path, type="jpeg", quality=92)
                print(f"Captured hook preview: {out_path}")

            # 3. Titles (17)
            titles = [
                "pop-bounce", "pop-flash", "pop-bubble", "wipe-slide",
                "wipe-diagonal", "wipe-curtain", "typewriter-classic",
                "typewriter-cursor", "stamp-hard", "stamp-double",
                "glitch-cyber", "glitch-static", "split-horizontal",
                "split-vertical", "underline-draw", "underline-glow",
                "counter-number"
            ]
            os.makedirs(os.path.join(ROOT, "titles/preview"), exist_ok=True)
            for t in titles:
                url = f"http://127.0.0.1:{port}/titles/{t}.html"
                page.goto(url, wait_until="networkidle", timeout=30000)
                page.wait_for_timeout(800)
                try:
                    page.evaluate("if (window.__seek) window.__seek(1.5);")
                except:
                    pass
                page.wait_for_timeout(200)
                out_path = os.path.join(ROOT, "titles/preview", f"{t}.jpg")
                page.screenshot(path=out_path, type="jpeg", quality=92)
                print(f"Captured title preview: {out_path}")

            b.close()
    finally:
        srv.terminate()

    # Mirror to preview/
    os.makedirs(os.path.join(ROOT, "preview"), exist_ok=True)
    import shutil
    for d in ["styles/preview", "hooks/preview", "titles/preview"]:
        src_d = os.path.join(ROOT, d)
        for f in os.listdir(src_d):
            if f.endswith(".jpg"):
                shutil.copy(os.path.join(src_d, f), os.path.join(ROOT, "preview", f))
    print("All previews captured and mirrored.")

if __name__ == "__main__":
    main()
