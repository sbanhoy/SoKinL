"""Turn script.json + timings.json into a timed plan and wire the audio into index.html.

- Section length = max(minimum, narration + tail). A section without narration lasts long enough to read its screen
  text (≈ 5 syllables/s + 2.5 s of entrance animation, scene 7–11 s, outro 6–9 s).
- Writes <project>/project-data.js: window.SCRIPT (content) + window.PLAN (starts, durations, words).
- Rewrites the block between <!-- AUDIO:BEGIN --> and <!-- AUDIO:END --> in index.html with one
  <audio> per narration clip + the BGM bed, and sets data-duration on #root and #explainer.
- Music bed, first found: --bgm <file> (the user's own track), assets/audio/bgm-source.*, assets/audio/bgm-default.*
  (shipped with the skill). It is cut/faded/normalized to assets/audio/bgm.m4a (needs ffmpeg). --no-bgm: none.
- The theme's intro sound (THEME.sfx: {file, at, volume}) gets its own <audio> tag timed with the intro animation.
- Music-only video (no voice, no captions): --music-only, or simply no timings.json. A voiced project can switch back
  and forth: --music-only ignores timings.json without deleting it.

Usage: python sync-narration.py --project <dir> [--music-only] [--bgm <file> | --no-bgm] [--bgm-volume <gain>]
"""
import argparse
import sys
import glob
import json
import pathlib
import re
import shutil
import subprocess

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import voice_common as vc  # noqa: E402

LEAD = 0.35   # silence before narration starts inside a section
TAIL = 0.9    # breathing room after the last word
MIN = {"intro": 5.0, "scene": 6.5, "outro": 6.0}


def media_seconds(path):
    """Real length of an audio file (ffprobe); None if it can't be read."""
    try:
        out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                             capture_output=True, text=True, check=True).stdout.strip()
        return float(out)
    except (subprocess.CalledProcessError, ValueError, FileNotFoundError):
        return None


def theme_runtime(proj):
    """window.THEME from the project's theme.js (written by the skill build); {} if missing."""
    p = proj / "theme.js"
    m = re.search(r"window\.THEME\s*=\s*(\{.*\});", p.read_text(encoding="utf8"), re.S) if p.exists() else None
    return json.loads(m.group(1)) if m else {}


def kind(sid):
    return "intro" if sid == "intro" else "outro" if sid == "outro" else "scene"


