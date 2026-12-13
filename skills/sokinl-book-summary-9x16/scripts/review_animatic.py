"""Gate B0 (optional): check an animatic bundle against the project's own timing, before visuals are built.

Helper of review-ui.py --animatic <bundle_dir>. The bundle is an AgentVid Live folder made from the timing alone
(.claude/skills/skill-ui-preview-html/scripts/make-animatic.py); the reviewer watches it with sound and judges pacing.
This module checks the bundle is really the project's: chapters == sections, audio length == timing total, and it binds the
report to script.json + the timing file so a later edit makes the stamp stale.
"""
import json
import pathlib
import subprocess

AUDIO_SLACK = 0.5     # seconds the bundle audio may differ from the timing total
HOOK_BY = 3.0         # the first spoken word of the video must start before this
DEAD_AIR = 1.5        # silence between the end of one section's voice and the start of the next
LEAD, GAP = 0.35, 0.8  # how make-animatic.py lays sections out when project-data.js has no plan yet
CHECKLIST = [
    "Every section is long enough to read what is on screen and hear the line without rushing.",
    "The hook lands before 3 seconds: the first line is spoken and understood.",
    "No dead air longer than 1.5 s between sections.",
    "Music never sits on top of the voice (voice stays clear at every beat).",
]


def audio_duration(path):
    p = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                       capture_output=True, text=True)
    try:
        return float(p.stdout.strip())
    except ValueError:
        return None


def explainer_sections(timings, plan):
    """[{id, start, end, vo_start, vo_dur, first_word}] and total, from timings.json (+ window.PLAN when it exists)."""
    by_id = {s["id"]: s for s in (plan or {}).get("sections", [])}
    out, cursor = [], 0.0
    for s in timings["sections"]:
        p = by_id.get(s["id"])
        start = float(p["start"]) if p else cursor
        vo_start = float(p["voStart"]) if p else start + LEAD
        vo_dur = float(s.get("duration") or 0)
        end = start + float(p["dur"]) if p else vo_start + vo_dur + GAP
        words = s.get("words") or []
        out.append({"id": s["id"], "start": start, "end": end, "vo_start": vo_start, "vo_dur": vo_dur,
                    "first_word": vo_start + float(words[0]["start"]) if words else None})
        cursor = end
    total = float((plan or {}).get("total") or cursor)
    return out, total


def review(proj, bundle, gate, plan, load_motion_plan):
    """-> report dict (gate B0). `gate` = the review-gate module; `plan` = window.PLAN of an explainer project or None."""
    proj, bundle = pathlib.Path(proj), pathlib.Path(bundle)
    errors, warnings = [], []
    motion = gate.is_motion(proj)
    tfile = gate.timings_file(proj)
    rep = {"gate": "B0", "bundle": str(bundle.resolve()), "scriptSha": gate.file_sha(gate.script_file(proj)),
           "timingsFile": tfile.name if tfile else None, "timingsSha": None, "errors": errors, "warnings": warnings}
    if not tfile or not tfile.is_file():
        errors.append(("data/timeline.json" if motion else "timings.json") + " is missing: the animatic has nothing to be checked against")
        return rep
    rep["timingsSha"] = gate.file_sha(tfile)
    secs, total = [], 0.0
    try:
        if motion:
            mp = load_motion_plan(proj)
            secs, total = mp["sections"], float(mp["total"])
            secs = [{"id": s["id"], "start": s["start"], "end": s["start"] + s["dur"], "vo_start": None, "vo_dur": 0, "first_word": None} for s in secs]
        else:
            secs, total = explainer_sections(json.loads(tfile.read_text(encoding="utf-8-sig")), plan)
    except (KeyError, ValueError, TypeError) as exc:
        errors.append(f"{tfile.name} is not in the expected shape ({exc!r})")
        return rep
    rep.update({"sections": len(secs), "total": round(total, 2)})

    mf = bundle / "manifest.json"
    if not bundle.is_dir() or not mf.is_file():
        errors.append(f"{bundle} is not a Live bundle (no manifest.json): build it with make-animatic.py --out <dir>")
        return rep
    try:
        manifest = json.loads(mf.read_text(encoding="utf-8"))
        chapters = len(manifest["chapters"])
    except (ValueError, KeyError, TypeError) as exc:
        errors.append(f"manifest.json is unreadable ({exc!r})")
        return rep
    rep["chapters"] = chapters
    if chapters != len(secs):
        errors.append(f"the bundle has {chapters} chapter(s) but the timing has {len(secs)} section(s): it is not this project's animatic, or the timing changed")
    audio = bundle / str(manifest.get("audio") or "audio.m4a")
    if not audio.is_file():
        errors.append(f"bundle audio {audio.name} is missing")
    else:
        got = audio_duration(audio)
        rep["audioDuration"] = None if got is None else round(got, 2)
        if got is None:
            errors.append("ffprobe cannot read the bundle audio")
        elif abs(got - total) > AUDIO_SLACK:
            errors.append(f"bundle audio is {got:.1f} s but the timing total is {total:.1f} s (more than {AUDIO_SLACK} s apart): rebuild the animatic")

    # cheap pacing signals from the timing (explainer only: motion has no word times)
    firsts = [s["first_word"] for s in secs if s["first_word"] is not None]
    if firsts and firsts[0] > HOOK_BY:
        warnings.append(f"the first spoken word starts at {firsts[0]:.1f} s: the hook lands after {HOOK_BY:.0f} s")
    for a, b in zip(secs, secs[1:]):
        if a["vo_dur"] and b["vo_start"] is not None:
            gap = b["vo_start"] - (a["vo_start"] + a["vo_dur"])
            if gap > DEAD_AIR:
                warnings.append(f"{gap:.1f} s of silence between {a['id']} and {b['id']}: dead air over {DEAD_AIR} s")
    return rep


def write(proj, rep, name):
    review_dir = pathlib.Path(proj) / "review"
    review_dir.mkdir(exist_ok=True)
    (review_dir / "animatic-review.json").write_text(json.dumps(rep, ensure_ascii=False, indent=2), encoding="utf8")
    md = [f"# Gate B0 animatic review: {name}", "",
          f"{rep.get('sections', '?')} section(s) / {rep.get('chapters', '?')} chapter(s) · timing {rep.get('total', '?')} s · "
          f"audio {rep.get('audioDuration', '?')} s · {len(rep['errors'])} error(s) · {len(rep['warnings'])} warning(s)", "",
          f"Open the bundle ({rep['bundle']}) in a browser with sound (studio.html / index.html) and watch it once through.", "",
          "## Errors"] + ([f"- {e}" for e in rep["errors"]] or ["- none"]) + ["", "## Warnings"] \
        + ([f"- {w}" for w in rep["warnings"]] or ["- none"]) + ["", "## Pacing checklist"] + [f"- [ ] {c}" for c in CHECKLIST] \
        + ["", "## Verdict", "- pass / fail + notes", ""]
    (review_dir / "animatic-review.md").write_text("\n".join(md), encoding="utf8")
    return review_dir / "animatic-review.md"
