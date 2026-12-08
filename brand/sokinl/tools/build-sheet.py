#!/usr/bin/env python3
"""Dựng brand/sokinl/tools/brand-sheet.html từ brand.json (nhúng font + logo base64),
rồi chụp bằng Chrome thật qua tools/shot.mjs -> brand/sokinl/brand-sheet.png.

v1.1 (14/11/2026): màu theo bảng thương hiệu v2, thêm mục "Tông màu 2026"
(5 tông + thẻ editorial nhỏ từng tông) và mẫu editorial_card 9:16.

Chạy: .venv-vfx/bin/python brand/sokinl/tools/build-sheet.py
"""
import base64
import json
from pathlib import Path

B = Path(__file__).resolve().parents[1]
D = json.loads((B / "brand.json").read_text(encoding="utf-8"))
C = D["colors"]
N = D["color_names"]
P = D["palettes2026"]
EC = D["layouts"]["editorial_card"]


def b64(path):
    return base64.b64encode(path.read_bytes()).decode()


FONT = {
    "display": b64(B / D["fonts"]["display"]["file"]),
    "body": b64(B / D["fonts"]["body"]["file"]),
    "condensed": b64(B / D["fonts"]["condensed"]["file"]),
}
LOGO_FULL = b64(B / "logo-full.png")
LOGO_ICON = b64(B / "logo-icon.png")
LOGO_ICON_W = b64(B / "logo-icon-white.png")

# 9 token màu + ô gradient
SWATCHES = [
    ("blue", "#FFFFFF"),
    ("sky", "#06213A"),
    ("violet", "#FFFFFF"),
    ("spark", "#3A1D00"),
    ("navy", "#FFFFFF"),
    ("slate", "#FFFFFF"),
    ("light", "#1F2B5B"),
    ("ink", "#F8FAFC"),
    ("paper", "#1F2B5B"),
]
GRAD = ("gradient", "#FFFFFF")
# ô gradient xếp cuối lưới 5×2
GRID = SWATCHES + [GRAD]


def swatch(token, fg):
    hexv = C[token].upper()
    nm = N[token]
    return f"""
    <div class="sw" style="background:{hexv};color:{fg};border-color:rgba(0,0,0,.10)">
      <div class="sw-hex">{hexv}</div>
      <div class="sw-name">{nm['name']} · {nm['vi']}</div>
      <div class="sw-token">{token}</div>
    </div>"""


def grad_swatch():
    return f"""
    <div class="sw sw-grad" style="background:linear-gradient(135deg,{C['blue']},{C['violet']});color:#FFFFFF">
      <div class="sw-hex">{C['blue']} → {C['violet']}</div>
      <div class="sw-name">Gradient chính · 135°</div>
      <div class="sw-token">gradient</div>
    </div>"""


def mix(a, b, t):
    a = [int(a[i:i + 2], 16) for i in (1, 3, 5)]
    b = [int(b[i:i + 2], 16) for i in (1, 3, 5)]
    return "#%02X%02X%02X" % tuple(round(x + (y - x) * t) for x, y in zip(a, b))


WIPE = ""
for i, cols in enumerate((5, 11, 16)):
    cells = []
    for r in range(3):
        for c in range(16):
            if c < cols or (c == cols and r < 2):
                t = c / 15
                fill = mix(C["sky"], C["blue"], t / 0.72) if t < 0.72 else mix(C["blue"], C["violet"], (t - 0.72) / 0.28)
                cells.append(f'<i class="pc" style="left:{c*50}px;top:{r*50}px;background:{fill}"></i>')
    WIPE += f"""
    <div class="wipe">
      <div class="wf">{"".join(cells)}<span class="wf-lbl">khung {i * 6 + 2}</span></div>
      <div class="wc">{["bắt đầu", "giữa", "kết thúc"][i]}</div>
    </div>"""

MOTIF = "<i></i><i></i><i></i><i></i>"

# Nội dung 5 thẻ editorial nhỏ (chữ Việt đủ dấu, số liệu là ví dụ bố cục)
MINI = [
    ("jade", "Tiết kiệm<br>20% mỗi tháng", ["20%", "6 tháng"], "SỐ LIỆU", "20% · 6 tháng"),
    ("cool_blue", "Claude Pro<br>20 USD/tháng", ["20 USD", "1 lệnh"], "GIÁ NIÊM YẾT", "20 USD/tháng"),
    ("persimmon", "Giảm 40%<br>hôm nay", ["−40%", "24 giờ"], "HẠN", "24 giờ"),
    ("wasabi", "3 mẹo<br>quay dọc", ["3 mẹo", "15 giây"], "ĐỘ DÀI", "15 giây"),
    ("plum_noir", "Câu chuyện<br>một người", ["Tập 1", "12 phút"], "TẬP", "12 phút"),
]


