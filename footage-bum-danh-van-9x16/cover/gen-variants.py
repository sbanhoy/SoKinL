#!/usr/bin/env python3
"""Sinh 5 phương án bìa (background + font) cho cùng một brief: title slide + avatar + tên.

Chạy: python3 cover/gen-variants.py
Ra: cover/variants/v{1..5}.png  +  out/cover-5-mau.jpg (contact sheet)  +  out/cover-picker.html
"""
import os, re, subprocess, urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
OUT = ROOT / "out"
VAR = HERE / "variants"
VAR.mkdir(exist_ok=True)
FONTS = HERE / "fonts2"
FONTS.mkdir(exist_ok=True)
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120 Safari/537.36")

# ---------------------------------------------------------------- fonts
def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    return urllib.request.urlopen(req, timeout=30).read()

def font_css() -> Path:
    css_path = FONTS / "fonts2.css"
    if css_path.exists():
        return css_path
    spec = ("https://fonts.googleapis.com/css2?family=Anton"
            "&family=Playfair+Display:wght@700;900&family=Nunito:wght@800&display=swap")
    css = fetch(spec).decode()
    for i, url in enumerate(sorted(set(re.findall(r"https://fonts\.gstatic\.com/[^)\s]+", css)))):
        name = f"f{i}.woff2"
        (FONTS / name).write_bytes(fetch(url))
        css = css.replace(url, name)
    css_path.write_text(css)
    return css_path

font_css()

# ---------------------------------------------------------------- variants
V = {}

V[1] = dict(
    name="Bảng phấn", axis="chất liệu lớp học: bảng xanh, phấn trắng",
    bg="#1B2A22", title_color="#F2EDE0", title_font="'Anton', sans-serif",
    title_size=196, title_weight=400, title_track=".01em", title_top=316, title_lh=".95",
    name_color="rgba(242,237,224,.82)", name_font="'Be Vietnam Pro', sans-serif",
    name_size=54, name_weight=600, name_track=".10em", name_upper=True,
    avatar=460, ring="#F2EDE0", ring_w=5, gap=136, name_gap=54,
    extra=".rule{width:220px;height:2px;background:rgba(242,237,224,.45);margin:34px auto 0}",
    extra_html='<div class="rule"></div>')

V[2] = dict(
    name="Vở ô ly", axis="chất liệu giấy: vở ô ly, kẻ lề đỏ, chữ in",
    bg="#F7F2E5", title_color="#22303C", title_font="'Be Vietnam Pro', sans-serif",
    title_size=150, title_weight=900, title_track="-.015em", title_top=300, title_lh="1.04",
    name_color="rgba(34,48,60,.78)", name_font="'Be Vietnam Pro', sans-serif",
    name_size=52, name_weight=600, name_track=".04em", name_upper=False,
    avatar=430, ring="#22303C", ring_w=4, gap=132, name_gap=50,
    extra=(".grid{position:absolute;inset:0;background-image:"
           "repeating-linear-gradient(0deg,rgba(90,130,170,.16) 0 1px,transparent 1px 48px),"
           "repeating-linear-gradient(90deg,rgba(90,130,170,.16) 0 1px,transparent 1px 48px)}"
           ".margin{position:absolute;left:118px;top:0;bottom:0;width:2px;background:rgba(212,85,63,.6)}"),
    extra_html='<div class="grid"></div><div class="margin"></div>')

V[3] = dict(
    name="Poster vàng", axis="mảng màu đặc: vàng brand, chữ đen condensed",
    bg="#FFC21A", title_color="#17251F", title_font="'Anton', sans-serif",
    title_size=214, title_weight=400, title_track="0em", title_top=250, title_lh=".92",
    name_color="#17251F", name_font="'Be Vietnam Pro', sans-serif",
    name_size=50, name_weight=800, name_track=".20em", name_upper=True,
    avatar=470, ring="#17251F", ring_w=10, gap=120, name_gap=48,
    extra="", extra_html="")

V[4] = dict(
    name="Tạp chí", axis="biên tập: nền giấy ấm, serif lớn, nhịp thoáng",
    bg="#FBF8F3", title_color="#1C1B19", title_font="'Playfair Display', serif",
    title_size=150, title_weight=900, title_track="-.02em", title_top=330, title_lh="1.02",
    name_color="rgba(28,27,25,.66)", name_font="'Be Vietnam Pro', sans-serif",
    name_size=40, name_weight=500, name_track=".30em", name_upper=True,
    avatar=420, ring="#1C1B19", ring_w=2, gap=150, name_gap=56,
    extra=".kicker{font:700 34px 'Be Vietnam Pro',sans-serif;letter-spacing:.42em;color:#8A7F6A}",
    extra_html='<div class="kicker">TIẾNG VIỆT · LỚP 1</div>')

