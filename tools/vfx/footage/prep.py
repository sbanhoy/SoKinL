#!/usr/bin/env python3
"""Engine Footage - bước PREP dùng cho MỌI job.

Dùng: .venv-vfx/bin/python tools/vfx/footage/prep.py <job_dir> [--from asr|cut|matte|grade]

Đầu vào : <job>/input/raw.mp4|mov|mkv, tuỳ chọn <job>/input/fixes.json
Đầu ra  : <job>/f1/prep/{words-raw.json,base.mp4,segments.json,words-final.json,
                           matte/*.png,graded.mp4,manifest.json}
Mọi bước đã xong thì lần chạy sau bỏ qua, trừ khi --from <bước>.
"""
import argparse
import json
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import prep_asr  # noqa: E402
import prep_cut  # noqa: E402
import prep_grade  # noqa: E402
import prep_matte  # noqa: E402

STAGES = ["asr", "cut", "matte", "grade"]
SPEED, FPS = prep_cut.SPEED, prep_cut.FPS


def find_src(job):
    cands = sorted([p for p in (job / "input").glob("raw.*")
                    if p.suffix.lower() in (".mp4", ".mov", ".mkv", ".m4v")])
    if not cands:
        raise SystemExit("không thấy input/raw.mp4|mov|mkv trong %s" % (job / "input"))
    return cands[0]


def read_json(p, default=None):
    try:
        return json.load(open(p, encoding="utf-8"))
    except (OSError, ValueError):
        return default


def write_manifest(prep, src, timings, extra=None):
    seg = read_json(prep / "segments.json", {}) or {}
    man = {
        "src": str(src),
        "speed": SPEED,
        "duration": seg.get("duration", 0),
        "frames": seg.get("frames", 0),
        "fps": FPS,
        "timings": {k: round(v, 2) for k, v in timings.items()},
    }
    hdr = read_json(prep / "hdr.json", {}) or {}
    if hdr.get("hdr"):
        man["hdr"] = {"method": hdr.get("method"), "sdr": hdr.get("sdr"),
                      "before": hdr.get("before"), "after": hdr.get("after"),
                      "compare": hdr.get("compare")}
    if extra:
        man.update(extra)
    (prep / "manifest.json").write_text(
        json.dumps(man, ensure_ascii=False, indent=1), encoding="utf-8")
    return man


def stage_done(name, prep, timings):
    if name not in timings:
        return False
    if name == "asr":
        return (prep / "words-raw.json").exists()
    if name == "cut":
        return all((prep / f).exists() for f in
                   ("base.mp4", "segments.json", "words-final.json"))
    if name == "matte":
        seg = read_json(prep / "segments.json", {}) or {}
        return prep_matte.fresh(prep, int(seg.get("frames", 0)))
    if name == "grade":
        return (prep / "graded.mp4").exists()
    return False


def run_stage(name, job, prep):
    if name == "asr":
        return prep_asr.run(job, prep)
    if name == "cut":
        return prep_cut.run(job, prep)
    if name == "matte":
        return prep_matte.run(job, prep)
    return prep_grade.run(job, prep)


def main():
    ap = argparse.ArgumentParser(description="Footage engine - PREP")
    ap.add_argument("job_dir")
    ap.add_argument("--from", dest="from_stage", choices=STAGES, default=None,
                    help="chạy lại từ bước này (mặc định: bỏ qua bước đã xong)")
    a = ap.parse_args()
    job = Path(a.job_dir).expanduser().resolve()
    if not job.is_dir():
        raise SystemExit("job_dir không tồn tại: %s" % job)
    prep = job / "f1" / "prep"
    prep.mkdir(parents=True, exist_ok=True)
    src = find_src(job)
    man0 = read_json(prep / "manifest.json", {}) or {}
    timings = dict(man0.get("timings", {}) or {})
    start_i = STAGES.index(a.from_stage) if a.from_stage else 0
    for i, name in enumerate(STAGES):
        if i < start_i:
            continue
        if a.from_stage is None and stage_done(name, prep, timings):
            print("[skip] %s (đã xong)" % name, flush=True)
            continue
        print("[run ] %s" % name, flush=True)
        t0 = time.time()
        info = run_stage(name, job, prep)
        timings[name] = time.time() - t0
        write_manifest(prep, src, timings, {"last_stage": name, "last_info": info})
        print("[done] %s %.1fs" % (name, timings[name]), flush=True)
    man = write_manifest(prep, src, timings)
    print(json.dumps({"job": str(job), "duration": man["duration"],
                      "frames": man["frames"], "timings": man["timings"]},
                     ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
