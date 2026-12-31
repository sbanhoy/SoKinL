# -*- coding: utf-8 -*-
"""P4.4 — ra master tu ban hinh khoa. Chay lai duoc khi ban hinh doi (P1–P3 doi thi p4a/p4c tu chay lai).
  python -X utf8 pipeline/p4d_master.py --music audio/src/music_05_beauty_flow.mp3 --locked video/visual_render_1080p.v3.mp4 --out v1
      [--start <giay bat dau trong ban nhac>] [--nhac -2] [--sfx -3] [--outdir output] [--giu-cues]
  --nhac / --sfx: ha them (dB) theo tai anh; nhac chi ha, khong tang (> 0 bi tu choi).
Ra: work/audio/{voice,music,sfx}.wav (dung muc da tron) + output/final_master_1080x1920.vN.mp4 (hinh -c:v copy, AAC 320k 48 kHz) + work/p4/master_vN.json"""
import argparse
import pathlib
import re

import numpy as np
from scipy.signal import correlate

import p4_common as c


def newer(a, *bs):
    return a.exists() and all(a.stat().st_mtime >= b.stat().st_mtime for b in bs if b.exists())


def frames(p):
    e = c.ffrun(["-i", p, "-map", "0:v:0", "-c", "copy", "-f", "null", "-"]).stderr.decode("utf-8", "replace")
    return int(re.findall(r"frame=\s*(\d+)", e)[-1])


def kbps(p):
    e = c.ffrun(["-i", p, "-map", "0:a:0", "-c", "copy", "-f", "null", "-"]).stderr.decode("utf-8", "replace")
    v, u = re.findall(r"audio:\s*([\d.]+)\s*(KiB|kB)", e)[-1]
    return float(v) * (1024 if u == "KiB" else 1000) * 8 / (c.total_samples() / c.SR) / 1000


def starts(p):
    try:
        import av
        with av.open(str(p)) as f:
            return {s.type: round(float((s.start_time or 0) * s.time_base), 4) for s in f.streams}
    except Exception as ex:
        return {"loi": repr(ex)[:80]}


def lag(a, b, t, w=1.5, mx=4800):
    i, n = int(t * c.SR), int(w * c.SR)
    x, y = a[i:i + n].mean(1), b[max(0, i - mx):i + n + mx].mean(1)
    return int(np.argmax(correlate(y, x, "valid"))) - min(mx, i)