def mini_card(key, head, pills, lbl, val):
    p = P[key]
    return f"""
    <div class="ec" style="background:{p['base']};color:{p['text']}">
      <div class="ec-kick">Tông 2026 · {p['name']}</div>
      <div class="ec-h">{head}</div>
      <div class="ec-mediawrap">
        <div class="ec-media" style="background:{p['tag']};color:{p['tag_text']}">
          <div class="ec-motif">{MOTIF}</div>
          <div class="ec-media-lbl">ảnh / video</div>
        </div>
        <div class="ec-pill" style="background:{p['tag']};color:{p['tag_text']};left:-8px;top:16px">{pills[0]}</div>
        <div class="ec-pill" style="background:{p['tag']};color:{p['tag_text']};right:-8px;bottom:22px">{pills[1]}</div>
      </div>
      <div class="ec-info" style="background:{p['card']};color:{p['text']}">
        <div class="ec-info-lbl">{lbl}</div>
        <div class="ec-info-val">{val}</div>
      </div>
    </div>"""


def palette_col(key, head, pills, lbl, val):
    p = P[key]
    return f"""
    <div class="pcol">
      <div class="phead"><b>{p['name']}</b><span>{p['vi']}</span></div>
      {mini_card(key, head, pills, lbl, val)}
      <div class="pchips">
        <span class="pchip" style="background:{p['base']};color:{p['text']}">base {p['base']}</span>
        <span class="pchip" style="background:{p['card']};color:{p['text']}">card {p['card']}</span>
        <span class="pchip" style="background:{p['tag']};color:{p['tag_text']}">tag {p['tag']}</span>
      </div>
      <div class="pmood">{p['mood']}<br><b>{p['contrast_text_base']}:1</b> chữ trên nền</div>
    </div>"""


def big_card():
    p = P["cool_blue"]
    return f"""
    <div class="ec ec-big" style="background:{p['base']};color:{p['text']}">
      <div class="ec-kick ec-kick-big">Tông 2026 · Cool Blue</div>
      <div class="ec-h ec-h-big">Claude Pro<br>20 USD/tháng</div>
      <div class="ec-mediawrap">
        <div class="ec-media ec-media-big" style="background:{p['tag']};color:{p['tag_text']}">
          <div class="ec-motif ec-motif-big">{MOTIF}</div>
          <div class="ec-media-lbl ec-media-lbl-big">khung ảnh / video 880×620 · bo 65 px</div>
        </div>
        <div class="ec-pill ec-pill-big" style="background:{p['tag']};color:{p['tag_text']};left:-12px;top:26px">20 USD</div>
        <div class="ec-pill ec-pill-big" style="background:{p['tag']};color:{p['tag_text']};right:-12px;bottom:34px">1 lệnh</div>
      </div>
      <div class="ec-info ec-info-big" style="background:{p['card']};color:{p['text']}">
        <div class="ec-info-lbl ec-info-lbl-big">GIÁ NIÊM YẾT</div>
        <div class="ec-info-val ec-info-val-big">20 USD/tháng</div>
        <div class="ec-code">cool_blue · base {p['base']} · text {p['text']} · tag {p['tag']}</div>
      </div>
    </div>"""


SPECS = [
    ("Nền", "Một màu base phủ kín 100%. Không gradient, không texture. Một tông cho cả cảnh."),
    ("Tiêu đề", "BVP 800, 96–168 px trên khung 1080, căn trái x = 64, tối đa 2 dòng, nghiêng nhẹ −2° đến −4°."),
    ("Ảnh / video", "Rộng 880–952 px, cao 540–700 px, bo góc 6% cạnh ngắn (65 px), phủ kín khung, không viền."),
    ("Nhãn viên thuốc", "2–3 nhãn, cao 88 px, bo 44, chữ 34–38 px, nổi mép ảnh 20–28 px, nội dung ≤ 22 ký tự."),
    ("Thẻ thông tin", "Nền card, bo 28, padding 40, cách đáy 64–96. Nhãn nhỏ + số liệu lớn + dòng mã ≥ 20 px."),
    ("Khoảng trống", "≥ 35% diện tích khung. Không quá 1 tiêu đề + 1 ảnh + 3 nhãn + 1 thẻ."),
    ("Dùng cho", "Thẻ giá · thẻ số liệu · thẻ mở đầu. Không dùng khi cảnh là người nói toàn khung."),
    ("Vùng an toàn", "Chừa y < 170 (thanh TikTok) và x > 930 khi y > 900 (cột nút phải)."),
]


