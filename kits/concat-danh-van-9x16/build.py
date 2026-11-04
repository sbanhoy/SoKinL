#!/usr/bin/env python3
"""build.py — bản "style" (v2) dựng 100% bằng Concat.

Gu lấy từ research 10 nguồn về clip review viral (2026-11-02), áp vào đúng số:
  · caption 0,052 khung (~100 px), đặt 57% chiều cao, cụm ≤2 chữ / ≤2,0 s
  · punch-zoom chỉ ở 2 chỗ nhấn (hook + câu chốt), không zoom mỗi cảnh
  · transition Concat ở 2 mối cắt, SFX −20…−25 dB, tổng 6 cái/23 s
  · progress dots 5 chấm ở 8% chiều cao, chấm đang ở sáng màu accent
  · grade premium: contrast +8, sat +10, vignette 8, sharpen 1,15, WB 7000K
  · nhạc dưới giọng ~16 dB, fade bằng keyframe volume

Chạy: HOME=<ws>/tmp/home CONCAT_MCP_ROOTS=<ws> python3 build.py
"""
from __future__ import annotations

import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

WS = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(WS / "tools/concat"))
from concat_mcp import ConcatMCP  # noqa: E402

SRC = WS / "footage-in/source.mp4"
BGM = WS / "music-lib/moods/farm-acoustic.mp3"
WORDS = WS / "tmp/dv/words-src.json"
SFX = WS / "video-kit-vn/sfx"
PROJ_ROOT = WS / "tmp/cc"
NAME = "danh-van-style"
OUT = Path(__file__).resolve().parent / "out/danh-van-concat.v2-style.mp4"

# nhãn, src_in, src_out, bảng đánh vần, badge
BEATS = [
    ("BÉ", 50.00, 56.10, "BỜ + E = BE\nSẮC + BE = BÉ", "BÉ"),
    ("BỐ", 44.08, 50.00, "BỜ + Ô = BÔ\nSẮC + BÔ = BỐ", "BỐ"),
    ("ĐÁ", 25.80, 29.70, "ĐỜ + A = ĐA\nSẮC + ĐA = ĐÁ", "ĐÁ"),
    ("CÁ", 73.62, 79.00, "CỜ + A = CA\nSẮC + CA = CÁ", "CÁ"),
    ("GIỎI", 85.20, 87.20, "", "GIỎI"),
]

EASE_OUT = [0.16, 1.0, 0.3, 1.0]
EASE_SOFT = [0.33, 0.0, 0.2, 1.0]
ACCENT = "#FFD400"
INK = "#12161C"

GRADE = [
    {"id": "concat.white-balance", "params": {"temperature": 7000, "tint": -2}},
    {"id": "concat.exposure", "params": {"stops": 0.10}},
    {"id": "concat.contrast", "params": {"amount": 8}},
    {"id": "concat.saturation", "params": {"amount": 10}},
    {"id": "concat.sharpen", "params": {"amount": 1.15}},
    {"id": "concat.vignette", "params": {"strength": 8}},
]
VOICE_FX = [
    {"id": "concat.denoise", "params": {"strength": 40}},
    {"id": "concat.enhance-voice", "params": {"amount": 55}},
    {"id": "concat.loudness", "params": {"target": -14.6}},
]
# mối cắt → transition; chỉ 2 chỗ, không rải khắp clip
TRANSITIONS = {1: ("concat.whip-pan", 0.18), 4: ("concat.light-leak-flash", 0.25)}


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


