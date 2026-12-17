"""Thumbnail vid1214 (Opus dựng, 17/12). Mặt thật = khung 18,0 s từ assets/tachnen/full.webm
(tách nền RVM của DSH), logo thật từ assets/chinhthuc/. Chạy: python3 thumb/build.py [A|B|W]
Ra thumb/out/thumb-{A,B}-9x16.png, thumb-A-16x9.png."""
import sys
from pathlib import Path
import json, subprocess

T = Path(__file__).resolve().parent
J = T.parent
FONT = (J.parent.parent / "assets/reusable/fonts/noto-serif-display-inter").as_uri()
LOGO = (J / "assets/chinhthuc").as_uri()
MAT = (T / "src/mat-18-cut.png").as_uri()
OUT = T / "out"

CSS = f"""
@font-face {{ font-family: NSD; src: url("{FONT}/noto-serif-display-var.ttf"); font-weight: 100 900; font-stretch: 62.5% 100%; }}
@font-face {{ font-family: InterV; src: url("{FONT}/inter-var.ttf"); font-weight: 100 900; }}
* {{ margin: 0; box-sizing: border-box; }}
body {{ background: #FBF9FC; overflow: hidden; position: relative; font-family: InterV; color: #0A0A0A; }}
.glow {{ position: absolute; border-radius: 50%; background: radial-gradient(circle, rgba(10,88,250,.20), rgba(10,88,250,0) 68%); }}
.hook {{ position: absolute; font-family: NSD; font-stretch: 68%; font-weight: 600; letter-spacing: -0.03em; line-height: 1.0; }}
.hook em {{ font-style: normal; color: #0A58FA; }}
.mat {{ position: absolute; background: url("{MAT}") no-repeat; background-size: 100% auto;
        filter: brightness(1.22) contrast(1.04) saturate(1.06) sepia(.06); }}
.mat::after {{ content: ""; position: absolute; inset: 0; }}
.tile {{ position: absolute; display: flex; flex-direction: column; align-items: center; }}
.tile .ico {{ background: #fff; border-radius: 28%; display: grid; place-items: center;
             box-shadow: 0 18px 40px rgba(10,10,10,.14), 0 2px 0 rgba(10,10,10,.06); }}
.tile .ico img {{ width: 58%; height: 58%; object-fit: contain; }}
.tile b {{ font-weight: 700; letter-spacing: -0.01em; margin-top: .45em; }}
.bubble {{ position: absolute; background: #fff; border-radius: 34px 34px 34px 8px; display: flex; align-items: center;
          gap: 22px; box-shadow: 0 18px 40px rgba(10,10,10,.14); font-weight: 600; }}
.bubble img {{ flex: none; }}
"""


def tile(x, y, size, logo, label, fs, rot=0):
    return (f'<div class="tile" style="left:{x}px;top:{y}px;transform:rotate({rot}deg)">'
            f'<div class="ico" style="width:{size}px;height:{size}px"><img src="{LOGO}/{logo}"></div>'
            f'<b style="font-size:{fs}px">{label}</b></div>')


TEAM = [("logo-claude.svg", "Team"), ("logo-claude.svg", "Pro"),
        ("logo-gemini.svg", "Gem"), ("logo-deepseek-icon.svg", "DSH")]


def doc(w, h, body):
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head>' \
           f'<body style="width:{w}px;height:{h}px">{body}</body></html>'


def vertical(variant):
    # Mặt: ảnh 1080x1920, đầu ~y640..1270 ở gốc; phóng 1.22, đặt cằm ~y1660, cắt ở đáy (dưới xương quai xanh).
    mat = '<div class="mat" style="left:-140px;top:170px;width:1318px;height:2343px"></div>'
    glow = '<div class="glow" style="left:60px;top:720px;width:960px;height:960px"></div>'
    if variant == "A":
        hook = '<div class="hook" style="left:70px;top:190px;width:940px;font-size:182px">Giao việc<br>cho <em>4 con AI</em></div>'
        xs = [(40, 690, -7), (290, 620, -3), (590, 620, 3), (840, 690, 7)]
        tiles = "".join(tile(x, y, 200, lg, lb, 44, r) for (x, y, r), (lg, lb) in zip(xs, TEAM))
        extra = ""
    else:
        hook = '<div class="hook" style="left:70px;top:190px;width:940px;font-size:182px">1 tin nhắn,<br><em>AI tự làm</em></div>'
        extra = (f'<div class="bubble" style="left:70px;top:590px;padding:26px 40px 26px 28px;font-size:46px">'
                 f'<img src="{LOGO}/logo-telegram.svg" style="width:84px;height:84px">Làm clip 10 phút bằng Flow</div>')
        xs = [(70, 770, -5), (310, 740, -2), (580, 740, 2), (820, 770, 5)]
        tiles = "".join(tile(x, y, 170, lg, lb, 40, r) for (x, y, r), (lg, lb) in zip(xs, TEAM))
    return doc(1080, 1920, glow + tiles + mat + hook + extra)


def wide():
    mat = '<div class="mat" style="left:640px;top:-170px;width:700px;height:1244px"></div>'
    glow = '<div class="glow" style="left:600px;top:60px;width:700px;height:700px"></div>'
    hook = '<div class="hook" style="left:64px;top:96px;width:760px;font-size:118px">Giao việc cho<br><em>4 con AI</em></div>'
    xs = [64, 210, 356, 502]
    tiles = "".join(tile(x, 420, 118, lg, lb, 28) for x, (lg, lb) in zip(xs, TEAM))
    return doc(1280, 720, glow + mat + hook + tiles)


def main():
    OUT.mkdir(exist_ok=True)
    want = sys.argv[1:] or ["A", "B", "W"]
    jobs = {"A": ("thumb-A-9x16.png", vertical("A"), 1080, 1920),
            "B": ("thumb-B-9x16.png", vertical("B"), 1080, 1920),
            "W": ("thumb-A-16x9.png", wide(), 1280, 720)}
    shots = []
    for k in want:
        name, html, w, h = jobs[k]
        f = OUT / (name + ".html")
        f.write_text(html, encoding="utf-8")
        shots.append({"url": f.as_uri(), "out": str(OUT / name), "w": w, "h": h})
    subprocess.run(["node", str(T / "shot.mjs"), json.dumps(shots)], check=True)


if __name__ == "__main__":
    main()