def spec_card(t, d):
    return f'<div class="sp"><h3>{t}</h3><p>{d}</p></div>'


HTML = """<!doctype html>
<html lang="vi"><head><meta charset="utf-8">
<style>
@font-face{font-family:BVP;src:url(data:font/ttf;base64,{{FONT_DISPLAY}}) format("truetype");font-weight:800}
@font-face{font-family:BVP;src:url(data:font/ttf;base64,{{FONT_BODY}}) format("truetype");font-weight:500}
@font-face{font-family:ANT;src:url(data:font/ttf;base64,{{FONT_CONDENSED}}) format("truetype");font-weight:400}
*{margin:0;padding:0;box-sizing:border-box}
html,body{background:{{PAPER}};-webkit-font-smoothing:antialiased}
body{width:1800px;font-family:BVP,Verdana,sans-serif;color:{{INK}}}
.sheet{padding:64px 72px 56px}
.kick{font-weight:800;font-size:19px;letter-spacing:.14em;text-transform:uppercase;color:{{BLUE}}}
h1{font-weight:800;font-size:92px;line-height:.98;letter-spacing:-.02em;color:{{NAVY}}}
h1 em{font-style:normal;color:{{BLUE}}}
h2{font-weight:800;font-size:34px;letter-spacing:-.01em;color:{{NAVY}}}
.sub{font-weight:500;font-size:23px;line-height:1.55;color:{{SLATE}};max-width:700px}
.rule{height:4px;background:linear-gradient(90deg,{{SKY}},{{BLUE}},{{VIOLET}});border-radius:2px}
header{display:flex;align-items:flex-end;justify-content:space-between;gap:56px;padding-bottom:44px;border-bottom:2px solid {{LIGHT}}}
header img{width:720px;display:block}
.hdr-r{text-align:right;display:flex;flex-direction:column;gap:14px;align-items:flex-end}
.meta{font-weight:500;font-size:19px;color:{{SLATE}}}
section{padding-top:52px}
.shead{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:26px;gap:40px}
.note{font-weight:500;font-size:18px;color:{{SLATE}};max-width:660px;text-align:right;line-height:1.45}
.logos{display:grid;grid-template-columns:1.55fr 1fr 1fr;gap:24px}
.tile{border-radius:22px;border:2px solid {{LIGHT}};display:flex;flex-direction:column;overflow:hidden}
.tile .in{flex:1;display:flex;align-items:center;justify-content:center;padding:34px}
.tile .cap{font-weight:500;font-size:18px;padding:14px 20px;border-top:2px solid {{LIGHT}};color:{{SLATE}};background:#fff}
.tile.dark{background:{{INK}};border-color:{{INK}}}
.tile.dark .cap{background:{{INK}};border-color:#33406B;color:#C3CCE0}
.tile.grad{background:linear-gradient(135deg,{{SKY}},{{BLUE}} 55%,{{VIOLET}});border-color:transparent}
.tile img{max-width:100%;max-height:250px}
.colors{display:grid;grid-template-columns:repeat(5,1fr);gap:18px}
.sw{border-radius:18px;height:154px;padding:18px;display:flex;flex-direction:column;justify-content:space-between;border:1px solid rgba(0,0,0,.06)}
.sw-hex{font-weight:800;font-size:26px;letter-spacing:.01em}
.sw-name{font-weight:500;font-size:16.5px;opacity:.92;line-height:1.3}
.sw-token{font-weight:800;font-size:13px;letter-spacing:.14em;text-transform:uppercase;opacity:.65}
.sw-grad .sw-hex{font-size:22px}
.gradbar{height:64px;border-radius:14px;margin-top:18px;display:flex;align-items:center;justify-content:space-between;padding:0 22px;font-weight:800;font-size:17px;color:#fff;letter-spacing:.06em}
.gradbar span{font-weight:500;font-size:15px;opacity:.9;letter-spacing:0}
.type{display:grid;grid-template-columns:1.25fr 1fr;gap:40px;align-items:start}
.spec{font-weight:800;font-size:66px;line-height:1.06;letter-spacing:-.02em;color:{{NAVY}}}
.spec .hl{color:{{SPARK}}}
.dia{font-weight:800;font-size:29px;letter-spacing:.01em;color:{{NAVY}};margin-top:22px;line-height:1.8;max-width:770px}
.dia small{display:block;font-weight:500;font-size:14px;letter-spacing:.12em;color:{{SLATE}};margin-bottom:16px;line-height:1.2}
.cond{font-family:ANT,BVP,sans-serif;font-size:74px;line-height:1.02;color:{{NAVY}};letter-spacing:.01em;text-transform:uppercase}
.cond-box{background:#fff;border:2px solid {{LIGHT}};border-radius:22px;padding:26px 30px}
.bodytxt{font-weight:500;font-size:22px;line-height:1.6;color:{{SLATE}};margin-top:14px}
.captions{display:grid;grid-template-columns:340px 1fr;gap:40px;align-items:start}
.frame{width:340px;height:604px;border-radius:24px;position:relative;overflow:hidden;background:
  radial-gradient(120% 80% at 70% 20%,#17346F 0%,transparent 60%),
  linear-gradient(160deg,#0E1A40,{{INK_DEEP}} 55%,#101B3F)}
.frame .grain{position:absolute;inset:0;opacity:.5;background-image:repeating-linear-gradient(0deg,rgba(255,255,255,.03) 0 1px,transparent 1px 3px)}
.frame .who{position:absolute;left:14px;right:14px;top:118px;text-align:center;font-weight:800;font-size:12.5px;letter-spacing:.14em;color:#9DAECF;text-transform:uppercase}
.cap-line{position:absolute;left:16px;right:16px;bottom:158px;text-align:center;font-weight:800;font-size:38px;line-height:1.24;color:#fff;
  -webkit-text-stroke:7px {{INK_DEEP}};paint-order:stroke fill;letter-spacing:-.01em}
.cap-line b{color:{{SPARK}};font-size:40px;display:inline-block;transform:scale(1.06)}
.pip{position:absolute;right:20px;top:196px;width:104px;height:104px;border-radius:16px;background:linear-gradient(135deg,{{SKY}},{{VIOLET}});display:flex;align-items:center;justify-content:center;box-shadow:0 10px 30px rgba(0,0,0,.45)}
.pip img{width:74px}
.frame .bar{position:absolute;left:0;right:0;bottom:0;height:120px;background:linear-gradient(0deg,rgba(4,8,24,.96),transparent)}
.cap-note{display:grid;grid-template-columns:repeat(2,1fr);gap:22px;margin-top:4px}
.card{background:#fff;border:2px solid {{LIGHT}};border-radius:20px;padding:22px 24px}
.card h3{font-weight:800;font-size:20px;color:{{NAVY}};margin-bottom:8px}
.card p{font-weight:500;font-size:17px;line-height:1.55;color:{{SLATE}}}
.wipes{display:flex;gap:26px;align-items:flex-start;margin-top:8px}
.wipe{flex:1}
.wf{position:relative;height:150px;border-radius:14px;overflow:hidden;background:linear-gradient(140deg,#0E1A40,{{INK_DEEP}});border:1px solid #33406B}
.pc{position:absolute;width:50px;height:50px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}
.wf-lbl{position:absolute;right:10px;bottom:8px;font-weight:800;font-size:13px;color:rgba(255,255,255,.75);letter-spacing:.1em;text-shadow:0 1px 3px rgba(0,0,0,.5)}
.wc{font-weight:500;font-size:16px;color:{{SLATE}};margin-top:10px;text-align:center}
.themes{display:grid;grid-template-columns:1fr 1fr;gap:26px}
.th{border-radius:24px;padding:30px 32px;display:flex;flex-direction:column;gap:14px;min-height:250px;border:1px solid rgba(0,0,0,.07)}
.th .tl{font-weight:800;font-size:14px;letter-spacing:.16em;text-transform:uppercase;opacity:.75}
.th .th-h{font-weight:800;font-size:44px;line-height:1.1;letter-spacing:-.01em}
.th .th-p{font-weight:500;font-size:19px;line-height:1.5}
.th .src{font-weight:500;font-size:12.5px;line-height:1.4;opacity:.62;margin-top:auto;word-break:break-all}
.th .swrow{display:flex;gap:10px;margin-top:6px}
.th .chip{width:56px;height:34px;border-radius:8px;border:1px solid rgba(0,0,0,.08);font-weight:800;font-size:10px;display:flex;align-items:center;justify-content:center;letter-spacing:.02em}
.card.safe{display:grid;grid-template-columns:78px 1fr 290px;gap:28px;align-items:center;margin-top:20px;padding:24px 26px}
.phone{position:relative;width:78px;height:150px;border-radius:12px;background:linear-gradient(160deg,#0E1A40,{{INK_DEEP}});border:1px solid #33406B;overflow:hidden}
.zone{position:absolute;font-weight:800;font-size:8px;letter-spacing:.06em;text-transform:uppercase;color:#FFC46B}
.ztop{left:0;right:0;top:0;height:20px;background:rgba(255,168,0,.22);display:flex;align-items:center;justify-content:center}
.zright{right:0;top:20px;bottom:44px;width:20px;background:rgba(255,168,0,.14);display:flex;align-items:center;justify-content:center;font-size:6.5px}
.zcap{left:0;right:20px;bottom:10px;height:26px;background:rgba(0,180,255,.18);display:flex;align-items:center;justify-content:center;color:#A8DCFF;font-size:6.5px}
.legend div{display:flex;align-items:center;gap:10px;font-weight:500;font-size:14.5px;color:{{SLATE}};margin-top:9px}
.legend .dot{width:12px;height:12px;border-radius:3px;flex:0 0 auto}

/* ---- Tông màu 2026 ---- */
.pal{display:grid;grid-template-columns:repeat(5,1fr);gap:20px}
.pcol{display:flex;flex-direction:column;gap:12px}
.phead{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
.phead b{font-weight:800;font-size:21px;color:{{NAVY}}}
.phead span{font-weight:500;font-size:15px;color:{{SLATE}}}
.ec{position:relative;border-radius:14px;overflow:hidden;padding:19px;display:flex;flex-direction:column;height:560px}
.ec-kick{font-weight:800;font-size:8.5px;letter-spacing:.16em;text-transform:uppercase;opacity:.62;margin-bottom:12px}
.ec-h{font-weight:800;font-size:31px;line-height:.96;letter-spacing:-.03em;margin-bottom:18px}
.ec-mediawrap{position:relative;margin-bottom:16px;margin-top:auto}
.ec-media{position:relative;width:100%;height:300px;border-radius:17px;overflow:hidden}
.ec-motif{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:104px;height:104px;display:grid;grid-template-columns:1fr 1fr;gap:9px;opacity:.14}
.ec-motif i{background:currentColor;border-radius:2px;display:block}
.ec-media-lbl{position:absolute;left:14px;bottom:12px;font-weight:800;font-size:8px;letter-spacing:.1em;text-transform:uppercase;opacity:.42}
.ec-pill{position:absolute;height:26px;border-radius:13px;padding:0 12px;display:flex;align-items:center;font-weight:800;font-size:12px;letter-spacing:-.01em;box-shadow:0 4px 12px rgba(0,0,0,.10)}
.ec-info{border-radius:12px;padding:12px 14px}
.ec-info-lbl{font-weight:800;font-size:7.5px;letter-spacing:.14em;text-transform:uppercase;opacity:.6;margin-bottom:4px}
.ec-info-val{font-weight:800;font-size:15px;letter-spacing:-.01em}
.pchips{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.pchip{font-weight:800;font-size:8.6px;padding:5px 7px;border-radius:6px;text-align:center;letter-spacing:-.01em}
.pmood{font-weight:500;font-size:13px;line-height:1.45;color:{{SLATE}}}
.pmood b{color:{{NAVY}};font-weight:800}

/* ---- Editorial card ---- */
.edit{display:grid;grid-template-columns:480px 1fr;gap:56px;align-items:start}
.ec-big{padding:29px;border-radius:20px;height:853px;box-shadow:0 24px 60px rgba(10,25,60,.18)}
.ec-kick-big{font-size:10px;margin-bottom:18px}
.ec-h-big{font-size:56px;line-height:.94;margin-bottom:30px;letter-spacing:-.035em}
.ec-media-big{height:275px;border-radius:29px}
.ec-motif-big{width:180px;height:180px;gap:15px;opacity:.12}
.ec-media-lbl-big{font-size:9px;left:24px;bottom:18px}
.ec-pill-big{height:40px;border-radius:20px;padding:0 18px;font-size:17px}
.ec-info-big{border-radius:15px;padding:18px 20px;margin-top:24px}
.ec-info-lbl-big{font-size:9px;margin-bottom:6px}
.ec-info-val-big{font-size:22px}
.ec-code{font-weight:800;font-size:9px;letter-spacing:.02em;opacity:.5;margin-top:10px}
.specs{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.sp{background:#fff;border:2px solid {{LIGHT}};border-radius:16px;padding:18px 20px}
.sp h3{font-weight:800;font-size:17px;color:{{NAVY}};margin-bottom:6px}
.sp p{font-weight:500;font-size:14.5px;line-height:1.5;color:{{SLATE}}}
.ec-note{margin-top:18px;background:linear-gradient(120deg,{{BLUE}},{{VIOLET}});border-radius:18px;padding:22px 26px;color:#fff}
.ec-note h3{font-weight:800;font-size:19px;margin-bottom:8px}
.ec-note p{font-weight:500;font-size:15px;line-height:1.5;opacity:.94}
.sp.dont{margin-top:16px;background:#FFF8E8;border-color:#FFD9A0}
.sp.dont ul{margin:8px 0 0 18px}
.sp.dont li{font-weight:500;font-size:14.5px;line-height:1.65;color:{{SLATE}}}

footer{margin-top:56px;padding-top:26px;border-top:2px solid {{LIGHT}};display:flex;justify-content:space-between;gap:40px}
footer .col{font-weight:500;font-size:16px;line-height:1.65;color:{{SLATE}}}
footer b{color:{{NAVY}};font-weight:800}
</style></head>
<body><div class="sheet">

<header>
  <div><img src="data:image/png;base64,{{LOGO_FULL}}" alt="SoKinL Studio"></div>
  <div class="hdr-r">
    <div class="kick">Bộ thương hiệu · v1.1</div>
    <h1>SoKinL <em>Studio</em></h1>
    <div class="sub">Sáng tạo không giới hạn · Better Ideas. A Brighter Tomorrow.<br>Create • Automate • Inspire</div>
    <div class="meta">brand.json 1.1.0 · 14/11/2026 · bảng gốc ref/sokinl-brand-board-v2.webp</div>
  </div>
</header>

<section>
  <div class="shead"><h2>01 · Logo</h2><div class="note">Bản đầy đủ ≥ 480 px ngang · icon ≥ 48 px · giữ khoảng trống 0.5× chiều cao chữ S · không kéo giãn, không đổi màu, không thêm chữ vào icon</div></div>
  <div class="logos">
    <div class="tile"><div class="in" style="background:#fff"><img src="data:image/png;base64,{{LOGO_FULL}}" style="width:640px"></div><div class="cap">logo-full.png · nền sáng</div></div>
    <div class="tile grad"><div class="in"><img src="data:image/png;base64,{{LOGO_ICON}}" style="width:230px"></div><div class="cap" style="background:#fff">logo-icon.png · trên gradient</div></div>
    <div class="tile dark"><div class="in"><img src="data:image/png;base64,{{LOGO_ICON_W}}" style="width:210px"></div><div class="cap">logo-icon-white.png · nền tối</div></div>
  </div>
</section>

<section>
  <div class="shead"><h2>02 · Màu</h2><div class="note">Mã đúng theo bảng thương hiệu v2 · tên màu theo SoKinL · spark là điểm nhấn duy nhất: chữ đang nói, CTA, khoanh</div></div>
  <div class="colors">{{SWATCHES}}</div>
  <div class="gradbar" style="background:linear-gradient(90deg,{{BLUE}},{{VIOLET}})">gradient chính 135° · {{BLUE}} → {{VIOLET}}<span>Bản rộng sky → blue → violet chỉ cho banner/hero</span></div>
</section>

<section>
  <div class="shead"><h2>03 · Chữ</h2><div class="note">Be Vietnam Pro 800 / 500 (OFL) · Anton chỉ cho tiêu đề in hoa ≥ 64 px, đã kiểm đủ dấu</div></div>
  <div class="type">
    <div>
      <div class="spec">Tiết kiệm token với <span class="hl">Claude Code</span> &amp; DeepSeek</div>
      <div class="dia"><small>DẤU TIẾNG VIỆT · BVP 800</small>ẮẰẲẴẶ ẤẦẨẪẬ ỐỒỔỖỘ ỨỪỬỮỰ ĐẶNG</div>
      <div class="bodytxt">Một câu nói mơ hồ thành video đăng được: 1080×1920, 30 fps, phụ đề khớp từng chữ, nhạc có license. Chữ thân bài 500, cỡ 22–26 px, không dùng chữ mảnh dưới 18 px.</div>
    </div>
    <div class="cond-box">
      <div class="cond">Làm video 9:16<br>trong một lệnh</div>
      <div class="bodytxt" style="font-size:16px">Anton 400 · tiêu đề in hoa · không đặt cạnh phụ đề vì dấu dày</div>
    </div>
  </div>
</section>

<section>
  <div class="shead"><h2>04 · Phụ đề &amp; chuyển cảnh</h2><div class="note">Chữ đang nói tô spark + scale 1.06 · viền tối ~0.18× cỡ chữ · y 1290–1420 trên khung 1920 · không đè vùng an toàn</div></div>
  <div class="captions">
    <div class="frame">
      <div class="grain"></div><div class="who">Nền tối 0.7 · blur 6 px</div>
      <div class="pip"><img src="data:image/png;base64,{{LOGO_ICON_W}}"></div>
      <div class="cap-line">tiết kiệm <b>token</b><br>mỗi ngày</div>
      <div class="bar"></div>
    </div>
    <div>
      <div class="card" style="padding:26px 28px">
        <h3>Nhịp</h3>
        <p>Vào 14 khung, thoát 8 khung, so le 2 khung mỗi chữ. Chữ vào bằng blur 12→0, scale 1.08→1, y 24→0. Không dùng zoom punch quá 1.03.</p>
      </div>
      <div class="cap-note">
        <div class="card"><h3>Glow</h3><p>Lõi trắng + quầng sky ba lớp (blur 8/24/48). Nhấn mạnh nhất mới dùng quầng spark.</p></div>
        <div class="card"><h3>Grade</h3><p>Da ấm nhẹ, nền hậu cảnh tối 0.7 + blur 6 px, vignette 0.3, grain 0.05.</p></div>
      </div>
      <div class="wipes">{{WIPE}}</div>
      <div class="card safe">
        <div class="phone">
          <span class="zone ztop">170</span>
          <span class="zone zright"></span>
          <span class="zone zcap">phụ đề</span>
        </div>
        <div>
          <h3>Vùng an toàn 1080×1920</h3>
          <p>Không đặt chữ ở y &lt; 170 (thanh TikTok) và x &gt; 930 khi y &gt; 900 (cột nút). Watermark góc trên-trái cách mép 56 px.</p>
        </div>
        <div class="legend">
          <div><span class="dot" style="background:rgba(255,168,0,.55)"></span>170 px — thanh TikTok</div>
          <div><span class="dot" style="background:rgba(255,168,0,.35)"></span>930 px — cột nút phải</div>
          <div><span class="dot" style="background:rgba(0,180,255,.5)"></span>1290–1420 — dải phụ đề</div>
        </div>
      </div>
    </div>
  </div>
</section>

<section>
  <div class="shead"><h2>05 · Thẻ theme</h2><div class="note">Cảnh nói về sản phẩm mang tông hãng đó; phụ đề và PiP vẫn màu SoKinL</div></div>
  <div class="themes">
    <div class="th" style="background:{{T_CLAUDE_BG}};color:{{T_CLAUDE_FG}}">
      <div class="tl">Theme · claude</div>
      <div class="th-h">Tiết kiệm token<br>với Claude Code</div>
      <div class="th-p">Nền kem, mực đen ấm, nhấn cam đất. Chữ nhỏ trên nền kem dùng mực, không dùng accent.</div>
      <div class="swrow"><span class="chip" style="background:{{T_CLAUDE_BG}}">bg</span><span class="chip" style="background:{{T_CLAUDE_FG}};color:#fff">fg</span><span class="chip" style="background:{{T_CLAUDE_A}};color:#fff">ac</span></div>
      <div class="src">Đo 14/11/2026 · claude.com: #E3DACC · #141413 · #D97757 · tương phản mực/nền 13.31:1</div>
    </div>
    <div class="th" style="background:{{T_DEEPSEEK_BG}};color:{{T_DEEPSEEK_FG}};border-color:{{LIGHT}}">
      <div class="tl" style="color:{{T_DEEPSEEK_A}}">Theme · deepseek</div>
      <div class="th-h">Một lệnh,<br>một video dọc</div>
      <div class="th-p">Nền trắng, mực gần đen, nhấn xanh DeepSeek. Accent chỉ cho chữ lớn hoặc đồ hoạ.</div>
      <div class="swrow"><span class="chip" style="background:{{T_DEEPSEEK_BG}}">bg</span><span class="chip" style="background:{{T_DEEPSEEK_FG}};color:#fff">fg</span><span class="chip" style="background:{{T_DEEPSEEK_A}};color:#fff">ac</span></div>
      <div class="src">Đo 14/11/2026 · deepseek.com CSS: #FFFFFF · #0F0F0F · #4D6BFE · tương phản 19.17:1</div>
    </div>
  </div>
</section>

<section>
  <div class="shead"><h2>06 · Tông màu 2026</h2><div class="note">5 tông từ Pinterest Palette 2026 · base đúng mã trên ảnh · MỘT tông cho cả cảnh, đổi tông ở ranh giới cảnh bằng pixel wipe</div></div>
  <div class="pal">{{PALETTES}}</div>
</section>

<section>
  <div class="shead"><h2>07 · Editorial card</h2><div class="note">Bố cục thẻ tạp chí học từ ảnh Pinterest · 1080×1920 · áp cho thẻ giá, thẻ số liệu, thẻ mở đầu</div></div>
  <div class="edit">
    {{BIGCARD}}
    <div>
      <div class="specs">{{SPECS}}</div>
      <div class="ec-note">
        <h3>Luật một tông</h3>
        <p>Một cảnh chỉ dùng một tông 2026. Chữ lấy đúng token text/tag_text của tông đó, không đặt trắng trên base sáng (trắng trên cool_blue chỉ 1.19:1). Spark không dùng làm chữ nhỏ trong thẻ editorial, chỉ cho đồ hoạ hoặc chữ ≥ 40 px.</p>
      </div>
      <div class="sp dont">
        <h3>Không làm trong editorial card</h3>
        <ul>
          <li>Nền gradient hoặc trộn 2 tông trong cùng một cảnh</li>
          <li>Chữ trắng trên base sáng (cool_blue chỉ 1.19:1)</li>
          <li>Quá 3 nhãn, hoặc nhãn dài quá 22 ký tự</li>
          <li>Đổ bóng, viền, sticker lạ ngoài motif 4 ô vuông</li>
        </ul>
      </div>
    </div>
  </div>
</section>

<footer>
  <div class="col"><b>Nguồn sự thật</b> · brand.json (màu, tên màu, 5 tông 2026, layout, motion, safe area)<br>Ảnh: logo-full.png · logo-icon.png · logo-icon-white.png (2048 / 1024 px, RGBA)</div>
  <div class="col" style="text-align:center"><b>Font</b> · Be Vietnam Pro 800/500 + Anton · OFL 1.1<br>Giấy phép: fonts/OFL-BeVietnamPro.txt · fonts/OFL-Anton.txt</div>
  <div class="col" style="text-align:right"><b>Còn lại</b> · logo vector (SVG) · watermark động<br>component editorial_card cho HyperFrames</div>
</footer>

</div></body></html>
"""

