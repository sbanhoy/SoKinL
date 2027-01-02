# -*- coding: utf-8 -*-
"""P1 luot 2 - bo cat tu dong (thay bang tay NGHI/THO/WORD_FIX cua luot 1). Dac ta: logs/brief_p1_luot2 (work/p1/brief_p1_luot2.md).
Vao : work/p1/keep_luot2.json, work/.tmp/audio48k.wav (+ audio16k.wav de do thanh), work/asr_raw_large-v3_prompt.json
Ra  : work/.tmp/cutplan.json, work/.tmp/dialogue_out.wav, work/p1/cat_bao_cao.md
Giay trong cutplan = giay WAV (container = wav + av_off()).
Luat: dao tieng = doan lien >= nen(p12)+5 dB, gop khe < 120 ms. Chi cat o khoang lang giua hai dao (tru mep cat_giua).
Khoang nghi: tren moi piece 40 % dau / 60 % cuoi khe (hoi tho > 60 % thi giu tron, tong <= 0,85 s).
"""
import difflib
import re
import sys
import unicodedata

import numpy as np

from common import JOB, SR, TMP, WORK, av_off, jdump, jload, log
from dsp import read_wav, rms_env_db, write_wav

FPS = 30
KEEP = WORK / "p1" / __import__("os").environ.get("MTH_KEEP", "keep_luot2.json")   # danh sach doan giu rieng tung video
ASR = WORK / "asr_raw_large-v3_prompt.json"
if not ASR.exists():            # khong co asr_prompt.txt thi chay.sh bo p2b: dung luot nghe thuong (31/12)
    ASR = WORK / "asr_raw_large-v3.json"
REPORT = WORK / "p1" / "cat_bao_cao.md"

# ---- tham so (dac ta) ----
THR_ABOVE = float(__import__("os").environ.get("P1D_THR", "6.5"))          # nguong tieng = nen (phan vi 12) + 6,5 dB (30/11: Rule Book luat 12 + luot 2 chay P1D_THR=6,5; mac dinh cu 5,0 lam khe do dai them ~0,15 s)
MERGE_GAP = 0.120        # gop khe < 120 ms
OVL_FRAC = 0.5           # piece = cac dao giao >= 50 % do dai dao
STRAY_MAX = 0.8          # dao la ngan hon 0,8 s
VOICED_FILLER = 0.15     # co thanh > 15 % khung -> tieng dem
BREATH_DB = 12.0         # hoi tho: dinh <= muc giong - 12 dB, khong thanh
IN_KEEP_MAX = 0.43       # khe trong piece <= 0,43 giu nguyen
IN_SHRINK = 0.32         # dai hon thi rut ve 0,32
SENT_INNER = 0.52        # khe sau dau .?! trong piece (khong phai cuoi piece)
GAP_END = {"comma": 0.30, "sent": 0.52, "sec": 0.70, "lien": 0.08}   # lien: noi giua cau sau khi got cho noi lap (sokinl-tach-loi noi_lien, 16/12)
ADJ_P = TMP / "gap_adjust.json"          # p1g_calib.py: do bo kiem nghe-nhip do khoang nghi dai hon khe that (duoi tieng nho) -> chinh khe that
ADJ = jload(ADJ_P) if ADJ_P.exists() else {}
HEAD_SHARE = 0.40        # giu 40 % dau khe (duoi tieng), 60 % cuoi khe (truoc tieng sau)
TOTAL_MAX = 0.85
XFADE = 0.015
FADE_OUT_CUT, FADE_IN_CUT = 0.025, 0.010
TAIL_HOLD = 0.25         # cuoi video: giu toi da 0,25 s lang sau cau cuoi
SNAP_RADIUS = 0.20
SNAP_GIU = 0.03          # doi diem cat ve phia chu giu toi da (giay), xem snap()
SNAP_PEN = 50.0          # dB moi giay lech khoi moc khi tim cuc tieu nang luong
BLOCK_PAD = 0.04         # chua le truoc dao ke tiep khi lay lang tu nguon
PREV_PAD = 0.03          # chua le sau dao truoc khi lay lang tu nguon
IN_KEEP_MAX = float(__import__("os").environ.get("P1D_IN_KEEP", IN_KEEP_MAX))
IN_SHRINK = float(__import__("os").environ.get("P1D_IN_SHRINK", IN_SHRINK))


def nrm(w):
    return re.sub(r"[^\w%]", "", unicodedata.normalize("NFC", str(w)).lower())


def whisper_words():
    d = jload(ASR)
    ws = []
    for s in d["segments"]:
        for w in s.get("words", []):
            ws.append({"w": w["w"], "t0": float(w["t0"]), "t1": float(w["t1"])})
    return ws


