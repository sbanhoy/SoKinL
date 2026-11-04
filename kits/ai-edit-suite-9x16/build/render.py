import argparse, os, subprocess, sys, time, socket
from playwright.sync_api import sync_playwright

CHROME = "/Users/luongthanhvanlong/Library/Caches/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-mac-arm64/chrome-headless-shell"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def free_port():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); p = s.getsockname()[1]; s.close(); return p

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--mode", default="stills", choices=["stills","frames"])
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--times", default="")
    ap.add_argument("--start", type=float, default=0)
    ap.add_argument("--end", type=float, default=0)
    ap.add_argument("--outdir", default="out/frames")
    a = ap.parse_args()

    port = free_port()
    srv = subprocess.Popen([sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1"],
                           cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1.0)
    try:
        with sync_playwright() as pw:
            b = pw.chromium.launch(executable_path=CHROME, args=["--force-device-scale-factor=1","--disable-lcd-text"])
            p = b.new_page(viewport={"width":1080,"height":1920}, device_scale_factor=1)
            p.goto(f"http://127.0.0.1:{port}/build/scene.html", wait_until="networkidle", timeout=60000)
            p.wait_for_timeout(700)
            total = p.evaluate("window.__total")
            if a.mode == "stills":
                os.makedirs(os.path.join(ROOT,"out/stills"), exist_ok=True)
                ts = [float(x) for x in a.times.split(",") if x] or [1.4,4.2,6.4,8.9,12.4,17.0,22.5,29.4,34.0]
                for t in ts:
                    p.evaluate(f"window.__seek({t})")
                    p.wait_for_timeout(40)
                    p.screenshot(path=os.path.join(ROOT,"out/stills",f"t{t:05.1f}.png"))
                print("stills:", len(ts))
            else:
                end = a.end or total
                od = os.path.join(ROOT, a.outdir); os.makedirs(od, exist_ok=True)
                n = int(round((end-a.start)*a.fps))
                t0 = time.time()
                for i in range(n):
                    t = a.start + i/a.fps
                    p.evaluate(f"window.__seek({t:.4f})")
                    p.screenshot(path=os.path.join(od, f"f{i:05d}.jpg"), type="jpeg", quality=94)
                    if i % 90 == 0:
                        el = time.time()-t0
                        print(f"{i}/{n} {el:.0f}s {i/max(el,1e-6):.1f} fps", flush=True)
                print("frames:", n, "in", round(time.time()-t0,1), "s")
            b.close()
    finally:
        srv.terminate()
main()
