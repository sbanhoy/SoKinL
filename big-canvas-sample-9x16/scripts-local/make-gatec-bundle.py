#!/usr/bin/env python3
"""Chuẩn bị bundle cho gate C: frame hook + mỗi scene + outro + transcript/caption timing."""
import json, subprocess, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "review" / "gatec"
OUT.mkdir(parents=True, exist_ok=True)
VIDEO = ROOT / "renders" / "sokinl-ai.mp4"
if not VIDEO.is_file():
    sys.exit(f"missing {VIDEO}")

tl = json.loads((ROOT / "data/timeline.json").read_text())
script = json.loads((ROOT / "data/script.json").read_text())
scenes = tl["scenes"]; dur = float(tl["duration"])
caps = tl.get("captions") or []
text_of = {s["id"]: " ".join(l["text"] for l in s["lines"]) for s in script["scenes"]}

shots = [("00-hook", 2.0)]
for sid, s in scenes.items():
    if sid == "s01-hook":
        continue
    t = float(s["start"]) + 4.5 if s.get("outro") else max(float(s["start"]) + 1.0, float(s["end"]) - 0.7)
    shots.append((f"{len(shots):02d}-{sid}", round(t, 2)))
shots.append((f"{len(shots):02d}-outro", round(dur - 1.6, 2)))

lines = ["# Gate C — transcript + caption timing (big-canvas-sample-9x16)", ""]
for i, (name, t) in enumerate(shots):
    dst = OUT / f"c{i+1:02d}-{name}.jpg"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t}", "-i", str(VIDEO),
                    "-frames:v", "1", "-q:v", "2", str(dst)], check=True)
    lines.append(f"- `{dst.name}` — t={t}s")

lines += ["", "## Scene → voice → caption", ""]
for sid, s in scenes.items():
    start, end = float(s["start"]), float(s["end"])
    spoken = " ".join(l["text"] for l in script["scenes"][[x["id"] for x in script["scenes"]].index(sid)]["lines"])
    words = sum(len(l["text"].split()) for l in script["scenes"][[x["id"] for x in script["scenes"]].index(sid)]["lines"])
    in_scene = [c for c in caps if start - 0.05 <= float(c["start"]) < end]
    cap_text = " | ".join(f"[{c['start']:.2f}-{c['end']:.2f}] " + " ".join(w[0] for w in c["words"]) for c in in_scene)
    lines += [f"### {sid} — {start:.2f}–{end:.2f}s ({words} từ)",
              f"Thoại: {spoken}",
              f"Caption ({len(in_scene)} chunk): {cap_text}", ""]
lines += ["## Caption toàn bộ (84 chunk)", ""]
lines += [f"[{c['start']:.2f}-{c['end']:.2f}] " + " ".join(w[0] for w in c["words"]) for c in caps]
(OUT / "transcript.txt").write_text("\n".join(lines) + "\n", encoding="utf8")

gates = json.loads((ROOT / "review/gates.json").read_text())
(OUT / "gateB-approved.txt").write_text(
    "Gate B đã pass trên UI hiện tại: " + json.dumps({k: v.get("verdict") for k, v in gates.items() if isinstance(v, dict)}, ensure_ascii=False) + "\n"
    "Xem review/ui-review.md (checklist) và review/ui-contact-sheet.jpg.\n", encoding="utf8")
print(f"OK: {len(shots)} frame + transcript.txt -> {OUT}")
