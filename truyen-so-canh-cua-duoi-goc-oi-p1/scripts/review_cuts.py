"""Cut sheet for gate B / C: the joins between scenes, where most transition bugs live (helper of review-ui.py --cuts).

One row per scene boundary, two frames each: GAP seconds before the boundary (last look of scene N) and GAP seconds after it
(first look of scene N+1). Frames come from `hyperframes snapshot` (gate B, before any render) or, with an MP4, from ffmpeg
(gate C, fast, and it shows what was really rendered). Pillow is needed for the sheet.
"""
import json
import pathlib
import re
import shutil
import subprocess

GAP = 0.12          # seconds on each side of a boundary; about 3 frames at 25-30 fps
MP4_SLACK = 0.75    # an MP4 whose length differs from the plan by more than this was not rendered from the current timing
THUMB_H = 300       # height of one thumbnail on the sheet, in px
CHECKLIST = [
    "Nothing flashes, goes blank or shows the wrong layer for a frame at a join.",
    "No element pops in or out: it eases, or hides under a wipe.",
    "No word or number is cut in half; the last frame of a scene is not a half-finished reveal.",
    "The 'after' frame of each row looks like the start of the next scene, not a leftover of the previous one.",
]


def boundaries(plan):
    """[{index, from, to, t}] for every join: the start of each section after the first (explainer sections or motion scenes)."""
    secs = plan["sections"]
    return [{"index": i, "from": secs[i - 1]["id"], "to": secs[i]["id"], "t": round(secs[i]["start"], 3)} for i in range(1, len(secs))]


def wanted_times(cut):
    return [round(max(0.0, cut["t"] - GAP), 3), round(cut["t"] + GAP, 3)]


def media_duration(mp4):
    p = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mp4)],
                       capture_output=True, text=True)
    try:
        return float(p.stdout.strip())
    except ValueError:
        return None


def frames_from_mp4(mp4, times, dest, errors):
    """One PNG per time with ffmpeg (input seek is frame-accurate when re-encoding). {time: path}"""
    found = {}
    for t in sorted(set(times)):
        out = dest / f"cut-at-{t:.3f}s.png"
        p = subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.3f}", "-i", str(mp4), "-frames:v", "1", str(out)],
                           capture_output=True, text=True)
        if p.returncode != 0 or not out.is_file() or out.stat().st_size == 0:
            errors.append(f"ffmpeg could not read a frame at {t} s of {pathlib.Path(mp4).name}: {p.stderr.strip()[-200:]}")
        else:
            found[t] = out
    return found


def frames_from_snapshots(times, dest, run_hyperframes, proj, errors):
    """hyperframes snapshot --at into its own folder (never snapshots/, which gate B keeps to exactly one frame per time)."""
    code, out = run_hyperframes(["snapshot", "--at", ",".join(str(t) for t in sorted(set(times))), "--no-end",
                                 "--describe", "false", "-o", str(pathlib.Path(dest).resolve())], proj)
    if code != 0:
        errors.append(f"hyperframes snapshot failed: {out[-400:]}")
    shots = {}
    for f in dest.glob("*.png"):
        m = re.search(r"-at-(\d+(?:\.\d+)?)s\.png$", f.name)
        if m:
            shots[float(m.group(1))] = f
    found = {}
    for t in set(times):
        near = [k for k in shots if abs(k - t) < 0.006]
        if near:
            found[t] = shots[near[0]]
        elif code == 0:
            errors.append(f"no snapshot at {t} s")
    return found


def sheet(rows, dest):
    """rows = [(label, before_png, after_png)] -> one JPEG, one row per cut."""
    from PIL import Image, ImageDraw
    pairs = []
    for label, a, b in rows:
        ims = []
        for f in (a, b):
            im = Image.open(f).convert("RGB")
            im = im.resize((max(1, round(im.width * THUMB_H / im.height)), THUMB_H))
            ims.append(im)
        pairs.append((label, ims))
    label_w, pad = 230, 10
    width = label_w + max(sum(i.width for i in ims) for _, ims in pairs) + 3 * pad
    out = Image.new("RGB", (width, len(pairs) * (THUMB_H + pad) + pad), (24, 24, 24))
    draw = ImageDraw.Draw(out)
    for n, (label, ims) in enumerate(pairs):
        y = pad + n * (THUMB_H + pad)
        for k, line in enumerate(label):
            draw.text((pad, y + 6 + k * 16), line, fill=(235, 235, 235))
        x = label_w + pad
        for im in ims:
            out.paste(im, (x, y))
            x += im.width + pad
    out.save(dest, quality=85)


