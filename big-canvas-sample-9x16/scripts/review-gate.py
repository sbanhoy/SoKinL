"""Record and enforce the review gates of one video project (state in <project>/review/gates.json).

  python review-gate.py stamp   --project <p> --gate A|B0|B|C --reviewer <who> --author <builder> --verdict pass|fail
                                [--notes "..."] [--artifact <rendered.mp4>   (gate C)] [--reviewer-kind model|subagent|human]
  python review-gate.py require --project <p> [--gates A,B] [--purpose channel|sale]   exit 1 unless each gate passed on the
                                CURRENT files; sale = A, B and C, each stamp naming its --reviewer-kind. B0 (animatic) is
                                only enforced when listed in --gates or when review/gates.json has "requireB0": true
  python review-gate.py render  --project <p> --output <out.mp4> [--quality high]   require A,B, then hyperframes render
  python review-gate.py receipt --project <p> --output <out.mp4>   motion projects: record which inputs produced the MP4
                                (render-and-verify.mjs calls it after the render it runs itself)
  python review-gate.py status  --project <p>                  effective state of A, B, C (+ B0 once stamped); stale/failed -> exit 1

Gate A = content (review-script.py), B0 = the animatic (optional: pacing with sound before any visual exists,
review-ui.py --animatic <bundle>), B = UI frames (review-ui.py), C = the rendered MP4 (frames + the words that are easy
to mispronounce). A voiced explainer's gate A also needs review/plain-retell.json: a reviewer playing script.audience retold every
narrated part (review-script.py writes plain-retell.template.json); so does a motion project whose data/script.json has an
`audience` (themes with review.plainAudience; review-motion-script.py writes the template); music-only videos are not asked for it. The reviewer must be a different session or model than the builder: --reviewer and --author are both
required for a pass and may not be equal. A pass stamp is refused when its report is missing, has errors, was made for
another script.json / project-data.js, lint+check were skipped (gate B), or the report has warnings and --notes does not
say how they were resolved. `require` also rejects a stamp once script.json (A, B0, B, C), the timing file (B0: timings.json, motion
data/timeline.json), project-data.js (B, C) or the stamped MP4 (C) changed. Gate C also needs the receipt `render` writes, so only a file rendered from the current files can be stamped. Use `render` instead of calling hyperframes render directly. This is a process guard between
cooperating agents, not protection against someone editing review/gates.json by hand.
"""
import argparse
import datetime
import hashlib
import json
import pathlib
import re
import shutil
import subprocess
import sys

REPORT = {"A": "content-review.json", "B0": "animatic-review.json", "B": "ui-review.json"}


def file_sha(path):
    return hashlib.sha256(pathlib.Path(path).read_bytes()).hexdigest()


MOTION_SCRIPTS = ("data/script.json", "data/storyboard.json", "data/timeline-config.json")
MOTION_SKIP = {"render-report.json", "production-log.json"}  # bookkeeping written during and after the render (render-and-verify.mjs, production-log.py): outputs, not inputs


def is_motion(proj):
    """A motion-kit project keeps its script under data/; an explainer project has script.json at the root."""
    proj = pathlib.Path(proj)
    return not (proj / "script.json").exists() and any((proj / f).exists() for f in MOTION_SCRIPTS)


def script_file(proj):
    """The file whose hash a stamp is bound to: script.json (explainer) or the motion script/storyboard/timeline."""
    proj = pathlib.Path(proj)
    if (proj / "script.json").exists() or not is_motion(proj):
        return proj / "script.json"
    return next(proj / f for f in MOTION_SCRIPTS if (proj / f).exists())


def timings_file(proj):
    """The timing an animatic (gate B0) is made from: timings.json (explainer) or data/timeline.json (motion)."""
    proj = pathlib.Path(proj)
    f = proj / ("data/timeline.json" if is_motion(proj) else "timings.json")
    return f if f.is_file() else None


def input_files(proj):
    """Everything that decides the rendered pixels and sound. Explainer: script.json, project-data.js (timing, words), the
    root html/css/js, widgets/, palettes/ and assets/. Motion: root html/css/js and brand.json, data/, scenes/, runtime/
    and assets/. Reports, snapshots and renders are not inputs."""
    proj = pathlib.Path(proj)
    motion = is_motion(proj)
    files = [p for p in proj.glob("*") if p.is_file() and (p.suffix in (".html", ".css", ".js") or p.name == "script.json"
                                                         or (motion and p.name == "brand.json"))]
    for sub in (("data", "scenes", "runtime", "assets") if motion else ("widgets", "palettes", "assets")):
        files += [p for p in (proj / sub).rglob("*") if p.is_file() and p.name not in MOTION_SKIP] if (proj / sub).is_dir() else []
    return sorted(files)


