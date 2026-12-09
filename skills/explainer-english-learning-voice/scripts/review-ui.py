"""Gate B (UI review): inspect still frames of every section BEFORE the final render.

  python review-ui.py --project <project> [--capture [--extra-at 6.5,9]] [--no-hyperframes]
  python review-ui.py --project <project> --cuts [--mp4 <rendered.mp4>]     cut sheet: the joins between scenes
  python review-ui.py --project <project> --capture --cuts                  gate B and the cut sheet (hyperframes frames) in one run
  python review-ui.py --project <project> --animatic <bundle_dir>           gate B0: check an animatic bundle (optional gate)

Works for explainer projects (times from project-data.js) and motion projects (data/timeline.json: one frame per scene at 85%
of its window, no caption-word check). Shared by both kits; lives in kits/review-gates.

lint, check and snapshot of a MOTION project run through the hyperframes version pinned below (the motion render scripts pin the same
one: a newer release drew EMPTY frames when the first scene is a `ui` scene). An explainer project keeps the installed release: the
pinned one fails `check` on the explainer template (page error on its layout style tag). AGENTVID_HYPERFRAMES=hyperframes@<version>
overrides either.
lint and check always run (--no-hyperframes skips them, and then a pass stamp is refused). --capture also takes
`snapshot --at <the times sync-narration.py printed>`, after deleting the old snapshots/ frames and the old review/ui-review.* (a run
that dies half way must not leave an earlier report that looks current); --extra-at t1,t2 adds frames at those seconds (a state the
section-end frames miss, e.g. mid-scene), kept apart in review/extra-frames/ and listed in the report. Without --capture the frames already in <project>/snapshots are used
(sync-narration.py deletes them whenever timing changes, and frames older than project-data.js are errors). Needs Pillow (missing = error: picture checks and the contact sheet are part of the gate).
Errors (exit 1): lint/check failed, not exactly one fresh frame per wanted time (extra or older frames are errors),
Pillow missing, a frame whose content area is empty, caption words whose timings run backwards. Warnings: content that ends high on the screen (empty lower part).
Writes <project>/review/ui-review.{json,md} and review/ui-contact-sheet.jpg. The reviewer must OPEN the contact sheet
and answer the checklist: pixels cannot see a clipped word or a stamp that hides the number it is about.

--cuts: one row per scene boundary with the frame 0.12 s before and 0.12 s after it (review_cuts.py), written to
review/cuts-sheet.jpg and a `cuts` section of ui-review.json/md (run it after the gate B run, which rewrites that report).
Without --mp4 the frames come from `hyperframes snapshot` (gate B); with --mp4 from ffmpeg (gate C: what was really rendered;
an MP4 whose length differs from the composition is an error). Errors exit 1. `--capture --cuts` runs the gate B run first (lint, check,
snapshot, report), then the cut sheet into that report; --mp4 cannot be combined with --capture.
--animatic: gate B0, see review_animatic.py; writes review/animatic-review.{json,md}.
"""
import argparse
import hashlib
import importlib.util
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import time

MOTION_HYPERFRAMES = "hyperframes@0.8.75"  # same pin as the motion kit's render-and-verify.mjs
CONTENT_TOP, CONTENT_BOTTOM = 0.12, 0.82   # the band between the brand badge and the caption strip
EMPTY_INK = 0.008                          # less ink than this in the content band = nothing rendered
HIGH_END = 0.50                            # content ending above this fraction of the height leaves the screen half empty
CHECKLIST = [
    "No word is clipped, overlapped or outside its box (title, cards, stamps, receipt lines, chips).",
    "A stamp, mascot or caption never covers the number or word it is about.",
    "Vietnamese diacritics are intact on every frame; no placeholder or stray debug text.",
    "Every number on screen equals the narration of that scene and the hook.",
    "Each scene shows a picture or a chart, not only a list of sentences; the hook frame reads in under 3 seconds.",
    "Safe zone: text, numbers, stamps and pictures stay inside it. Template decoration (elements marked data-decorative, e.g. the "
    "outro receipt's printer bar and the empty paper margin above its first line) may sit outside; it is not a BLOCKER. "
    "Measure the full-size frame before calling a safe-zone BLOCKER, not the thumbnail.",
]


