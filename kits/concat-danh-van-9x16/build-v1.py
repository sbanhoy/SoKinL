#!/usr/bin/env python3
"""build.py — dựng "Con tập đánh vần" 100% bằng Concat (MCP), không dùng lại gì của bản cũ.

Mọi quyết định ở đây là của lượt này:
  · cắt 5 cụm bằng split/trim/move của Concat (nguồn: footage-in/source.mp4)
  · push-in bằng keyframe scale + offsetX, ease cubic-bezier(.33,0,.2,1)
  · bảng đánh vần + phụ đề đặt bằng title_add/captions_add, vị trí theo safe zone 9:16
  · nhạc nền dùng track audio trong Concat
  · xuất bằng export_start/export_wait

Chạy: HOME=<ws>/tmp/home CONCAT_MCP_ROOTS=<ws> python3 build.py
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

WS = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(WS / "tools/concat"))
from concat_mcp import ConcatMCP  # noqa: E402

SRC = WS / "footage-in/source.mp4"
BGM = WS / "music-lib/moods/explainer-ambient.mp3"
PROJ_ROOT = WS / "tmp/cc"
NAME = "danh-van-concat"
OUT = Path(__file__).resolve().parent / "out/master-9x16.mp4"

# (nhãn, src_in, src_out, bảng đánh vần, phụ đề)
BEATS = [
    ("BÉ", 50.00, 56.10, "BỜ + E = BE\nSẮC + BE = BÉ", "bờ e, be, sắc bé"),
    ("BỐ", 44.08, 50.00, "BỜ + Ô = BÔ\nSẮC + BÔ = BỐ", "bờ ô, bô, sắc bố"),
    ("ĐÁ", 25.80, 29.70, "ĐỜ + A = ĐA\nSẮC + ĐA = ĐÁ", "đờ a, đa, sắc đá"),
    ("CÁ", 73.62, 79.00, "CỜ + A = CA\nSẮC + CA = CÁ", "cờ a, ca, sắc cá"),
    ("GIỎI", 85.20, 87.20, "", "bé có cá"),
]

EASE = [0.33, 0.0, 0.2, 1.0]

# Grade dựng bằng effect của Concat (đo bằng preview_frame, không dùng LUT ngoài)
GRADE = [
    {"id": "concat.white-balance", "params": {"temperature": 7200, "tint": -2}},
    {"id": "concat.exposure", "params": {"stops": 0.10}},
    {"id": "concat.contrast", "params": {"amount": 6}},
    {"id": "concat.saturation", "params": {"amount": 8}},
    {"id": "concat.sharpen", "params": {"amount": 1.2}},
    {"id": "concat.vignette", "params": {"strength": 16}},
]
VOICE_FX = [
    {"id": "concat.denoise", "params": {"strength": 40}},
    {"id": "concat.enhance-voice", "params": {"amount": 50}},
    {"id": "concat.loudness", "params": {"target": -14.6}},
]


def measure_png(png: str) -> dict:
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", png, "-vf", "signalstats,metadata=print:file=-",
                        "-f", "null", "-"], capture_output=True, text=True)
    kv: dict[str, list[float]] = {}
    for k, v in re.findall(r"lavfi\.signalstats\.(\w+)=([\d.]+)", r.stdout):
        kv.setdefault(k, []).append(float(v))
    a = lambda k: round(sum(kv[k]) / len(kv[k]), 1) if kv.get(k) else 0.0
    return {"y": a("YAVG"), "u": a("UAVG"), "v": a("VAVG"), "sat": a("SATAVG"),
            "ymax": max(kv.get("YMAX", [0]))}


def preview_at(c: ConcatMCP, p: str, t: float) -> dict:
    res = c.call("preview_frame", {"path": p, "time": round(t, 2)})
    img = next(d["image"] for d in res if isinstance(d, dict) and "image" in d)
    return measure_png(img)


def tl(c: ConcatMCP, p: str) -> list[dict]:
    return c.call("timeline_read", {"path": p})["timeline"]["clips"]


def show(tag: str, clips: list[dict]) -> None:
    rows = [f"{x['id']}@{x['start']:.2f}-{x['end']:.2f}" for x in clips]
    print(f"  {tag}: {' '.join(rows) or '(trống)'}")


def main() -> int:
    c = ConcatMCP(binary="/Applications/Concat.app/Contents/MacOS/concat")
    try:
        import shutil
        proj = PROJ_ROOT / NAME
        if proj.exists():
            shutil.rmtree(proj)
        PROJ_ROOT.mkdir(parents=True, exist_ok=True)

        c.call("project_create", {"location": str(PROJ_ROOT), "name": NAME,
                                  "video": {"width": 1080, "height": 1920, "rateNum": 30, "rateDen": 1}})
        p = str(proj)
        print(f"project: {p}")

        vid = c.call("media_import", {"path": p, "file": str(SRC)})["createdId"]
        aud = c.call("media_import", {"path": p, "file": str(BGM)})["createdId"]
        print(f"  media: video={vid} audio={aud}")

        # ---- 1. Cắt: add → split tại mọi biên → bỏ phần thừa ----
        c.call("clip_add", {"path": p, "mediaId": vid, "trackId": "T1", "start": 0})
        bounds = sorted({round(b, 2) for _, i, o, _, _ in BEATS for b in (i, o)})
        for t in bounds:
            piece = next((x for x in tl(c, p) if x["start"] < t < x["end"]), None)
            if piece:
                c.call("clips_split", {"path": p, "clipIds": [piece["id"]], "time": t})

        keep = [(i, o) for _, i, o, _, _ in BEATS]
        drop = []
        for x in tl(c, p):
            if not any(abs(x["start"] - i) < 0.05 and abs(x["end"] - o) < 0.05 for i, o in keep):
                drop.append(x["id"])
        if drop:
            c.call("clips_remove", {"path": p, "clipIds": drop})
        show("sau khi cắt", tl(c, p))

        # ---- 1b. Cắt đúng biên từng cụm (trim đầu/cuối còn lệch) ----
        for x in tl(c, p):
            pair = next(((i, o) for i, o in keep
                         if x["start"] <= i + 0.05 and x["end"] >= o - 0.05), None)
            if not pair:
                continue
            i, o = pair
            d0 = round(x["start"] - i, 3)
            if abs(d0) > 0.02:
                c.call("clip_trim", {"path": p, "clipId": x["id"], "edge": "start", "delta": d0})
            now = next(y for y in tl(c, p) if y["id"] == x["id"])
            d1 = round(o - now["end"], 3)
            if abs(d1) > 0.02:
                c.call("clip_trim", {"path": p, "clipId": x["id"], "edge": "end", "delta": d1})
        show("sau khi trim", tl(c, p))

        # ---- 2. Xếp đúng thứ tự, đặt lại vị trí ----
        clips = sorted(tl(c, p), key=lambda x: x["start"])
        placed, t0 = [], 0.0
        for name, i, o, _, _ in BEATS:
            match = next(x for x in clips if abs(x["start"] - i) < 0.05 and abs(x["end"] - o) < 0.05)
            placed.append((name, match, t0, t0 + (o - i)))
            t0 += o - i
        c.call("clips_move", {"path": p, "moves": [
            {"clipId": x["id"], "start": round(st, 3), "trackId": "T1"} for _, x, st, _ in placed]})
        show("sau khi xếp", tl(c, p))
        total = round(t0, 2)
        print(f"  tổng dài: {total}s")

        # ---- 3. Grade + audio filter từng đoạn, khớp phơi sáng bằng số đo ----
        stats = {}
        for k, (name, clip, st, en) in enumerate(placed):
            cid = clip["id"]
            c.call("clip_update", {"path": p, "clipId": cid,
                                   "patch": {"videoEffects": GRADE, "filters": VOICE_FX}})
            stats[name] = preview_at(c, p, (st + en) / 2)
        print("  grade ban đầu:", {k: v["y"] for k, v in stats.items()})
        target = 133.0
        for name, clip, st, en in placed:
            y = stats[name]["y"]
            delta = max(-0.5, min(0.5, (target - y) / 35.0))
            if abs(delta) < 0.03:
                continue
            fx = [dict(e) for e in GRADE]
            for e in fx:
                if e["id"] == "concat.exposure":
                    e["params"] = {"stops": round(0.10 + delta, 3)}
            c.call("clip_update", {"path": p, "clipId": clip["id"], "patch": {"videoEffects": fx}})
        after = {n: preview_at(c, p, (st + en) / 2)["y"] for n, _, st, en in placed}
        print("  sau khi khớp phơi sáng:", after)

        # ---- 4. Push-in có easing cho từng đoạn ----
        for k, (name, clip, st, en) in enumerate(placed):
            cid = clip["id"]
            zoom_in = k % 2 == 0
            a, b = (1.0, 1.05) if zoom_in else (1.05, 1.0)
            c.call("keyframe_set", {"path": p, "clipId": cid, "property": "scale",
                                    "at": 0.03, "value": a, "ease": EASE})
            c.call("keyframe_set", {"path": p, "clipId": cid, "property": "scale",
                                    "at": 0.97, "value": b, "ease": EASE})
            c.call("keyframe_set", {"path": p, "clipId": cid, "property": "offsetX",
                                    "at": 0.03, "value": 0.0, "ease": EASE})
            c.call("keyframe_set", {"path": p, "clipId": cid, "property": "offsetX",
                                    "at": 0.97, "value": 0.012 if k % 2 else -0.012, "ease": EASE})
        print("  keyframe: xong")

        # ---- 5. Bảng đánh vần + phụ đề ----
        for name, clip, st, en in placed:
            board = next(b for n, _, _, b, _ in BEATS if n == name)
            if board:
                c.call("title_add", {"path": p, "start": round(st + 0.12, 3),
                                     "duration": round(en - st - 0.24, 3), "above": True,
                                     "offsetY": -0.30,
                                     "style": {"content": board, "fontSize": 0.045, "fontWeight": 600,
                                               "color": "#FFFFFF", "background": "#0E1116B3",
                                               "backgroundRadius": 0.02, "lineHeight": 1.35,
                                               "maxWidth": 0.82, "tracking": 0.002}})
        caps = []
        for (name, clip, st, en), beat in zip(placed, BEATS):
            if beat[4]:
                caps.append({"start": round(st + 0.05, 3), "end": round(en - 0.05, 3), "text": beat[4]})
        c.call("captions_add", {"path": p, "captions": caps, "offsetY": 0.33,
                                "style": {"fontSize": 0.05, "fontWeight": 700, "color": "#FFFFFF"}})
        print(f"  chữ: {len(placed)} bảng + {len(caps)} phụ đề")

        # ---- 6. Nhạc nền ----
        c.call("clip_add", {"path": p, "mediaId": aud, "trackId": "T4", "start": 0})
        mus = next(x for x in tl(c, p) if x["kind"] == "audio")
        if mus["end"] > total:
            c.call("clip_trim", {"path": p, "clipId": mus["id"], "edge": "end",
                                 "delta": round(total - mus["end"], 3)})
        # fade nhạc: vào 0.8s, ra 1.4s (keyframe âm lượng), hạ nền dưới giọng
        for at, val in ((0.0, 0.0), (0.034, 0.26), (0.94, 0.26), (1.0, 0.0)):
            try:
                c.call("keyframe_set", {"path": p, "clipId": mus["id"], "property": "volume",
                                        "at": at, "value": val, "ease": [0.4, 0.0, 0.2, 1.0]})
            except Exception as e:
                print(f"  [bỏ qua] keyframe volume: {str(e)[:80]}")
                break
        print("  nhạc: xong")

        # ---- 5b. Kiểm tra timeline trước khi xuất ----
        allc = tl(c, p)
        print("  timeline đầy đủ:")
        for x in sorted(allc, key=lambda y: (y["track"], y["start"])):
            print(f"    {x['track']:4} {x['kind']:6} {x['start']:6.2f}-{x['end']:6.2f} {str(x.get('text') or x.get('name'))[:38]}")
        end = max(x["end"] for x in allc)
        if abs(end - total) > 0.15:
            raise SystemExit(f"Timeline dài {end:.2f}s nhưng kế hoạch là {total:.2f}s — dừng trước khi xuất")

        # ---- 6. Lưu + xuất ----
        c.call("project_save", {"path": p})
        OUT.parent.mkdir(parents=True, exist_ok=True)
        job = c.call("export_start", {"path": p, "output": str(OUT)})
        print(f"  export job: {job['job']}")
        w = c.call("export_wait", {"job": job["job"], "timeoutSeconds": 300})
        print(f"  → {w.get('state')} {w.get('frame')}/{w.get('total')} {OUT}")
        Path(__file__).resolve().parent.joinpath("out/timeline.json").write_text(
            json.dumps({"total": total, "beats": [{"name": n, "start": st, "end": en} for n, _, st, en in placed]},
                       ensure_ascii=False, indent=2), encoding="utf-8")
    finally:
        c.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