def align_tokens(text, words, A, B):
    """Chu cua piece (tach khoang trang, giu dau cau dinh chu) -> moc nguon, gioi bang difflib tren chu chuan hoa."""
    toks = text.split()
    cand = [w for w in words if A - 0.15 <= (w["t0"] + w["t1"]) / 2 <= B + 0.15]
    ta = [nrm(t) for t in toks]
    tb = [nrm(w["w"]) for w in cand]
    sm = difflib.SequenceMatcher(a=ta, b=tb, autojunk=False)
    out = [None] * len(toks)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            w = cand[blk.b + k]
            out[blk.a + k] = (max(A, w["t0"]), min(B, w["t1"]), True)
    i = 0
    n = len(toks)
    while i < n:
        if out[i] is not None:
            i += 1
            continue
        j = i
        while j + 1 < n and out[j + 1] is None:
            j += 1
        pe = out[i - 1][1] if i > 0 else A
        ns = out[j + 1][0] if j + 1 < n else B
        if ns < pe:
            ns = pe + 0.05 * (j - i + 1)
        wts = np.array([max(1, len(ta[q])) for q in range(i, j + 1)], float)
        cs = np.concatenate([[0], np.cumsum(wts)]) / wts.sum()
        for q in range(i, j + 1):
            out[q] = (pe + (ns - pe) * cs[q - i], pe + (ns - pe) * cs[q - i + 1], False)
        i = j + 1
    res, prev = [], A
    for t, (a, b, m) in zip(toks, out):
        a = max(a, prev)
        b = max(b, a + 0.02)
        res.append({"w": t, "t0": round(a, 4), "t1": round(b, 4), "matched": bool(m)})
        prev = b
    return res


def voicing16(y, n):
    """khung 5 ms co THANH (nhu nghe-nhip.py): tu tuong quan cua so 20 ms o tre 70-400 Hz > 0,5"""
    S16, HOP, WIN = 16000, 80, 320
    v = np.zeros(n, bool)
    lo, hi = S16 // 400, S16 // 70
    idx = np.arange(n) * HOP
    ok = idx + WIN <= len(y)
    ii = np.where(ok)[0]
    for a in range(0, len(ii), 4000):
        blk = ii[a:a + 4000]
        fr = np.stack([y[idx[q]:idx[q] + WIN] for q in blk]).astype(np.float64)
        fr -= fr.mean(axis=1, keepdims=True)
        F = np.fft.rfft(fr, 1024, axis=1)
        ac = np.fft.irfft(np.abs(F) ** 2, 1024, axis=1)[:, :hi + 1]
        v[blk] = (ac[:, lo:hi + 1].max(axis=1) / (ac[:, 0] + 1e-12)) > 0.5
    return v


