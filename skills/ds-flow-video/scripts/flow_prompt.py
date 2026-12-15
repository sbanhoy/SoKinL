#!/usr/bin/env python3
"""Build a Google Flow / Veo prompt pack from a JSON brief.

Deterministic, stdlib only. One scene = one clip = one shot.

Usage:
  python flow_prompt.py --brief brief.json --out flow-pack
  python flow_prompt.py --brief brief.json --out flow-pack --model veo-fast
"""
from __future__ import annotations

import argparse
import json
import os
import stat
from pathlib import Path

CREDITS = {
    "veo-lite": 10,
    "veo-lite-lp": 10,
    "veo-fast": 20,
    "veo-quality": 100,
    "omni-flash": {4: 7, 6: 10, 8: 12, 10: 15},
}


def credit_cost(model: str, duration: int) -> int:
    m = CREDITS.get(model, 20)
    if isinstance(m, dict):
        return m.get(duration, 12)
    return m


def clean(s: str | None) -> str:
    return " ".join((s or "").split()).strip()


def build_prompt(scene: dict, brief: dict) -> str:
    shot = clean(scene.get("shot")) or "medium shot"
    subject = clean(scene.get("subject")) or clean(brief.get("product", {}).get("name")) or "the subject"
    action = clean(scene.get("action")) or "holds still"
    location = clean(scene.get("location")) or clean(brief.get("location")) or "a clean studio set"
    composition = clean(scene.get("composition")) or "eye-level, centered, shallow depth of field"
    style = clean(scene.get("style")) or clean(brief.get("style")) or "premium commercial cinematography, soft controlled light, warm grade"

    parts = [
        f"{shot} of {subject}, {action}.",
        f"{location}.",
        f"{composition}.",
        f"{style}.",
    ]

    product = brief.get("product") or {}
    if product.get("name"):
        must = clean(product.get("must_match")) or (
            "same shape, proportions, colour, label and typography as the reference"
        )
        parts.append(
            f"The product is {product['name']}; it must match the reference exactly: {must}. "
            "Do not invent variants, text or labels."
        )

    audio = clean(scene.get("audio")) or clean(brief.get("audio")) or "clean room tone and subtle product SFX; no music"
    dialogue = clean(scene.get("dialogue"))
    if dialogue:
        audio = f'Dialogue (exact): "{dialogue}" — warm, conversational. ' + audio
    parts.append(f"AUDIO: {audio}")

    negative = clean(scene.get("negative")) or clean(brief.get("negative")) or (
        "no on-screen text, no captions, no watermark, no logo distortion, no extra fingers, "
        "no deformed hands, no morphing, no flicker, no jump cuts, no duplicate product, no invented label"
    )
    parts.append(f"NEGATIVE: {negative}")
    return " ".join(parts)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--brief", required=True)
    ap.add_argument("--out", default="flow-pack")
    ap.add_argument("--model", default=None)
    ap.add_argument("--aspect", default=None)
    ap.add_argument("--project-name", default=None)
    ap.add_argument("--clips-dir", default="out/clips")
    args = ap.parse_args()

    brief = json.loads(Path(args.brief).read_text(encoding="utf-8"))
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)

    model = args.model or brief.get("model") or "veo-fast"
    aspect = args.aspect or brief.get("aspect") or "9:16"
    project = args.project_name or brief.get("project_name") or clean(brief.get("title")) or "flow-video"
    scenes = brief.get("scenes") or []
    if not scenes:
        raise SystemExit("brief.scenes is empty; add at least one scene")

    total = 0
    rows = []
    cmds = ["#!/usr/bin/env bash", "set -euo pipefail", ""]
    for i, scene in enumerate(scenes, 1):
        sid = clean(scene.get("id")) or f"clip-{i:02d}"
        sid = sid.replace(" ", "-")
        duration = int(scene.get("duration") or 8)
        prompt = build_prompt(scene, brief)
        (out / f"{sid}.txt").write_text(prompt + "\n", encoding="utf-8")
        cost = credit_cost(model, duration)
        total += cost
        rows.append((sid, duration, cost, prompt))

        mode = clean(scene.get("mode")) or ("i2v" if scene.get("initial_frame") else "t2v")
        common = f'--model {model} --duration {duration} --aspect {aspect} --out-dir {args.clips_dir} --json'
        if mode == "i2v" and scene.get("initial_frame"):
            cmd = f'gflow video i2v --initial-frame "{scene["initial_frame"]}" "$(cat {out}/{sid}.txt)" {common}'
        elif mode == "r2v" and scene.get("refs"):
            refs = " ".join(f'--ref "{r}"' for r in scene["refs"])
            cmd = f'gflow video r2v "$(cat {out}/{sid}.txt)" {refs} {common}'
        else:
            cmd = f'gflow video t2v "$(cat {out}/{sid}.txt)" {common}'
        cmds.append(f'echo "== {sid} ({duration}s, {cost} credits)"')
        cmds.append(cmd + f' | tee "{args.clips_dir}/{sid}.json"')
        cmds.append("sleep 8")
        cmds.append("")

    md = [f"# Flow prompt pack — {brief.get('title', 'untitled')}", ""]
    md.append(f"- Model: **{model}**  |  Aspect: **{aspect}**  |  Clips: **{len(scenes)}**  |  Estimated credits: **{total}**")
    md.append(f"- Project: `{project}`  |  Output: `{args.clips_dir}`")
    md.append("")
    md.append("## Segment map")
    md.append("| # | id | duration | credits |")
    md.append("|---|---|---:|---:|")
    for i, (sid, duration, cost, _) in enumerate(rows, 1):
        md.append(f"| {i} | `{sid}` | {duration}s | {cost} |")
    md.append("")
    md.append("## Prompts")
    for sid, duration, cost, prompt in rows:
        md.append(f"### `{sid}` — {duration}s")
        md.append("```text")
        md.append(prompt)
        md.append("```")
        md.append("")
    md.append("## Run")
    md.append("```bash")
    md.append(f"bash {out}/gflow-commands.sh")
    md.append("```")
    (out / "prompt-pack.md").write_text("\n".join(md) + "\n", encoding="utf-8")

    pack = {
        "title": brief.get("title"),
        "model": model,
        "aspect": aspect,
        "project_name": project,
        "estimated_credits": total,
        "scenes": [
            {"id": sid, "duration": d, "credits": c, "prompt": p}
            for sid, d, c, p in rows
        ],
    }
    (out / "prompt-pack.json").write_text(json.dumps(pack, ensure_ascii=False, indent=2), encoding="utf-8")

    script = out / "gflow-commands.sh"
    script.write_text("\n".join(cmds), encoding="utf-8")
    script.chmod(script.stat().st_mode | stat.S_IEXEC)
    print(f"wrote {out}/prompt-pack.md")
    print(f"wrote {out}/prompt-pack.json")
    print(f"wrote {out}/gflow-commands.sh")
    print(f"estimated credits: {total} ({model}, {len(scenes)} clips)")


if __name__ == "__main__":
    main()
