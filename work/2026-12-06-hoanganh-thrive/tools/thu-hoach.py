#!/usr/bin/env python3
"""Thu hoach JSON tho cua whisper dang chay (thu muc tam /tmp/hathanh/wh2-*)
va chuan hoa vao loi2/<id>.json NGAY, khong doi ca lo xong.

Nho vay buoc quet the mau chay duoc cuon chieu: video nao co loi2 la xu ly
duoc ngay, khong phai cho 67 video.
"""
import glob
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOI2 = os.path.join(ROOT, "loi2")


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
                     "cau": cau,
                     "tu": tu})
    return {"video_id": vid, "ngon_ngu": raw.get("language"),
            "device": "cpu", "so_cau": len(segs),
            "so_tu": sum(len(s["tu"]) for s in segs), "segments": segs}


def main():
    os.makedirs(LOI2, exist_ok=True)
    moi = 0
    for d in glob.glob("/tmp/hathanh/wh2-*"):
        for p in glob.glob(os.path.join(d, "*.json")):
            vid = os.path.basename(p)[:-5]
            dich = os.path.join(LOI2, vid + ".json")
            if os.path.exists(dich) and os.path.getsize(dich) > 40:
                continue
            try:
                raw = json.load(open(p, encoding="utf-8"))
            except (json.JSONDecodeError, UnicodeDecodeError):
                continue
            d2 = chuan_hoa(vid, raw)
            if not d2["segments"]:
                continue
            tmp = dich + ".tmp"
            json.dump(d2, open(tmp, "w", encoding="utf-8"), ensure_ascii=False)
            os.replace(tmp, dich)
            moi += 1
    print("thu hoach: +%d, tong loi2 %d" % (
        moi, len([f for f in os.listdir(LOI2) if f.endswith(".json")])), flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
