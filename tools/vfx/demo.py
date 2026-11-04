#!/usr/bin/env python3
"""Render 6 khung demo tĩnh + ảnh A/B với frame mẫu."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageEnhance
from playwright.sync_api import sync_playwright
import numpy as np
from grade import grade as leica

ROOT = Path(__file__).resolve().parents[2]
DEMO = ROOT / "tmp/demo"
REF = ROOT / "tmp/ref/heros"
OUT = ROOT / "out/vfx-demo"
BASE = DEMO / "base.jpg"
CUT = DEMO / "cut.png"
HTML = ROOT / "tools/vfx/demo.html"
W, H = 1080, 1920
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"


def shot(page, query, out, transparent):
    page.goto(f"file://{HTML}?{query}")
    page.wait_for_timeout(250)
    page.screenshot(path=str(out), omit_background=transparent)


def render_graphics():
    DEMO.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME)
        page = b.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
        shot(page, "e=2&bg=_base.jpg", DEMO / "g2.png", False)
        shot(page, "e=4&bg=_base.jpg", DEMO / "g4.png", False)
        for k in (1, 3, 5):
            q = {"1": "lx=16&ly=352&rx=756&ry=392", "3": "", "5": "ty=470"}[str(k)]
            shot(page, f"e={k}&part=back" + (f"&{q}" if q else ""), DEMO / f"b{k}.png", True)
            q2 = {"1": "lx=16&ly=352&rx=756&ry=392", "3": "", "5": "ty=470"}[str(k)]
            shot(page, f"e={k}&part=front" + (f"&{q2}" if q2 else ""), DEMO / f"f{k}.png", True)
        b.close()


def stage():
    """Khung gốc 100%, không thu nhỏ, không làm mờ nền."""
    return Image.open(BASE).convert("RGBA")


def outline_outside(mask_np, width=20, color=(255, 255, 255, 255)):
    """Viền ngoài thân, đã lọc sợi mảnh (dây tai nghe) để viền không bị gãy khúc."""
    a = Image.fromarray((mask_np * 255).astype(np.uint8))
    a = a.filter(ImageFilter.MinFilter(31)).filter(ImageFilter.MaxFilter(31))  # opening mạnh: bỏ dây/ăn-ten mảnh
    solid = np.asarray(a) > 127
    grown = a.filter(ImageFilter.MaxFilter(2 * width + 1))
    ring = np.asarray(grown) > 127
    ring &= ~solid
    out = np.zeros((H, W, 4), np.uint8)
    out[ring] = color
    return Image.fromarray(out, "RGBA")


def compose():
    base = Image.open(BASE).convert("RGBA")
    st = stage()

    a_raw = Image.open(CUT).getchannel("A")
    m_img = a_raw.point(lambda v: 255 if v > 40 else 0)
    m_img = m_img.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9))
    m = np.asarray(m_img) > 127
    m3 = m[..., None]

    def put_person(under, over=None):
        """Trả lại ĐÚNG pixel gốc của người: không scale, không feather, không halo."""
        a = np.asarray(under.convert("RGB"))
        if over is not None:
            a = np.asarray(over.convert("RGB"))
        out = np.where(m3, np.asarray(base.convert("RGB")), a)
        return Image.fromarray(out.astype(np.uint8))

    # chừa 3px quanh thân để mép roto không bị gắt
    near = np.asarray(m_img.filter(ImageFilter.MaxFilter(7))) > 127

    for k in (1, 5):
        under = Image.alpha_composite(st, Image.open(DEMO / f"b{k}.png").convert("RGBA"))
        if k == 1:
            ua = np.asarray(under.convert("RGB")).astype(np.float32)
            ba = np.asarray(Image.open(DEMO / "b1.png").convert("RGBA"))
            al = Image.fromarray(ba[..., 3]).filter(ImageFilter.GaussianBlur(52))
            sh = np.asarray(al).astype(np.float32) / 255.0
            shift = np.zeros_like(sh); shift[26:, :] = sh[:-26, :]
            ua *= (1 - 0.58 * shift[..., None])
            under = Image.fromarray(np.clip(ua, 0, 255).astype(np.uint8))
        if k == 5:
            ua = np.asarray(under.convert("RGB")).copy()
            ua[near] = np.asarray(base.convert("RGB"))[near]
            under = Image.fromarray(ua)
        frame = put_person(under)
        frame = Image.alpha_composite(frame.convert("RGBA"), Image.open(DEMO / f"f{k}.png").convert("RGBA"))
        frame.convert("RGB").save(OUT / f"e{k}.png")

    for k in (2, 4):
        Image.open(DEMO / f"g{k}.png").convert("RGB").save(OUT / f"e{k}.png")

    cut = Image.open(CUT).convert("RGBA")
    frame = Image.alpha_composite(st, Image.open(DEMO / "b3.png").convert("RGBA"))
    frame = put_person(frame)
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    layer.alpha_composite(outline_outside(m, 20), (0, 0))
    frame = Image.alpha_composite(frame.convert("RGBA"), layer)
    frame = Image.alpha_composite(frame, Image.open(DEMO / "f3.png").convert("RGBA"))
    frame.convert("RGB").save(OUT / "e3.png")

    arr = np.asarray(base.convert("RGB"), dtype=np.float32) / 255.0
    g = (leica(arr) * 255).round().astype(np.uint8)
    graded = Image.fromarray(g)
    f6 = base.convert("RGB").copy()
    f6.paste(graded.crop((0, 0, W // 2, H)), (0, 0))
    d = ImageDraw.Draw(f6)
    d.line([(W // 2, 210), (W // 2, H)], fill=(235, 235, 235), width=2)
    font = ImageFont.truetype("/System/Library/Fonts/SFNS.ttf", 40)
    d.text((110, 196), "SAU", font=font, fill=(255, 255, 255), stroke_width=2, stroke_fill=(0, 0, 0))
    d.text((W // 2 + 110, 196), "TRƯỚC", font=font, fill=(255, 255, 255), stroke_width=2, stroke_fill=(0, 0, 0))
    f_cap = ImageFont.truetype("/System/Library/Fonts/SFNS.ttf", 44)
    f_it = ImageFont.truetype("/System/Library/Fonts/Supplemental/Times New Roman Italic.ttf", 40)
    d.text((W // 2, 1400), "chỉnh màu phim", font=f_cap, fill=(255, 255, 255), anchor="mm",
           stroke_width=2, stroke_fill=(0, 0, 0))
    d.text((W // 2, 1462), "chỉ với một câu lệnh", font=f_it, fill=(255, 255, 255), anchor="mm",
           stroke_width=2, stroke_fill=(0, 0, 0))
    f6.save(OUT / "e6.png")


def ab_sheet():
    names = {"1": "over-the-shoulder", "2": "glass-graph", "3": "freeze-frame",
             "4": "tier-list", "5": "text-behind", "6": "color-grade"}
    tw, th = 480, 853
    pad, head = 24, 56
    for part, keys in (("a", ["1", "2", "3"]), ("b", ["4", "5", "6"])):
        sheet = Image.new("RGB", (tw * 2 + pad * 3, (th + head + pad) * len(keys) + pad), (12, 12, 14))
        d = ImageDraw.Draw(sheet)
        f = ImageFont.truetype("/System/Library/Fonts/SFNS.ttf", 30)
        for i, k in enumerate(keys):
            y = pad + i * (th + head + pad)
            ref = Image.open(REF / f"e{k}.jpg").convert("RGB").resize((tw, th))
            mine = Image.open(OUT / f"e{k}.png").convert("RGB").resize((tw, th))
            d.text((pad, y), f"MẪU · /{names[k]}", font=f, fill=(255, 255, 255))
            d.text((tw + pad * 2, y), "RENDER", font=f, fill=(226, 112, 58))
            sheet.paste(ref, (pad, y + head))
            sheet.paste(mine, (tw + pad * 2, y + head))
        sheet.save(OUT / f"ab-{part}.png")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    render_graphics()
    compose()
    ab_sheet()
    print("done")


def extend_plate(img, pad=260, feather=140):
    """Mở rộng khung bằng mirror + blend (thay cho outpainting AI khi không có endpoint)."""
    w, h = img.size
    left = img.crop((0, 0, pad + feather, h)).transpose(Image.FLIP_LEFT_RIGHT).crop((0, 0, pad + feather, h))
    right = img.crop((w - pad - feather, 0, w, h)).transpose(Image.FLIP_LEFT_RIGHT)
    canvas = Image.new("RGB", (w + 2 * pad, h))
    canvas.paste(left.crop((left.width - pad, 0, left.width, h)), (0, 0))
    canvas.paste(img, (pad, 0))
    canvas.paste(right.crop((0, 0, pad, h)), (pad + w, 0))
    # blend mép bằng gradient tuyến tính
    arr = np.asarray(canvas).astype(np.float32)
    for x0, direction in ((pad, 1), (pad + w, -1)):
        for i in range(feather):
            x = x0 + direction * i
            if not (0 <= x < arr.shape[1]):
                continue
            a = i / feather
            src = arr[:, x0 + direction * (feather - 1)].copy()
            arr[:, x] = arr[:, x] * a + src * (1 - a)
    return Image.fromarray(arr.astype(np.uint8))


def extend_variant():
    base = Image.open(BASE).convert("RGB")
    plate = extend_plate(base, 260, 140)
    s = W / plate.width
    plate = plate.resize((W, int(plate.height * s)), Image.LANCZOS)
    plate = plate.crop((0, 0, W, H))
    plate.save(OUT / "e1-extend-plate.png")
    print("plate", plate.size)


def e1_extend():
    """Bản over-the-shoulder dựng trên khung đã mở rộng: người nhỏ lại tự nhiên, thẻ có chỗ."""
    base = Image.open(BASE).convert("RGB")
    plate = extend_plate(base, 260, 140)
    s = W / plate.width
    plate = plate.resize((W, int(plate.height * s)), Image.LANCZOS).crop((0, 0, W, H))
    m_img = Image.open(CUT).getchannel("A")
    m_img = m_img.point(lambda v: 255 if v > 40 else 0)
    m_img = m_img.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9))
    m_scaled = m_img.resize((int(m_img.width * s), int(m_img.height * s)), Image.LANCZOS)
    m_scaled = m_scaled.crop((0, 0, W, H))
    m = np.asarray(m_scaled) > 127

    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME)
        page = b.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
        shot(page, "e=1&part=back&lx=-40&ly=430&rx=790&ry=470", DEMO / "bx1.png", True)
        shot(page, "e=1&part=front&lx=-40&ly=430&rx=790&ry=470", DEMO / "fx1.png", True)
        b.close()

    under = Image.alpha_composite(plate.convert("RGBA"), Image.open(DEMO / "bx1.png").convert("RGBA"))
    a = np.asarray(under.convert("RGB"))
    out = np.where(m[..., None], np.asarray(plate), a)
    frame = Image.fromarray(out.astype(np.uint8)).convert("RGBA")
    frame = Image.alpha_composite(frame, Image.open(DEMO / "fx1.png").convert("RGBA"))
    frame.convert("RGB").save(OUT / "e1-extend.png")
    print("e1 extend ok")
