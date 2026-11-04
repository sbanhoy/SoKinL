#!/usr/bin/env python3
"""v3 (Poster vàng) + hoạ tiết trẻ thơ. Sửa lỗi chồng dòng của v3.

2 mật độ:  a = ít hoạ tiết (thở),  b = nhiều hoạ tiết (rộn).
Chạy: python3 cover/gen-v3-playful.py
"""
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
OUT = ROOT / "out"
VAR = HERE / "variants"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

INK = "#17251F"
WHITE = "#FFFDF7"

# ---------------------------------------------------------------- hoạ tiết (SVG phẳng, không gradient)
SUN = f'''<g class="sun" transform="translate(132 168)">
  <g stroke="{WHITE}" stroke-width="9" stroke-linecap="round">
    <line x1="0" y1="-92" x2="0" y2="-118"/><line x1="0" y1="92" x2="0" y2="118"/>
    <line x1="-92" y1="0" x2="-118" y2="0"/><line x1="92" y1="0" x2="118" y2="0"/>
    <line x1="-65" y1="-65" x2="-84" y2="-84"/><line x1="65" y1="65" x2="84" y2="84"/>
    <line x1="65" y1="-65" x2="84" y2="-84"/><line x1="-65" y1="65" x2="-84" y2="84"/>
  </g>
  <circle r="74" fill="{WHITE}"/>
  <circle r="74" fill="none" stroke="{INK}" stroke-width="3" opacity=".18"/>
</g>'''

CLOUD = f'''<path d="M-96 18 a40 40 0 0 1 6-79 a52 52 0 0 1 99-14 a34 34 0 0 1 31 33 a38 38 0 0 1-14 60 Z"
  fill="{WHITE}" stroke="{INK}" stroke-opacity=".38" stroke-width="3"/>'''

KITE = f'''<g transform="translate(0 0)">
  <polygon points="0,-78 54,0 0,78 -54,0" fill="{WHITE}" stroke="{INK}" stroke-width="4"/>
  <line x1="0" y1="-78" x2="0" y2="78" stroke="{INK}" stroke-width="4"/>
  <line x1="-54" y1="0" x2="54" y2="0" stroke="{INK}" stroke-width="4"/>
  <path d="M0 78 q26 46 -4 92 q-30 46 6 86" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>
  <circle cx="4" cy="128" r="11" fill="#F4795B"/>
  <circle cx="-2" cy="204" r="11" fill="#4FA3C7"/>
</g>'''

RAINBOW = '''<g fill="none" stroke-linecap="round">
  <path d="M-170 0 A170 170 0 0 1 170 0" stroke="#F4795B" stroke-width="17"/>
  <path d="M-143 0 A143 143 0 0 1 143 0" stroke="#F2B33D" stroke-width="17"/>
  <path d="M-116 0 A116 116 0 0 1 116 0" stroke="#7FBF6A" stroke-width="17"/>
  <path d="M-89 0 A89 89 0 0 1 89 0" stroke="#4FA3C7" stroke-width="17"/>
  <path d="M-62 0 A62 62 0 0 1 62 0" stroke="#8E7CC3" stroke-width="17"/>
</g>'''

BUNNY = f'''<g>
  <ellipse cx="-26" cy="-74" rx="17" ry="46" fill="{WHITE}" stroke="{INK}" stroke-width="4" transform="rotate(-9 -26 -74)"/>
  <ellipse cx="26" cy="-74" rx="17" ry="46" fill="{WHITE}" stroke="{INK}" stroke-width="4" transform="rotate(9 26 -74)"/>
  <ellipse cx="0" cy="0" rx="54" ry="48" fill="{WHITE}" stroke="{INK}" stroke-width="4"/>
  <circle cx="-19" cy="-6" r="6" fill="{INK}"/><circle cx="19" cy="-6" r="6" fill="{INK}"/>
  <path d="M-8 14 q8 8 16 0" fill="none" stroke="{INK}" stroke-width="4" stroke-linecap="round"/>
</g>'''

STAR = f'''<polygon points="0,-19 6,-6 20,-6 8,3 13,18 0,9 -13,18 -8,3 -20,-6 -6,-6"
  fill="{WHITE}" stroke="{INK}" stroke-opacity=".38" stroke-width="2"/>'''

PLANE = f'''<g fill="{WHITE}" stroke="{INK}" stroke-width="3" stroke-linejoin="round">
  <polygon points="0,0 74,26 0,52 14,26"/><line x1="0" y1="0" x2="74" y2="26"/></g>'''

def place(art, x, y, s=1.0, rot=0):
    return f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">{art}</g>'

def motifs(dense: bool) -> str:
    m = [
        place(SUN, 126, 96, 0.9),
        place(CLOUD, 806, 152, 1.05),
        place(CLOUD, 962, 268, 0.62),
        place(KITE, 900, 900, 1.0, 8),
        place(RAINBOW, 168, 1712, 1.0),
        place(BUNNY, 176, 1006, 0.9),
        place(STAR, 1012, 470, 1.0), place(STAR, 74, 596, .8),
        place(PLANE, 830, 1470, .9, -12),
    ]
    if dense:
        m += [
            place(CLOUD, 120, 330, 0.5),
            place(STAR, 1006, 700, .7), place(STAR, 60, 880, .6),
            place(STAR, 1020, 1240, .8), place(STAR, 56, 1330, .7),
            place(RAINBOW, 916, 1798, 0.55),
            place(BUNNY, 940, 1236, 0.6),
            place(PLANE, 190, 1520, .7, 14),
            place(CLOUD, 520, 1600, 0.4),
        ]
    return "\n".join(m)

TPL = """<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8">
<link rel="stylesheet" href="../fonts2/fonts2.css"><link rel="stylesheet" href="../video-kit-vn-fonts.css">
<style>
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:1080px;height:1920px;background:#FFC21A;overflow:hidden}}
.s{{position:relative;width:1080px;height:1920px;background:#FFC21A;text-align:center;
   font-family:'Be Vietnam Pro',sans-serif;-webkit-font-smoothing:antialiased}}
.art{{position:absolute;inset:0;z-index:0}}
.title{{position:relative;z-index:2;padding-top:300px;font-family:'Anton',sans-serif;font-size:190px;
  line-height:.94;color:{INK};letter-spacing:.005em;text-transform:uppercase}}
.title div+div{{margin-top:64px}}
.avatar{{position:relative;z-index:2;margin-top:104px;width:460px;height:460px;border-radius:50%;
  object-fit:cover;border:10px solid {INK}}}
.name{{position:relative;z-index:2;margin-top:54px;font:800 50px/1 'Be Vietnam Pro',sans-serif;
  letter-spacing:.20em;color:{INK};text-transform:uppercase}}
</style></head><body>
<div class="s">
  <svg class="art" width="1080" height="1920" viewBox="0 0 1080 1920">{art}</svg>
  <div class="title"><div>BÉ TẬP</div><div>ĐÁNH VẦN</div></div>
  <img class="avatar" src="../avatar.jpg" alt="">
  <div class="name">bé Kim Min Sò</div>
</div></body></html>"""

for tag, dense in (("3a", False), ("3b", True)):
    html = TPL.format(INK=INK, art=motifs(dense))
    p = VAR / f"v{tag}.html"
    p.write_text(html)
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                    "--force-device-scale-factor=1", "--window-size=1080,1920",
                    "--virtual-time-budget=4000", f"--screenshot={VAR / f'v{tag}.png'}",
                    f"file://{p.as_posix()}"], capture_output=True)
    print("rendered", tag)
