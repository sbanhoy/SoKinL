#!/usr/bin/env python3
"""prep_breakdown.py - chuan bi tu lieu hoc sau cho cac video mau da chon (may lam, 0 token).
Chay: python3 prep_breakdown.py 03 04 05 ...   (so ref; thu tu = P01, P02, ...)
Ghi:  skill_knowledge/Breakdowns/work/Pxx/{frames_NN.jpg, strips_NN.jpg, transcript.json, words.txt,
      palette.json, board.json, meta.json} + logs/prep.STATUS
"""
import glob, json, os, re, subprocess, sys, time
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "skill_knowledge", "Breakdowns", "work")
STATUS = os.path.join(ROOT, "logs", "prep.STATUS")
FONT = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 26)
os.environ["PATH"] = "/opt/homebrew/bin:" + os.environ.get("PATH", "")


def run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def status(line):
    with open(STATUS, "a") as f:
        f.write("%s %s\n" % (time.strftime("%H:%M:%S"), line))


def sheet(cells, cols, cw, ch, lh, path):
    """cells = [(label, image_path)] ; ve luoi co nhan."""
    rows = (len(cells) + cols - 1) // cols
    im = Image.new("RGB", (cols * cw, rows * (ch + lh)), (20, 17, 15))
    d = ImageDraw.Draw(im)
    for i, (label, p) in enumerate(cells):
        x, y = (i % cols) * cw, (i // cols) * (ch + lh)
        try:
            fr = Image.open(p)
            fr.thumbnail((cw - 4, ch))
            im.paste(fr, (x + (cw - fr.width) // 2, y + lh))
        except Exception:
            pass
        d.text((x + 6, y + 3), label, fill=(242, 193, 78), font=FONT)
    im.save(path, quality=82)


def strip_sheet(rows, path, fw=250, fh=444, lh=34, n=8):
    im = Image.new("RGB", (n * fw, len(rows) * (fh + lh)), (20, 17, 15))
    d = ImageDraw.Draw(im)
    for r, (label, files) in enumerate(rows):
        y = r * (fh + lh)
        d.text((6, y + 4), label, fill=(242, 193, 78), font=FONT)
        for k, p in enumerate(files[:n]):
            try:
                fr = Image.open(p)
                fr.thumbnail((fw - 4, fh))
                im.paste(fr, (k * fw + (fw - fr.width) // 2, y + lh))
            except Exception:
                pass
    im.save(path, quality=82)


def palette(files):
    tiles = [Image.open(p).convert("RGB").resize((48, 48)) for p in files[::2][:80]]
    mos = Image.new("RGB", (48 * len(tiles), 48))
    for i, t in enumerate(tiles):
        mos.paste(t, (i * 48, 0))
    q = mos.quantize(colors=10, method=Image.MEDIANCUT)
    pal = q.getpalette()
    counts = sorted(q.getcolors(), reverse=True)
    total = sum(c for c, _ in counts)
    return [{"hex": "#%02X%02X%02X" % tuple(pal[i * 3:i * 3 + 3]), "share": round(c / total, 3)} for c, i in counts]


def main():
    refs = {r["id"]: r for r in json.load(open(os.path.join(ROOT, "refs.json"), encoding="utf-8"))}
    board_all = {}
    bp = os.path.join(ROOT, "bang-gu", "xep-muc.json")
    if os.path.exists(bp):
        board_all = json.load(open(bp, encoding="utf-8"))
    cache = os.path.expanduser("~/.cache/whisper")
    model = next((m for m in ("medium", "small", "base") if os.path.exists(os.path.join(cache, m + ".pt"))), "base")
    # MTH_PSTART=11 python3 prep_breakdown.py 57  -> ghi P11 (them video, khong chay lai P01..P10)
    for pi, num in enumerate(sys.argv[1:], int(os.environ.get("MTH_PSTART", "1"))):
        rid, pid = "ref_%02d" % int(num), "P%02d" % pi
        r = refs[rid]
        src = glob.glob(os.path.join(ROOT, "ref_raw", "*_%s.mp4" % r["code"]))[0]
        d = os.path.join(OUT, pid)
        tmp = os.path.join(d, "tmp")
        os.makedirs(tmp, exist_ok=True)
        t0 = time.time()
        # 1) khung 2 fps
        run(["ffmpeg", "-y", "-v", "error", "-i", src, "-vf", "fps=2,scale=540:-2", "-q:v", "4", os.path.join(tmp, "fr_%04d.jpg")])
        frs = sorted(glob.glob(os.path.join(tmp, "fr_*.jpg")))
        horiz = r["w"] > r["h"]
        cw, ch, cols, per = (640, 360, 3, 15) if horiz else (400, 711, 5, 20)
        nsheet = 0
        for s in range(0, len(frs), per):
            nsheet += 1
            cells = [("%.1fs" % ((s + i) * 0.5), p) for i, p in enumerate(frs[s:s + per])]
            sheet(cells, cols, cw, ch, 34, os.path.join(d, "frames_%02d.jpg" % nsheet))
        # 2) diem doi canh + dai 8 khung (10 fps) quanh moi diem
        sc = run(["ffmpeg", "-v", "info", "-i", src, "-vf", "select='gt(scene,0.25)',showinfo", "-an", "-f", "null", "-"])
        times = [float(x) for x in re.findall(r"pts_time:([0-9.]+)", sc.stderr)]
        cuts = []
        for t in times:
            if not cuts or t - cuts[-1] >= 0.8:
                cuts.append(t)
        cuts = [0.0] + [c for c in cuts if c > 0.5]
        cuts = cuts[:42]
        rows = []
        for ci, t in enumerate(cuts, 1):
            pat = os.path.join(tmp, "st_%02d_%%02d.jpg" % ci)
            run(["ffmpeg", "-y", "-v", "error", "-ss", "%.3f" % max(0, t - 0.1), "-i", src,
                 "-vf", "fps=10,scale=%s" % ("444:-2" if horiz else "250:-2"), "-frames:v", "8", "-q:v", "5", pat])
            rows.append(("cut %02d @ %.1fs  (8 khung, moi khung 0.1 s)" % (ci, t), sorted(glob.glob(pat.replace("%02d.jpg", "*.jpg")))))
        nstrip = 0
        per_s = 6
        for s in range(0, len(rows), per_s):
            nstrip += 1
            if horiz:
                strip_sheet(rows[s:s + per_s], os.path.join(d, "strips_%02d.jpg" % nstrip), fw=250, fh=141)
            else:
                strip_sheet(rows[s:s + per_s], os.path.join(d, "strips_%02d.jpg" % nstrip))
        # 3) mau
        json.dump(palette(frs), open(os.path.join(d, "palette.json"), "w"), indent=1)
        # 4) loi thoai tung tu
        w = run(["whisper", src, "--model", model, "--language", "en", "--word_timestamps", "True",
                 "--output_format", "json", "--output_dir", tmp, "--fp16", "False"])
        wj = glob.glob(os.path.join(tmp, "*.json"))
        words = []
        if wj:
            tj = json.load(open(wj[0], encoding="utf-8"))
            for seg in tj.get("segments", []):
                for x in seg.get("words", []):
                    words.append({"t0": round(x["start"], 2), "t1": round(x["end"], 2), "w": x["word"].strip()})
            json.dump({"model": model, "text": tj.get("text", "").strip(), "words": words},
                      open(os.path.join(d, "transcript.json"), "w", encoding="utf-8"), ensure_ascii=False)
            open(os.path.join(d, "words.txt"), "w", encoding="utf-8").write(
                "\n".join("%.2f %s" % (x["t0"], x["w"]) for x in words) + "\n")
        # 5) khung anh Long chon + muc
        board = [{"sec": int(k.split("/")[1]) - 1, "group": v["group"], "note": v.get("note", "")}
                 for k, v in sorted(board_all.items(), key=lambda kv: int(kv[0].split("/")[1])) if k.startswith(rid + "/")]
        json.dump(board, open(os.path.join(d, "board.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        json.dump({"pid": pid, "ref": rid, "url": r["url"], "date": r["date"], "dur": r["dur"], "w": r["w"], "h": r["h"],
                   "title": r["title"], "cuts": [round(c, 2) for c in cuts], "frame_sheets": nsheet, "strip_sheets": nstrip,
                   "whisper_model": model, "words": len(words)}, open(os.path.join(d, "meta.json"), "w", encoding="utf-8"),
                  ensure_ascii=False, indent=1)
        for f in glob.glob(os.path.join(tmp, "*")):
            os.remove(f)  # file tam do chinh script nay tao
        os.rmdir(tmp)
        status("%s %s %s frames=%d cuts=%d sheets=%d+%d words=%d sec=%d" % (
            "ok" if words and nsheet else "FAIL", pid, rid, len(frs), len(cuts), nsheet, nstrip, len(words), time.time() - t0))
    status("done")


if __name__ == "__main__":
    main()
