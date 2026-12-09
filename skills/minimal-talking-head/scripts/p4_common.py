# -*- coding: utf-8 -*-
"""P4 — ham dung chung: doc/ghi tieng, K-weight, do to (BS.1770), dinh that 4x, limiter, nen, ducking nhac.
Truc thoi gian = truc master (0 = khung 0). 48 kHz stereo, float64. Khong cai them goi."""
import json
import pathlib
import re
import subprocess

import imageio_ffmpeg
import numpy as np
import soundfile as sf
from scipy.ndimage import gaussian_filter1d, minimum_filter1d
from scipy.signal import butter, lfilter, resample_poly, sosfiltfilt

FF = imageio_ffmpeg.get_ffmpeg_exe()
SR = 48000
FPS = 30
import os
import sys
_v = os.environ.get("MTH_JOB", "").strip()
if not _v:
    sys.exit("LOI: dat MTH_JOB=<thu muc viec> (vd E:\\AI\\Claude\\jobs\\2026-11-15-minimal-talking-head\\luot2)")
L = pathlib.Path(_v).resolve()
WORK = L / "work"
P4 = WORK / "p4"
AUDIO = WORK / "audio"
SRC = AUDIO / "src"
PRE = WORK / "preprocessed_9x16.mp4"
PLAN_JSON = WORK / "p3" / "plan.json"
CUES = WORK / "sfx_cues.json"
# Nhac: mac dinh nam trong viec (work/audio/src + work/p4/nhac10.json). Luot 2 dung lai nhac cua luot 1 ->
# dat MTH_MUSIC_DIR=<luot1>\work\audio\src va MTH_NHAC10=<luot1>\work\p4\nhac10.json
MUSIC_DIR = pathlib.Path(os.environ.get("MTH_MUSIC_DIR") or (WORK / "audio" / "src"))
NHAC10 = pathlib.Path(os.environ.get("MTH_NHAC10") or (WORK / "p4" / "nhac10.json"))
VOICE_LUFS = -14.0
REL_SPEECH = -25.0      # nhac so voi giong khi co loi (moi cua so 400 ms)
REL_PIC = -16.0         # nhac so voi -14 LUFS khi chi co hinh (the CTA)


def jl(p):
    return json.load(open(p, encoding="utf-8"))


def jd(o, p):
    json.dump(o, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)


def total_samples():
    return int(jl(PLAN_JSON)["total"]) * SR // FPS


def ffrun(args):
    return subprocess.run([FF, "-hide_banner", "-nostdin"] + [str(a) for a in args], capture_output=True)


def decode(path, ss=None, t=None):
    """giai ma luong tieng 0 → (n,2) float64, mau 0 = PTS 0 (dem/cat theo PTS de khong lech)"""
    a = ["-v", "error"]
    if ss is not None:
        a += ["-ss", "%.6f" % ss]
    a += ["-i", path]
    if t is not None:
        a += ["-t", "%.6f" % t]
    a += ["-map", "0:a:0", "-ac", "2", "-af", "aresample=%d:first_pts=0" % SR, "-f", "f32le", "pipe:1"]
    r = ffrun(a)
    if r.returncode:
        raise RuntimeError(r.stderr.decode("utf-8", "replace")[-400:])
    return np.frombuffer(r.stdout, np.float32).reshape(-1, 2).astype(np.float64)


def fit(x, n):
    return x[:n] if len(x) >= n else np.vstack([x, np.zeros((n - len(x), 2))])


def wav(path, x):
    path = pathlib.Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    sf.write(str(path), x, SR, subtype="PCM_24")


def rd(path):
    x, sr = sf.read(str(path), always_2d=True, dtype="float64")
    assert sr == SR, (path, sr)
    return x if x.shape[1] == 2 else np.repeat(x, 2, 1)


def kw(v):
    b1, a1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585]
    b2, a2 = [1, -2, 1], [1, -1.99004745483398, 0.99007225036621]
    return lfilter(b2, a2, lfilter(b1, a1, v, axis=0), axis=0)


