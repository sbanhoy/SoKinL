#!/usr/bin/env python3
"""Chep loi co moc thoi gian TUNG TU (word_timestamps) -> loi2/<id>.json.

Ban truoc chet o MPS ("Cannot convert a MPS Tensor to float64") va khong co
che do chay theo lo, nen 67 video khong xong cai nao. Ban nay:
  - chi dung CPU (MPS tren may nay hong voi word_timestamps),
  - tach wav truoc bang ffmpeg (song song), roi goi whisper MOT LAN cho ca lo
    -> model chi nap 1 lan thay vi 67 lan,
  - chay lai duoc: id nao da co loi2/<id>.json hop le thi bo qua.

Dung:
  python3 tools/loi2.py                 # ca 67 video
  python3 tools/loi2.py --lo 0 --so 3   # lo 0 tren 3 (chia de chay song song)
"""
import argparse
import json
import os
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VID = os.path.join(ROOT, "video")
LOI2 = os.path.join(ROOT, "loi2")
WAV = "/tmp/hathanh/wav"
MODEL = os.environ.get("WHISPER_MODEL", "medium")
CACHE = "/tmp/hathanh/cache"
LO_NHOM = 8          # so file moi lan goi whisper (1 lan nap model)


def hop_le(vid):
    p = os.path.join(LOI2, vid + ".json")
    if not os.path.exists(p) or os.path.getsize(p) < 40:
        return False
    try:
        d = json.load(open(p, encoding="utf-8"))
    except (json.JSONDecodeError, UnicodeDecodeError):
        return False
    return isinstance(d.get("segments"), list) and bool(d["segments"])


def tach_wav(vid):
    w = os.path.join(WAV, vid + ".wav")
    if os.path.exists(w) and os.path.getsize(w) > 1000:
        return w, ""
    r = subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-y",
                        "-i", os.path.join(VID, vid + ".mp4"),
                        "-vn", "-ac", "1", "-ar", "16000", w],
                       capture_output=True, text=True)
    if not os.path.exists(w):
        return None, (r.stderr or "")[-200:]
    return w, ""


def chuan_hoa(vid, raw):
    segs = []
    for s in raw.get("segments") or []:
        tu = []
        for w in s.get("words") or []:
            t = (w.get("word") or "").strip()
            st, en = w.get("start"), w.get("end")
            if not t or st is None or en is None:
                continue
            tu.append({"t": t, "s": round(float(st), 3), "e": round(float(en), 3)})
        cau = (s.get("text") or "").strip()
        if not tu and not cau:
            continue
        segs.append({"s": round(float(s.get("start") or 0.0), 3),
                     "e": round(float(s.get("end") or 0.0), 3),
                     "cau": cau, "tu": tu})
    return {"video_id": vid, "ngon_ngu": raw.get("language"),
            "device": "cpu", "so_cau": len(segs),
            "so_tu": sum(len(s["tu"]) for s in segs), "segments": segs}


def chay_nhom(nhom):
    """Goi whisper 1 lan cho ca nhom wav; tra ve {vid: (ok, thong bao)}."""
    tmp = tempfile.mkdtemp(prefix="wh2-", dir="/tmp/hathanh")
    env = dict(os.environ, XDG_CACHE_HOME=CACHE)
    wavs = [os.path.join(WAV, v + ".wav") for v in nhom]
    try:
        r = subprocess.run(["whisper"] + wavs +
                           ["--language", "vi", "--model", MODEL,
                            "--device", "cpu", "--output_format", "json",
                            "--word_timestamps", "True", "--fp16", "False",
                            "--output_dir", tmp, "--verbose", "False"],
                           capture_output=True, text=True, env=env)
        ra = {}
        for vid in nhom:
            p = os.path.join(tmp, vid + ".json")
            if not os.path.exists(p) or os.path.getsize(p) < 40:
                ra[vid] = (False, "whisper khong ra json: " + (r.stderr or "")[-160:])
                continue
            try:
                raw = json.load(open(p, encoding="utf-8"))
            except (json.JSONDecodeError, UnicodeDecodeError) as e:
                ra[vid] = (False, "json hong: %s" % e)
                continue
            d = chuan_hoa(vid, raw)
            if not d["segments"]:
                ra[vid] = (False, "whisper tra rong")
                continue
            os.makedirs(LOI2, exist_ok=True)
            json.dump(d, open(os.path.join(LOI2, vid + ".json"), "w",
                              encoding="utf-8"), ensure_ascii=False)
            ra[vid] = (True, "%d tu" % d["so_tu"])
        return ra
    finally:
        for f in os.listdir(tmp):
            os.unlink(os.path.join(tmp, f))
        os.rmdir(tmp)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--lo", type=int, default=0)
    ap.add_argument("--so", type=int, default=1)
    args = ap.parse_args()
    os.makedirs("/tmp/hathanh", exist_ok=True)
    os.makedirs(WAV, exist_ok=True)
    os.makedirs(LOI2, exist_ok=True)
    ids = [l.strip() for l in open(os.path.join(ROOT, "ids.txt"),
                                   encoding="utf-8") if l.strip()]
    ids = [v for i, v in enumerate(ids) if i % args.so == args.lo]
    can = [v for v in ids if not hop_le(v)]
    print("lo %d/%d: %d id, %d can chep" % (args.lo, args.so, len(ids), len(can)),
          flush=True)
    if not can:
        return 0

    with ThreadPoolExecutor(max_workers=4) as ex:
        for vid, (w, err) in zip(can, ex.map(tach_wav, can)):
            if not w:
                print("HONG wav %s: %s" % (vid, err), flush=True)

    hong = []
    for i in range(0, len(can), LO_NHOM):
        nhom = [v for v in can[i:i + LO_NHOM]
                if os.path.exists(os.path.join(WAV, v + ".wav"))]
        if not nhom:
            continue
        ra = chay_nhom(nhom)
        for j, vid in enumerate(nhom, 1):
            ok, msg = ra[vid]
            print("[%d/%d] %s %s (%s)" % (i + j, len(can),
                                          "OK" if ok else "HONG", vid, msg),
                  flush=True)
            if not ok:
                hong.append(vid)
    with open(os.path.join(ROOT, "loi2-hong-%d.txt" % args.lo), "w",
              encoding="utf-8") as f:
        f.write("".join(v + "\n" for v in hong))
    print("xong lo %d: hong %d/%d" % (args.lo, len(hong), len(can)), flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
