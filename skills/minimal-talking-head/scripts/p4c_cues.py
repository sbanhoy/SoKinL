# -*- coding: utf-8 -*-
"""P4.3 luot 2 — sinh work/sfx_cues.json tu work/planning_document.md (45 dong) + work/p3/plan.json (v4).
Luat theo MA CANH cua luot 2 (it ma chat; tac gia ~18 su kien / 63 s → luot 2 ~103 s: toi da ~22 cue; moi (dong, su kien) 1 cue):
  mo-video  khung 0 (dong 01)
  the-ten   dong co the ten (plan.json card = dong 01 duy nhat) — luc chu lo tu sau vach: khung dau dong + 7
  vao-broll KHONG co (luot 2 khong B-roll)
  vat-bat   vat DAU TIEN cua moi canh FS bat/tach/day — moc = khung trong work/remotion/src_luot2/Fs2.tsx (ban chep L2):
              08 the sao ke vao  = spokenAbs(8,'tin')                       (StatementCard enterAt)
              10 (the cu, chi hop vang sang)  -> KHONG cue (vat da bat o dong 08)
              12 thanh no: doan 5 % tach ra = spokenAbs(12,'5')             (M1 lan 1)
              15 thanh no: doan bi cat bay ra = spokenAbs(15,'con')         (M1 lan 2)
              18 thanh no: doan lai moc them = spokenAbs(18,'900') - 3 khung (grow = n900 - bgBeforeText ~100 ms; M1 lan 3)
              20 (tong 29,4 trieu = so dem, khong co vat bat moi) -> KHONG cue
              26 3 vien the: Classic da co tu khung 0, vien dau BAT = Gold = spokenAbs(26,'gold')
              37 vien "7 · 10 · 20": vien 7 trieu = spokenAbs(37,'7')
  tu-khoa   luc the noi M2 them muc (Fs2.tsx M2_AT): muc 1 = blockWordAbs(34,'tra') (v6) · muc 2 = blockWordAbs(36,'tra') · muc 3 = spokenAbs(38,'chuyen')
  cao-trao  1 lan o EX8 "giam 600 ngan" (dong 21): luc chu "600 ngan" vao = blockWordAbs(21,'600')
t_ms = moc SU KIEN HINH; `anchor_ms` = so ms tu dau file SFX toi dinh, p4d dat dau file tai t_ms − anchor_ms.
Chay: python -X utf8 pipeline/p4c_cues.py [--music audio/src/music_XX.mp3] [--bo row:event,...]"""
import argparse
import re

import p4_common as c
from p4_sfx import FILES

# muc dinh o master (dBFS) = bang SKILL P4.3 (file SFX chuan dinh 0 dBFS → db = dinh that)
DB = {"mo-video": -17, "the-ten": -14, "tu-khoa": -12.5, "doi-nguoi": -19, "vao-broll": -11, "khung-chon": -9, "vat-bat": -13, "cao-trao": -10}
BG_BEFORE = 3   # fr(MS.bgBeforeText) ~100 ms = 3 khung (Fs2.tsx S18)


