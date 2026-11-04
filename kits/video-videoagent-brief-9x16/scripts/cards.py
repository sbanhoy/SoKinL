"""Sinh card chữ 1080x1920 PNG (RGBA) bằng PIL — ffmpeg bản này không có drawtext."""
import json, sys
from PIL import Image, ImageDraw, ImageFont

BOLD = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
REG = "/System/Library/Fonts/Supplemental/Arial.ttf"
W, H = 1080, 1920

def font(path, size):
    return ImageFont.truetype(path, size)

def card(title, sub, kicker="TECH-BRIEF"):
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    # dải tối dưới để chữ đọc được trên mọi b-roll
    d.rectangle([0, 1060, W, 1600], fill=(8, 10, 18, 120))
    # vạch accent
    d.rectangle([64, 1108, 128, 1116], fill=(139, 233, 253, 255))
    d.text((64, 1136), title.upper(), font=font(BOLD, 82), fill=(255, 255, 255, 255))
    d.text((64, 1268), sub, font=font(REG, 46), fill=(139, 233, 253, 255))
    # kicker trên cùng
    d.text((64, 120), kicker, font=font(BOLD, 34), fill=(255, 255, 255, 170))
    return img

cards = json.load(open(sys.argv[1]))
for i, (title, sub) in enumerate(cards, 1):
    card(title, sub).save(f"txt/card-{i:02d}.png")
print(f"{len(cards)} card")
