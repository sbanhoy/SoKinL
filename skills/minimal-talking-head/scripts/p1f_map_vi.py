# -*- coding: utf-8 -*-
"""PHASE 1.1b (luot 2) - work/transcript_ms.json + work/cut_log.json.
Chu = text tung piece (tach khoang trang, giu dau cau dinh chu). Moc nguon: gioi (difflib) voi tu whisper trong cutplan["pieces"][].tokens
(p1d_auto.py da lam). Doi moc nguon -> moc ra qua cutplan; tu o dau/cuoi moi dao tieng bam dung moc dao (hinh va khoang nghi);
tu dung ngay sau khoang lang >= 120 ms: t0 = luc tieng vao that tren file tieng ra (cung cach do cua nghe-nhip.py N7).
"""
import subprocess

import numpy as np

import os

from common import FPS, INPUT, TMP, WORK, av_off, ffmpeg_exe, jdump, jload, log
RAW = INPUT / "raw_clip.mp4"

SR16, HOP, WIN = 16000, 80, 320


def pcm16(path):
    p = subprocess.run([ffmpeg_exe(), "-v", "error", "-nostdin", "-i", str(path), "-vn", "-ac", "1", "-ar", str(SR16), "-f", "f32le", "-"],
                       capture_output=True)
    return np.frombuffer(p.stdout, dtype=np.float32).astype(np.float64)


def env_db(y):
    cs = np.concatenate([[0.0], np.cumsum(y * y)])
    n = 1 + max(0, (len(y) - WIN)) // HOP
    i = np.arange(n) * HOP
    return 10 * np.log10(np.maximum((cs[i + WIN] - cs[i]) / WIN, 1e-12))



def onset_thr(y, e):
    """Nguong tieng vao = min(nen p5 + 20, muc giong - 12) dB, TRUNG cach do cua N7 (checks/nghe-nhip.py, 30/11).
    15/12 (v6): p1f dung p5+20 con N7 dung min(...) -> «hien» @25,37 s lech 170 ms. Muc giong = trung vi env o khung VAD >= 0,5."""
    floor = float(np.percentile(e, 5))
    thr = floor + 20.0
    try:
        from faster_whisper.vad import get_vad_model
        x = y.astype(np.float32)
        x = x * min(8.0, 0.7 / (np.max(np.abs(x)) + 1e-9))
        x = np.pad(x, (0, (512 - len(x) % 512) % 512))
        vad = get_vad_model()
        try:
            p = vad(x)
        except Exception:
            p = vad(x.reshape(1, -1))
        p = np.asarray(p, dtype=np.float64).reshape(-1)
        k = np.clip(((np.arange(len(e)) * HOP / SR16 + 0.010) * SR16 / 512).astype(int), 0, len(p) - 1)
        sp = e[p[k] >= 0.5]
        if len(sp):
            speech = float(np.percentile(sp, 50))
            log("tieng vao: nen %.1f, giong %.1f, nguong min(%.1f, %.1f) dB" % (floor, speech, thr, speech - 12.0))
            thr = min(thr, speech - 12.0)
    except Exception as ex:
        log("CANH BAO: khong chay duoc VAD (%s), nguong tieng vao = nen + 20 dB" % ex)
    return thr