def content_files(proj):
    """What gate A reviews: the script file itself (explainer) or, for motion, every file that carries words: the script,
    storyboard, profile, brand, the theme's review policy and the composition source. Voice, music and timing made
    after gate A are not content."""
    proj = pathlib.Path(proj)
    if not is_motion(proj):
        return [script_file(proj)]
    names = ["data/script.json", "data/storyboard.json", "data/profile.json", "data/theme.json", "data/facts.md", "brand.json", "index.html"]
    files = [proj / n for n in names if (proj / n).is_file()]
    files += sorted((proj / "scenes").glob("*.js")) if (proj / "scenes").is_dir() else []
    return files


def content_sha(proj):
    proj = pathlib.Path(proj)
    h = hashlib.sha256()
    for p in content_files(proj):
        h.update(p.relative_to(proj).as_posix().encode() + b"\x00" + file_sha(p).encode() + b"\x00")
    return h.hexdigest()


def inputs_mtime(proj):
    """Modification time of the newest input file: snapshots taken before it are stale."""
    return max(p.stat().st_mtime for p in input_files(proj))


def inputs_sha(proj):
    """One digest of input_files()."""
    proj = pathlib.Path(proj)
    files = input_files(proj)
    h = hashlib.sha256()
    for p in sorted(files):
        h.update(p.relative_to(proj).as_posix().encode() + b"\x00" + file_sha(p).encode() + b"\x00")
    return h.hexdigest()


RETELL_VERDICTS = ("hiểu", "nửa hiểu", "không hiểu")
MAX_HALF_UNDERSTOOD = 1  # more "nửa hiểu" parts than this means the video as a whole is not clear yet
RETELL_MIN_WORDS = 8


def voiced_parts(script):
    """Labels of the intro / scene N / outro parts that have narration: what an outsider reviewer must retell."""
    scenes = script.get("scenes") or []
    parts = [("intro", script.get("intro") or {})] + [(f"scene {i}", sc) for i, sc in enumerate(scenes, 1)]         + [("outro", script.get("outro") or {})]
    return [label for label, p in parts if isinstance(p, dict) and str(p.get("vo") or "").strip()]


def motion_voiced_parts(script):
    """Motion: ids of the scenes whose lines[].text has spoken words (what an outsider reviewer must retell)."""
    out = []
    for i, sc in enumerate(script.get("scenes") or [], 1):
        if isinstance(sc, dict) and any(isinstance(ln, dict) and str(ln.get("text") or "").strip() for ln in sc.get("lines") or []):
            out.append(str(sc.get("id") or f"scene {i}"))
    return out


