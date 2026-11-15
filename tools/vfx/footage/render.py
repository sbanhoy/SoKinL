#!/usr/bin/env python3
"""Dựng video hiệu ứng từ plan v1: `render.py <job> --plan <plan.json> --tag <tag> [--clip <id>]`.

Đọc `<job>/f1/prep/{graded.mp4,base.mp4,matte/}`, mỗi khung gọi hàm vẽ theo `type`
qua bảng RENDERERS (loại chưa có hàm thì bỏ qua, cảnh báo một lần), dán watermark,
chuẩn hoá tiếng −14 LUFS / TP ≤ −1,5. Ra `<job>/f1/out/<tag>.mp4` + `<tag>-layout.json`
+ `<tag>-sheet.jpg`. `--clip <id>` dựng riêng sự kiện ±1 s ở nửa độ phân giải.
"""
import argparse
import json
import subprocess
import sys
import time
from pathlib import Path

from PIL import Image

import fx_captions
import fx_registry
import lib_frame
import lib_audio
import lib_watermark as wm
import qc_sheet
from lib_brand import BRAND, BRAND_PATH, FONTS, FPS, H, W, WS

RENDERERS, HIDE_WM = fx_registry.RENDERERS, fx_registry.HIDE_WM
_warned = set()
_masks = {}

def _path(p):
    p = Path(p)
    return p if p.is_absolute() else (WS / p)

def make_mask_loader(matte_dir):
    def load(i):
        for k in (i, i - 1, i + 1):
            p = matte_dir / f"{max(0, k):05d}.png"
            if p.exists():
                if p not in _masks:
                    _masks.clear()
                    _masks[p] = Image.open(p).convert("L").resize((W, H), Image.LANCZOS)
                return _masks[p]
        return None
    return load

def ctx_at(i, base, ev, words, mask, plan):
    return {"brand": BRAND, "ev": ev, "words": words, "mask": mask,
            "graded_frame": base, "i": i, "plan": plan}

def draw_watermark(img, t, events, sched):
    if any(e["type"] in HIDE_WM and e["t0"] <= t <= e["t1"] for e in events):
        return
    if lib_frame.hide_wm(t, events):
        return
    wm.draw(img, t, sched)

def frame_at(i, base, events, words, mask, plan, caps, style, sched, punch=(), tag=None):
    t = i / FPS
    base = lib_frame.apply_punch(base, t, punch)
    img = base.convert("RGBA")
    for ev in events:
        if not (ev["t0"] <= t <= ev["t1"]):
            continue
        fn = RENDERERS.get(ev["type"])
        if fn is None:
            if ev["type"] not in _warned:
                _warned.add(ev["type"])
                print(f"CANH BAO: loai {ev['type']!r} chua co ham ve, bo qua", flush=True)
            continue
        fn(img, t, ev, ctx_at(i, base, ev, words, mask, plan))
    draw_watermark(img, t, events, sched)
    lib_frame.draw_tag(img, t, tag, events)
    fx_captions.draw(img, t, caps, style)
    return img.convert("RGB")

def decode(start_i, count, graded):
    pos = max(0, start_i) / FPS
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-ss", f"{pos:.3f}", "-i", str(graded),
                          "-frames:v", str(count), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                         stdout=subprocess.PIPE)
    n = W * H * 3
    for _ in range(count):
        buf = p.stdout.read(n)
        if len(buf) < n:
            break
        yield Image.frombytes("RGB", (W, H), buf)
    p.stdout.close()
    p.wait()

def encode(start_i, count, graded, words, events, plan, caps, style, dst, sched,
           scale=None, punch=(), tag=None):
    vf = ["-vf", f"scale={scale[0]}:{scale[1]}"] if scale else []
    enc = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                            "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-an", *vf,
                            "-c:v", "libx264", "-crf", "18", "-preset", "medium",
                            "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(dst)],
                           stdin=subprocess.PIPE)
    mask = make_mask_loader(plan["_matte"])
    done = 0
    for i, frame in enumerate(decode(start_i, count, graded), start=start_i):
        out = frame_at(i, frame, events, words, mask, plan, caps, style, sched, punch, tag)
        enc.stdin.write(out.tobytes())
        done += 1
        if done % 150 == 0:
            print(f"frame {done}/{count} {i / FPS:.1f}s", flush=True)
    enc.stdin.close()
    enc.wait()
    return done

