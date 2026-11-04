#!/usr/bin/env python3
"""qc_v9.py — đo bản dựng v9 bằng số, không bằng cảm giác.

So sánh với bản v8 (out/danh-van.v8-hai-tu.mp4 nếu có) hoặc với chính nó:
  - khung/dài/fps/codec
  - loudness: I, TP (đích −14 / −1.5)
  - grade: Y/U/V/SAT trung bình từng shot (độ đồng đều giữa các mốc cắt)
  - nhịp: số shot, độ dài shot, khoảng lặng > 0.45s
Ghi out/qc-v9.json + in bảng ra stdout.
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent


def probe(p: Path) -> dict:
    r = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries",
         "format=duration,size,bit_rate:stream=codec_type,codec_name,width,height,r_frame_rate,channels,sample_rate",
         "-of", "json", str(p)], capture_output=True, text=True)
    return json.loads(r.stdout)


def loudness(p: Path) -> dict:
    r = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(p),
         "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
        capture_output=True, text=True)
    e = r.stderr
    s, t = e.rfind("{"), e.rfind("}")
    return json.loads(e[s:t + 1]) if 0 <= s < t else {}


def stats(p: Path, start: float, dur: float) -> dict:
    r = subprocess.run(
        ["ffmpeg", "-hide_banner", "-ss", str(start), "-t", str(dur), "-i", str(p),
         "-vf", "signalstats,metadata=print:file=-", "-f", "null", "-"],
        capture_output=True, text=True)
    kv: dict[str, list[float]] = {}
    for k, v in re.findall(r"lavfi\.signalstats\.(\w+)=([\d.]+)", r.stdout):
        kv.setdefault(k, []).append(float(v))
    avg = lambda k: round(sum(kv[k]) / len(kv[k]), 1) if kv.get(k) else 0.0
    return {"y": avg("YAVG"), "u": avg("UAVG"), "v": avg("VAVG"),
            "sat": avg("SATAVG"), "ymin": min(kv.get("YMIN", [0])), "ymax": max(kv.get("YMAX", [0]))}


def silence(p: Path, floor: str = "-38dB", mind: float = 0.45) -> list[tuple[float, float]]:
    r = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", str(p),
         "-af", f"silencedetect=noise={floor}:d={mind}", "-f", "null", "-"],
        capture_output=True, text=True)
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", r.stderr)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", r.stderr)]
    return list(zip(starts, ends + [0] * (len(starts) - len(ends))))


def main() -> int:
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / "out/danh-van.mp4"
    edl = json.loads((HERE / "out/edl.json").read_text(encoding="utf-8"))
    info = probe(target)
    fmt = info["format"]
    v = next(s for s in info["streams"] if s["codec_type"] == "video")
    a = next((s for s in info["streams"] if s["codec_type"] == "audio"), {})
    L = loudness(target)

    shots = []
    for i, seg in enumerate(edl["segments"]):
        st, d = float(seg["start"]), float(seg["dur"])
        s = stats(target, st, d)
        s["i"] = i
        s["dur"] = d
        shots.append(s)

    ys = [s["y"] for s in shots]
    sats = [s["sat"] for s in shots]
    gaps = silence(target)
    rep = {
        "file": target.name,
        "duration_s": round(float(fmt["duration"]), 2),
        "size_mb": round(int(fmt["size"]) / 1e6, 2),
        "video": {"w": v["width"], "h": v["height"], "fps": v["r_frame_rate"], "codec": v["codec_name"]},
        "audio": {"codec": a.get("codec_name"), "ch": a.get("channels"), "sr": a.get("sample_rate")},
        "loudness": {"I": round(float(L.get("input_i", 0)), 2), "TP": round(float(L.get("input_tp", 0)), 2),
                     "LRA": round(float(L.get("input_lra", 0)), 2)},
        "shots": len(shots),
        "shot_len_s": [round(s["dur"], 2) for s in shots],
        "grade": {
            "y_spread": round(max(ys) - min(ys), 1),
            "y_mean": round(sum(ys) / len(ys), 1),
            "sat_mean": round(sum(sats) / len(sats), 1),
            "per_shot": [{k: s[k] for k in ("i", "y", "u", "v", "sat", "ymin", "ymax")} for s in shots],
        },
        "silence_gaps": [{"start": round(s, 2), "len": round(e - s, 2) if e else None} for s, e in gaps],
    }
    (HERE / "out/qc-v9.json").write_text(json.dumps(rep, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"{rep['file']}  {rep['duration_s']}s  {rep['size_mb']} MB  {rep['video']['w']}x{rep['video']['h']}"
          f"@{rep['video']['fps']}  {rep['video']['codec']}")
    print(f"audio: {rep['audio']}  |  loudness I={rep['loudness']['I']} LUFS  TP={rep['loudness']['TP']} dBTP"
          f"  LRA={rep['loudness']['LRA']}")
    print(f"shots: {rep['shots']} → {rep['shot_len_s']}")
    print(f"grade: Y mean {rep['grade']['y_mean']} (spread {rep['grade']['y_spread']}), SAT mean {rep['grade']['sat_mean']}")
    print(f"lặng >0.45s: {len(gaps)}")
    for s in shots:
        print(f"  shot {s['i']}: Y={s['y']:5.1f} U={s['u']:5.1f} V={s['v']:5.1f} SAT={s['sat']:5.1f}"
              f" YMIN={s['ymin']:.0f} YMAX={s['ymax']:.0f}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