def sfx_stem(n, off):
    out = np.zeros((n, 2))
    cache, rows = {}, []
    for q in c.jl(c.CUES)["cues"]:
        f = c.WORK / q["file"]
        x = cache.setdefault(str(f), c.rd(f))
        i = int(round(q["t_ms"] * c.SR / 1000)) - int(round(q.get("anchor_ms", 0) * c.SR / 1000))
        y = x * 10 ** ((q["db"] + off) / 20)
        if i < 0:
            y, i = y[-i:], 0
        y = y[: max(0, n - i)]
        out[i:i + len(y)] += y
        rows.append((q, i, len(y)))
    return out, rows


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--music", required=True)
    ap.add_argument("--locked", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--start", type=float)
    ap.add_argument("--nhac", type=float, default=0.0)
    ap.add_argument("--rel", type=float, default=18.0, help="v5: giong − nhac (M, trung vi) = dB; nhac DEU (c.steady)")
    ap.add_argument("--lvl", type=float, default=3.0, help="v5: cua so cuon muc nhac (s)")
    ap.add_argument("--sfx", type=float, default=0.0)
    ap.add_argument("--outdir", default="output")
    ap.add_argument("--giu-cues", action="store_true")
    ap.add_argument("--thu", action="store_true", help="v5: master THU tu preprocessed_9x16.mp4 (64,6 s, chua co the ket 2,5 s) — bo kiem so khung = plan.json; tieng van du 67,1 s")
    a = ap.parse_args()
    if a.nhac > 0:
        raise SystemExit("nhac chi ha, khong tang (loi anh)")
    lock = pathlib.Path(a.locked)
    lock = lock if lock.is_absolute() else c.L / lock
    mus = a.music.replace("\\", "/")
    mus = "audio/src/" + mus.split("audio/src/")[-1].split("/")[-1]
    mfile = c.MUSIC_DIR / mus.split("/")[-1]
    assert mfile.exists(), mfile
    N, nf = c.total_samples(), frames(lock)
    assert a.thu or nf * c.SR // c.FPS == N, "ban hinh %d khung khac plan.json (%d mau)" % (nf, N)

    vf = c.AUDIO / "voice.wav"
    if not newer(vf, c.PRE, c.PLAN_JSON, pathlib.Path(__file__).with_name("p4a_voice.py")):
        import p4a_voice
        p4a_voice.main()
    if not (c.P4 / "sfx_do.json").exists():
        import p4_sfx
        p4_sfx.main()
    if not a.giu_cues and not newer(c.CUES, c.WORK / "planning_document.md", c.PLAN_JSON, c.P4 / "sfx_do.json"):
        import sys
        import p4c_cues
        sv, sys.argv = sys.argv, ["p4c"]
        p4c_cues.main()
        sys.argv = sv
    v = c.rd(vf)
    info = [r for r in c.jl(c.NHAC10)["nhac"] if r["file"] == mus]
    st = a.start if a.start is not None else (info[0]["bat_dau"] if info else 0.0)
    cta = c.seg_cta()
    m, rep = c.steady(c.take_music(mfile, st, N), v, cta=cta, rel=a.rel, off=a.nhac, lvl=a.lvl)
    s, cues = sfx_stem(N, a.sfx)
    c.wav(c.AUDIO / "music.wav", m)
    c.wav(c.AUDIO / "sfx.wav", s)
    q = c.jl(c.CUES)
    q["music"] = [{"file": mus, "bpm": info[0]["bpm"] if info else None, "start_s": st}]
    c.jd(q, c.CUES)

    # SFX so voi giong: 25 ms dinh cua SFX (rieng tung cue) va do to 400 ms
    _, vm = c.momentary(v)
    _, sm = c.momentary(s)
    _, mm = c.momentary(m)
    sp = np.array([k for k in c.speech_windows() if k <= len(vm)]) - 1
    rows = []
    for q_, i, ln in cues:
        k0, k1 = int(i / c.SR * 10), min(len(sm) - 1, int((i + ln) / c.SR * 10) + 3)
        j = k0 + int(np.argmax(sm[k0:k1 + 1]))
        rows.append("%.2f s d%s %s: %.1f LUFS (giong luc do %.1f)" % (q_["t_ms"] / 1000, q_["row"], q_["event"], sm[j], vm[j]))

    od = c.L / a.outdir
    od.mkdir(parents=True, exist_ok=True)
    mp4 = od / ("final_master_1080x1920.%s.mp4" % a.out)
    if mp4.exists():
        mp4.replace(mp4.with_name(mp4.stem + ".cu.mp4"))
    tmp = c.AUDIO / "_mix.wav"
    # bo ma aac cua ffmpeg dat thap hon muc xin khi noi dung gan mono (xin 320 ra ~298) → thu lan luot, lay cai dau >= 301 kbps that
    ceil, k_enc, ENC = -1.5, 0, [(320, []), (400, []), (320, ["-aac_ms", "0"])]
    for _ in range(8):
        br, opt = ENC[k_enc]
        x, gr = c.limiter(v + m + s, ceil)
        c.wav(tmp, x)
        r = c.ffrun(["-v", "error", "-y", "-i", lock, "-i", tmp, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "%dk" % br]
                    + opt + ["-ar", "48000", "-movflags", "+faststart", mp4])
        assert r.returncode == 0, r.stderr.decode("utf-8", "replace")[-400:]
        eb, kb = c.ff_ebur(mp4), kbps(mp4)
        if kb < 301 and k_enc < len(ENC) - 1:
            k_enc += 1
        elif eb["TP"] > -1.05:
            ceil -= 0.5
        else:
            break
    tmp.unlink()
    d = c.decode(mp4)
    out = {"master": str(mp4.relative_to(c.L)), "locked": str(lock.relative_to(c.L)), "khung": nf, "nhac": mus, "bat_dau_nhac_s": st, "ha_nhac_dB": a.nhac, "ha_sfx_dB": a.sfx,
           "duck": rep, "master_LUFS": eb["I"], "master_TP": eb["TP"], "tran_limiter": ceil, "kbps_xin": "%dk %s" % (br, " ".join(opt)), "sai_so_ma_hoa_dB": round(float(10 * np.log10(((c.fit(d, N) - x) ** 2).mean() / (x ** 2).mean())), 1), "kbps_that": round(kb), "limiter_max_dB": round(gr, 2),
           "limiter_tac_dong_%": round(100 * float((np.abs(x - (v + m + s)).max(1) > 1e-4).mean()), 2),
           "start_time": starts(mp4), "tre_tieng_master_vs_voice_mau": [lag(v, d, min(t, c.decode(c.PRE).shape[0] / c.SR - 1.8)) for t in (3, 15, 30, 45, 57)], "tieng_giai_ma_mau": len(d),
           "cta_nhac_LUFS": [round(float(mm[int(round((cta + t) * 10)) - 1]), 1) for t in (0.4, 0.8, 1.2, 1.6, 2.0, 2.4)],
           "sfx_dinh": rows, "sfx_hon_giong_o_cua_so_loi": int((sm[sp] > vm[sp] - 6).sum())}
    c.jd(out, c.P4 / ("master_%s.json" % a.out))
    for k, z in out.items():
        print(k, ":", z)


if __name__ == "__main__":
    main()