def chunks_for(src_in: float, src_out: float, off: float, words_all: list[dict]) -> list[dict]:
    """Caption ≤2 chữ, ≤2,0 s, ngắt theo khoảng lặng — mốc lấy từ word-timestamp thật."""
    ws = [w for w in words_all if src_in - 0.05 <= w["start"] < src_out]
    groups: list[list[dict]] = []
    cur: list[dict] = []
    for w in ws:
        if cur:
            span = w["end"] - cur[0]["start"]
            gap = w["start"] - cur[-1]["end"]
            if len(cur) >= 2 or span > 1.9 or gap > 0.45:
                groups.append(cur)
                cur = []
        cur.append(w)
    if cur:
        groups.append(cur)

    caps = []
    for i, grp in enumerate(groups):
        st = grp[0]["start"] - src_in + off - 0.04
        en = grp[-1]["end"] - src_in + off + 0.10
        if i + 1 < len(groups):
            en = min(en, groups[i + 1][0]["start"] - src_in + off - 0.02)
        text = " ".join(x["word"].strip() for x in grp).rstrip(",")
        st = max(0.0, st)
        # trần 2,0 s/cụm: cụm dài (người lớn kéo dài "bờ…") chia thành nhiều cue cùng chữ,
        # để không có khoảng trống phụ đề trong 3 giây đầu
        span = en - st
        if span > 2.0:
            k = int(span // 1.7) + 1
            step = span / k
            for j in range(k):
                a = st + j * step
                caps.append({"start": round(a, 3), "end": round(min(en, a + step), 3), "text": text})
        else:
            caps.append({"start": round(st, 3), "end": round(en, 3), "text": text})
    return caps


def main() -> int:
    c = ConcatMCP(binary="/Applications/Concat.app/Contents/MacOS/concat")
    try:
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
        sfx = {n: c.call("media_import", {"path": p, "file": str(SFX / f)})["createdId"]
               for n, f in (("whoosh", "whoosh-cut.wav"), ("pop", "pop-flash.wav"),
                            ("ting", "correct-ting.mp3"))}

        # 1. cắt
        c.call("clip_add", {"path": p, "mediaId": vid, "trackId": "T1", "start": 0})
        bounds = sorted({round(b, 2) for _, i, o, _, _ in BEATS for b in (i, o)})
        for t in bounds:
            piece = next((x for x in tl(c, p) if x["start"] < t < x["end"]), None)
            if piece:
                c.call("clips_split", {"path": p, "clipIds": [piece["id"]], "time": t})
        keep = [(i, o) for _, i, o, _, _ in BEATS]
        drop = [x["id"] for x in tl(c, p)
                if not any(abs(x["start"] - i) < 0.05 and abs(x["end"] - o) < 0.05 for i, o in keep)]
        if drop:
            c.call("clips_remove", {"path": p, "clipIds": drop})

        # 2. xếp
        clips = sorted(tl(c, p), key=lambda x: x["start"])
        placed, t0 = [], 0.0
        for name, i, o, board, badge in BEATS:
            m = next(x for x in clips if abs(x["start"] - i) < 0.05 and abs(x["end"] - o) < 0.05)
            placed.append((name, m, t0, t0 + (o - i), board, badge))
            t0 += o - i
        c.call("clips_move", {"path": p, "moves": [
            {"clipId": x["id"], "start": round(st, 3), "trackId": "T1"} for _, x, st, _, _, _ in placed]})
        total = round(t0, 2)
        print(f"  cắt + xếp xong: {total}s")

        # 3. grade + tiếng + khớp phơi sáng
        stats = {}
        for name, clip, st, en, _, _ in placed:
            c.call("clip_update", {"path": p, "clipId": clip["id"],
                                   "patch": {"videoEffects": GRADE, "filters": VOICE_FX}})
            stats[name] = preview_at(c, p, (st + en) / 2)["y"]
        for name, clip, st, en, _, _ in placed:
            delta = max(-0.5, min(0.5, (133.0 - stats[name]) / 35.0))
            if abs(delta) < 0.03:
                continue
            fx = [dict(e) for e in GRADE]
            for e in fx:
                if e["id"] == "concat.exposure":
                    e["params"] = {"stops": round(0.10 + delta, 3)}
            c.call("clip_update", {"path": p, "clipId": clip["id"], "patch": {"videoEffects": fx}})
        print("  grade + khớp sáng:", {n: preview_at(c, p, (st + en) / 2)["y"]
                                       for n, _, st, en, _, _ in placed})

        # 4. transition (2 mối cắt)
        for idx, (tid, dur) in TRANSITIONS.items():
            c.call("clip_update", {"path": p, "clipId": placed[idx][1]["id"],
                                   "patch": {"transitionIn": {"id": tid, "duration": dur}}})
        print(f"  transition: {len(TRANSITIONS)}")

        # 5. chuyển động: punch ở hook + câu chốt, còn lại drift rất nhẹ
        for k, (name, clip, st, en, _, _) in enumerate(placed):
            cid, dur = clip["id"], en - st
            if k == 0:  # hook punch 1,12 → 1,00 trong ~6 khung
                c.call("keyframe_set", {"path": p, "clipId": cid, "property": "scale",
                                        "at": 0.0, "value": 1.12, "ease": EASE_OUT})
                c.call("keyframe_set", {"path": p, "clipId": cid, "property": "scale",
                                        "at": round(0.20 / dur, 3), "value": 1.0, "ease": EASE_OUT})
            elif k == len(placed) - 1:  # câu chốt: punch nhẹ vào "Giỏi"
                c.call("keyframe_set", {"path": p, "clipId": cid, "property": "scale",
                                        "at": 0.02, "value": 1.0, "ease": EASE_OUT})
                c.call("keyframe_set", {"path": p, "clipId": cid, "property": "scale",
                                        "at": round(0.55 / dur, 3), "value": 1.06, "ease": EASE_OUT})
            else:  # drift 2% — không nhìn thấy, chỉ để khung không chết
                c.call("keyframe_set", {"path": p, "clipId": cid, "property": "scale",
                                        "at": 0.04, "value": 1.0, "ease": EASE_SOFT})
                c.call("keyframe_set", {"path": p, "clipId": cid, "property": "scale",
                                        "at": 0.96, "value": 1.02, "ease": EASE_SOFT})

        # 6. bảng đánh vần (một khối, dưới cằm) + thẻ chốt + progress dots
        #    Khung: đỉnh đầu ~13%, cằm ~45% → chữ đặt 47–60% để không che mặt.
        for k, (name, clip, st, en, board, badge) in enumerate(placed):
            if board:
                c.call("title_add", {"path": p, "start": round(st + 0.10, 3),
                                     "duration": round(en - st - 0.20, 3), "above": True, "offsetY": -0.015,
                                     "style": {"content": board, "fontSize": 0.032, "fontWeight": 700,
                                               "color": "#FFFFFF", "background": "#0B0F14B8",
                                               "backgroundRadius": 0.014, "lineHeight": 1.28,
                                               "maxWidth": 0.78}})
            else:  # câu chốt: thẻ lớn, nền accent
                c.call("title_add", {"path": p, "start": round(st + 0.10, 3),
                                     "duration": round(en - st - 0.20, 3), "above": True, "offsetY": -0.015,
                                     "style": {"content": badge + "!", "fontSize": 0.070, "fontWeight": 900,
                                               "color": INK, "background": ACCENT,
                                               "backgroundRadius": 0.018,
                                               "backgroundPaddingX": 0.05, "backgroundPaddingY": 0.014}})
        # progress dots: 5 chấm, chấm hiện tại sáng
        for k, (name, clip, st, en, _, _) in enumerate(placed):
            dots = "●" * (k + 1) + "○" * (len(placed) - k - 1)
            c.call("title_add", {"path": p, "start": round(st, 3), "duration": round(en - st, 3),
                                 "above": True, "offsetY": -0.425,
                                 "style": {"content": " ".join(dots), "fontSize": 0.011, "fontWeight": 700,
                                           "color": ACCENT, "tracking": 0.004, "shadow": False}})
        print("  badge + bảng + dots: xong")

        # 7. phụ đề (cách cũ: chia cụm theo word-timestamp)
        words_all = [w for s in json.loads(WORDS.read_text())["segments"] for w in (s.get("words") or [])]
        caps = []
        for name, clip, st, en, _, _ in placed:
            src_in = next(i for n, i, o, _, _ in BEATS if n == name)
            src_out = next(o for n, i, o, _, _ in BEATS if n == name)
            caps += chunks_for(src_in, src_out, st, words_all)
        caps = [x for x in caps if x["end"] > x["start"] + 0.25]
        c.call("captions_add", {"path": p, "captions": caps, "offsetY": 0.085,
                                "style": {"fontSize": 0.050, "fontWeight": 800, "color": "#FFFFFF",
                                          "strokeColor": "#000000", "strokeWidth": 0.0035,
                                          "shadow": True, "maxWidth": 0.86}})
        print(f"  phụ đề: {len(caps)} cụm (max 2 chữ)")

        # 8. nhạc + SFX trên track audio riêng
        mus_track = c.call("track_add", {"path": p, "bottom": True})["createdId"]
        c.call("clip_add", {"path": p, "mediaId": aud, "trackId": mus_track, "start": 0})
        mus = next(x for x in tl(c, p) if x["kind"] == "audio" and x["track"] == mus_track)
        if mus["end"] > total:
            c.call("clip_trim", {"path": p, "clipId": mus["id"], "edge": "end",
                                 "delta": round(total - mus["end"], 3)})
        mus = next(x for x in tl(c, p) if x["id"] == mus["id"])
        print("  nhạc:", round(mus["start"], 2), "→", round(mus["end"], 2))
        for at, val in ((0.0, 0.0), (0.04, 0.18), (0.93, 0.18), (1.0, 0.0)):
            c.call("keyframe_set", {"path": p, "clipId": mus["id"], "property": "volume",
                                    "at": at, "value": val, "ease": EASE_SOFT})

        sx_whoosh = c.call("track_add", {"path": p, "bottom": True})["createdId"]
        sx_pop = c.call("track_add", {"path": p, "bottom": True})["createdId"]
        sx_ting = c.call("track_add", {"path": p, "bottom": True})["createdId"]
        cues = [(sfx["whoosh"], sx_whoosh, placed[i][2] - 0.10, 0.12) for i in TRANSITIONS]
        cues += [(sfx["pop"], sx_pop, placed[i][2] + 0.10, 0.12) for i in (0, 2, 4)]
        cues.append((sfx["ting"], sx_ting, total - 1.9, 0.18))
        for mid, track, at, vol in cues:
            r = c.call("clip_add", {"path": p, "mediaId": mid, "trackId": track,
                                    "start": round(max(0.0, at), 3)})
            sid = r.get("createdId")
            if sid:
                c.call("clip_update", {"path": p, "clipId": sid, "patch": {"volume": vol}})
        print(f"  SFX: {len(cues)}")

        # 9. kiểm tra + xuất
        allc = tl(c, p)
        end = max(x["end"] for x in allc)
        over = [x for x in allc if x["end"] > total + 0.2]
        if over:
            raise SystemExit(f"có {len(over)} clip tràn qua {total}s: "
                             + ", ".join(f"{x['tree'] if False else x['track']}:{x['start']:.2f}-{x['end']:.2f}" for x in over[:5]))
        c.call("project_save", {"path": p})
        OUT.parent.mkdir(parents=True, exist_ok=True)
        job = c.call("export_start", {"path": p, "output": str(OUT), "crf": 19})
        w = c.call("export_wait", {"job": job["job"], "timeoutSeconds": 420})
        print(f"  → {w.get('state')} {w.get('frame')}/{w.get('total')} {OUT}")
    finally:
        c.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
