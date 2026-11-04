#!/usr/bin/env python3
"""make-text.py — dựng overlay chữ trong suốt (1080 rộng) cho kit unboxing.
Dùng: python3 make-text.py "<text>" <out.png> [fontsize]
Vì ffmpeg trên máy không có drawtext, chữ được render bằng PIL rồi overlay.
"""
import sys, textwrap
from PIL import Image, ImageDraw, ImageFont

FONT = "/System/Library/Fonts/Supplemental/Arial Unicode.ttf"
W = 1080
MAXW = 900
PAD = 26

def main():
    text, out = sys.argv[1], sys.argv[2]
    size = int(sys.argv[3]) if len(sys.argv) > 3 else 62
    font = ImageFont.truetype(FONT, size)
    probe = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
    lines = []
    for raw in text.split("\n"):
        words, cur = raw.split(), ""
        for w in words:
            t = (cur + " " + w).strip()
            if probe.textlength(t, font=font) <= MAXW - PAD * 2:
                cur = t
            else:
                if cur:
                    lines.append(cur)
                cur = w
        if cur:
            lines.append(cur)
    lh = int(size * 1.28)
    h = lh * len(lines) + PAD * 2
    img = Image.new("RGBA", (W, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    box_w = max(probe.textlength(l, font=font) for l in lines) + PAD * 2
    x0 = (W - box_w) / 2
    d.rounded_rectangle([x0, 0, x0 + box_w, h], radius=18, fill=(0, 0, 0, 120))
    for i, l in enumerate(lines):
        tw = probe.textlength(l, font=font)
        d.text(((W - tw) / 2, PAD + i * lh), l, font=font, fill=(255, 255, 255, 255))
    img.save(out)

if __name__ == "__main__":
    main()