def build(proj, plan, mp4, run_hyperframes):
    """Takes the frames and writes review/cuts-sheet.jpg. Returns (info, errors); info = {count, times, sheet, source}."""
    errors, cuts = [], boundaries(plan)
    review = pathlib.Path(proj) / "review"
    review.mkdir(exist_ok=True)
    (review / "cuts-sheet.jpg").unlink(missing_ok=True)  # never leave the sheet of an earlier run next to a failed one
    work = review / "cuts-frames"
    shutil.rmtree(work, ignore_errors=True)
    work.mkdir()
    if not cuts:
        return {"count": 0, "times": [], "source": "mp4" if mp4 else "snapshot"}, ["the composition has a single scene: no cuts to check"]
    times = [t for c in cuts for t in wanted_times(c)]
    if mp4:
        if not pathlib.Path(mp4).is_file():
            return {"count": len(cuts)}, [f"no MP4 at {mp4}"]
        length = media_duration(mp4)
        if length is None:
            errors.append(f"ffprobe cannot read {pathlib.Path(mp4).name}")
        elif abs(length - plan["total"]) > MP4_SLACK:
            errors.append(f"the MP4 is {length:.1f} s long, the composition {plan['total']:.1f} s: it is stale, render again")
        found = frames_from_mp4(mp4, times, work, errors)
    else:
        found = frames_from_snapshots(times, work, run_hyperframes, proj, errors)
    rows = []
    for c in cuts:
        a, b = (found.get(t) for t in wanted_times(c))
        if a and b:
            rows.append(([f"cut {c['index']}: {c['from']}", f"-> {c['to']}", f"at {c['t']:.2f} s", f"frames {wanted_times(c)[0]} | {wanted_times(c)[1]} s"], a, b))
    if len(rows) != len(cuts):
        errors.append(f"{len(rows)} row(s) for {len(cuts)} cut(s): frames are missing")
    if rows:
        try:
            sheet(rows, review / "cuts-sheet.jpg")
        except ImportError:
            errors.append("Pillow is not installed: the cut sheet needs it (pip install pillow)")
    shutil.rmtree(work, ignore_errors=True)
    return {"count": len(cuts), "rows": len(rows), "times": [c["t"] for c in cuts], "gap": GAP, "sheet": "review/cuts-sheet.jpg",
            "source": "mp4" if mp4 else "snapshot"}, errors


def write_report(proj, info, errors):
    """Adds a `cuts` section to review/ui-review.json + .md when gate B's report exists, else writes review/cuts-review.{json,md}."""
    review = pathlib.Path(proj) / "review"
    section = {**info, "errors": errors}
    md = ["## Cuts", "", f"{info.get('rows', 0)}/{info['count']} cut(s) at {', '.join(str(t) for t in info.get('times', []))} s "
          f"(frames {GAP} s before and after each join, from {info['source']}) · {len(errors)} error(s)", "",
          "Open `review/cuts-sheet.jpg`: one row per join.", ""] + [f"- x {e}" for e in errors] + [f"- [ ] {c}" for c in CHECKLIST] + [""]
    ui = review / "ui-review.json"
    if ui.is_file():
        data = json.loads(ui.read_text(encoding="utf8"))
        data["cuts"] = section
        ui.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf8")
        target = review / "ui-review.md"
        text = target.read_text(encoding="utf8") if target.is_file() else ""
        text = re.split(r"^## Cuts\s*$", text, flags=re.M)[0].rstrip() + "\n\n"
        target.write_text(text + "\n".join(md), encoding="utf8")
        return target
    (review / "cuts-review.json").write_text(json.dumps(section, ensure_ascii=False, indent=2), encoding="utf8")
    (review / "cuts-review.md").write_text("\n".join(["# Cut sheet", ""] + md), encoding="utf8")
    return review / "cuts-review.md"
