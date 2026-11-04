#!/usr/bin/env python3
"""Render 6 clip động 5s từ chuỗi frame + timeline trong demo.html."""
import argparse, hashlib, json, subprocess, sys
from datetime import datetime
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools/vfx"))
from grade import grade as leica

FR = ROOT / "tmp/anim/frames"
MK = ROOT / "tmp/anim/masks"
OUT = ROOT / "out/vfx-anim"
HTML = ROOT / "tools/vfx/demo.html"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
W, H, FPS, DUR = 1080, 1920, 30, 5.0
NF = int(FPS * DUR)

CFG = {
    1: dict(layers=("back", "front"), mask=True, q="lx=16&ly=352&rx=756&ry=392"),
    2: dict(layers=("all",), mask=False, q=""),
    3: dict(layers=("front",), mask=True, q="", freeze=1.5),
    4: dict(layers=("all",), mask=False, q=""),
    5: dict(layers=("back", "front"), mask=True, q="ty=470"),
    6: dict(layers=("front",), mask=False, q=""),
}


def frames():
    return sorted(FR.glob("f*.jpg"))


MASKS = []


def mask_arr(i):
    global MASKS
    if not MASKS:
        MASKS = sorted(MK.glob("*.png"))
    return np.asarray(Image.open(MASKS[i])) > 127


def ring_levels(mask, maxw=26):
    m = Image.fromarray((mask * 255).astype(np.uint8))
    m = m.filter(ImageFilter.MinFilter(31)).filter(ImageFilter.MaxFilter(31))
    solid = np.asarray(m) > 127
    levels, cur = [], m
    for _ in range(maxw):
        cur = cur.filter(ImageFilter.MaxFilter(3))
        levels.append((np.asarray(cur) > 127) & ~solid)
    return levels


def render(effect, out_path):
    cfg = CFG[effect]
    frs = frames()
    if len(frs) < NF:
        raise SystemExit("thiếu frame")
    OUT.mkdir(parents=True, exist_ok=True)
    freeze_i = int(cfg.get("freeze", 0) * FPS)
    ring = None
    if effect == 3:
        ring = ring_levels(mask_arr(freeze_i))

    cmd = ["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
           "-c:v", "libx264", "-preset", "medium", "-crf", "18",
           "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(out_path)]
    ff = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.PIPE)

    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME)
        page = b.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
        page.goto(f"file://{HTML}?e={effect}&{cfg['q']}")
        if "all" not in cfg["layers"]:
            # Chụp từng lớp với nền trong suốt: backdrop-filter sẽ lấy nền trang (trong suốt)
            # nên Chrome tô trắng cả thẻ. Tắt blur khi tách lớp; nền thẻ vẫn là rgba đúng.
            page.add_style_tag(content="*{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}")
        for i in range(NF):
            src = min(i, freeze_i) if effect == 3 else i
            fpath = frs[src]
            ms = int(i * 1000 / FPS)
            # Nền là background-image của body: nếu bật khi chụp từng lớp thì ảnh nền
            # vẫn nằm trong screenshot (omit_background chỉ bỏ màu nền), làm lớp trước
            # đè kín cả khung. Chỉ lớp "all" mới cần nền.
            if "all" in cfg["layers"]:
                page.evaluate("([u]) => window.setBg(u)", [fpath.as_uri()])
            page.evaluate("([t]) => window.setT(t)", [ms])
            imgs = {}
            for layer in cfg["layers"]:
                page.evaluate("([l]) => window.setPart(l)", [layer])
                page.wait_for_timeout(12)
                shot = page.screenshot(omit_background=(layer != "all"))
                im = Image.open(__import__("io").BytesIO(shot)).convert("RGBA")
                imgs[layer] = im
            page.evaluate("() => window.setPart('all')")

            base = Image.open(fpath).convert("RGB")
            arr = np.asarray(base).copy()
            if "all" in imgs:
                arr = np.asarray(imgs["all"].convert("RGB")).copy()

            if "back" in imgs:
                bg = Image.alpha_composite(base.convert("RGBA"), imgs["back"])
                arr = np.asarray(bg.convert("RGB")).copy()
            if cfg["mask"]:
                m = mask_arr(src)
                arr = np.where(m[..., None], np.asarray(base), arr)
            if effect == 3 and ring is not None:
                # Mốc đóng băng tính bằng ms; trước đây công thức nhân 1000 hai lần
                # nên hiệu số luôn âm và viền trắng không bao giờ được vẽ.
                elapsed = ms - freeze_i * 1000 / FPS
                if elapsed > 0:
                    w = int(np.clip(elapsed / 420 * 26, 0, 26))
                    band = ring[w - 1] if w > 0 else None
                    if band is not None:
                        arr = np.where(band[..., None], np.array([255, 255, 255], np.uint8), arr)
            if effect == 6:
                prog = float(np.clip(ms / 1500, 0, 1))
                cut = int(W * min(prog, 0.5))
                if cut > 0:
                    g = (leica(arr[:, :cut].astype(np.float32) / 255.0) * 255).round().astype(np.uint8)
                    arr[:, :cut] = g
                if cut > 0:
                    arr[:, max(0, cut - 1):cut + 2] = 235
            if "front" in imgs:
                fr = Image.alpha_composite(Image.fromarray(arr).convert("RGBA"), imgs["front"])
                arr = np.asarray(fr.convert("RGB"))
            ff.stdin.write(arr.astype(np.uint8).tobytes())
            if i % 30 == 0:
                print(f"  e{effect} {i}/{NF}", flush=True)
        b.close()
    ff.stdin.close()
    err = ff.stderr.read().decode()
    rc = ff.wait()
    if rc != 0:
        print("ffmpeg lỗi:", err[-400:], file=sys.stderr)
        return False
    print("done", out_path)
    # Dấu vân html đi kèm clip: gate dùng để biết clip có cũ hơn giao diện hay không.
    Path(out_path).with_suffix(".meta.json").write_text(json.dumps({
        "html_sha1": hashlib.sha1(HTML.read_bytes()).hexdigest(),
        "effect": effect, "frames": NF, "fps": FPS,
        "rendered_at": datetime.now().isoformat(timespec="seconds"),
    }, ensure_ascii=False, indent=1), encoding="utf-8")
    return True


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--effect", type=int, required=True)
    ap.add_argument("--out", default=None)
    a = ap.parse_args()
    out = Path(a.out) if a.out else OUT / f"e{a.effect}.mp4"
    render(a.effect, out)
