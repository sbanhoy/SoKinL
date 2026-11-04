#!/usr/bin/env python3
"""Re-match the existing alignment with the number-aware matcher (no re-ASR).

whisper writes spoken numbers as digits ("mười một nghìn" -> "11 .000"), so a
plain token match under-reports coverage. textmatch canonicalises both sides and
this script refreshes the per-segment stats in data/audio-segments.json and
writes data/audio-match.json.

Usage: ~/.agentvid/py/bin/python3 scripts/audio/rematch.py
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(Path(__file__).resolve().parent))
import textmatch as tm  # noqa: E402


def log(msg: str) -> None:
    print(msg, flush=True)


def main() -> int:
    script = json.loads((ROOT / "data/script.json").read_text(encoding="utf8"))
    align = json.loads((ROOT / "data/audio-align.json").read_text(encoding="utf8"))
    segs_path = ROOT / "data/audio-segments.json"
    segs = json.loads(segs_path.read_text(encoding="utf8"))
    pronounce = script.get("pronounce") or {}
    narr = {s["id"]: (s.get("narration") or "").strip() for s in script["chapters"]}

    total_tokens = total_covered = total_exact = 0
    for row in segs["segments"]:
        tokens = narr[row["id"]].split()
        words = [w for w in align if row["startSec"] <= float(w["s"]) < row["endSec"]]
        st = tm.segment_stats(tokens, words, pronounce)
        row.update({
            "matchPct": st["coveragePct"],
            "exactPct": st["exactPct"],
            "coveredTokens": st["coveredTokens"],
            "exactMatchedTokens": st["exactMatchedTokens"],
            "numberRuns": st["numberRuns"],
            "numberRunsMatched": st["numberRunsMatched"],
            "numberTokensCovered": st["numberTokensCovered"],
            "displayTokens": st["displayTokens"],
        })
        total_tokens += st["displayTokens"]
        total_covered += st["coveredTokens"]
        total_exact += st["exactMatchedTokens"]
        log(f"  {row['id']:<7} {st['coveredTokens']:4d}/{st['displayTokens']:4d} covered "
            f"({st['coveragePct']:5.1f}%) | number runs {st['numberRunsMatched']}/{st['numberRuns']} "
            f"(+{st['numberTokensCovered']} tokens)")

    segs["matcher"] = "number-aware canonical digits (textmatch.py)"
    segs["total"].update({
        "displayTokens": total_tokens,
        "coveredTokens": total_covered,
        "coveragePct": round(100.0 * total_covered / max(1, total_tokens), 2),
        "exactCoveredTokens": total_exact,
        "exactPct": round(100.0 * total_exact / max(1, total_tokens), 2),
        "numberTokensCovered": sum(r.get("numberTokensCovered", 0) for r in segs["segments"]),
        "numberRuns": sum(r.get("numberRuns", 0) for r in segs["segments"]),
        "numberRunsMatched": sum(r.get("numberRunsMatched", 0) for r in segs["segments"]),
    })
    segs_path.write_text(json.dumps(segs, ensure_ascii=False, indent=2), encoding="utf8")
    (ROOT / "data/audio-match.json").write_text(json.dumps({
        "matcher": "number-aware canonical digits",
        "segments": [{k: r[k] for k in ("id", "matchPct", "exactPct", "coveredTokens",
                                       "displayTokens", "numberRuns", "numberRunsMatched",
                                       "numberTokensCovered")} for r in segs["segments"]],
        "total": segs["total"],
    }, ensure_ascii=False, indent=2), encoding="utf8")
    t = segs["total"]
    log(f"REMATCH total coverage {t['coveragePct']}% (exact {t['exactPct']}%), "
        f"min segment {min(r['matchPct'] for r in segs['segments'])}%")
    print(f"REMATCH_READY coverage={t['coveragePct']}% exact={t['exactPct']}%", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