def describe(events, words, mask, plan):
    out = []
    for ev in events:
        item = {"id": ev["id"], "type": ev["type"], "t0": ev["t0"], "t1": ev["t1"],
                "pip": None}
        fn = RENDERERS.get(ev["type"])
        if fn is None:
            item["skipped"] = True
            out.append(item)
            continue
        mid = int(round((ev["t0"] + ev["t1"]) / 2 * FPS))
        base = Image.new("RGB", (W, H))
        item.update(fx_registry.describe(ev, ctx_at(mid, base, ev, words, mask, plan)))
        out.append(item)
    return out

def normal_samples(events, duration):
    bigs = [(e["t0"], e["t1"]) for e in events if e["type"] in RENDERERS]
    picks = []
    for frac in (0.03, 0.215, 0.58):
        t = round(duration * frac, 2)
        for _ in range(20):
            if not any(a - 0.4 <= t <= b + 0.4 for a, b in bigs):
                break
            t = round(t + 0.7, 2)
        picks.append(t)
    return picks

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("job")
    for name in ("--plan", "--tag"):
        ap.add_argument(name, required=True)
    ap.add_argument("--clip", default=None)
    a = ap.parse_args()
    t_start = time.time()
    job = Path(a.job).resolve()
    prep, out = job / "f1/prep", job / "f1/out"
    out.mkdir(parents=True, exist_ok=True)
    plan = json.load(open(_path(a.plan), encoding="utf-8"))
    plan["_matte"] = prep / "matte"
    words_path = _path(plan["words"])
    words = json.load(open(words_path, encoding="utf-8"))["words"]
    events = plan["events"]
    caps = fx_captions.chunks(words, fx_captions._ranges(plan), fx_captions._the_ranges(plan))
    style = (plan.get("captions") or {}).get("style", "karaoke")
    grad, basev = prep / "graded.mp4", prep / "base.mp4"
    dur = float(json.load(open(prep / "manifest.json"))["duration"])
    total = int(round(dur * FPS))
    punch = lib_frame.punch_list(plan, prep)
    tag = plan.get("source_tag")
    sched = wm.schedule(make_mask_loader(prep / "matte"), total, tag=tag)
    if a.clip:
        ev = next((e for e in events if e["id"] == a.clip), None)
        if ev is None:
            sys.exit(f"khong thay su kien {a.clip}")
        i0 = max(0, int(round((ev["t0"] - 1) * FPS)))
        i1 = min(int(round((ev["t1"] + 1) * FPS)), total)
        dst = out / f"clip-{a.clip}.mp4"
        n = encode(i0, i1 - i0, grad, words, events, plan, caps, style, dst, sched,
                   (540, 960), punch, tag)
        qc_sheet.stills(dst, out, a.clip, 6)
        print(f"CLIP {a.clip} {n} khung -> {dst}", flush=True)
        return
    tmp = out / f"_{a.tag}-video.mp4"
    n = encode(0, total, grad, words, events, plan, caps, style, tmp, sched,
               punch=punch, tag=tag)
    final = out / f"{a.tag}.mp4"
    audio = lib_audio.master(tmp, basev, final)
    tmp.unlink(missing_ok=True)
    layout = {"job": job.name, "tag": a.tag, "type_engine": "footage-f1",
              "duration": round(dur, 3), "fps": FPS, "size": [W, H],
              "brand": str(BRAND_PATH), "brand_version": BRAND["version"],
              "brand_fonts": {k: FONTS[k]["family"] for k in ("display", "body", "impact")},
              "fonts_used": [FONTS[k]["family"] for k in ("display", "body", "impact")],
              "normal_samples": normal_samples(events, dur),
              "watermark": wm.layout(sched),
              **lib_frame.layout_extra(punch, tag),
              "audio": audio, "frames": n, "seconds": round(time.time() - t_start, 1),
              "events": describe(events, words, make_mask_loader(prep / "matte"), plan),
              "captions": [{"t0": c["t0"], "t1": c["t1"], "y0": c["y0"], "y1": c["y1"],
                            "text": " ".join(w["w"] for w in c["words"])} for c in caps]}
    (out / f"{a.tag}-layout.json").write_text(
        json.dumps(layout, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    qc_sheet.build(final, out / f"{a.tag}-sheet.jpg", layout)
    print(f"RENDER DONE {n} khung {time.time() - t_start:.1f}s -> {final} {audio}",
          flush=True)

if __name__ == "__main__":
    main()
