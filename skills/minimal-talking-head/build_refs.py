#!/usr/bin/env python3
"""build_refs.py - sap video mau theo ngay dang, tao ban 540p, trich khung 1 khung/giay + luoi.
Chay: python3 build_refs.py [--only N]   (N = so video dau tien, de thu)
Doc:  ref_raw/*.mp4 + *.info.json      Ghi: Reference folder/ref_NN.mp4, skill_knowledge/frames/ref_NN/{f,t}_XXX.jpg,
      skill_knowledge/frames/sheets/ref_NN.jpg, refs.json, logs/build.STATUS
"""
import glob, json, os, subprocess, sys, time

ROOT = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(ROOT, "ref_raw")
REF = os.path.join(ROOT, "Reference folder")
FR = os.path.join(ROOT, "skill_knowledge", "frames")
SHEETS = os.path.join(FR, "sheets")
STATUS = os.path.join(ROOT, "logs", "build.STATUS")


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def probe(path):
    r = run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_type,width,height",
             "-of", "json", path])
    try:
        j = json.loads(r.stdout)
    except ValueError:
        return None
    st = j.get("streams", [])
    v = [s for s in st if s.get("codec_type") == "video"]
    a = [s for s in st if s.get("codec_type") == "audio"]
    if not v:
        return None
    return {"dur": round(float(j.get("format", {}).get("duration", 0) or 0), 2),
            "w": v[0].get("width", 0), "h": v[0].get("height", 0), "audio": bool(a)}


def status(line):
    with open(STATUS, "a") as f:
        f.write(line + "\n")


def main():
    only = int(sys.argv[sys.argv.index("--only") + 1]) if "--only" in sys.argv else None
    for d in (REF, FR, SHEETS, os.path.dirname(STATUS)):
        os.makedirs(d, exist_ok=True)
    items = []
    for mp4 in glob.glob(os.path.join(RAW, "*.mp4")):
        base = mp4[:-4]
        if ".fdash" in os.path.basename(mp4):
            continue  # manh chua ghep
        info = {}
        if os.path.exists(base + ".info.json"):
            with open(base + ".info.json", encoding="utf-8") as f:
                info = json.load(f)
        p = probe(mp4)
        if not p or not p["audio"] or p["dur"] < 3:
            status("BAD %s %s" % (os.path.basename(mp4), p))
            continue
        items.append({"code": info.get("id") or os.path.basename(base).split("_", 1)[-1],
                      "ts": info.get("timestamp") or 0, "date": info.get("upload_date") or "",
                      "title": (info.get("description") or info.get("title") or "").strip().replace("\n", " ")[:140],
                      "likes": info.get("like_count"), "src": mp4, **p})
    items.sort(key=lambda x: (x["ts"], x["code"]), reverse=True)
    if only:
        items = items[:only]
    t0 = time.time()
    for i, it in enumerate(items, 1):
        rid = "ref_%02d" % i
        it["id"] = rid
        it["url"] = "https://www.instagram.com/reel/%s/" % it["code"]
        out = os.path.join(REF, rid + ".mp4")
        fdir = os.path.join(FR, rid)
        os.makedirs(fdir, exist_ok=True)
        if not os.path.exists(out):
            run(["ffmpeg", "-y", "-v", "error", "-i", it["src"],
                 "-vf", "scale=w=540:h=960:force_original_aspect_ratio=decrease:force_divisible_by=2",
                 "-c:v", "libx264", "-crf", "26", "-preset", "veryfast", "-pix_fmt", "yuv420p",
                 "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", out])
        if not glob.glob(os.path.join(fdir, "f_*.jpg")):
            run(["ffmpeg", "-y", "-v", "error", "-i", it["src"], "-filter_complex",
                 "[0:v]fps=1,split=2[a][b];[a]scale=1080:-2[f];[b]scale=270:-2[t]",
                 "-map", "[f]", "-q:v", "4", os.path.join(fdir, "f_%03d.jpg"),
                 "-map", "[t]", "-q:v", "5", os.path.join(fdir, "t_%03d.jpg")])
        n = len(glob.glob(os.path.join(fdir, "f_*.jpg")))
        it["frames"] = n
        sheet = os.path.join(SHEETS, rid + ".jpg")
        if n and not os.path.exists(sheet):
            cols = 12
            rows = (n + cols - 1) // cols
            run(["ffmpeg", "-y", "-v", "error", "-start_number", "1", "-i", os.path.join(fdir, "t_%03d.jpg"),
                 "-vf", "scale=180:-2,tile=%dx%d:padding=4:margin=4" % (cols, rows), "-frames:v", "1", "-q:v", "5", sheet])
        ok = os.path.exists(out) and n > 0
        status("%s %s %s %ss %sx%s frames=%d" % ("ok" if ok else "FAIL", rid, it["code"], it["dur"], it["w"], it["h"], n))
        it.pop("src", None)
    with open(os.path.join(ROOT, "refs.json"), "w", encoding="utf-8") as f:
        json.dump(items, f, ensure_ascii=False, indent=1)
    status("done n=%d sec=%d" % (len(items), time.time() - t0))


if __name__ == "__main__":
    main()