def plain_retell_problems(proj):
    """Gate A: review/plain-retell.json must show an outsider (script.audience) retold every narrated part. Asked for by a
    voiced EXPLAINER project (script.json) and by a motion project whose data/script.json has an `audience` key (themes
    with review.plainAudience); music-only projects and other motion projects are not. Returns a list of English messages."""
    proj = pathlib.Path(proj)
    motion = is_motion(proj)
    name, reviewer = ("data/script.json", "review-motion-script.py") if motion else ("script.json", "review-script.py")
    if not (proj / name).is_file():
        return []
    try:
        script = json.loads((proj / name).read_text(encoding="utf-8-sig"))
    except ValueError:
        return []
    if motion and not (isinstance(script, dict) and "audience" in script):
        return []
    expected = (motion_voiced_parts(script) if motion else voiced_parts(script)) if isinstance(script, dict) else []
    if not expected:
        return []
    f = proj / "review" / "plain-retell.json"
    fix = f"fill review/plain-retell.template.json (made by {reviewer}) as the outsider in script.audience and save it as review/plain-retell.json"
    if not f.is_file():
        return [f"gate A: review/plain-retell.json is missing: {fix}"]
    try:
        data = json.loads(f.read_text(encoding="utf-8-sig"))
    except ValueError as exc:
        return [f"gate A: review/plain-retell.json is not valid JSON ({exc})"]
    if not isinstance(data, dict) or not isinstance(data.get("scenes"), list):
        return ["gate A: review/plain-retell.json needs a \"scenes\" list (copy review/plain-retell.template.json)"]
    if data.get("scriptSha") != file_sha(script_file(proj)):
        return [f"gate A: review/plain-retell.json is for an older {name}: re-run {reviewer} and retell again"]
    out, seen = [], {}
    for entry in data["scenes"]:
        if isinstance(entry, dict):
            seen.setdefault(entry.get("part"), []).append(entry)
    for label in expected:
        if label not in seen:
            out.append(f"gate A: plain-retell.json has no entry for \"{label}\": retell every part that has narration")
        elif len(seen[label]) > 1:
            out.append(f"gate A: plain-retell.json has {len(seen[label])} entries for \"{label}\": keep one")
    for label in seen:
        if label not in expected:
            out.append(f"gate A: plain-retell.json has an entry \"{label}\" that is not a narrated part of {name}")
    for label in expected:
        for e in seen.get(label, [])[:1]:
            words = len(str(e.get("retell") or "").split())
            verdict = e.get("verdict")
            if words < RETELL_MIN_WORDS:
                out.append(f"gate A: {label}: retell has {words} words (need {RETELL_MIN_WORDS}+): retell the part in your own words as the viewer")
            if verdict not in RETELL_VERDICTS:
                out.append(f"gate A: {label}: verdict must be one of {', '.join(RETELL_VERDICTS)} (got {verdict!r})")
            elif verdict == "không hiểu":
                out.append(f"gate A: {label}: the viewer did not understand it: rewrite this part, re-run {reviewer}, retell again")
            elif verdict == "nửa hiểu" and not str(e.get("fix") or "").strip():
                out.append(f"gate A: {label}: verdict \"nửa hiểu\" needs a non-empty fix saying what to change")
    half = [label for label in expected if any(e.get("verdict") == "nửa hiểu" for e in seen.get(label, [])[:1])]
    if len(half) > MAX_HALF_UNDERSTOOD:
        out.append(f"gate A: {len(half)} parts only half understood ({', '.join(half)}; max {MAX_HALF_UNDERSTOOD}): "
                   f"apply their fixes, re-run {reviewer}, retell again")
    return out


def load(proj):
    f = proj / "review" / "gates.json"
    return json.loads(f.read_text(encoding="utf8")) if f.exists() else {}


def clean(value):
    return " ".join((value or "").split()).lower()


def stamp(args):
    proj = pathlib.Path(args.project)
    gate = args.gate.upper()
    now = inputs_sha(proj)  # one digest for both the check and the stored stamp
    entry = {"verdict": args.verdict, "reviewer": " ".join(args.reviewer.split()), "author": " ".join((args.author or "").split()),
             "at": datetime.datetime.now().isoformat(timespec="seconds"), "scriptSha": file_sha(script_file(proj)), "contentSha": content_sha(proj), "reviewerKind": args.reviewer_kind or "",
             "notes": args.notes or ""}
    if args.verdict == "pass":
        if not clean(args.reviewer) or not clean(args.author):
            sys.exit("a pass needs both --reviewer and --author (non-blank)")
        if clean(args.reviewer) == clean(args.author):
            sys.exit("reviewer must not be the author: ask another session or model to review")
        if gate in REPORT:
            f = proj / "review" / REPORT[gate]
            if not f.exists():
                sys.exit(f"gate {gate}: run the review script first ({REPORT[gate]} is missing)")
            rep = json.loads(f.read_text(encoding="utf8"))
            if rep["scriptSha"] != entry["scriptSha"]:
                sys.exit(f"gate {gate}: the report is for an older script.json: re-run the review script")
            if gate == "B0":
                tf = timings_file(proj)
                if not tf or rep.get("timingsSha") != file_sha(tf):
                    sys.exit("gate B0: the report is for an older timing file: re-run review-ui.py --animatic <bundle>")
                entry["timingsSha"] = rep["timingsSha"]
            if gate == "A" and rep.get("contentSha") and rep["contentSha"] != entry["contentSha"]:
                sys.exit("gate A: the reviewed text, storyboard, brand, policy or composition changed after the report: re-run the review script")
            if gate == "A" and rep.get("theme") and (not pathlib.Path(rep["theme"]).is_file()
                                                    or file_sha(rep["theme"]) != rep.get("themeSha")):
                sys.exit("gate A: theme.json changed (or vanished) after the report: re-run review-script.py")
            if gate == "A" and rep.get("theme"):
                entry["theme"], entry["themeSha"] = rep["theme"], rep["themeSha"]
            if gate == "A":
                bad_retell = plain_retell_problems(proj)
                if bad_retell:
                    sys.exit(chr(10).join(bad_retell))
            if rep["errors"]:
                sys.exit(f"gate {gate}: {len(rep['errors'])} error(s) in the report: fix them, then re-run the review script")
            if rep["warnings"] and not clean(args.notes):
                sys.exit(f"gate {gate}: {len(rep['warnings'])} warning(s): --notes must say how each was resolved or why it is fine")
            if gate == "B":
                if rep.get("hyperframes") != "ran":
                    sys.exit("gate B: lint/check were skipped: re-run review-ui.py without --no-hyperframes")
                if rep["dataSha"] != now:
                    sys.exit("gate B: project files changed after the frames were taken: re-run review-ui.py --capture")
        if gate in "BC":
            entry["dataSha"] = now
        if gate == "C":
            art = pathlib.Path(args.artifact or "")
            if not args.artifact or art.suffix.lower() != ".mp4" or not art.is_file():
                sys.exit("gate C: --artifact <the rendered .mp4> is required")
            if problems(proj, ["B"]):
                sys.exit("gate C: gate B is not passed on the current files")
            entry["artifact"], entry["artifactSha"] = str(art.resolve()), file_sha(art)
            receipt = proj / "review" / "render-receipt.json"  # written by `render`: which inputs produced which file
            got = json.loads(receipt.read_text(encoding="utf8")) if receipt.exists() else {}
            if got.get("artifactSha") != entry["artifactSha"] or got.get("inputsSha") != now:
                sys.exit("gate C: this MP4 was not produced by `review-gate.py render` from the current project files: render again")
    state = load(proj)
    state[gate] = entry
    (proj / "review").mkdir(exist_ok=True)
    (proj / "review" / "gates.json").write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf8")
    print(f"gate {gate}: {args.verdict} by {entry['reviewer']}")