def load_plan(proj):
    text = (proj / "project-data.js").read_text(encoding="utf8")
    m = re.search(r"^window\.PLAN = (.*);\s*$", text, flags=re.M)
    return json.loads(m.group(1)) if m else None


def load_motion_plan(proj):
    """Motion projects: scene windows come from data/timeline.json (scenes[id] = {start, end}), no per-word timing."""
    f = proj / "data" / "timeline.json"
    if not f.is_file():
        return None
    t = json.loads(f.read_text(encoding="utf-8-sig"))
    scenes = t["scenes"]
    # profile-intro writes scenes as a list of {id, start, duration}; the other motion themes write a {id: {start, end}} map
    pairs = [(v.get("id") or v.get("name") or f"scene-{i + 1}", v) for i, v in enumerate(scenes)] if isinstance(scenes, list) else list(scenes.items())
    return {"total": t["duration"], "sections": [
        {"id": k, "start": v["start"], "dur": v["duration"] if "duration" in v else v["end"] - v["start"], "words": []} for k, v in pairs]}


def motion_times(plan):
    """One shot per scene once its reveals are done (85% of the window, as snapshot-scenes.mjs does)."""
    return [round(s["start"] + s["dur"] * 0.85, 1) for s in plan["sections"]]


def expected_times(plan):
    """Same shots sync-narration.py prints: 3 s, 5 s and one second before each section ends."""
    return [3, 5] + [round(s["start"] + s["dur"] - 1.0, 1) for s in plan["sections"]]