def table():
    rows = []
    for ln in open(c.WORK / "planning_document.md", encoding="utf-8"):
        m = re.match(r"\|\s*(\d+[a-z]?)\s*\|", ln)
        if m:
            f = [x.strip() for x in ln.strip().strip("|").split("|")]
            rows.append({"row": f[0], "t0": float(f[1].replace(",", ".")), "t1": float(f[2].replace(",", ".")), "ma": f[5]})
    return rows


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--music")
    ap.add_argument("--bo", default="")
    ap.add_argument("--out", help="ghi sfx_cues ra file khac (thu); mac dinh work/sfx_cues.json")
    a = ap.parse_args()
    rows, P = table(), c.jl(c.PLAN_JSON)
    sc = {s["row"]: s for s in P["scenes"]}
    assert [r["row"] for r in rows] == [s["row"] for s in P["scenes"]], "plan.json va planning_document.md khac dong"
    R = {r["row"]: r for r in rows}
    anc = c.jl(c.P4 / "sfx_do.json")
    out = []

    def say(row, w, nth=0):          # khung NOI tu w (plan.spoken, da tru 67 ms cua S01) — nhu spokenAbs() trong common.ts
        hits = [x["f"] for x in sc[row]["spoken"] if x["w"] == w]
        assert len(hits) > nth, (row, w)
        return hits[nth]

    def blk(row, w, nth=0):          # khung VAO cua tu w trong khoi chu — nhu blockWordAbs()
        hits = [x["f"] for b in sc[row]["blocks"] for l in b["lines"] for g in l["segs"] for x in g["words"] if x["t"] == w]
        assert len(hits) > nth, (row, w)
        return hits[nth]

    def add(row, ev, frame, ly):
        r = R[row]
        t = int(round(frame * 1000 / c.FPS))
        assert r["t0"] * 1000 - 300 <= t <= r["t1"] * 1000 + 300, (row, ev, t)
        out.append({"t_ms": t, "row": row, "event": ev, "file": "audio/src/" + FILES[ev], "db": DB[ev],
                    "anchor_ms": anc[ev]["anchor_ms"], "frame": int(frame), "ly_do": ly})

    add("01", "mo-video", 0, "mo video, khung 0 (HOOK)")
    for r in rows:
        s = sc[r["row"]]
        if s.get("card"):
            add(r["row"], "the-ten", s["from"] + 7, "the ten '%s' lo tu sau vach (khung dau dong + 7)" % s["card"]["name"])
    # 1/12 (luot 3): bang cue RIENG tung video = file .py (MTH_CUES), exec voi add/say/blk/sc/rows/BG_BEFORE — khong sua script
    import os
    if os.environ.get("MTH_CUES"):
        exec(open(os.environ["MTH_CUES"], encoding="utf-8").read(),
             {"add": add, "say": say, "blk": blk, "sc": sc, "rows": rows, "R": R, "BG_BEFORE": BG_BEFORE})
    else:
        add("08", "vat-bat", say("08", "tin"), "FS3: the tin nhan sao ke truot vao (StatementCard enterAt = 'tin')")
        add("12", "vat-bat", say("12", "5"), "FS2 M1 lan 1: doan 5 % tach khoi thanh no luc noi '5'")
        add("15", "vat-bat", say("15", "còn"), "FS2 M1 lan 2: doan bi cat bay ra phai luc noi 'con' (28 trieu 500)")
        add("18", "vat-bat", say("18", "900") - BG_BEFORE, "FS2 M1 lan 3: doan lai vang moc them (n900 - 100 ms)")
        add("26", "vat-bat", say("26", "gold"), "FS2: 3 vien the — Classic co tu khung 0, vien dau BAT la Gold luc noi 'gold'")
        add("37", "vat-bat", say("37", "7"), "FS2: vien '7 trieu' (7 · 10 · 20) bat luc noi '7'")
        add("34", "tu-khoa", blk("34", "trả"), "the noi M2 them muc 1 'Co tien la tra lien' luc chu hang 1 hien (v6: oneText = blockWordAbs(34,tra))")
        add("36", "tu-khoa", blk("36", "trả"), "the noi M2 them muc 2 'Tra nhieu hon muc toi thieu' luc 'tra nhieu vo'")
        add("38", "tu-khoa", say("38", "chuyển"), "the noi M2 them muc 3 'hoac: tra gop 0 %' luc noi 'chuyen'")
        add("21", "cao-trao", blk("21", "600"), "EX8 dinh cam xuc: 'giam 600 ngan' — chu '600 ngan' vao (1 lan duy nhat)")
    bo = {tuple(x.split(":")) for x in a.bo.split(",") if ":" in x}
    out = [x for x in out if (str(x["row"]), x["event"]) not in bo]
    out.sort(key=lambda x: x["t_ms"])
    assert len({(x["row"], x["event"]) for x in out}) == len(out) and len(out) <= 22
    old = c.jl(c.CUES).get("music") if c.CUES.exists() else None
    mus = [{"file": a.music}] if a.music else (old or [])
    c.jd({"music": mus, "cues": out, "ghi_chu": "sinh boi pipeline/p4c_cues.py (luot 2); t_ms = moc su kien hinh; db = dinh that (file SFX chuan dinh 0 dBFS)"}, a.out or c.CUES)
    cnt = {}
    for x in out:
        cnt[x["event"]] = cnt.get(x["event"], 0) + 1
    print("%d cue / %d dong · %.1f cue/phut (tac gia ~18 / 63 s)  %s" % (len(out), len(rows), len(out) / (P["total"] / c.FPS) * 60, cnt))
    for x in out:
        print("%6.2f s dong %-3s %-10s %+5.1f dB  %s" % (x["t_ms"] / 1000, x["row"], x["event"], x["db"], x["ly_do"]))


if __name__ == "__main__":
    main()
