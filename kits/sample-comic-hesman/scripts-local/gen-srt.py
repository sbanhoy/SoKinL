#!/usr/bin/env python3
"""Write out/captions.srt from data/timeline.json captions (the same caption chunks the video shows).
Usage: python scripts-local/gen-srt.py [project dir]
"""
import json
import pathlib
import sys


def ts(t: float) -> str:
    t = max(0.0, t)
    ms = int(round(t * 1000))
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main() -> None:
    root = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
    timeline = json.loads((root / "data/timeline.json").read_text(encoding="utf8"))
    caps = timeline["captions"]
    out = root / "out"
    out.mkdir(exist_ok=True)
    lines = []
    for i, cap in enumerate(caps, 1):
        text = " ".join(w[0] for w in cap["words"]).strip()
        if not text:
            continue
        lines += [str(i), f"{ts(cap['start'])} --> {ts(cap['end'])}", text, ""]
    (out / "captions.srt").write_text("\n".join(lines), encoding="utf8")
    print(f"{len(caps)} caption cues -> out/captions.srt")


if __name__ == "__main__":
    main()
