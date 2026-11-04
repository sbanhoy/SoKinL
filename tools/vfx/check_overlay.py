#!/usr/bin/env python3
"""Gate cho overlay video: đo tương phản chữ trên FRAME ĐÃ GHÉP, không đo trên DOM.

Impeccable đo DOM nên thấy nền trắng giả. Video overlay nằm trên footage, phải đo trên pixel thật.
Dùng: python check_overlay.py tools/vfx/demo.html out/vfx-anim/e5.mp4 --e 5 --t 2.5
"""
import argparse, hashlib, json, subprocess, sys
from io import BytesIO
from pathlib import Path
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

W, H = 1080, 1920
TARGETS = [".cap b", ".cap i", ".big", ".metric .val", ".metric .lbl", ".glass .n", ".chip", ".sq"]
FLAT = 0.08   # biên độ sáng tối dưới mức này = vùng trống, không có gì để chấm


def lin(c):
    return np.where(c <= 0.03928, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def contrast(patch):
    """Tương phản giữa phần sáng nhất và tối nhất của vùng chữ.

    Dùng 97/3 thay vì 97/25: ô tier-list là một khối màu lớn với chữ nhỏ ở giữa,
    nên chữ chỉ chiếm <25% số pixel — lấy bách phân vị 25 sẽ rơi vào chính nền màu
    và cho ra 1:1 sai.
    """
    l = 0.2126 * lin(patch[..., 0]) + 0.7152 * lin(patch[..., 1]) + 0.0722 * lin(patch[..., 2])
    hi, lo = float(np.percentile(l, 97)), float(np.percentile(l, 3))
    return (hi + 0.05) / (lo + 0.05)


def grab(mp4, t):
    o = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t}", "-i", str(mp4), "-frames:v", "1",
                        "-f", "image2pipe", "-vcodec", "png", "-"], capture_output=True).stdout
    return np.asarray(Image.open(BytesIO(o)).convert("RGB"), dtype=np.float32) / 255


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("html"); ap.add_argument("mp4")
    ap.add_argument("--e", default="5"); ap.add_argument("--t", type=float, default=2.5)
    ap.add_argument("--min", type=float, default=3.0)
    ap.add_argument("--masks", default=None, help="thư mục mask để bỏ phần người che")
    ap.add_argument("--dump", default=None, help="thư mục ghi PNG vùng đang chấm để soi bằng mắt")
    a = ap.parse_args()
    dump = Path(a.dump) if a.dump else None
    if dump:
        dump.mkdir(parents=True, exist_ok=True)

    # Clip render từ bản html khác thì mọi toạ độ đều vô nghĩa — chặn trước khi chấm.
    meta_p = Path(a.mp4).with_suffix(".meta.json")
    if meta_p.is_file():
        try:
            m = json.loads(meta_p.read_text(encoding="utf-8"))
            cur = hashlib.sha1(Path(a.html).read_bytes()).hexdigest()
            if m.get("html_sha1") and m["html_sha1"] != cur:
                print(f"CLIP CŨ  {Path(a.mp4).name} render từ html khác ({m.get('rendered_at')})")
                print("KẾT LUẬN: FAIL — render lại clip trước khi chấm")
                return 1
        except (json.JSONDecodeError, OSError):
            pass
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")
        pg = b.new_page(viewport={"width": W, "height": H})
        pg.goto(f"file://{Path(a.html).resolve()}?e={a.e}&ty=430&lx=16&ly=352&rx=756&ry=392")
        pg.evaluate("([t]) => window.setT(t)", [a.t * 1000])
        boxes = pg.evaluate("""(sels) => sels.flatMap(s => [...document.querySelectorAll(s)].map(el => {
            const r = el.getBoundingClientRect();
            return {sel: s, x: r.x, y: r.y, w: r.width, h: r.height, txt: (el.textContent||"").slice(0,12)};
        }))""", TARGETS)
        b.close()
    frame = grab(a.mp4, a.t)
    mask = None
    if a.masks:
        idx = max(0, min(len(sorted(Path(a.masks).glob("*.png"))) - 1, int(round(a.t * 30))))
        mf = sorted(Path(a.masks).glob("*.png"))[idx]
        mask = np.asarray(Image.open(mf)) > 128
    rows, drift, ok = [], [], True
    for bx in boxes:
        if bx["w"] < 8 or bx["h"] < 8:
            continue
        x0, y0 = max(0, int(bx["x"])), max(0, int(bx["y"]))
        x1, y1 = min(W, int(bx["x"] + bx["w"])), min(H, int(bx["y"] + bx["h"]))
        patch = frame[y0:y1, x0:x1]
        if mask is not None:
            mm = mask[y0:y1, x0:x1]
            if mm.mean() > 0.15:
                continue          # chữ bị người che, không chấm được
            if mm.any():
                patch = patch[~mm]
                if patch.size < 30:
                    continue
        rng = float(patch.max() - patch.min())
        if rng < FLAT:
            drift.append(bx["sel"])
            print(f"LỆCH KHUNG  {bx['sel']} [{bx.get('txt','')}] — vùng phẳng (biên độ {rng:.2f}), phần tử không nằm ở toạ độ này; clip có thể cũ hơn html")
            continue          # không chấm điểm vô nghĩa
        if dump:
            Image.fromarray((patch * 255).astype(np.uint8)).save(
                dump / (bx["sel"].replace(".", "_").replace(" ", "") + ".png"))
        c = contrast(patch)
        good = c >= a.min
        ok = ok and good
        rows.append((bx["sel"] + " [" + bx.get("txt","") + "]", round(c, 2), good))
    for sel, c, good in rows:
        print(f"{'PASS' if good else 'FAIL'}  {c:5.2f}:1  {sel}")
    if drift:
        ok = False
        print(f"KẾT LUẬN: FAIL — {len(drift)} phần tử lệch khung: {', '.join(drift)}")
    elif not rows:
        print("KẾT LUẬN: KHÔNG ĐO ĐƯỢC — mọi phần tử bị mask che hoặc vùng trống; đổi --t hoặc bỏ --masks")
        return 2
    else:
        print("KẾT LUẬN:", "PASS" if ok else "FAIL")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