V[5] = dict(
    name="Đêm", axis="tối & tập trung: nền gần đen, chữ sáng, accent amber",
    bg="#0E1311", title_color="#F5F1E6", title_font="'Be Vietnam Pro', sans-serif",
    title_size=172, title_weight=900, title_track="-.02em", title_top=300, title_lh="1.0",
    name_color="#FFC21A", name_font="'Be Vietnam Pro', sans-serif",
    name_size=44, name_weight=700, name_track=".14em", name_upper=True,
    avatar=480, ring="#FFC21A", ring_w=2, gap=140, name_gap=52,
    extra=".bar{width:64px;height:6px;background:#FFC21A;margin:40px auto 0}",
    extra_html='<div class="bar"></div>')

TPL = """<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8">
<link rel="stylesheet" href="../fonts2/fonts2.css"><link rel="stylesheet" href="../video-kit-vn-fonts.css">
<style>
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:1080px;height:1920px;background:{bg};overflow:hidden}}
.s{{position:relative;width:1080px;height:1920px;background:{bg};text-align:center;
   font-family:'Be Vietnam Pro',sans-serif;-webkit-font-smoothing:antialiased}}
.title{{padding-top:{title_top}px;font-family:{title_font};font-size:{title_size}px;
  line-height:{title_lh};font-weight:{title_weight};color:{title_color};letter-spacing:{title_track};
  text-transform:uppercase}}
.avatar{{margin-top:{gap}px;width:{avatar}px;height:{avatar}px;border-radius:50%;object-fit:cover;
  border:{ring_w}px solid {ring}}}
.name{{margin-top:{name_gap}px;font-family:{name_font};font-size:{name_size}px;font-weight:{name_weight};
  letter-spacing:{name_track};color:{name_color};{name_tf}}}
.meta{{position:absolute;left:0;right:0;bottom:44px;font:600 22px 'Be Vietnam Pro',sans-serif;
  letter-spacing:.08em;color:rgba(0,0,0,.001)}}
{extra}
</style></head><body>
<div class="s">{extra_html}
  <div class="title">BÉ TẬP<br>ĐÁNH VẦN</div>
  <img class="avatar" src="../avatar.jpg" alt="">
  <div class="name">bé Kim Min Sò</div>
</div></body></html>"""

# fonts.css của kit (Be Vietnam Pro) — copy sang cạnh file variant để đường dẫn tương đối không gãy
kit_css = (ROOT.parent / "video-kit-vn" / "assets" / "fonts" / "fonts.css").read_text()
base = (ROOT.parent / "video-kit-vn" / "assets" / "fonts").as_posix().replace(" ", "%20")
kit_css = re.sub(r"url\(([a-z0-9]+\.woff2)\)", lambda m: f"url(file://{base}/{m.group(1)})", kit_css)
(HERE / "video-kit-vn-fonts.css").write_text(kit_css)

for n, v in V.items():
    html = TPL.format(**{**v, "name_tf": "text-transform:uppercase" if v["name_upper"] else ""})
    p = VAR / f"v{n}.html"
    p.write_text(html)
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                    "--force-device-scale-factor=1", "--window-size=1080,1920",
                    "--virtual-time-budget=4000", f"--screenshot={VAR / f'v{n}.png'}",
                    f"file://{p.as_posix()}"], capture_output=True)
    print("rendered", f"v{n}", v["name"])

# contact sheet 5 mảnh + nhãn
sheet = VAR / "sheet.jpg"
subprocess.run(["magick", "montage", *[str(VAR / f"v{n}.png") for n in V],
                "-tile", "5x1", "-geometry", "360x640+12+12", "-background", "#EDEAE3",
                "-label", "%f", str(sheet)], check=False)
subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(sheet),
                "-q:v", "3", str(OUT / "cover-5-mau.jpg")], check=False)

rows = "\n".join(
    f'<a class="c" href="cover-danh-van-mau{n}.png"><img src="cover-danh-van-mau{n}.png">'
    f'<b>{v["name"]}</b><span>{v["axis"]}</span></a>' for n, v in V.items())
(OUT / "cover-picker.html").write_text(
    "<!doctype html><meta charset=utf-8><title>5 mẫu bìa</title>"
    "<style>body{background:#EDEAE3;font:14px -apple-system,sans-serif;margin:24px}"
    "h1{font-size:16px;letter-spacing:.08em;text-transform:uppercase;color:#4A4238}"
    ".g{display:flex;gap:18px;flex-wrap:wrap;margin-top:16px}"
    ".c{display:block;width:216px;text-decoration:none;color:#1C1B19}"
    ".c img{width:216px;border-radius:6px;display:block;box-shadow:0 2px 8px rgba(0,0,0,.14)}"
    ".c b{display:block;margin-top:8px}.c span{display:block;color:#6B6257;font-size:12px;margin-top:2px}"
    "</style><h1>5 mẫu bìa — bấm để mở bản 1080×1920</h1><div class=g>" + rows + "</div>")
print("done")
