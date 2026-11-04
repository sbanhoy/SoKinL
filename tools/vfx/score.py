#!/usr/bin/env python3
"""Chấm 6 hiệu ứng theo rubric 20 tiêu chí: mỗi lần 10 tiêu chí, trả lời nhị phân."""
import base64, json, re, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
RUBRIC = ROOT / "docs/superpowers/specs/2026-11-02-rubric-6-hieu-ung.md"
REF = ROOT / "tmp/ref/heros"
OUT = ROOT / "out/vfx-demo"
KEY = [l.split("=", 1)[1].strip().strip('"').strip("'")
       for l in open(ROOT / ".agents/state/gemini-provider.env") if "ADMIN_API_KEY" in l][0]
API = "http://127.0.0.1:9788/v1/chat/completions"
NAMES = {1: "over-the-shoulder", 2: "glass-graph", 3: "freeze-frame",
         4: "tier-list", 5: "text-behind", 6: "color-grade"}


def parse_rubric():
    text = RUBRIC.read_text()
    out = {}
    for i, b in enumerate(re.split(r"^## ", text, flags=re.M)[1:], start=1):
        out[i] = [m.group(2) for m in (re.match(r"\|\s*(\d+)\s*\|\s*(.+?)\s*\|", l)
                                       for l in b.splitlines()) if m]
    return out


def pair(k):
    ref = Image.open(REF / f"e{k}.jpg").convert("RGB").resize((540, 960), Image.LANCZOS)
    mine = Image.open(OUT / f"e{k}.png").convert("RGB").resize((540, 960), Image.LANCZOS)
    c = Image.new("RGB", (1092, 960), (10, 10, 12))
    c.paste(ref, (0, 0)); c.paste(mine, (552, 0))
    c.save(f"/tmp/pair{k}.jpg", quality=86)


def ask(k, items, offset, attempt=0):
    crit = "\n".join(f"{i+1+offset}. {c}" for i, c in enumerate(items))
    prompt = ("Ảnh: nửa TRÁI là frame MẪU của video gốc, nửa PHẢI là bản RENDER cần chấm.\n"
              "Với TỪNG tiêu chí, chỉ trả ĐẠT hoặc KHÔNG, kèm 1 câu bằng chứng nhìn thấy ở nửa phải. "
              "Không dùng mức trung gian. Không có bằng chứng thì trả KHÔNG. "
              "Nếu tiêu chí chỉ chấm được trên video động thì trả ĐỘNG.\n\n"
              f"{crit}\n\nĐịnh dạng mỗi dòng: `số. ĐẠT|KHÔNG|ĐỘNG — bằng chứng`")
    img = base64.b64encode(Path(f"/tmp/pair{k}.jpg").read_bytes()).decode()
    body = {"model": "gemini-3.8-flash-high", "temperature": 0,
            "messages": [{"role": "user", "content": [
                {"type": "text", "text": prompt},
                {"type": "image_url", "image_url": {"url": "data:image/jpeg;base64," + img}}]}]}
    req = urllib.request.Request(API, data=json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json", "Authorization": "Bearer " + KEY})
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            txt = json.load(r)["choices"][0]["message"]["content"]
    except Exception:
        if attempt < 2:
            time.sleep(5); return ask(k, items, offset, attempt + 1)
        raise
    rows = []
    for line in txt.splitlines():
        m = re.match(r"\s*(\d+)\.\s*(ĐẠT|KHÔNG|ĐỘNG)\s*[—\-–:]*\s*(.*)", line.strip())
        if m:
            n = int(m.group(1))
            s = {"ĐẠT": 1, "KHÔNG": 0, "ĐỘNG": -1}[m.group(2)]
            rows.append({"id": n, "s": s, "why": m.group(3).strip()[:120]})
    return rows


def one(k, items):
    a = ask(k, items[:10], 0)
    b = ask(k, items[10:], 10)
    rows = {r["id"]: r for r in a + b}
    for i in range(1, 21):
        rows.setdefault(i, {"id": i, "s": -1, "why": "không chấm được"})
    return k, [rows[i] for i in range(1, 21)]


def scorecard(results):
    W, ROW, HEAD = 1200, 172, 122
    img = Image.new("RGB", (W, HEAD + ROW * 6 + 16), (16, 16, 18))
    d = ImageDraw.Draw(img)
    f_big = ImageFont.truetype("/System/Library/Fonts/SFNS.ttf", 34)
    f = ImageFont.truetype("/System/Library/Fonts/SFNS.ttf", 24)
    f_sm = ImageFont.truetype("/System/Library/Fonts/SFNS.ttf", 17)
    d.text((26, 28), "CHẤM 6 HIỆU ỨNG THEO RUBRIC 20 TIÊU CHÍ", font=f_big, fill=(255, 255, 255))
    d.text((26, 74), "xanh = đạt · đỏ = trượt · xám = chỉ chấm được trên video động",
           font=f_sm, fill=(150, 150, 158))
    for i, k in enumerate(sorted(results)):
        y = HEAD + i * ROW
        rows = {r["id"]: r for r in results[k]}
        ok = sum(1 for r in rows.values() if r["s"] == 1)
        done = sum(1 for r in rows.values() if r["s"] >= 0)
        d.text((26, y + 6), f"/{NAMES[k]}", font=f, fill=(255, 255, 255))
        d.text((26, y + 42), f"{ok}/{done}", font=f_big, fill=(226, 112, 58))
        for j in range(1, 21):
            s = rows[j]["s"]
            x = 250 + (j - 1) * 46
            col = {1: (110, 200, 130), 0: (200, 80, 70), -1: (72, 72, 80)}[s]
            d.rounded_rectangle([x, y + 14, x + 40, y + 56], radius=8, fill=col)
            d.text((x + 13, y + 22), str(j), font=f_sm, fill=(14, 14, 16))
        pct = ok / done if done else 0
        bx, by, bw = 250, y + 94, 900
        d.rounded_rectangle([bx, by, bx + bw, by + 14], radius=7, fill=(45, 45, 52))
        d.rounded_rectangle([bx, by, bx + int(bw * pct), by + 14], radius=7,
                            fill=(110, 200, 130) if pct >= .85 else (230, 180, 70) if pct >= .6 else (200, 80, 70))
        d.text((bx + bw - 92, y + 6), f"{pct*100:.0f}%", font=f, fill=(220, 220, 226))
    img.save(OUT / "scorecard.png")
    print("scorecard", img.size)


if __name__ == "__main__":
    rubric = parse_rubric()
    for k in rubric:
        pair(k)
    with ThreadPoolExecutor(max_workers=2) as ex:
        res = dict(ex.map(lambda k: one(k, rubric[k]), sorted(rubric)))
    (OUT / "scores.json").write_text(json.dumps(res, ensure_ascii=False, indent=1))
    scorecard(res)
    for k in sorted(res):
        ok = sum(1 for r in res[k] if r["s"] == 1)
        done = sum(1 for r in res[k] if r["s"] >= 0)
        fails = [r["id"] for r in res[k] if r["s"] == 0]
        print(f"{k} /{NAMES[k]}: {ok}/{done} trượt={fails}")
