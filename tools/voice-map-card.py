#!/usr/bin/env python3
"""voice-map-card.py — dựng 1 ảnh PNG bảng chọn giọng (điện thoại đọc được), từ số đo thật.

Nguồn: out/voice-samples/qc-report.json (do tools/voice-qc.py sinh) + voice-map.json.
Ra: out/voice-samples/chon-giong.png

  python3 tools/voice-map-card.py [--out path.png]
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

WS = Path(__file__).resolve().parent.parent
QC = WS / "out" / "voice-samples" / "qc-report.json"
VOICE_MAP = Path.home() / ".claude/skills/ds-tao-video/scripts/voice-map.json"
FONT = "/System/Library/Fonts/Supplemental/Arial Unicode.ttf"

W = 1080
BG = (15, 17, 21)
INK = (232, 234, 238)
MUTE = (138, 147, 166)
MINT = (110, 231, 183)
AMBER = (250, 204, 120)
RED = (248, 113, 113)
LINE = (38, 42, 51)


def font(sz, bold=False):
    f = ImageFont.truetype(FONT, sz)
    try:
        f.set_variation_by_name("Bold" if bold else "Regular")
    except Exception:
        pass
    return f


def main():
    out = Path(sys.argv[sys.argv.index("--out") + 1]) if "--out" in sys.argv else \
        WS / "out" / "voice-samples" / "chon-giong.png"
    rows = json.loads(QC.read_text("utf8"))["rows"]
    vmap = json.loads(VOICE_MAP.read_text("utf8"))
    by = {r["voice"]: r for r in rows}

    assigned = []
    for prof, entry in (vmap.get("profiles") or {}).items():
        voice = entry if isinstance(entry, str) else entry.get("voice", "")
        if not voice or voice.startswith("("):
            continue
        assigned.append((prof, voice))

    pad = 44
    f_h1, f_h2, f_th, f_cell, f_small = font(40, True), font(22), font(24, True), font(26), font(22)
    row_h = 54
    used = [v for _, v in assigned if v in by]
    n_head = 3
    height = pad + 60 + 46 + 60 + (n_head + len(assigned)) * row_h + 90 + 40 + len(
        [v for v in by if v not in used]) * 34 + 110

    img = Image.new("RGB", (W, height), BG)
    d = ImageDraw.Draw(img)
    y = pad

    d.text((pad, y), "GIỌNG VieNeu — CHỌN THEO LOẠI VIDEO", font=f_h1, fill=INK)
    y += 58
    d.text((pad, y), "số đo thật bằng tools/voice-qc.py: cao độ nền F0 (Hz) và tốc độ đọc (ký tự/giây)",
           font=f_h2, fill=MUTE)
    y += 56

    cols = [(pad, "loại video"), (pad + 330, "giọng"), (pad + 560, "F0"), (pad + 680, "tốc"), (pad + 790, "so với nhãn")]
    for x, label in cols:
        d.text((x, y), label, font=f_th, fill=MUTE)
    y += 6
    d.line([(pad, y + 34), (W - pad, y + 34)], fill=LINE, width=2)
    y += 46

    for prof, voice in assigned:
        r = by.get(voice)
        d.text((cols[0][0], y), prof, font=f_cell, fill=INK)
        d.text((cols[1][0], y), voice, font=f_cell, fill=AMBER)
        if not r:
            d.text((cols[2][0], y), "thiếu mẫu", font=f_cell, fill=RED)
        else:
            d.text((cols[2][0], y), f"{r['f0_median']:.0f}", font=f_cell, fill=INK)
            d.text((cols[3][0], y), f"{r['chars_per_sec']:.0f}", font=f_cell, fill=INK)
            ok = r["measured_gender"] in ("?", r["claimed_gender"])
            note = "khớp" if r["measured_gender"] == r["claimed_gender"] else ("chưa chắc" if r["measured_gender"] == "?" else "LỆCH")
            d.text((cols[4][0], y), note, font=f_cell, fill=MINT if ok else (AMBER if note == "chưa chắc" else RED))
        y += row_h

    y += 34
    d.line([(pad, y), (W - pad, y)], fill=LINE, width=2)
    y += 26
    d.text((pad, y), "CÒN LẠI — chưa gán cho loại video nào", font=f_th, fill=MUTE)
    y += 44
    rest = [v for v in by if v not in used]
    for i, v in enumerate(rest):
        r = by[v]
        x = pad + (i % 2) * 500
        yy = y + (i // 2) * 34
        d.text((x, yy), f"{v}  ·  {r['f0_median']:.0f} Hz  ·  {r['claimed_gender']}",
               font=f_small, fill=INK if r["measured_gender"] in ("?", r["claimed_gender"]) else RED)
    y += ((len(rest) + 1) // 2) * 34 + 40

    d.text((pad, y), "Sửa giọng: ~/.claude/skills/ds-tao-video/scripts/voice-map.json — kit tự theo.", font=f_small, fill=MUTE)
    y += 30
    d.text((pad, y), "Nghe: out/voice-samples/nghe-thu-25-giong.mp3 (3,1 phút, đọc tên từng giọng).",
           font=f_small, fill=MUTE)

    out.parent.mkdir(parents=True, exist_ok=True)
    img.save(out)
    print(f"XONG: {out} ({img.width}×{img.height}) — {len(assigned)} loại video, {len(rest)} giọng còn lại")


if __name__ == "__main__":
    main()