def main():
    keep = jload(KEEP)
    AV = av_off()
    x, sr = read_wav(TMP / "audio48k.wav")
    assert sr == SR
    x = x[:, 0].astype(np.float64)
    y16, sr16 = read_wav(TMP / "audio16k.wav")
    y16 = y16[:, 0].astype(np.float64)
    dur_src = len(x) / SR
    t, env, hop = rms_env_db(x, SR, 20, 5)
    voiced = voicing16(y16, len(env))
    floor = float(np.percentile(env, 12))
    thr = floor + THR_ABOVE
    log("nen p12 %.1f dB, nguong tieng %.1f dB, %.2f s" % (floor, thr, dur_src))
    # ---- dao tieng ----
    m = env >= thr
    isl, i, n = [], 0, len(m)
    while i < n:
        if m[i]:
            j = i
            while j + 1 < n and m[j + 1]:
                j += 1
            isl.append([i, j])
            i = j + 1
        else:
            i += 1
    mg = []
    for r in isl:
        if mg and (r[0] - mg[-1][1] - 1) * hop < MERGE_GAP:
            mg[-1][1] = r[1]
        else:
            mg.append(list(r))
    W = whisper_words()
    ISL = []
    for a, b in mg:
        s, e = float(t[a] - hop / 2), float(t[b] + hop / 2)
        if e - s < 0.03:
            continue          # gai nho: bo qua
        hasw = any(w["t0"] < e - 0.005 and w["t1"] > s + 0.005 for w in W)
        ISL.append({"s": s, "e": e, "len": e - s, "peak": float(env[a:b + 1].max()), "voiced": float(voiced[a:b + 1].mean()),
                    "word": hasw, "a": a, "b": b})
    sp_ref = [float(np.median(env[q["a"]:q["b"] + 1])) for q in ISL if q["word"] and q["len"] >= 0.3]
    SPEECH = float(np.median(sp_ref))
    for q in ISL:
        if q["word"] or q["len"] >= STRAY_MAX:
            q["cls"] = "speech"
        elif q["voiced"] > VOICED_FILLER:
            q["cls"] = "filler"
        else:
            q["cls"] = "breath"      # khong thanh, khong tu: hoi tho (q["loud"] = dinh > giong - 12 dB: ghi bao cao, van giu)
            q["loud"] = q["peak"] > SPEECH - BREATH_DB
    log("%d dao, muc giong %.1f dB; speech %d, filler %d, breath %d, khac %d" % (
        len(ISL), SPEECH, *[sum(1 for q in ISL if q["cls"] == c) for c in ("speech", "filler", "breath", "khac")]))
    ISL.sort(key=lambda q: q["s"])
    for q in ISL:
        if q["cls"] != "speech":
            log("  la %s %.3f-%.3f len %.0f ms dinh %.1f thanh %.0f%%" % (q["cls"], q["s"], q["e"], 1000 * q["len"], q["peak"], 100 * q["voiced"]))

    def avail_after(tt):
        nx = [q["s"] for q in ISL if q["s"] >= tt - 1e-3 and q["cls"] != "breath"]
        lim = (min(nx) - BLOCK_PAD) if nx else dur_src
        return max(0.0, lim - tt)

    def avail_before(tt):
        pv = [q["e"] for q in ISL if q["e"] <= tt + 1e-3 and q["cls"] != "breath"]
        lim = (max(pv) + PREV_PAD) if pv else 0.0
        return max(0.0, tt - lim)

    def breaths(lo, hi):
        return [q for q in ISL if q["cls"] == "breath" and q["s"] >= lo - 1e-3 and q["e"] <= hi + 1e-3]

    def snap(mark, q, side):
        """16/12 (Kin v17): cuc tieu nang luong o phia CHU GIU an mat chu («yêu cầu làm» moc 106,17 -> cat 106,01 mat «làm»;
        «đang có» 111,20 -> 111,01 mat «có»). Chi doi ve phia phan BO; phia chu giu toi da SNAP_GIU."""
        lo, hi = max(q["s"] + 0.03, mark - SNAP_RADIUS), min(q["e"] - 0.03, mark + SNAP_RADIUS)
        if side == "dau":
            hi = min(hi, mark + SNAP_GIU)
        else:
            lo = max(lo, mark - SNAP_GIU)
        if hi <= lo:
            return float(np.clip(mark, q["s"] + 0.03, q["e"] - 0.03))
        k0, k1 = int(np.searchsorted(t, lo)), int(np.searchsorted(t, hi))
        k1 = max(k1, k0 + 1)
        seg = env[k0:k1] + SNAP_PEN * np.abs(t[k0:k1] - mark)
        return float(t[k0 + int(np.argmin(seg))])

    # ---- chon dao cho tung piece ----
    pcs = []
    notes_mid, dropped, notes = [], [], []
    for pc in keep["pieces"]:
        A, B = pc["src"]
        cg = pc.get("cat_giua")
        flag_s = cg in ("dau", "ca_hai")
        flag_e = cg in ("cuoi", "ca_hai")
        inc = []
        c0 = c1 = None
        for q in ISL:
            if q["e"] <= A + 0.015 or q["s"] >= B - 0.015:
                continue
            ov = min(q["e"], B) - max(q["s"], A)
            frac = ov / q["len"]
            st_in = q["s"] < A - 0.015 and q["e"] > A + 0.015
            en_in = q["s"] < B - 0.015 and q["e"] > B + 0.015 and q["e"] > B + 0.015
            if (st_in or en_in) and not (frac >= OVL_FRAC or (st_in and flag_s) or (en_in and flag_e)):
                notes.append("%s: dao %.2f-%.2f giao %.0f %% < 50 %% -> khong lay" % (pc["id"], q["s"], q["e"], 100 * frac))
                continue
            qq = dict(q)
            qq["s0"], qq["e0"] = q["s"], q["e"]
            if st_in and flag_s:
                c0 = snap(A, q, "dau")
                qq["s"] = c0
                notes_mid.append("%s dau: moc %.3f nam giua dao %.2f-%.2f -> cat o cuc tieu nang luong %.3f (lech %+.0f ms), fade vao %d ms" % (
                    pc["id"], A, q["s"], q["e"], c0, 1000 * (c0 - A), FADE_IN_CUT * 1000))
            elif st_in:
                notes.append("%s: dao %.2f-%.2f cat sat (giao %.0f %%) -> lay tron dao, mep ra %.3f" % (pc["id"], q["s"], q["e"], 100 * frac, q["s"]))
            if en_in and flag_e:
                c1 = snap(B, q, "cuoi")
                qq["e"] = c1
                notes_mid.append("%s cuoi: moc %.3f nam giua dao %.2f-%.2f -> cat o cuc tieu nang luong %.3f (lech %+.0f ms), fade ra %d ms" % (
                    pc["id"], B, q["s"], q["e"], c1, 1000 * (c1 - B), FADE_OUT_CUT * 1000))
            elif en_in:
                notes.append("%s: dao %.2f-%.2f cat sat (giao %.0f %%) -> lay tron dao, mep ra %.3f" % (pc["id"], q["s"], q["e"], 100 * frac, q["e"]))
            inc.append(qq)
        # dao speech duoc lay; dao la trong piece
        sp = [q for q in inc if q["cls"] == "speech" or (q.get("s0") is not None and (q["s"] != q["s0"] or q["e"] != q["e0"]))]
        stray_in = [q for q in inc if q not in sp]
        for q in stray_in:
            if q["cls"] == "filler":
                dropped.append((pc["id"], q))
        pcs.append({"pc": pc, "sp": sp, "cs": c0 is not None, "ce": c1 is not None, "stray": stray_in})
        if not sp:
            raise SystemExit("piece %s khong co dao speech" % pc["id"])
        # dao la nam trong khoang nghi giua hai piece/hai dao se xu ly o phan khe

    # ---- ke hoach khoang nghi ----
    def plan_gap(gl, gr, target, head_av, tail_av, lh_cap=None, kind="", allow_br=False, keep_breath=True):
        """tra ve dict(lh, lt, tone) don vi giay (chua lam tron khung). lh/lt = lang tu nguon; tone = phan bu bang nen phong."""
        Lh, Lt = HEAD_SHARE * target, (1 - HEAD_SHARE) * target
        note = ""
        br = None
        # hoi tho trong vung duoi (60 %): giu tron neu tong <= 0,85
        bs = breaths(gr - tail_av, gr)
        bh0 = breaths(gl, gl + head_av)
        if bs and bh0 and set(id(q) for q in bs) & set(id(q) for q in bh0):      # cung mot hoi tho: tinh ve phia gan hon
            bb = max(bs, key=lambda q: q["e"])
            if (bb["s"] - gl) < (gr - bb["e"]):
                bs = []
            else:
                bh0 = []
        if bs and tail_av > 0 and keep_breath:
            b = max(bs, key=lambda q: q["e"])
            need = gr - b["s"] + 0.03
            if need > Lt and allow_br:
                # giu tron hoi tho (+ 30 ms truoc, 40 ms sau) nhung bo doan lang giua hoi tho va tieng vao, chi con lai ~60 ms..phan con lai cua 60 %
                bcs, bce = max(b["s"] - 0.03, gr - tail_av), min(b["e"] + 0.04, gr)
                Lt_t = max(Lt, (bce - bcs) + 0.03)
                Lh = max(0.04, target - Lt_t)        # hoi tho TINH VAO khe: tong ~ target
                post = Lt_t - (bce - bcs)
                if post < gr - bce - 0.01 and post > 0.0:
                    br = (bcs, bce)
                    Lt = post
                    note = "giu tron hoi tho %.0f ms (bo %.0f ms lang giua hoi tho va tieng)" % (1000 * (bce - bcs), 1000 * (gr - bce - post))
                    need = 0.0
            if need > Lt:
                if need <= min(tail_av, TOTAL_MAX - 0.04):
                    Lt = need
                    Lh = max(0.04, target - need)
                    note = "giu tron hoi tho %.0f-%.0f ms truoc tieng" % (1000 * (gr - b["e"]), 1000 * (gr - b["s"]))
                else:
                    note = "hoi tho dai %.0f ms khong vua tran %.2f s -> cat bot" % (1000 * b["len"], TOTAL_MAX)
        bh = bh0
        if bh and head_av > 0 and keep_breath:
            b = min(bh, key=lambda q: q["s"])
            need = b["e"] - gl + 0.03
            if need > Lh and need <= min(head_av, TOTAL_MAX - 0.05):
                Lh = need
                Lt = max(0.05, target - need)          # hoi tho tinh vao khe
                note += " giu tron hoi tho sau tieng"
        lh, lt = min(Lh, head_av), min(Lt, tail_av)
        # 15/12 (v8): khe TRONG mảnh -> head_av va tail_av la cung mot khoang lang nguon; lh + lt > khe => hai doan lay chong nguon
        # (p1e "khung nguon khong tien dan"). Thu nho theo ti le cho vua khe, phan thieu bu bang nen phong (tone).
        tot = gr - gl
        if 0 < tot < head_av + tail_av - 1e-6 and lh + lt > tot - 0.002:
            k_ = max(0.0, tot - 0.002) / (lh + lt)
            lh, lt = lh * k_, lt * k_
            note = (note + " khe nguon %.0f ms < dich: thu lh/lt, bu nen phong" % (1000 * tot)).strip()
        return {"lh": lh, "lt": lt, "tone": max(0.0, Lh + Lt - lh - lt), "note": note.strip(), "want": Lh + Lt, "br": br}

    seq_gaps = []     # giua piece k va k+1
    for k in range(len(pcs) - 1):
        a, b = pcs[k], pcs[k + 1]
        gl, gr = a["sp"][-1]["e"], b["sp"][0]["s"]
        target = ADJ.get("%s>%s" % (a["pc"]["id"], b["pc"]["id"]), GAP_END[a["pc"]["end"]])
        hav = 0.0 if a["ce"] else avail_after(gl)
        tav = 0.0 if b["cs"] else avail_before(gr)
        key_ = "%s>%s" % (a["pc"]["id"], b["pc"]["id"])
        # khe da duoc p1i rut (gap_adjust): khong giu tron hoi tho lam khe vuot dich (C4>C5 15/12: hoi tho day khe len 0,67 s)
        g = plan_gap(gl, gr, target, hav, tav, allow_br=True, keep_breath=key_ not in ADJ)
        g.update(kind=a["pc"]["end"], target=target, gl=gl, gr=gr, left=a["pc"]["id"], right=b["pc"]["id"], hav=hav, tav=tav)
        seq_gaps.append(g)
    # ---- khoi tao cac "run" nguon lien (doan giu) ----
    runs = []     # dict(ss, ee, cs, ce, why)
    items = []    # thu tu: ("src", run_idx) | ("fz", side, n_frames, run_ref)
    speech_marks = []   # (piece_idx, s_src, e_src) tung dao speech de tinh moc ra
    inner_rep = []
    for k, p in enumerate(pcs):
        sp = p["sp"]
        lt_prev = seq_gaps[k - 1]["lt"] if k > 0 else 0.0
        if k > 0 and seq_gaps[k - 1].get("br") and not p["cs"]:
            bcs, bce = seq_gaps[k - 1]["br"]
            runs.append({"ss": bcs, "ee": bce, "cs": False, "ce": False, "piece": p["pc"]["id"], "why": "hoi tho truoc %s" % p["pc"]["id"]})
            items.append(("src", len(runs) - 1))
        cur_ss = sp[0]["s"] - (0.0 if p["cs"] else lt_prev)
        cur_cs = p["cs"]
        # khe trong piece
        end_words = [tk["w"] for tk in align_tokens(p["pc"]["text"], W, *p["pc"]["src"])]
        toks = align_tokens(p["pc"]["text"], W, *p["pc"]["src"])
        p["toks"] = toks
        sent_t1 = [tk["t1"] for i_, tk in enumerate(toks[:-1]) if tk["w"].rstrip('"')[-1:] in ".?!"]
        # khe sau dau .?! trong piece: moc whisper tren ban quay nay keo dai tu -> chon khe theo TI LE chu (so tu) / khoi luong tieng (cung cach p1f gan tu)
        sent_gap = {}
        if len(sp) > 1:
            ml = np.array([q["e"] - q["s"] for q in sp])
            cumf = np.cumsum(ml)[:-1] / ml.sum()
            for q_, tk in enumerate(toks[:-1]):
                if tk["w"].rstrip('"')[-1:] in ".?!":
                    j_ = int(np.argmin(np.abs(cumf - (q_ + 1) / len(toks))))
                    if sp[j_ + 1]["s"] - sp[j_]["e"] >= 0.25:
                        sent_gap[j_] = q_
        for j in range(len(sp) - 1):
            gl, gr = sp[j]["e"], sp[j + 1]["s"]
            orig = gr - gl
            fil = [q for q in p["stray"] if q["cls"] in ("filler", "khac") and q["s"] >= gl - 1e-3 and q["e"] <= gr + 1e-3]
            is_sent = j in sent_gap
            hav = tav = orig
            if fil:
                hav = max(0.0, min(q["s"] for q in fil) - BLOCK_PAD - gl)
                tav = max(0.0, gr - (max(q["e"] for q in fil) + PREV_PAD))
            orig_eff = orig - sum(q["len"] for q in fil)
            if is_sent:
                keep_nat = (0.45 <= orig <= 0.60) and not fil
                target = SENT_INNER
            else:
                keep_nat = orig_eff <= IN_KEEP_MAX and not fil
                target = IN_SHRINK
            key_ = "%s:%d" % (p["pc"]["id"], j)
            if key_ in ADJ:
                target, keep_nat = ADJ[key_], False
            if is_sent:
                p.setdefault("anchors", []).append([sent_gap[j], j])
            rec = {"piece": p["pc"]["id"], "gl": gl, "gr": gr, "orig": orig, "sent": is_sent, "fil": len(fil)}
            if keep_nat:
                rec.update(out=orig, how="giu nguyen", breath=False)
                inner_rep.append(rec)
                continue
            if fil and not is_sent and orig_eff <= IN_KEEP_MAX:
                g = {"lh": hav, "lt": tav, "tone": 0.0, "note": "bo tieng dem, giu 2 dau lang", "want": hav + tav}
            else:
                g = plan_gap(gl, gr, target, hav, tav, keep_breath=False)       # hoi tho giua ve: bo
            rec.update(out=g["lh"] + g["lt"] + g["tone"], how="rut ve %.2f" % target + ((" (" + g["note"] + ")") if g["note"] else ""), breath=bool(g["note"]), tone=g["tone"], gap=g)
            inner_rep.append(rec)
            runs.append({"ss": cur_ss, "ee": gl + g["lh"], "cs": cur_cs, "ce": False, "piece": p["pc"]["id"], "why": "trong %s" % p["pc"]["id"]})
            items.append(("src", len(runs) - 1))
            if g["tone"] > 1e-3:
                nt = int(round(g["tone"] * FPS))
                if nt:
                    items.append(("fz", "A", (nt + 1) // 2, len(runs) - 1))
                    items.append(("fz", "B", nt // 2 if nt // 2 else 0, None))
            cur_ss, cur_cs = gr - g["lt"], False
        # run cuoi cua piece
        lh_next = seq_gaps[k]["lh"] if k < len(pcs) - 1 else min(TAIL_HOLD, avail_after(sp[-1]["e"]))
        runs.append({"ss": cur_ss, "ee": sp[-1]["e"] + (0.0 if p["ce"] else lh_next), "cs": cur_cs, "ce": p["ce"], "piece": p["pc"]["id"], "why": "piece %s" % p["pc"]["id"]})
        items.append(("src", len(runs) - 1))
        if k < len(pcs) - 1:
            g = seq_gaps[k]
            nt = int(round(g["tone"] * FPS))
            g["n_tone"] = nt
            if nt > 0:
                items.append(("fz", "A", (nt + 1) // 2, len(runs) - 1))
                items.append(("fz", "B", nt // 2, None))
    # ---- luoi khung: moi run co so khung nguyen ----
    for r in runs:
        d = (r["ee"] - r["ss"]) * FPS
        nfr = int(math.floor(d + 1e-6)) if r["ce"] else int(round(d))
        nfr = max(nfr, 1)
        r["n"] = nfr
        r["ee"] = r["ss"] + nfr / FPS
    # ---- cutplan: segments ----
    PTS = None
    segs, out_f = [], 0
    run_no = -1
    last_src = None
    pend_B = None
    for it in items:
        if it[0] == "src":
            r = runs[it[1]]
            run_no += 1
            segs.append({"f0": None, "n": r["n"], "src_s": round(r["ss"], 6), "src_e": round(r["ee"], 6),
                         "why": r["why"], "run": run_no, "fi": FADE_IN_CUT if r["cs"] else 0.0, "fo": FADE_OUT_CUT if r["ce"] else 0.0,
                         "aud_s": round(r["ss"], 6), "aud_e": round(r["ee"], 6), "out_f": out_f, "out_s": round(out_f / FPS, 6),
                         "cs": r["cs"], "ce": r["ce"], "piece": r["piece"]})
            out_f += r["n"]
            last_src = segs[-1]
        else:
            _, side, nfr, ref = it
            if nfr <= 0:
                continue
            if side == "A":
                tsec = last_src["src_e"] - 1.0 / FPS
                run_of = last_src["run"]
            else:
                tsec = None
                run_of = None
            segs.append({"freeze": True, "side": side, "f0": None, "n": nfr, "src_s": None, "src_e": None, "fz_wav": tsec,
                         "why": "nghi dung-hinh-%s" % side, "run": run_of, "out_f": out_f, "out_s": round(out_f / FPS, 6)})
            out_f += nfr
    # sua freeze B: khung dau cua run ke tiep; run = run ke tiep
    for i_, s in enumerate(segs):
        if s.get("freeze") and s["side"] == "B":
            nx = next(q for q in segs[i_ + 1:] if not q.get("freeze"))
            s["fz_wav"] = nx["src_s"]
            s["src_s"] = s["src_e"] = round(nx["src_s"], 6)
            s["run"] = nx["run"]
        if s.get("freeze") and s["side"] == "A":
            s["src_s"] = s["src_e"] = round(s["fz_wav"], 6)
            s["fz_wav"] = round(s["fz_wav"], 4)
    N = out_f
    # ---- nen phong (room tone) tu cac khe that cua nguon ----
    bank = []
    gaps_src = [(ISL[q]["e"] + 0.04, ISL[q + 1]["s"] - 0.04) for q in range(len(ISL) - 1) if ISL[q + 1]["s"] - ISL[q]["e"] >= 0.30]
    pw = []
    for a, b in gaps_src:
        seg = x[int(a * SR):int(b * SR)]
        if len(seg) > 1000:
            pw.append((float(np.mean(seg ** 2)), a, b))
    med = float(np.median([p_[0] for p_ in pw]))
    pw.sort(key=lambda p_: abs(math.log10(p_[0] + 1e-18) - math.log10(med + 1e-18)))
    xf = int(0.02 * SR)
    tone = np.zeros(0)
    for _, a, b in pw:
        seg = x[int(a * SR):int(b * SR)].copy()
        if len(tone) == 0:
            tone = seg
        else:
            w = np.linspace(0, np.pi / 2, xf)
            tone = np.concatenate([tone[:-xf], tone[-xf:] * np.cos(w) + seg[:xf] * np.sin(w), seg[xf:]])
        if len(tone) >= 4 * SR:
            break
    log("nen phong: %.2f s tu %d khe that" % (len(tone) / SR, len(pw)))
    # ---- dung tieng ----
    M = int(XFADE / 2 * SR)
    total = N * (SR // FPS)
    out = np.zeros(total + 2 * M)
    toff = 0

    def tone_chunk(nsamp):
        nonlocal toff
        idx = (np.arange(nsamp) + toff) % len(tone)
        toff = (toff + nsamp) % len(tone)
        return tone[idx]
    cores, exts = [], []
    spf = SR // FPS
    for s in segs:
        st = s["out_f"] * spf
        ln = s["n"] * spf
        if s.get("freeze"):
            c = tone_chunk(ln + 2 * M)
            core, lext, rext = c[M:M + ln], c[:M], c[M + ln:]
            cores.append((st, core, lext, rext, "tone"))
            continue
        a0 = int(round(s["src_s"] * SR))
        core = x[a0:a0 + ln].copy()
        lext = x[max(0, a0 - M):a0].copy() if not s["cs"] else np.zeros(M)
        if len(lext) < M:
            lext = np.concatenate([np.zeros(M - len(lext)), lext])
        rext = x[a0 + ln:a0 + ln + M].copy() if not s["ce"] else np.zeros(M)
        if len(rext) < M:
            rext = np.concatenate([rext, np.zeros(M - len(rext))])
        if s["cs"]:
            nf = int(FADE_IN_CUT * SR)
            core[:nf] *= np.sin(np.linspace(0, np.pi / 2, nf)) ** 2
        if s["ce"]:
            nf = int(FADE_OUT_CUT * SR)
            core[-nf:] *= np.cos(np.linspace(0, np.pi / 2, nf)) ** 2
        cores.append((st, core, lext, rext, "src"))
    # dat loi roi crossfade o cac moi noi
    res = np.zeros(total)
    for st, core, lext, rext, kind in cores:
        res[st:st + len(core)] = core
    w = np.linspace(0, np.pi / 2, 2 * M)
    for q in range(1, len(cores)):
        st, core, lext, rext, kind = cores[q]
        pst, pcore, plext, prext, pkind = cores[q - 1]
        if kind == "tone" and pkind == "tone":
            continue
        left = np.concatenate([pcore[-M:], prext])
        right = np.concatenate([lext, core[:M]])
        res[st - M:st + M] = left * np.cos(w) + right * np.sin(w)
    write_wav(TMP / "dialogue_out.wav", res.astype(np.float32), SR)
    # ---- moc ra cho tung dao speech ----
    def to_out(ts, first):
        c = [s for s in segs if not s.get("freeze") and s["aud_s"] - 1e-3 <= ts <= s["aud_e"] + 1e-3]
        if not c:
            c = [min((s for s in segs if not s.get("freeze")), key=lambda s: min(abs(ts - s["aud_s"]), abs(ts - s["aud_e"])))]
        s = c[-1] if first else c[0]
        return s["out_s"] + float(np.clip(ts, s["src_s"], s["src_e"])) - s["src_s"]
    pieces_out, gaps_out, keeps = [], [], []
    for p in pcs:
        for q in p["sp"]:
            q["o_s"], q["o_e"] = to_out(q["s"], True), to_out(q["e"], False)
    for k, p in enumerate(pcs):
        sp = p["sp"]
        for q in sp:
            q["o_s"], q["o_e"] = to_out(q["s"], True), to_out(q["e"], False)
        pc = p["pc"]
        pieces_out.append({"id": pc["id"], "src": pc["src"], "text": pc["text"], "end": pc["end"], "spk": "long",
                           "on": sp[0]["s"], "off": sp[-1]["e"], "out_on": round(sp[0]["o_s"], 4), "out_off": round(sp[-1]["o_e"], 4),
                           "speech": [[round(q["s"], 4), round(q["e"], 4), round(q["o_s"], 4), round(q["o_e"], 4)] for q in sp],
                           "tokens": p["toks"], "anchors": p.get("anchors", []), "cat_giua_dau": p["cs"], "cat_giua_cuoi": p["ce"]})
        for j in range(len(sp) - 1):
            a, b = sp[j]["o_e"], sp[j + 1]["o_s"]
            gaps_out.append({"kind": "trong", "piece": pc["id"], "out_s": round(a, 4), "out_e": round(b, 4), "len": round(b - a, 4)})
        if k < len(pcs) - 1:
            a, b = sp[-1]["o_e"], pcs[k + 1]["sp"][0]["o_s"]
            gaps_out.append({"kind": pc["end"], "piece": pc["id"] + ">" + pcs[k + 1]["pc"]["id"], "out_s": round(a, 4), "out_e": round(b, 4), "len": round(b - a, 4)})
    for g in gaps_out:
        if g["len"] >= 0.15:
            keeps.append({"out_s": round(g["out_s"] - 0.02, 4), "out_e": round(g["out_e"] + 0.02, 4), "keep": True, "len": g["len"], "kind": g["kind"], "piece": g["piece"]})
    # f0 (khung nguon) theo PTS
    import av
    from common import INPUT
    with av.open(str(INPUT / "raw_clip.mp4")) as c:
        v = c.streams.video[0]
        PTS = np.array(sorted(float(p_.pts * v.time_base) for p_ in c.demux(v) if p_.pts is not None))
    for s in segs:
        ts = s["src_s"]
        s["f0"] = int(np.searchsorted(PTS, ts + AV + 1e-4, side="right") - 1) if ts is not None else None
    n_cuts = sum(1 for s in segs if not s.get("freeze")) - 1
    plan = {"av_off": AV, "fps": FPS, "src_duration": round(dur_src, 4), "duration": round(N / FPS, 4), "frames": N, "speed": 1.0,
            "out_frames": N, "out_duration": round(N / FPS, 4), "n_cuts": n_cuts,
            "policy": "luot 2 p1d_auto: dao tieng (nen p12 + 5 dB, gop khe < 120 ms); khe trong piece <= %.2f giu, dai hon -> %.2f; cuoi piece: comma %.2f sent %.2f sec %.2f; 40/60; hoi tho giu tron (tong <= %.2f)" % (
                IN_KEEP_MAX, IN_SHRINK, GAP_END["comma"], GAP_END["sent"], GAP_END["sec"], TOTAL_MAX),
            "noise_db": floor, "thr_db": thr, "speech_db": SPEECH, "keeps": keeps, "segments": segs, "pieces": pieces_out,
            "gaps": gaps_out, "roomtone_s": round(len(tone) / SR, 2)}
    jdump(plan, TMP / "cutplan.json")
    # ---- bao cao ----
    L = ["# Bao cao cat P1 luot 2 (p1d_auto.py)", "",
         "Nen p12 %.1f dB, nguong tieng %.1f dB, muc giong %.1f dB (trung vi). %d dao: speech %d, filler %d, breath %d, khac %d." % (
             floor, thr, SPEECH, len(ISL), *[sum(1 for q in ISL if q["cls"] == c) for c in ("speech", "filler", "breath", "khac")]),
         "Tong thoi luong: **%.3f s** (%d khung), %d piece, %d doan nguon, %d doan dung hinh, nen phong %.2f s." % (
             N / FPS, N, len(pcs), sum(1 for s in segs if not s.get("freeze")), sum(1 for s in segs if s.get("freeze")), len(tone) / SR), "",
         "## Piece", "", "| id | nguon (s) | ra (s) | chu |", "|---|---|---|---|"]
    for po in pieces_out:
        L.append("| %s | %.2f-%.2f | %.2f-%.2f | %s |" % (po["id"], po["on"], po["off"], po["out_on"], po["out_off"], po["text"]))
    L += ["", "## Khoang nghi giua piece", "", "| giua | loai | dich (s) | do duoc ra (s) | lang nguon dau/cuoi (s) | nen phong (s) | ghi chu |", "|---|---|---|---|---|---|---|"]
    for g, go in zip(seq_gaps, [q for q in gaps_out if q["kind"] != "trong"]):
        L.append("| %s>%s | %s | %.2f | %.3f | %.2f / %.2f | %.2f | %s |" % (
            g["left"], g["right"], g["kind"], g["target"], go["len"], g["lh"], g["lt"], g["tone"], g["note"] or "-"))
    L += ["", "## Khe trong piece (giua hai dao tieng)", "", "| piece | goc (ms) | ra (ms) | cach | hoi tho |", "|---|---|---|---|---|"]
    for r in inner_rep:
        L.append("| %s | %.0f | %.0f | %s | %s |" % (r["piece"], 1000 * r["orig"], 1000 * r["out"], r["how"], "co" if r.get("breath") else "-"))
    L += ["", "## Dao bi bo (tieng dem)", ""]
    if dropped:
        for pid, q in dropped:
            L.append("- %s: %.3f-%.3f (%.0f ms, thanh %.0f %%, dinh %.1f dB)" % (pid, q["s"], q["e"], 1000 * q["len"], 100 * q["voiced"], q["peak"]))
    else:
        L.append("- khong co dao la nao trong cac piece bi bo (khong co dao khong trung tu, co thanh, trong khoang nghi giua piece)")
    L += ["", "## Hoi tho giu lai (khong ha, khong xoa)", ""]
    keptb = [("giua piece " + g["left"] + ">" + g["right"], g["note"]) for g in seq_gaps if g["note"]] + [("trong " + r["piece"], r["how"]) for r in inner_rep if r.get("breath")]
    L += ["- %s: %s" % b for b in keptb] or ["- (khong co)"]
    L += ["", "## Cat giua tieng (mep nam giua mot dao)", ""] + ["- " + z for z in notes_mid]
    L += ["", "## Ghi chu khac", ""] + ["- " + z for z in notes]
    REPORT.write_text("\n".join(L) + "\n", encoding="utf-8")
    log("XONG: %.3f s, %d khung, %d piece, %d segs; bao cao %s" % (N / FPS, N, len(pcs), len(segs), REPORT))


import math  # noqa: E402

if __name__ == "__main__":
    sys.exit(main())