def kpow(x):
    return (kw(x) ** 2).sum(1)


def momentary(x, hop=0.1, win=0.4):
    """→ (t_ket_thuc, LUFS) cua so 400 ms buoc 100 ms, moc = cuoi cua so (nhu ebur128 cua ffmpeg)"""
    c = np.concatenate([[0], np.cumsum(kpow(x))])
    k = np.arange(1, int(len(x) / SR / hop + 1e-6) + 1)
    e = (k * hop * SR).round().astype(int)
    s = np.maximum(0, e - int(win * SR))
    return k * hop, -0.691 + 10 * np.log10((c[e] - c[s]) / (win * SR) + 1e-15)


def lufs(x):
    """tich phan co cong (BS.1770-4)"""
    P = kpow(x)
    c = np.concatenate([[0], np.cumsum(P)])
    n, h = int(0.4 * SR), int(0.1 * SR)
    st = np.arange(0, len(x) - n + 1, h)
    z = (c[st + n] - c[st]) / n
    lk = -0.691 + 10 * np.log10(z + 1e-15)
    z1 = z[lk > -70]
    if not len(z1):
        return -999.0
    th = -0.691 + 10 * np.log10(z1.mean()) - 10
    z2 = z[(lk > -70) & (lk > th)]
    return float(-0.691 + 10 * np.log10(z2.mean()))


def true_peak_db(x):
    u = resample_poly(x, 4, 1, axis=0)
    return float(20 * np.log10(np.abs(u).max() + 1e-12))


def limiter(x, ceil_db, look=0.0025, rel=0.08):
    """limiter dinh that (4x), lien kenh, nhin truoc 2,5 ms, nha 80 ms → (y, giam toi da dB)"""
    c = 10 ** (ceil_db / 20)
    u = np.abs(resample_poly(x, 4, 1, axis=0)).max(1)
    u = u[: len(x) * 4].reshape(-1, 4).max(1)
    g = np.minimum(1.0, c / np.maximum(u, 1e-9))
    if g.min() >= 1.0:
        return x.copy(), 0.0
    w = int(look * SR) * 2 + 1
    g = minimum_filter1d(g, w)
    # nha: ham mu cham (tinh theo khoi 0,5 ms cho nhanh), tan cong = cua so min + lam muot
    h = 24
    n = int(np.ceil(len(g) / h))
    gb = np.array([g[i * h:(i + 1) * h].min() for i in range(n)])
    a = np.exp(-h / SR / rel)
    r, cur = np.empty(n), 1.0
    for i in range(n):
        cur = gb[i] if gb[i] < cur else 1 - (1 - cur) * a
        cur = min(cur, gb[i])
        r[i] = cur
    gs = np.interp(np.arange(len(g)), (np.arange(n) + 0.5) * h, r)
    gs = np.minimum(gaussian_filter1d(np.minimum(gs, g), look * SR / 3), g)
    return x * gs[:, None], float(-20 * np.log10(gs.min()))


def hpf80(x):
    return sosfiltfilt(butter(2, 80, "hp", fs=SR, output="sos"), x, axis=0)


def compress(x, thr_db, ratio=3.0, knee=6.0, att=0.010, rel=0.150):
    """nen 3:1 lien kenh, do RMS 10 ms, goi 1 ms; khong tre (detector doi xung 10 ms) → (y, GR dB theo ms)"""
    h = SR // 1000
    n = len(x) // h
    p = (x[: n * h] ** 2).mean(1).reshape(n, h).mean(1)
    p = np.convolve(p, np.ones(10) / 10, "same")
    lv = 10 * np.log10(p + 1e-12)
    o = lv - thr_db
    gr = np.where(o <= -knee / 2, 0.0, np.where(o >= knee / 2, o * (1 - 1 / ratio), (1 - 1 / ratio) * (o + knee / 2) ** 2 / (2 * knee)))
    aa, ar = np.exp(-1 / (att * 1000)), np.exp(-1 / (rel * 1000))
    s, cur = np.empty(n), 0.0
    for i in range(n):
        k = aa if gr[i] > cur else ar
        cur = k * cur + (1 - k) * gr[i]
        s[i] = cur
    g = np.interp(np.arange(len(x)), (np.arange(n) + 0.5) * h, -s)
    return x * (10 ** (g / 20))[:, None], s


