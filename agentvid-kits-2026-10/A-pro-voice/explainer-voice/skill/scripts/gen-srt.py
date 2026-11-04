#!/usr/bin/env python3
"""Generate captions.srt for Explainer voice video matching explainer-engine.js caption cues.
Usage: python gen-srt.py --project <dir> [--out <captions.srt>]
"""
import argparse
import json
import pathlib
import re
import sys


def ts(t: float) -> str:
    t = max(0.0, t)
    ms = int(round(t * 1000))
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def get_plan(project_dir: pathlib.Path):
    pdata = project_dir / "project-data.js"
    if pdata.exists():
        text = pdata.read_text(encoding="utf8")
        m = re.search(r"window\.PLAN\s*=\s*(\{.*?\});", text, re.S)
        if m:
            return json.loads(m.group(1))
    tfile = project_dir / "timings.json"
    if tfile.exists():
        return json.loads(tfile.read_text(encoding="utf8"))
    return None


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", required=True, help="Project directory")
    ap.add_argument("--out", help="Output path for captions.srt")
    args = ap.parse_args()

    proj = pathlib.Path(args.project).resolve()
    plan = get_plan(proj)
    if not plan:
        sys.exit(f"Could not read plan or timings from {proj}")

    sections = plan.get("sections", [])
    max_chars = 30
    lines = []
    for s in sections:
        words = s.get("words", [])
        line = []
        own = []
        for w in words:
            word_str = w.get("w", "")
            curr_len = sum(len(x["w"]) + 1 for x in line)
            if line and curr_len + len(word_str) > max_chars:
                own.append(line)
                line = []
            line.append(w)
        if line:
            own.append(line)
        n = len(own)
        if n > 1 and len(own[n - 1]) == 1 and len(own[n - 2]) > 2:
            own[n - 1].insert(0, own[n - 2].pop())
        for k, ln in enumerate(own):
            t0 = ln[0].get("t0", ln[0].get("start", 0.0)) - 0.12
            if k + 1 < len(own):
                t1 = own[k + 1][0].get("t0", own[k + 1][0].get("start", 0.0)) - 0.12
            else:
                t1 = ln[-1].get("t1", ln[-1].get("end", 0.0)) + 0.35
            lines.append({"words": ln, "t0": max(0.0, round(t0, 3)), "t1": round(t1, 3)})

    srt_lines = []
    for i, item in enumerate(lines, 1):
        text = " ".join(w["w"] for w in item["words"]).strip()
        if not text:
            continue
        srt_lines += [str(i), f"{ts(item['t0'])} --> {ts(item['t1'])}", text, ""]

    out_path = pathlib.Path(args.out) if args.out else proj / "captions.srt"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text("\n".join(srt_lines), encoding="utf8")
    print(f"{len(lines)} caption cues -> {out_path}")


if __name__ == "__main__":
    main()