def main():
    # Windows consoles default to cp1252; Vietnamese output would crash print().
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", required=True)
    ap.add_argument("--bgm-volume", type=float, default=None,
                    help="music bed gain; default 0.18 under a voice, 1.0 when the video is music only")
    ap.add_argument("--bgm", help="path to the user's own music file (any format ffmpeg reads)")
    ap.add_argument("--no-bgm", action="store_true")
    ap.add_argument("--music-only", action="store_true", help="no voice, no captions (ignores timings.json)")
    args = ap.parse_args()
    proj = pathlib.Path(args.project)
    script = json.loads((proj / "script.json").read_text(encoding="utf-8-sig"))
    tpath = proj / "timings.json"
    voiced = tpath.exists() and not args.music_only
    if args.bgm_volume is None:  # a bed under narration sits low; with no voice the music is the whole soundtrack
        args.bgm_volume = 0.18 if voiced else 1.0
    timings = json.loads(tpath.read_text(encoding="utf8")) if voiced else {"sections": []}
    screen = vc.screen_seconds(script)
    by_id = {s["id"]: s for s in timings["sections"]}
    # Blocking check (gate B input): broken word timings must not reach the captions, where they used to be clamped silently.
    # Estimated timings (VieNeu returns no alignment) also need every word >= MIN_WORD; real alignments only need a sane order.
    estimated = str(timings.get("voice", "")).startswith("vieneu")
    if not estimated:  # a real alignment may hold words under MIN_WORD: widen them for the captions and say so (older timings.json files)
        short = sum(vc.widen_short_words(sec.get("words", []))[1] for sec in timings["sections"])
        if short:
            print(f"warning: {short} word(s) in timings.json were shorter than {vc.MIN_WORD} s; widened to {vc.MIN_WORD} s for the captions "
                  "(tts.py writes them widened; re-run it to fix the file)")
    problems = vc.word_timing_problems(timings["sections"], strict_min=estimated)
    if problems:
        shown = "\n  ".join(problems[:12]) + (f"\n  ... and {len(problems) - 12} more" if len(problems) > 12 else "")
        sys.exit(f"timings.json has {len(problems)} broken word timing(s); re-run tts.py --force (or fix timings.json):\n  {shown}")
    order = ["intro"] + [f"scene-{i + 1}" for i in range(len(script["scenes"]))] + ["outro"]

    plan, t = [], 0.0
    for sid in order:
        k = kind(sid)
        tm = by_id.get(sid, {})
        vo = tm.get("duration") or 0.0
        dur = max(MIN[k], LEAD + vo + TAIL) if vo else screen[sid]
        words = [{"w": w["w"], "t0": round(t + LEAD + w["start"], 3), "t1": round(t + LEAD + w["end"], 3)}
                 for w in tm.get("words", [])]
        prev = 0.0  # clause alignment can put a word before the previous one: keep caption timing monotonic
        for w in words:
            w["t0"] = max(w["t0"], prev)
            w["t1"] = max(w["t1"], w["t0"])
            prev = w["t0"]
        plan.append({"id": sid, "start": round(t, 3), "dur": round(dur, 3), "file": tm.get("file"),
                     "voStart": round(t + LEAD, 3), "voDur": vo, "words": words})
        t += dur
    total = round(t, 2)

    data = "// Generated by sync-narration.py. Edit script.json, then re-run tts + sync.\n"
    data += "window.SCRIPT = " + json.dumps(script, ensure_ascii=False, indent=1) + ";\n"
    data += "window.PLAN = " + json.dumps({"total": total, "sections": plan}, ensure_ascii=False) + ";\n"
    (proj / "project-data.js").write_text(data, encoding="utf8")

    # Music bed cut (looped if shorter) to the exact total length.
    adir = proj / "assets" / "audio"
    src = [args.bgm] if args.bgm else (sorted(glob.glob(str(adir / "bgm-source.*"))) or sorted(glob.glob(str(adir / "bgm-default.*"))))
    if args.bgm and not pathlib.Path(args.bgm).exists():
        sys.exit(f"--bgm file not found: {args.bgm}")
    has_bgm = (adir / "bgm.m4a").exists() and not args.no_bgm
    if src and not args.no_bgm:
        adir.mkdir(parents=True, exist_ok=True)
        fade = max(0.0, total - 2.0)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-stream_loop", "-1", "-ss", "0", "-t", str(total), "-i", src[0], "-af",
                        f"afade=t=in:d=0.3,afade=t=out:st={fade}:d=2,loudnorm=I=-17:TP=-1.5:LRA=11",
                        "-ar", "48000", "-c:a", "aac", "-b:a", "192k", str(adir / "bgm.m4a")],
                       check=True)
        has_bgm = True

    tags = []
    if has_bgm:
        tags.append(f'<audio id="bgm" src="assets/audio/bgm.m4a" data-start="0" data-duration="{total}" '
                    f'data-track-index="2" data-volume="{args.bgm_volume}"></audio>')
    # The theme's intro sound (THEME.sfx in theme.js), placed on the intro's stretched clock like its animation.
    # The sound belongs to the theme's own intro: an extra intro picked with intro.hook.kind plays without it.
    rt = theme_runtime(proj)
    sfx = rt.get("sfx")
    picked = (script.get("intro", {}).get("hook") or {}).get("kind")
    if picked and picked != rt.get("intro"):
        sfx = None
    if sfx and (proj / sfx["file"]).exists():
        intro = plan[0]
        at = round(intro["start"] + sfx["at"] * min(1.7, max(0.8, intro["dur"] / 7)), 3)
        real = media_seconds(proj / sfx["file"]) or 1.0
        tags.append(f'<audio id="sfx-intro" src="{sfx["file"]}" data-start="{at}" data-duration="{int(real * 1000) / 1000}" '
                    f'data-track-index="5" data-volume="{sfx.get("volume", 0.6)}"></audio>')
    for n, s in enumerate(plan):
        if s["file"]:
            # Slot = spoken length + 0.3s, never longer than the file itself (avoids clip_media_fit warnings).
            real = media_seconds(proj / s["file"])
            slot = s["voDur"] + 0.3 if real is None else min(s["voDur"] + 0.3, int(real * 1000) / 1000)
            tags.append(f'<audio id="vo-{n:02d}" src="{s["file"]}" data-start="{s["voStart"]}" '
                        f'data-duration="{round(slot, 3)}" data-track-index="{3 + n % 2}" data-volume="1"></audio>')

    ipath = proj / "index.html"
    html = ipath.read_text(encoding="utf8")
    block = "<!-- AUDIO:BEGIN -->\n      " + "\n      ".join(tags) + "\n      <!-- AUDIO:END -->"
    html = re.sub(r"<!-- AUDIO:BEGIN -->.*?<!-- AUDIO:END -->", lambda m: block, html, flags=re.S)
    html = re.sub(r'(id="root"[^>]*?data-duration=")[0-9.]+(")', rf"\g<1>{total}\g<2>", html)
    html = re.sub(r'(id="explainer"[^>]*?data-duration=")[0-9.]+(")', rf"\g<1>{total}\g<2>", html)
    ipath.write_text(html, encoding="utf8")

    for s in plan:
        print(f'{s["id"]:<9} start {s["start"]:6.2f}  dur {s["dur"]:5.2f}  vo {s["voDur"]:5.2f}')
    print(f"total {total}s · audio tags {len(tags)} · bgm {'yes' if has_bgm else 'no'} · "
          f"{'voice + captions' if voiced else 'music only (no voice, no captions)'}")
    shutil.rmtree(proj / "snapshots", ignore_errors=True)  # timings changed: old snapshots are stale
    shots = [3, 5] + [round(s["start"] + s["dur"] - 1.0, 1) for s in plan]
    print("snapshot: npx hyperframes snapshot --at " + ",".join(str(x) for x in shots))


if __name__ == "__main__":
    main()