def ff_ebur(path):
    e = ffrun(["-nostats", "-i", path, "-map", "0:a:0", "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr.decode("utf-8", "replace")
    s = e[e.rfind("Summary:"):]

    def g(p):
        m = re.search(p, s)
        return float(m.group(1)) if m else None
    M = {int(round(float(t) * 10)): (float(v) if v != "-inf" else -999.0)
         for t, v in re.findall(r"\bt:\s*([\d.]+)\s+TARGET:\S+\s+LUFS\s+M:\s*(-?[\d.]+|-inf)", e)}
    return {"I": g(r"I:\s*(-?[\d.]+)\s*LUFS"), "TP": g(r"Peak:\s*(-?[\d.]+)\s*dBFS"), "M": M}


def speech_windows():
    """cac moc k (cuoi cua so = k*0,1 s) co loi ≥ 60 % (dung quy tac A4 cua check-mth-p4), lay du 50 % de chua bien"""
    w = [(a["t0"] / 1000, a["t1"] / 1000) for a in jl(WORK / "transcript_ms.json")["words"]]
    ks, kk = [], int(total_samples() / SR * 10) + 1
    for k in range(4, kk + 1):
        t1, t0 = k / 10, k / 10 - 0.4
        cov = sum(max(0.0, min(t1, b) - max(t0, a)) for a, b in w)
        if cov >= 0.5 * 0.4:
            ks.append(k)
    return ks


def seg_cta():
    s = jl(PLAN_JSON)["scenes"]
    c = [x for x in s if x.get("kind") == "cta" or x["code"] == "TRANS"]
    return (c[-1]["from"] / FPS) if c else total_samples() / SR


def take_music(path, start, n, xf=2.0):
    """lay n mau nhac tu giay `start`; thieu thi lap co cheo-mo 2 s"""
    m = decode(path)
    s = int(start * SR)
    out = m[s:s + n]
    x = int(xf * SR)
    while len(out) < n:
        nxt = m[s:]
        a = np.sqrt(np.linspace(1, 0, x))[:, None]
        b = np.sqrt(np.linspace(0, 1, x))[:, None]
        out = np.vstack([out[:-x], out[-x:] * a + nxt[:x] * b, nxt[x:]])
    return out[:n].copy()


def speech_windows60():
    """nhu check-mth-p4 A4: cac moc k (cuoi cua so 400 ms = k*0,1 s) co loi ≥ 60 %"""
    w = [(a["t0"] / 1000, a["t1"] / 1000) for a in jl(WORK / "transcript_ms.json")["words"]]
    ks = []
    for k in range(4, int(total_samples() / SR * 10) + 1):
        t1, t0 = k / 10, k / 10 - 0.4
        if sum(max(0.0, min(t1, b) - max(t0, a)) for a, b in w) >= 0.6 * 0.4:
            ks.append(k)
    return ks


def steady(music, voice, cta=None, rel=18.0, off=0.0, lvl=3.0, clip=9.0, fi=0.4, fo=1.5, cta_lift=-16.0):
    """v5 (loi anh 25/11 "nhac qua nho"): nhac DEU, khong ne theo tung tu.
    1) cuon muc cham: do to nhac (M 400 ms) lam muot `lvl` s → gain keo ve trung vi (±clip dB, lam muot 0,5 s) — tien nhac khong phinh/xep;
    2) gain chung de trung vi (giong M − nhac M) o cac cua so co loi = rel dB (off ≤ 0 → ha them);
    3) vao fi s, ra fo s; the CTA (khong loi) nang muot 300 ms len max(−14 + cta_lift LUFS, muc nen + 2 dB) — nhu luat cu −16 dB.
    → (nhac, bao cao)"""
    from scipy.ndimage import uniform_filter1d
    n = len(voice)
    music = fit(music, n)
    t, mm = momentary(music)
    ks = np.array([k for k in speech_windows60() if k <= len(t)])
    cen = t - 0.2                                          # tam cua so
    lv = 10 * np.log10(uniform_filter1d(10 ** (mm / 10), max(1, int(round(lvl / 0.1))), mode="nearest") + 1e-15)
    ref = float(np.median(lv[ks - 1]))
    gd = gaussian_filter1d(np.clip(ref - lv, -clip, clip), 5.0, mode="nearest")
    g = np.interp(np.arange(n) / SR, cen, gd)
    m = music * (10 ** (g / 20))[:, None]
    _, vv = momentary(voice)
    _, m2 = momentary(m)
    base = float(np.median(vv[ks - 1] - m2[ks - 1])) - (rel - off)   # off ≤ 0 → nhac nho them
    m = m * 10 ** (base / 20)
    f = int(fi * SR)
    m[:f] *= (np.sin(np.linspace(0, np.pi / 2, f)) ** 2)[:, None]
    cta_db = None
    if cta is not None and cta < n / SR:
        a0 = int(cta * SR)
        rmp = np.clip((np.arange(n) - a0) / (0.3 * SR), 0, 1)
        rmp = rmp * rmp * (3 - 2 * rmp)
        _, m3 = momentary(m)
        nen = float(np.median(m3[ks - 1]))
        goal = max(VOICE_LUFS + cta_lift + off, nen + 2.0)
        a, b = int((cta + 0.3) * SR), int((cta + 1.0) * SR)
        cur = -0.691 + 10 * np.log10(kpow(m)[a:b].mean() + 1e-15)
        up = float(np.clip(goal - cur, -9, 9))
        m = m * (10 ** (up * rmp / 20))[:, None]
        cta_db = round(goal, 1)
    fo_ = int(fo * SR)
    m[-fo_:] *= np.cos(np.linspace(0, np.pi / 2, fo_))[:, None]
    _, ym = momentary(m)
    d = vv[ks - 1] - ym[ks - 1]
    rep = {"rel_muc_tieu_dB": rel - off, "chenh_tv": round(float(np.median(d)), 1), "chenh_min": round(float(d.min()), 1),
           "chenh_max": round(float(d.max()), 1), "p10_nhac_LUFS": round(float(np.percentile(ym[ks - 1], 10)), 1),
           "p90_nhac_LUFS": round(float(np.percentile(ym[ks - 1], 90)), 1),
           "lech_p90_p10_dB": round(float(np.percentile(ym[ks - 1], 90) - np.percentile(ym[ks - 1], 10)), 2),
           "muc_nhac_tv_LUFS": round(float(np.median(ym[ks - 1])), 1), "gain_chung_dB": round(base, 2),
           "cuon_muc_max_dB": round(float(np.abs(gd).max()), 1), "cta_nhac_dich_LUFS": cta_db}
    return m, rep


def duck(music, voice, margin=0.4, cta=None, off=0.0, rad=0.5, sig=0.3):
    """nhac ≤ giong − 25 dB o MOI cua so co loi 400 ms.
    1) muc nen = (−14 − 25) LUFS tinh theo do to nhac cua chinh doan; 2) cua so nao vuot thi ha cham theo cau
    (loc max ±rad s + gauss sig s, doc ~300 ms); 3) the CTA nang muot 300 ms len −16 dB; 4) vao 0,8 s, ra 1,5 s.
    off = ha them (dB, ≤ 0) theo y anh. → (nhac da dat muc, bao cao)"""
    n = len(voice)
    music = fit(music, n)
    base_db = VOICE_LUFS + REL_SPEECH - lufs(music)
    m = music * 10 ** (base_db / 20)
    fi = int(0.8 * SR)
    m[:fi] *= (np.sin(np.linspace(0, np.pi / 2, fi)) ** 2)[:, None]
    t, mm = momentary(m)
    _, vv = momentary(voice)
    ks = np.array([k for k in speech_windows() if k <= len(t)]) - 1
    need = np.zeros(len(t) + 1)                    # dB ha can tai tung khung 100 ms (khung k phu [k*.1,(k+1)*.1))
    ex = (mm - (vv + REL_SPEECH - margin))
    for k in ks:
        if ex[k] > 0:
            need[max(0, k - 3):k + 1] = np.maximum(need[max(0, k - 3):k + 1], ex[k])
    # tach 2 phan: ≤ 8 dB ha muot theo cau; phan qua 8 dB (cho transcript ghi co tu ma giong da im) ha hep ±0,2 s
    def lam_muot(v, rad_, sig_):
        w = -minimum_filter1d(-v, 2 * int(round(rad_ / 0.1)) + 1)
        return np.maximum(gaussian_filter1d(w, sig_ / 0.1, mode="nearest", truncate=2.5), v)
    for _ in range(6):                             # lap: noi suy giua cac khung co the lam 1–2 cua so hut vai phan muoi dB
        n1 = np.minimum(need, 8.0)
        soft = lam_muot(n1, rad, sig) + lam_muot(need - n1, 0.2, 0.12)
        gg = np.interp(np.arange(n) / SR, (np.arange(len(soft)) + 0.5) * 0.1, -soft)
        _, tm = momentary(m * (10 ** (gg / 20))[:, None])
        hut = (tm - (vv + REL_SPEECH - 0.2))
        xau = [k for k in ks if hut[k] > 0]
        if not xau:
            break
        for k in xau:
            need[max(0, k - 3):k + 1] += hut[k] + 0.1
    g = np.interp(np.arange(n) / SR, (np.arange(len(soft)) + 0.5) * 0.1, -soft)
    up = REL_PIC - REL_SPEECH
    if cta is not None and cta < n / SR:
        a = int(cta * SR)
        rmp = np.clip((np.arange(n) - a) / (0.3 * SR), 0, 1)
        rmp = rmp * rmp * (3 - 2 * rmp)
        # trong CTA: bo phan ha theo loi, dat dung −16 dB so voi −14 LUFS
        g = g * (1 - rmp) + up * rmp
    g = g + off
    y = m * (10 ** (g / 20))[:, None]
    if cta is not None and cta < n / SR:
        # can dung −30 LUFS o the CTA (nhac co the to/nho hon trung binh o doan cuoi)
        a, b = int((cta + 0.3) * SR), int((cta + 1.0) * SR)
        P = kpow(y)[a:b].mean()
        cur = -0.691 + 10 * np.log10(P + 1e-15)
        fix = np.clip(VOICE_LUFS + REL_PIC + off - cur, -9, 6)
        rmp = np.clip((np.arange(n) - int(cta * SR)) / (0.3 * SR), 0, 1)
        y *= (10 ** (fix * rmp / 20))[:, None]
    fo = int(1.5 * SR)
    y[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo))[:, None]
    _, ym = momentary(y)
    d = vv[ks] - ym[ks]
    rep = {"base_db": round(base_db, 2), "ha_tb_dB": round(float(soft[ks].mean()), 1), "ha_max_dB": round(float(soft.max()), 1),
           "chenh_min": round(float(d.min()), 2), "chenh_tv": round(float(np.median(d)), 1),
           "muc_nhac_co_loi_LUFS": round(float(10 * np.log10((10 ** (ym[ks] / 10)).mean())), 1),
           "toc_do_ha_dB_s": round(float(np.abs(np.diff(soft)).max() / 0.1), 1)}
    return y, rep