html = (
    HTML.replace("{{FONT_DISPLAY}}", FONT["display"])
    .replace("{{FONT_BODY}}", FONT["body"])
    .replace("{{FONT_CONDENSED}}", FONT["condensed"])
    .replace("{{LOGO_FULL}}", LOGO_FULL)
    .replace("{{LOGO_ICON_W}}", LOGO_ICON_W)
    .replace("{{LOGO_ICON}}", LOGO_ICON)
    .replace("{{SWATCHES}}", "".join(swatch(*s) for s in SWATCHES) + grad_swatch())
    .replace("{{PALETTES}}", "".join(palette_col(*m) for m in MINI))
    .replace("{{BIGCARD}}", big_card())
    .replace("{{SPECS}}", "".join(spec_card(t, d) for t, d in SPECS))
    .replace("{{WIPE}}", WIPE)
    .replace("{{T_CLAUDE_BG}}", D["themes"]["claude"]["bg"])
    .replace("{{T_CLAUDE_FG}}", D["themes"]["claude"]["fg"])
    .replace("{{T_CLAUDE_A}}", D["themes"]["claude"]["accent"])
    .replace("{{T_DEEPSEEK_BG}}", D["themes"]["deepseek"]["bg"])
    .replace("{{T_DEEPSEEK_FG}}", D["themes"]["deepseek"]["fg"])
    .replace("{{T_DEEPSEEK_A}}", D["themes"]["deepseek"]["accent"])
    .replace("{{INK_DEEP}}", C["ink_deep"])
    .replace("{{INK}}", C["ink"])
    .replace("{{PAPER}}", C["paper"])
    .replace("{{NAVY}}", C["navy"])
    .replace("{{LIGHT}}", C["light"])
    .replace("{{BLUE}}", C["blue"])
    .replace("{{SKY}}", C["sky"])
    .replace("{{VIOLET}}", C["violet"])
    .replace("{{SPARK}}", C["spark"])
    .replace("{{SLATE}}", C["slate"])
)

out = B / "tools/brand-sheet.html"
out.write_text(html, encoding="utf-8")
print("HTML", out, len(html))