def main():
    plan = jload(TMP / "cutplan.json")
    segs_all = plan["segments"]
    segs = [s for s in segs_all if not s.get("freeze")]
    total_ms = int(round(plan["out_duration"] * 1000))

    def to_out(ts, first=True):
        c = [s for s in segs if s["aud_s"] - 1e-3 <= ts <= s["aud_e"] + 1e-3]
        if not c:
            c = [min(segs, key=lambda s: min(abs(ts - s["aud_s"]), abs(ts - s["aud_e"])))]
        s = c[-1] if first else c[0]
        return s["out_s"] + float(np.clip(ts, s["src_s"], s["src_e"])) - s["src_s"]

    # tieng ra (doc truoc de chia chu theo khung CO TIENG that trong dao)
    wav = WORK / "preprocessed_9x16.mp4"
    y = pcm16(wav) if wav.exists() and os.environ.get("P1F_WAV") != "1" else np.zeros(0)   # P1F_WAV=1: vong chinh nhip, chua dung lai mp4
    if len(y) < SR16 * 10 or abs(len(y) / SR16 - plan["out_duration"]) > 0.5:      # mp4 chua dung xong -> dung wav (chi de thu)
        log("CANH BAO: dung dialogue_out.wav thay cho mp4 (chi de thu)")
        y = pcm16(TMP / "dialogue_out.wav")
    # khung 10 ms co tieng: nguong tuong doi max(p15+8, p90-22) dB (mot dao p1d chua nhieu cum am tiet xen lang 100-300 ms)
    F10 = SR16 // 100
    nf = len(y) // F10
    db10 = 10 * np.log10(np.maximum((y[:nf * F10].reshape(nf, F10) ** 2).mean(1), 1e-12)) if nf else np.zeros(0)
    v10 = db10 > max(np.percentile(db10, 15) + 8, np.percentile(db10, 90) - 22) if nf else np.zeros(0, bool)
    words = []
    for pc in plan["pieces"]:
        tk = pc["tokens"]
        sp = pc["speech"]            # [src_s, src_e, out_s, out_e]
        # gan token vao dao: THEO TI LE do dai dao (whisper tren ban quay nay keo dai tu qua ca khoang lang -> khong tin moc whisper);
        # cau noi bo (anchors) ghim ranh gioi: token <= tok_index nam o cac dao <= gap_j. Dao < 100 ms (manh) khong nhan tu.
        m_, n_ = len(sp), len(tk)
        chunks, t_lo, i_lo = [], 0, 0
        for ti, j in sorted(pc.get("anchors", [])):
            chunks.append((t_lo, ti + 1, i_lo, j + 1))
            t_lo, i_lo = ti + 1, j + 1
        chunks.append((t_lo, n_, i_lo, m_))
        isl_of = [0] * n_
        for ta, tb, ia, ib in chunks:
            if tb <= ta:
                continue
            lens = np.array([max(0.0, sp[j][3] - sp[j][2]) for j in range(ia, ib)])
            big = np.where(lens < 0.10, 0.0, lens)
            if big.sum() <= 0:
                big = lens
            cum = np.concatenate([[0.0], np.cumsum(big)]) / big.sum()
            for q in range(ta, tb):
                pos = ((q - ta) + 0.5) / (tb - ta)
                jj = min(max(int(np.searchsorted(cum, pos, side="right") - 1), 0), ib - ia - 1)
                isl_of[q] = ia + jj
        res = [None] * n_
        for j, (ss, se, os_, oe) in enumerate(sp):
            idx = [i for i, q in enumerate(isl_of) if q == j]
            if not idx:
                continue
            wts = np.array([len(tk[i]["w"].rstrip(".,?!;:")) + 2.0 for i in idx])
            cum = os_ + (oe - os_) * np.concatenate([[0.0], np.cumsum(wts)]) / wts.sum()
            vf = [f for f in range(int(os_ * 100), min(nf, int(np.ceil(oe * 100)))) if v10[f]]
            if len(vf) >= 3 * len(idx):          # du khung co tieng: chia THOI GIAN CO TIENG theo ti le ky tu, bo khoang lang giua cum
                c = np.concatenate([[0.0], np.cumsum(wts)]) / wts.sum() * len(vf)
                for q, i in enumerate(idx):
                    a_ = min(int(round(c[q])), len(vf) - 1); b_ = max(a_ + 1, int(round(c[q + 1])))
                    res[i] = (vf[a_] / 100.0, vf[min(b_, len(vf)) - 1] / 100.0 + 0.01)
            else:                                # dao qua it tieng: giu cach chia cu
                for q, i in enumerate(idx):
                    res[i] = (float(cum[q]), float(cum[q + 1]))
        for i, t_ in enumerate(tk):
            a, b = res[i]
            words.append({"w": t_["w"], "t0": a, "t1": b, "spk": "long", "piece": pc["id"]})
    # ---- t0 = luc tieng vao that sau khoang lang >= 120 ms (do tren file tieng ra) ----
    e = env_db(y)
    thr = onset_thr(y, e)
    m = e < thr
    k, adj = 0, []
    while k < len(m):
        if m[k]:
            j = k
            while j + 1 < len(m) and m[j + 1]:
                j += 1
            on = (j + 1) * HOP / SR16 + WIN / SR16 - 0.005
            if (j - k + 1) * HOP / SR16 >= 0.12 and k > 0 and j + 1 < len(m):
                n_on = m[j + 1:j + 13].sum()
                if n_on <= 4:
                    wi = min(range(len(words)), key=lambda q: abs(words[q]["t0"] - on))
                    if abs(words[wi]["t0"] - on) <= 0.35:
                        adj.append((words[wi]["w"], round(words[wi]["t0"] - on, 3), round(on, 3)))
                        words[wi]["t0"] = on
                        # 15/12: chu truoc ket thuc o DAU khoang lang (khong om khoang lang vao duoi chu: N1 do cua so theo t1)
                        sil = k * HOP / SR16 + 0.010
                        if wi > 0 and words[wi - 1]["t1"] > sil:
                            words[wi - 1]["t1"] = max(words[wi - 1]["t0"] + 0.02, min(sil, on))
                        if words[wi]["t1"] <= on:
                            words[wi]["t1"] = on + 0.04
            k = j + 1
        else:
            k += 1
    # ---- ms nguyen, tang dan, khong chong, t0 < t1 ----
    out = []
    for w in words:
        out.append({"w": w["w"], "t0": int(round(w["t0"] * 1000)), "t1": int(round(w["t1"] * 1000)), "spk": "long"})
    for i, w in enumerate(out):
        if i and w["t0"] < out[i - 1]["t1"]:
            if out[i - 1]["t1"] - w["t0"] > 0 and out[i - 1]["t0"] + 10 < w["t0"]:
                out[i - 1]["t1"] = w["t0"]
            else:
                w["t0"] = out[i - 1]["t1"]
        if w["t1"] <= w["t0"]:
            w["t1"] = w["t0"] + 20
        w["t1"] = min(w["t1"], total_ms) if w["t0"] < total_ms - 20 else w["t1"]
    jdump({"source": "raw/raw_clip.mp4 (anh Long tu quay, dien thoai 1080p)", "timeline": "sau cat (work/preprocessed_9x16.mp4)",
           "language": "vi", "duration_ms": total_ms, "speakers": {"long": {"name": "Long", "role": "host"}},
           "asr": "chu = text da soat trong keep_luot2.json; moc = gioi voi whisper large-v3 (prompt) + bam dao tieng (p1d_auto) + tieng vao that", "speed": 1.0,
           "words": out}, WORK / "transcript_ms.json")
    # ---- cut_log ----
    AV = av_off()
    keeps = list(plan["keeps"])
    # T4 (check-mth-p1): "lang" = doan env < nen RAW (p5) + 5 dB dai > 250 ms. Khe nghi co y cua p1d keo theo ca duoi tieng nho lien ke duoi nguong do
    # -> ghi lai DUNG doan thap do tren file ra (chi nhung doan cham vao mot khe nghi co y; doan thap khong cham khe nao khong duoc mien).
    thr4 = float(np.percentile(env_db(pcm16(RAW)), 5)) + 5.0
    hop_s = HOP / SR16
    m4 = e < thr4
    gaps_iv = [(g["out_s"], g["out_e"]) for g in plan["gaps"]] + [(plan["pieces"][-1]["out_off"], plan["out_duration"])]
    k4, extra = 0, []
    while k4 < len(m4):
        if m4[k4]:
            j4 = k4
            while j4 + 1 < len(m4) and m4[j4 + 1]:
                j4 += 1
            s4, e4 = k4 * hop_s, (j4 + 1) * hop_s + 0.015
            if e4 - s4 > 0.25 and any(a < e4 and b > s4 for a, b in gaps_iv):
                extra.append({"out_s": round(s4, 4), "out_e": round(e4, 4), "keep": True, "len": round(e4 - s4, 4), "kind": "khe nghi co y + duoi tieng nho (T4)", "piece": "t4"})
            k4 = j4 + 1
        else:
            k4 += 1
    keeps += extra
    log("T4: %d doan thap cham khe nghi co y (nguong %.1f dB)" % (len(extra), thr4))
    manh = []
    for s in segs_all:
        if s.get("freeze"):
            manh.append({"loai": "khung_dung", "out_s": s["out_s"], "out_e": round(s["out_s"] + s["n"] / FPS, 4), "wav_s": s["fz_wav"], "wav_e": s["fz_wav"], "src_frame": s["f0"]})
        else:
            manh.append({"loai": "tieng_that", "out_s": s["out_s"], "out_e": round(s["out_s"] + s["n"] / FPS, 4), "wav_s": s["src_s"], "wav_e": s["src_e"]})
    last_off = plan["pieces"][-1]["out_off"]
    if plan["out_duration"] - last_off > 0.15:
        keeps.append({"out_s": round(last_off - 0.02, 4), "out_e": round(plan["out_duration"] + 0.02, 4), "keep": True, "len": round(plan["out_duration"] - last_off, 4), "kind": "cuoi video", "piece": "end"})
    jdump({"av_off": AV, "manh": manh,
           "ghi_chu_T9": "av_off = giay: container = wav + av_off. manh[].loai: tieng_that | khung_dung; out_s/out_e: giay tren timeline video ra (30 khung/s); "
                         "wav_s/wav_e: giay wav (audio48k.wav mau 0 = container av_off); khung nguon tuong ung = khung co PTS <= wav + av_off (face_raw_v5.json pts)",
           "noise_db": plan["noise_db"], "thr_db": plan["thr_db"], "rule": plan["policy"],
           "src_duration": plan["src_duration"], "duration_1x": plan["duration"], "speed": 1.0, "duration": plan["out_duration"],
           "speed_note": "khong tang toc; khoang nghi theo p1d_auto (comma 0,30 / sent 0,52 / sec 0,70 theo end cua piece)", "n_cuts": plan["n_cuts"],
           "joins": [g for g in plan["gaps"] if g["kind"] != "trong"], "shrunk": [g for g in plan["gaps"] if g["kind"] == "trong"],
           "cuts": [{"src_s": s["src_s"], "src_e": s["src_e"]} for s in segs], "pauses": keeps, "removed_silence_s": None,
           "segments": [{"src_s": s["src_s"], "src_e": s["src_e"], "out_s": s["out_s"], "n": s["n"], "freeze": bool(s.get("freeze")), "why": s.get("why")} for s in segs_all],
           "dropped_content": [], "keeps": []}, WORK / "cut_log.json")
    n_bad = sum(1 for _, d, _ in adj if abs(d) > 0.08)
    log("%d tu, thoi luong %.3f s; chinh t0 = tieng vao that o %d cho (lech > 80 ms truoc chinh: %d)" % (len(out), plan["out_duration"], len(adj), n_bad))


if __name__ == "__main__":
    main()