def problems(proj, gates):
    state, script = load(proj), file_sha(script_file(proj))
    data = inputs_sha(proj)
    out = []
    for g in gates:
        s = state.get(g)
        if not s:
            out.append(f"gate {g}: not reviewed")
        elif s["verdict"] != "pass":
            out.append(f"gate {g}: reviewer {s['reviewer']} said {s['verdict']}: {s['notes']}")
        elif s["scriptSha"] != script:
            out.append(f"gate {g}: {script_file(proj).name} changed after the review: review again")
        elif g == "B0" and (not timings_file(proj) or s.get("timingsSha") != file_sha(timings_file(proj))):
            out.append("gate B0: the timing (timings.json / data/timeline.json) changed after the animatic review: review again")
        elif g == "A" and s.get("contentSha") and s["contentSha"] != content_sha(proj):
            out.append("gate A: the reviewed text, storyboard, brand, policy or composition changed after the review: review again")
        elif s.get("theme") and (not pathlib.Path(s["theme"]).is_file() or file_sha(s["theme"]) != s["themeSha"]):
            out.append(f"gate {g}: theme.json changed after the review: review again")
        elif g == "A" and plain_retell_problems(proj):
            out += plain_retell_problems(proj)
        elif g in "BC" and s.get("dataSha") != data:
            out.append(f"gate {g}: project files (timing, narration, html/css/js, widgets, assets) changed after the review: review again")
        elif g == "C" and (not pathlib.Path(s.get("artifact", "")).is_file() or file_sha(s["artifact"]) != s["artifactSha"]):
            out.append("gate C: the stamped MP4 is missing or was replaced: review the current render")
    return out


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("stamp")
    s.add_argument("--project", required=True)
    s.add_argument("--gate", required=True, choices=["A", "B0", "B", "C", "a", "b0", "b", "c"])
    s.add_argument("--reviewer", required=True)
    s.add_argument("--author")
    s.add_argument("--verdict", required=True, choices=["pass", "fail"])
    s.add_argument("--notes")
    s.add_argument("--artifact", help="gate C: the rendered MP4 that was reviewed")
    s.add_argument("--reviewer-kind", choices=["model", "subagent", "human"], help="what kind of reviewer: a different model/tool, a fresh subagent, or a person")
    r = sub.add_parser("require")
    r.add_argument("--project", required=True)
    r.add_argument("--gates", help="default A,B (+ B0 when review/gates.json says requireB0)")
    r.add_argument("--purpose", choices=["channel", "sale"], default="channel",
                   help="sale (a demo or product sold publicly) = A, B and C, every stamp naming its reviewer kind")
    rc = sub.add_parser("receipt")
    rc.add_argument("--project", required=True)
    rc.add_argument("--output", required=True)
    rc.add_argument("--expect-inputs-sha", required=True, help="the `hash` taken before the render (required): the receipt is refused, and the MP4 removed, if the files changed since")
    sub.add_parser("hash").add_argument("--project", required=True)
    t = sub.add_parser("status")
    t.add_argument("--project", required=True)
    w = sub.add_parser("render")
    w.add_argument("--project", required=True)
    w.add_argument("--output", required=True)
    w.add_argument("--quality", default="high", choices=["draft", "standard", "high"])
    args = ap.parse_args()
    if args.cmd == "stamp":
        stamp(args)
        return
    proj = pathlib.Path(args.project)
    if args.cmd == "hash":
        print(inputs_sha(proj))
        return
    if args.cmd == "receipt":
        out = pathlib.Path(args.output)
        if not out.is_file():
            sys.exit(f"no MP4 at {out}")
        now = inputs_sha(proj)
        if not re.fullmatch(r"[0-9a-f]{64}", args.expect_inputs_sha or ""):
            sys.exit("--expect-inputs-sha must be the 64-character hash printed by `review-gate.py hash` before the render")
        if args.expect_inputs_sha != now:
            out.unlink(missing_ok=True)
            sys.exit("project files changed during the render: output removed, review again and re-render")
        (proj / "review").mkdir(exist_ok=True)
        (proj / "review" / "render-receipt.json").write_text(json.dumps(
            {"artifact": str(out.resolve()), "artifactSha": file_sha(out), "inputsSha": now}), encoding="utf8")
        print(f"receipt written for {out.name}")
        return
    state = load(proj)
    explicit = args.cmd == "require" and bool(args.gates)
    gates = args.gates.upper().split(",") if explicit else ["A", "B"] if args.cmd == "render" else list("ABC") if args.cmd == "status" else ["A", "B"]
    if args.cmd == "require" and args.purpose == "sale":
        gates = list("ABC")
        explicit = False
    # B0 (animatic) is optional: enforced only when the project opted in, and shown by `status` once it was ever stamped
    if (not explicit and args.cmd in ("require", "render") and state.get("requireB0") is True) or (args.cmd == "status" and "B0" in state):
        gates.insert(gates.index("B"), "B0")
    bad = problems(proj, gates)
    if args.cmd == "require" and args.purpose == "sale":
        bad += [f"gate {g}: sale needs --reviewer-kind on the stamp (model, subagent or human)" for g in gates
                if state.get(g, {}).get("verdict") == "pass" and not state[g].get("reviewerKind")]
    for b in bad:
        print("  x", b)
    if args.cmd == "render" and is_motion(proj):
        sys.exit("motion project: render with scripts/render-and-verify.mjs (it requires A and B and writes the receipt)")
    if args.cmd == "status":
        failed = {b.split(":")[0].split()[1] for b in bad}
        print("; ".join(f"{g}: {'stale/missing' if g in failed else 'pass'}" for g in gates))
    else:
        print("review gates OK" if not bad else f"{len(bad)} gate(s) not passed: do not render")
    if bad:
        sys.exit(1)
    if args.cmd == "render":
        if any(c in args.output for c in '&|<>^%"!'):  # npx.cmd is a batch file: keep cmd.exe metacharacters out of the path
            sys.exit("--output must not contain & | < > ^ % \" !")
        npx = shutil.which("npx.cmd") or shutil.which("npx")
        if not npx:
            sys.exit("npx not found on PATH")
        cmd = [npx, "hyperframes", "render", "--quality", args.quality, "--output", str(pathlib.Path(args.output).resolve())]
        before = inputs_sha(proj)
        pathlib.Path(args.output).unlink(missing_ok=True)  # a failed render must not leave an older file to be stamped
        code = subprocess.run(cmd, cwd=proj).returncode  # argument list, no shell: the path is never interpreted
        out = pathlib.Path(args.output)
        if code != 0:
            out.unlink(missing_ok=True)  # never leave a partial file for gate C to stamp
        if inputs_sha(proj) != before:  # an input changed while rendering: the file mixes reviewed and unreviewed state
            out.unlink(missing_ok=True)
            sys.exit("project files changed during the render: output removed, review again and re-render")
        if code == 0 and not out.is_file():
            sys.exit("render finished without producing the output file")
        if code == 0:
            (proj / "review").mkdir(exist_ok=True)
            (proj / "review" / "render-receipt.json").write_text(json.dumps(
                {"artifact": str(out.resolve()), "artifactSha": file_sha(out), "inputsSha": before}), encoding="utf8")
        sys.exit(code)


if __name__ == "__main__":
    main()