def run(args, cwd):
    """Run `npx hyperframes <args>` without a shell (npx.cmd on Windows); (exit code, output). See hyperframes_ref() for the version."""
    npx = shutil.which("npx.cmd") or shutil.which("npx")
    if not npx:
        return 127, "npx not found on PATH"
    ref = hyperframes_ref(cwd)
    command = [npx, "--yes", ref] if ref else [npx, "hyperframes"]
    p = subprocess.run([*command, *args], cwd=cwd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    return p.returncode, (p.stdout + p.stderr).strip()


def hyperframes_ref(proj):
    """Package spec to run: $AGENTVID_HYPERFRAMES, else the motion pin for a motion project (no script.json at its root), else None
    (the installed `hyperframes` of an explainer project)."""
    # Pin for every project (explainer included): without a pin, npx looks for a globally installed
    # `hyperframes` and Gate B captures 0 frames on a machine that only has the npm cache.
    return os.environ.get("AGENTVID_HYPERFRAMES") or MOTION_HYPERFRAMES


def tool_failure(label, out, limit=1500):
    """One report line for a failed hyperframes command. The error NAMES come first in the output and the tail holds the summary, so
    keep whole lines from the end (never a character slice that starts in the middle of a name) until `limit` characters."""
    lines = [re.sub(r"\x1b\[[0-9;]*[A-Za-z]", "", ln).strip() for ln in out.splitlines()]
    lines = [ln for ln in lines if ln]
    kept, size = [], 0
    for ln in reversed(lines):
        if kept and size + len(ln) > limit:
            kept.insert(0, "...")
            break
        kept.insert(0, ln)
        size += len(ln) + 3
    return f"hyperframes {label} failed: " + " | ".join(kept)


def clear_old_review(proj):
    """Before --capture: drop the frames of an earlier run and its report, so nothing stale is read as this run's result."""
    snaps = proj / "snapshots"
    if snaps.is_dir():
        shutil.rmtree(snaps, ignore_errors=True)
    for name in ("ui-review.json", "ui-review.md", "ui-contact-sheet.jpg"):
        (proj / "review" / name).unlink(missing_ok=True)


def hook_running(frame, plan):
    """True for the frame taken while the intro hook is still playing (3 s or earlier): a hook builds up from little, so a half-empty
    screen there is not the "lower half is empty" problem the warning looks for."""
    m = re.fullmatch(FRAME_RE, frame.name)
    return bool(m) and float(m.group(1)) <= 3.0 and bool(plan["sections"]) and plan["sections"][0]["id"] == "intro"


def frame_metrics(path):
    from PIL import Image
    img = Image.open(path).convert("L")
    w, h = img.size
    small = img.resize((max(1, w // 8), max(1, h // 8)))
    sw, sh = small.size
    px = small.load()
    bg = max(set(px[x, y] for x in range(sw) for y in range(sh)),
             key=lambda v: sum(px[x, y] == v for x in range(0, sw, 2) for y in range(0, sh, 2)))
    top, bottom = int(sh * CONTENT_TOP), int(sh * CONTENT_BOTTOM)
    ink = [sum(abs(px[x, y] - bg) > 40 for x in range(sw)) / sw for y in range(top, bottom)]
    rows = [i for i, v in enumerate(ink) if v > 0.01]
    return {"ink": round(sum(ink) / max(1, len(ink)), 4),
            "contentBottom": round((top + rows[-1]) / sh, 2) if rows else 0.0}


def contact_sheet(frames, dest):
    from PIL import Image, ImageDraw
    thumbs = []
    for f in frames:
        t = Image.open(f).convert("RGB")
        t.thumbnail((270, 480))
        thumbs.append((f.stem, t))
    cols = 5
    rows = -(-len(thumbs) // cols)
    sheet = Image.new("RGB", (cols * 280, rows * 505), (24, 24, 24))
    draw = ImageDraw.Draw(sheet)
    for i, (name, t) in enumerate(thumbs):
        x, y = (i % cols) * 280 + 5, (i // cols) * 505 + 20
        sheet.paste(t, (x, y))
        draw.text((x, y - 16), name[:36], fill=(230, 230, 230))
    sheet.save(dest, quality=85)


def sibling(name):
    """Import a helper module that sits next to this script (kits/review-gates or a built skill's scripts/)."""
    spec = importlib.util.spec_from_file_location(name, pathlib.Path(__file__).resolve().with_name(f"{name}.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


FRAME_RE = r"frame-\d+-at-(\d+(?:\.\d+)?)s\.png"


def collect_artifact_frames(proj, times, total, since):
    """Hyperframes 0.8.17x writes `snapshot` frames to .hyperframes/artifacts/snapshots/<id>/ instead of snapshots/.
    When snapshots/ got no fresh frame from this run, copy the wanted frames from the newest artifact folder written since
    `since`, replacing the old frames. hyperframes' own extra frame near 97% of the total is not copied: it would only
    repeat the last section's frame. Returns the count."""
    snaps = proj / "snapshots"
    if snaps.is_dir() and any(f.stat().st_mtime >= since - 1 for f in snaps.glob("frame-*.png")):
        return 0  # older hyperframes: the frames landed in snapshots/ already
    root = proj / ".hyperframes" / "artifacts" / "snapshots"
    runs = [d for d in root.iterdir() if d.is_dir() and d.stat().st_mtime >= since - 1] if root.is_dir() else []
    if not runs:
        return 0
    newest = max(runs, key=lambda d: d.stat().st_mtime)
    wanted = {float(t) for t in times}
    picked = []
    for f in sorted(newest.glob("frame-*.png")):
        m = re.fullmatch(FRAME_RE, f.name)
        if m and float(m.group(1)) in wanted:
            picked.append(f)
    if not picked:
        return 0
    snaps.mkdir(exist_ok=True)
    for old in snaps.glob("frame-*.png"):
        old.unlink()
    for f in picked:
        shutil.copy2(f, snaps / f.name)
    return len(picked)


MIN_WORD = 0.08  # seconds; same floor as voice_common.MIN_WORD


def timings_problems(proj):
    """Blocking problems in <project>/timings.json: a word that ends at or before its start, a start that goes back, and (for
    estimated VieNeu timings) a word shorter than MIN_WORD. Real alignments from ElevenLabs only need a sane order."""
    tpath = proj / "timings.json"
    if not tpath.exists():
        return []
    try:
        data = json.loads(tpath.read_text(encoding="utf-8-sig"))
    except ValueError as exc:
        return [f"timings.json cannot be read ({exc}): re-run tts.py --force"]
    strict = str(data.get("voice", "")).startswith("vieneu")
    out = []
    for sec in data.get("sections", []):
        prev, bad = None, []
        for i, w in enumerate(sec.get("words", [])):
            a, b = w.get("start"), w.get("end")
            if not isinstance(a, (int, float)) or not isinstance(b, (int, float)) or b <= a:
                bad.append(f"word {i} \"{w.get('w')}\" ({a}..{b}) ends at or before its start")
            elif strict and b - a < MIN_WORD - 1e-9:
                bad.append(f"word {i} \"{w.get('w')}\" is {b - a:.3f} s (< {MIN_WORD} s)")
            elif prev is not None and a < prev - 1e-9:
                bad.append(f"word {i} \"{w.get('w')}\" starts before the previous word")
            if isinstance(a, (int, float)):
                prev = a
        if bad:
            out.append(f"timings.json {sec.get('id')}: {len(bad)} broken word timing(s), first: {bad[0]}; re-run tts.py --force")
    return out


def composition_duration_problems(proj, plan):
    """index.html carries the length in data-duration on #root and #explainer; sync-narration.py writes it. Copying the template over
    index.html puts the template's placeholder back, which cuts or pads the video without any other sign."""
    html_path = proj / "index.html"
    if not html_path.is_file():
        return []
    html = html_path.read_text(encoding="utf8")
    out = []
    for el in ("root", "explainer"):
        m = re.search(rf'id="{el}"[^>]*?data-duration="([0-9.]+)"', html)
        if m and abs(float(m.group(1)) - float(plan["total"])) > 0.05:
            out.append(f"index.html #{el} data-duration is {m.group(1)} but the plan is {plan['total']} s: run sync-narration.py "
                       "(copying the template over index.html resets it)")
    return out


def timings_warnings(proj):
    """Non-blocking: a real alignment (ElevenLabs) with words shorter than MIN_WORD. tts-elevenlabs.py widens them when it writes
    timings.json; an older file or a hand edit can still hold them, and a karaoke caption cannot show such a word."""
    tpath = proj / "timings.json"
    if not tpath.exists():
        return []
    try:
        data = json.loads(tpath.read_text(encoding="utf-8-sig"))
    except ValueError:
        return []
    if str(data.get("voice", "")).startswith("vieneu"):
        return []  # estimated timings: a short word is already a blocking error
    out = []
    for sec in data.get("sections", []):
        short = [w for w in sec.get("words", []) if isinstance(w.get("start"), (int, float)) and isinstance(w.get("end"), (int, float))
                 and 0 < w["end"] - w["start"] < MIN_WORD - 1e-9]
        if short:
            out.append(f"timings.json {sec.get('id')}: {len(short)} word(s) shorter than {MIN_WORD} s (first {short[0].get('w')!r}): "
                       "sync-narration.py widens them for the captions; re-run tts.py to write them widened")
    return out


def save_extra_frames(proj, extra, since):
    """--extra-at: copy the frames taken at the extra seconds into review/extra-frames/ (from snapshots/ or from the newest
    .hyperframes/artifacts/snapshots/ run). They are never part of the gate B frame set. Returns (file names, seconds with no frame)."""
    dest = proj / "review" / "extra-frames"
    shutil.rmtree(dest, ignore_errors=True)
    wanted = {float(t) for t in extra}
    pools = [proj / "snapshots"]
    root = proj / ".hyperframes" / "artifacts" / "snapshots"
    runs = [d for d in root.iterdir() if d.is_dir() and d.stat().st_mtime >= since - 1] if root.is_dir() else []
    if runs:
        pools.append(max(runs, key=lambda d: d.stat().st_mtime))
    saved = {}
    for pool in pools:
        for f in sorted(pool.glob("frame-*.png")) if pool.is_dir() else []:
            m = re.fullmatch(FRAME_RE, f.name)
            if m and float(m.group(1)) in wanted and float(m.group(1)) not in saved and f.stat().st_mtime >= since - 1:
                dest.mkdir(parents=True, exist_ok=True)
                shutil.copy2(f, dest / f.name)
                saved[float(m.group(1))] = f.name
    return [saved[t] for t in sorted(saved)], sorted(wanted - set(saved))


def drop_unwanted_frames(proj, times):
    """After --capture: keep only the frames of the wanted times. hyperframes also writes its own frame near 97% of the
    total, a second copy of the outro that no section needs (and older runs leave stale frames of other times)."""
    wanted = {float(t) for t in times}
    for f in (proj / "snapshots").glob("frame-*.png") if (proj / "snapshots").is_dir() else []:
        m = re.fullmatch(FRAME_RE, f.name)
        if m and float(m.group(1)) not in wanted:
            f.unlink()


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", required=True)
    ap.add_argument("--capture", action="store_true", help="run hyperframes lint, check and snapshot first")
    ap.add_argument("--no-hyperframes", action="store_true", help="skip lint/check (frames must already exist)")
    ap.add_argument("--extra-at", metavar="T1,T2", help="with --capture: also snapshot these seconds into review/extra-frames/ (outside the gate B frame set)")
    ap.add_argument("--cuts", action="store_true", help="cut sheet: frames just before and after every scene boundary")
    ap.add_argument("--mp4", help="with --cuts: take the frames from this rendered MP4 (ffmpeg) instead of hyperframes snapshot")
    ap.add_argument("--animatic", metavar="BUNDLE_DIR", help="gate B0: check this animatic Live bundle against the timing")
    args = ap.parse_args()
    if args.mp4 and not args.cuts:
        ap.error("--mp4 only goes with --cuts")
    if args.mp4 and args.capture:
        ap.error("--mp4 takes frames from the rendered video: it cannot be combined with --capture")
    extra_at = []
    if args.extra_at:
        if not args.capture:
            ap.error("--extra-at goes with --capture")
        try:
            extra_at = sorted({round(float(x), 2) for x in args.extra_at.split(",") if x.strip()})
        except ValueError:
            ap.error("--extra-at expects seconds separated by commas, e.g. 6.5,9")
    proj = pathlib.Path(args.project)
    errors, warnings, notes = [], [], []
    here = pathlib.Path(__file__).resolve()
    shared = here.with_name("review-gate.py")  # built skills carry a copy; the kit source keeps one in kits/review-gates
    if not shared.is_file():
        shared = here.parents[3] / "review-gates" / "review-gate.py"
    spec = importlib.util.spec_from_file_location("review_gate", shared)
    gate = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(gate)
    motion = gate.is_motion(proj)
    if args.animatic:  # before visuals exist: project-data.js may be missing, so it is optional here
        has_data = not motion and (proj / "project-data.js").is_file()
        rep = sibling("review_animatic").review(proj, args.animatic, gate, load_plan(proj) if has_data else None, load_motion_plan)
        md = sibling("review_animatic").write(proj, rep, proj.name)
        for e in rep["errors"]:
            print("  x", e)
        for w in rep["warnings"]:
            print("  !", w)
        print(f"Gate B0: {len(rep['errors'])} error(s), {len(rep['warnings'])} warning(s) -> {md}")
        sys.exit(1 if rep["errors"] else 0)
    plan = load_motion_plan(proj) if motion else load_plan(proj)
    if not plan:
        sys.exit("data/timeline.json is missing: run build-timeline first" if motion else "project-data.js has no window.PLAN: run sync-narration.py first")
    def run_cuts():
        cuts = sibling("review_cuts")
        info, cut_errors = cuts.build(proj, plan, args.mp4, run)
        md = cuts.write_report(proj, info, cut_errors)
        for e in cut_errors:
            print("  x", e)
        print(f"Cuts: {info.get('rows', 0)}/{info['count']} row(s), {len(cut_errors)} error(s) -> {md}")
        return cut_errors

    if args.cuts and not args.capture:
        sys.exit(1 if run_cuts() else 0)
    times = motion_times(plan) if motion else expected_times(plan)
    if not motion:
        data_text = (proj / "project-data.js").read_text(encoding="utf8")
        synced = re.search(r"window\.SCRIPT = (.*?);\s*\nwindow\.PLAN", data_text, flags=re.S)
        current = json.loads((proj / "script.json").read_text(encoding="utf-8-sig"))
        if not synced or json.loads(synced.group(1)) != current:
            errors.append("project-data.js was not generated from the current script.json: run sync-narration.py, then --capture")
        errors += composition_duration_problems(proj, plan)
    extra_saved = []
    start_sha = gate.inputs_sha(proj)
    if args.capture:
        clear_old_review(proj)

    hyperframes = "skipped"
    if not args.no_hyperframes:  # lint and check always run; a pass stamp is refused when they were skipped
        hyperframes = "ran"
        for label in ("lint", "check"):
            code, out = run([label], proj)
            if code != 0:
                errors.append(tool_failure(label, out))
    if args.capture:
        since = time.time()
        code, out = run(["snapshot", "--at", ",".join(str(t) for t in [*times, *extra_at])], proj)
        if code != 0:
            errors.append(tool_failure("snapshot", out))
        else:
            if extra_at:
                extra_saved, extra_missing = save_extra_frames(proj, extra_at, since)
                if extra_missing:
                    errors.append(f"--extra-at: no frame came back for {', '.join(str(t) for t in extra_missing)} s")
            copied = collect_artifact_frames(proj, times, plan["total"], since)
            if copied:
                print(f"  copied {copied} frame(s) from .hyperframes/artifacts/snapshots/ into snapshots/")
            drop_unwanted_frames(proj, times)

    # exactly one fresh frame per wanted time: unrelated, extra or older-than-the-timing frames never count
    found = {}
    for f in sorted(p for p in (proj / "snapshots").rglob("*") if p.is_file() and not re.fullmatch(r"contact-sheet(-\d+)?\.jpg", p.name)):
        m = re.fullmatch(FRAME_RE, f.name)
        if m:
            found.setdefault(float(m.group(1)), []).append(f)
        else:
            errors.append(f"unrecognised file in snapshots/: {f.name}: delete the snapshots folder and run with --capture")
    frames = []
    data_file = proj / "project-data.js"
    for t in times:
        got = found.get(float(t), [])
        if len(got) != 1:
            errors.append(f"snapshot at {t} s: {len(got)} frame(s) found, exactly 1 needed: run with --capture")
            continue
        if got[0].stat().st_mtime < gate.inputs_mtime(proj):
            errors.append(f"{got[0].name} is older than a project input file (data, html/css/js, widgets, assets): run with --capture")
        frames.append(got[0])
    extra = sorted(set(found) - {float(x) for x in times})
    mark = plan["total"] * 0.97  # hyperframes adds its own frame at 97% of the composition duration
    own = min((x for x in extra if abs(x - mark) < 0.3), key=lambda x: abs(x - mark), default=None)
    for t in extra:
        if t == own and len(found[t]) == 1:  # the one frame hyperframes adds itself
            if found[t][0].stat().st_mtime < gate.inputs_mtime(proj):
                errors.append(f"{found[t][0].name} is older than a project input file: run with --capture")
            frames.append(found[t][0])
            continue
        errors.append(f"unexpected snapshot at {t} s (stale): delete the snapshots folder and run with --capture")

    # caption words must move forward in time
    for sec in plan["sections"]:
        last = -1.0
        for w in sec.get("words", []):
            if w["t1"] < w["t0"] or w["t0"] < last - 0.001:
                errors.append(f"{sec['id']}: caption word \"{w['w']}\" has timing {w['t0']}-{w['t1']} that runs backwards; "
                              "re-run tts.py --force for that section")
                break
            last = w["t0"]
    # sync-narration.py clamps the plan so captions stay monotone: a broken estimate in timings.json is invisible above.
    # Read the source timings too (explainer only; motion plans have no timings.json).
    if not motion:
        errors += timings_problems(proj)
        warnings += timings_warnings(proj)

    metrics = {}
    try:
        for f in frames:
            try:
                m = metrics[f.name] = frame_metrics(f)
            except (OSError, ValueError, SyntaxError) as exc:  # truncated or corrupt image
                errors.append(f"{f.name}: cannot read the frame ({exc}): run with --capture")
                frames = [x for x in frames if x != f]
                continue
            if m["ink"] < EMPTY_INK:
                errors.append(f"{f.name}: content area looks empty (ink {m['ink']:.3f}): the scene did not render")
            elif m["contentBottom"] < HIGH_END and not hook_running(f, plan):
                warnings.append(f"{f.name}: content ends at {int(m['contentBottom'] * 100)}% of the height: "
                                "the lower half is empty, use a taller widget or a picture")
        out = proj / "review"
        out.mkdir(exist_ok=True)
        if frames:
            contact_sheet(frames, out / "ui-contact-sheet.jpg")
    except ImportError:
        errors.append("Pillow is not installed: picture checks and the contact sheet need it (pip install pillow)")
        (proj / "review").mkdir(exist_ok=True)

    out = proj / "review"
    sha = hashlib.sha256(gate.script_file(proj).read_bytes()).hexdigest()
    data_sha = gate.inputs_sha(proj)  # every file that decides the pixels, so a later edit invalidates the review
    if data_sha != start_sha:
        errors.append("project files changed while the review ran: run it again")
    (out / "ui-review.json").write_text(json.dumps(
        {"gate": "B", "scriptSha": sha, "dataSha": data_sha, "hyperframes": hyperframes, "frames": len(frames), "times": times, "errors": errors,
         "warnings": warnings, "metrics": metrics}, ensure_ascii=False, indent=2), encoding="utf8")
    md = [f"# Gate B UI review: {proj.name}", "",
          f"{len(frames)} frame(s) at {', '.join(str(t) for t in times)} s · {len(errors)} error(s) · {len(warnings)} warning(s)",
          "", "Open `review/ui-contact-sheet.jpg` (and the full-size frames in `snapshots/`) before answering.", "",
          "## Errors"] + ([f"- {e}" for e in errors] or ["- none"]) + ["", "## Warnings"] \
        + ([f"- {w}" for w in warnings] or ["- none"]) \
        + (["", "## Extra frames (open them too)"] + [f"- review/extra-frames/{n}" for n in extra_saved] if extra_saved else []) \
        + ["", "## Reviewer checklist"] \
        + [f"- [ ] {c}" for c in CHECKLIST] + ["", "## Verdict", "- pass / fail + notes", ""]
    (out / "ui-review.md").write_text("\n".join(md), encoding="utf8")
    for e in errors:
        print("  x", e)
    for w in warnings:
        print("  !", w)
    print(f"Gate B: {len(errors)} error(s), {len(warnings)} warning(s) -> {out / 'ui-review.md'}")
    if args.cuts and not errors:  # --capture --cuts: the cut sheet goes into the report this run just wrote
        errors += run_cuts()
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
