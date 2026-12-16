#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""nghe-nhip.py --job <thu muc luot> [--luat work/p1/nhip_v5.json] [--audio <file>] [--transcript <json>]
               [--raw work/.tmp/audio16k.wav] [--tacgia qc/tacgia/kq_audio.m4a] [--out <md>] [--selftest]
"Tai nghe" may: nghe ho anh Long phan NHIP NOI (25/11: "ngat quang o cuoi cau chua ro ... can them cai tool nghe ho anh").
Khong nghe am sac / cam xuc / phat am: chi do nghi, toc do, cao do cuoi cau.

Do o MOI ranh gioi cau (dau . ? ! trong transcript) + moi cho ghi trong file luat:
  nghi     = doan lien duoi (nen cua chinh file + 20 dB), gop qua manh co tieng ma VAD noi KHONG phai loi (hoi tho)
             26/11: hoi tho <= 0,6 s, KHONG THANH (<= 15 % khung co thanh), dinh <= muc giong - 12 dB tinh vao khoang nghi (ban cu nghe-nhip.v1.py: <= 0,3 s va
             < nen + 32 dB -> agent ha nho / xoa hoi tho cho khoang nghi "lien", anh nghe thay mat hoi tho)
  vad      = doan lien Silero VAD p < 0,5 (dung de so voi ban tac gia co nhac va tieng goc)
  goc      = nghi that cua nguoi noi o dung cho do trong raw (chi khi hai tu lien nhau trong raw)
  tac gia  = nghi (VAD) o dung cho do trong ban dung cua tac gia
Phep kiem (exit 0 chi khi dat het):
  N1 moi cuoi cau (tru cau cuoi) nam trong dai cua no (mac dinh 450-600 ms; cho ghi rieng theo file luat)
  N2 moi cho ghi rieng trong file luat (khong phai cuoi cau) nam trong dai
  N3 khong cho nao trong file luat bi mat (khong tim thay cum tu)
  N4 khong nghi nao > tran (mac dinh 850 ms)
  N5 trong khoang nghi o N1/N2 khong con manh tieng loi: khong co doan > 60 ms vuot nen + 20 dB ma VAD p >= 0,5
  N6 ngap ngung giua ve (khong o dau cau, khong trong luat) <= tran (430 ms), va trung vi cuoi cau >= 1,5 x trung vi cua chung
  N7 moc tu dung tieng: tu dung ngay sau khoang lang >= 120 ms co |t0 - luc tieng vao that| <= 80 ms o >= 95 % (chu tren hinh dua vao t0)
--selftest: ca thu nguoc tu sinh (A du nghi -> dat; B rut 1 cho -> chi truot cho do; C chen manh loi -> N5; D nghi 1,2 s -> N4;
            E chep lai file dang co -> in ket qua that). Nguong chi dieu phoi doi, nguoi dung khong sua.
"""
import argparse
import difflib
import json
import os
import re
import subprocess
import sys

import numpy as np

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass
_VFX = os.environ.get("MTH_VFX") or (r"E:\AI\Claude\.vfx-pc" if os.name == "nt" else os.path.expanduser("~/mth-env"))  # 30/11: PC + Mac
os.environ.setdefault("HF_HOME", os.path.join(_VFX, "hf"))
if os.name != "nt":
    os.environ.setdefault("HF_HUB_OFFLINE", "1")
os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")
SR = 16000


def ffmpeg_exe():
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return "ffmpeg"


def pcm(path):
    p = subprocess.run([ffmpeg_exe(), "-v", "error", "-nostdin", "-i", path, "-vn", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                       capture_output=True)
    y = np.frombuffer(p.stdout, dtype=np.float32).astype(np.float64)
    if len(y) == 0:
        raise SystemExit("khong doc duoc tieng: %s" % path)
    return y


def jl(p):
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def norm(w):
    w = re.sub(r"[^\w%']", "", str(w).lower())
    return {"1": "one", "2": "two"}.get(w, w)


HOP = 80          # 5 ms
WIN = 320         # 20 ms


def env_db(y):
    cs = np.concatenate([[0.0], np.cumsum(y * y)])
    n = 1 + max(0, (len(y) - WIN)) // HOP
    i = np.arange(n) * HOP
    return 10 * np.log10(np.maximum((cs[i + WIN] - cs[i]) / WIN, 1e-12))


def et(k):
    return k * HOP / SR + 0.010      # moc giua cua so


_vad = None


def vad_prob(y):
    """p loi noi moi 32 ms (Silero trong faster-whisper)."""
    global _vad
    from faster_whisper.vad import get_vad_model
    if _vad is None:
        _vad = get_vad_model()
    x = y.astype(np.float32)
    pk = np.max(np.abs(x)) + 1e-9
    x = x * min(8.0, 0.7 / pk)
    pad = (512 - len(x) % 512) % 512
    x = np.pad(x, (0, pad))
    try:
        p = _vad(x)
    except Exception:
        p = _vad(x.reshape(1, -1))
    return np.asarray(p, dtype=np.float64).reshape(-1)


def vad_at(p, t):
    k = int(np.clip(t * SR / 512, 0, len(p) - 1))
    return p[k]


def voicing(y, n):
    """khung 5 ms co THANH (day thanh rung): tu tuong quan chuan hoa cua cua so 20 ms o tre 2,5-14 ms (70-400 Hz) > 0,5"""
    v = np.zeros(n, bool)
    lo, hi = SR // 400, SR // 70
    idx = np.arange(n) * HOP
    ok = idx + WIN <= len(y)
    fr = np.stack([y[i:i + WIN] for i in idx[ok]]).astype(np.float64)
    fr -= fr.mean(axis=1, keepdims=True)
    F = np.fft.rfft(fr, 1024, axis=1)
    ac = np.fft.irfft(np.abs(F) ** 2, 1024, axis=1)[:, :hi + 1]
    r0 = ac[:, 0] + 1e-12
    v[np.where(ok)[0]] = (ac[:, lo:hi + 1].max(axis=1) / r0) > 0.5
    return v


class Nghe:
    def __init__(self, y, thr=None):
        self.y = y
        self.e = env_db(y)
        self.floor = float(np.percentile(self.e, 5))
        self.p = vad_prob(y)
        self.dur = len(y) / SR
        # muc giong: trung vi nang luong cac khung VAD >= 0,5 (de nhan hoi tho theo muc giong, khong theo nen phong)
        vv = np.array([vad_at(self.p, et(k)) for k in range(len(self.e))])
        sp = self.e[vv >= 0.5]
        self.speech = float(np.percentile(sp, 50)) if len(sp) else self.floor + 50.0
        # 30/11 (dieu phoi, ban cu nghe-nhip.v2.py): nguong nghi = nen + 20 dB, NHUNG khong cao hon muc giong - 12 dB.
        # Ly do: luot 2 (dien thoai, phong vang) nen p5 -47,7 + 20 = -27,7 dB ~ muc giong trung vi (-28,8) -> tieng noi nho
        # bi tinh la nghi, khe do dai hon khe that 0,3-0,5 s; nguoi dung "hieu chuan" rut khe that xuong 0,09 s de qua N1
        # (cat sat - anh da che 26/11). Luot 1 (nen thap) khong doi vi nen + 20 << giong - 12 (kiem lai 30/11).
        self.thr_cu = self.floor + 20.0
        self.thr = min(self.thr_cu, self.speech - 12.0) if thr is None else thr
        self.voiced = voicing(y, len(self.e))

    def nghi(self, t0, t1, hoi=False):
        """doan nghi dai nhat trong [t0, t1] -> (ms, s, e). Gop qua manh vuot nguong ma VAD < 0,5 tren ca manh.
        hoi=True (luat «cho» khai "hoi": true, anh Long chon 16/12): hoi keo/tho KHONG THANH (voicing tat) va nho hon
        muc giong >= 6 dB cung tinh la nghi. Ly do: «là... | Tụi» khe nguon 0,8 s toan hoi −39…−45 dB tren nguong −43,9
        -> bo do chi thay 190-345 ms du khe dat 0,5 hay 0,85 s; anh giu hoi tu nhien, khong thay nen phong."""
        k0 = max(0, int((t0 - 0.01) * SR / HOP))
        k1 = min(len(self.e) - 1, int((t1 - 0.01) * SR / HOP) + 1)
        if k1 <= k0:
            return 0.0, t0, t0
        m = self.e[k0:k1 + 1] < self.thr
        if hoi:
            m = m | ((~np.asarray(self.voiced[k0:k1 + 1], dtype=bool)) & (self.e[k0:k1 + 1] < self.speech - 6.0))
        runs, i = [], 0
        while i < len(m):
            if m[i]:
                j = i
                while j + 1 < len(m) and m[j + 1]:
                    j += 1
                runs.append([k0 + i, k0 + j])
                i = j + 1
            else:
                i += 1
        mg = []
        for r in runs:
            if mg:
                a, b = mg[-1][1] + 1, r[0] - 1
                L = (b - a + 1) * HOP / SR
                pm = max([vad_at(self.p, et(k)) for k in range(a, b + 1)] or [0.0])
                pk = float(np.max(self.e[a:b + 1])) if b >= a else -200.0
                # hoi tho = mot phan khoang nghi (26/11, anh: cat sat lam "mat di hoi tho nguoi noi"): khong phai loi (VAD < 0,5),
                # <= 0,6 s, dinh thap hon muc giong >= 15 dB (hoac duoi nen + 32 nhu cu). "and" doc luot cao hon nhieu, VAD >= 0,5.
                vf = float(np.mean(self.voiced[a:b + 1])) if b >= a else 0.0
                if L <= 0.020 or (pm < 0.5 and L <= 0.30 and pk < self.floor + 32.0) or \
                        (L <= 0.60 and pk < self.speech - 12.0 and vf <= 0.15):   # khong dung VAD: Silero cho hoi tho sat tu sau p 0,6-0,7
                    mg[-1][1] = r[1]
                    continue
            mg.append(list(r))
        if not mg:
            return 0.0, t0, t0
        a, b = max(mg, key=lambda r: r[1] - r[0])
        # chieu dai that: cua so 20 ms nam tron duoi nguong -> khoang lang = (so khung-1)*5 ms + 20 ms
        s, e = a * HOP / SR, b * HOP / SR + WIN / SR
        return (e - s) * 1000.0, s, e

    def nghi_vad(self, t0, t1):
        k0, k1 = int(t0 * SR / 512), int(np.ceil(t1 * SR / 512))
        best = cur = 0
        for k in range(max(0, k0), min(len(self.p), k1 + 1)):
            cur = cur + 1 if self.p[k] < 0.5 else 0
            best = max(best, cur)
        return best * 32.0

    def manh_loi(self, t0, t1):
        """manh tieng loi SOT giua khoang nghi: doan 60-250 ms vuot nguong, VAD >= 0,5, co lang >= 90 ms O CA HAI BEN, trong [t0, t1]."""
        k0, k1 = int(t0 * SR / HOP), min(len(self.e) - 1, int(t1 * SR / HOP))
        m = self.e[k0:k1 + 1] < self.thr
        runs, i = [], 0
        while i < len(m):
            j = i
            while j + 1 < len(m) and m[j + 1] == m[i]:
                j += 1
            runs.append((bool(m[i]), k0 + i, (j - i + 1) * 5.0))
            i = j + 1
        best = 0.0
        for q in range(1, len(runs) - 1):
            lang, k, L = runs[q]
            if lang or not (60 < L <= 250) or runs[q - 1][2] < 90 or runs[q + 1][2] < 90:
                continue
            if max(vad_at(self.p, et(x)) for x in range(k, k + int(L / 5))) >= 0.5:
                best = max(best, L)
        return best

def f0_track(y):
    """F0 tu tuong quan, buoc 10 ms; nan = vo thanh."""
    out = []
    W = int(0.04 * SR)
    lo, hi = SR // 350, SR // 65
    for s in range(0, len(y) - W, SR // 100):
        x = y[s:s + W]
        x = x - x.mean()
        en = float(np.dot(x, x))
        if en < 1e-5 * W * 0.01:
            out.append(np.nan)
            continue
        r = np.correlate(x, x, "full")[W - 1:]
        k = lo + int(np.argmax(r[lo:hi]))
        out.append(SR / k if r[k] > 0.45 * r[0] else np.nan)
    return np.array(out)


SYL = {"dopamine": 3, "norepinephrine": 5, "epinephrine": 4, "catecholamines": 5, "adhd": 4, "45": 3, "75": 4, "people": 2,
       "you're": 1, "they're": 1, "it's": 1, "what's": 1, "reasons": 2, "minutes": 2, "improving": 3, "adrenaline": 4,
       "exercise": 3, "memory": 3, "being": 2, "doing": 2, "something": 2, "somebody": 3, "released": 2, "taken": 2}


def syl(w):
    w = norm(w)
    if w in SYL:
        return SYL[w]
    w = w.replace("'", "")
    n = len(re.findall(r"[aeiouy]+", w))
    if w.endswith("e") and not w.endswith(("le", "ee")) and n > 1:
        n -= 1
    if w.endswith("ed") and not w.endswith(("ted", "ded")) and n > 1:
        n -= 1
    return max(1, n)


def tim(words, cum):
    """vi tri tu dau cua cum (danh sach) trong words."""
    c = [norm(x) for x in cum.split()]
    W = [norm(w["w"]) for w in words]
    return [i for i in range(len(W) - len(c) + 1) if W[i:i + len(c)] == c]


def ranh_gioi(words, luat):
    """-> [{i (tu truoc), id, loai, ms, vi, cuoi_cau}], [khoa mat]"""
    out, mat, seen = [], [], {}
    for r in luat["cho"]:
        n1 = len(r["truoc"].split())
        hits = [i for i in tim(words, r["truoc"] + " " + r["sau"])]
        if len(hits) != 1:
            mat.append("%s (%d lan)" % (r["id"], len(hits)))
            continue
        i = hits[0] + n1 - 1
        seen[i] = 1
        out.append({"i": i, "id": r["id"], "loai": r["loai"], "ms": r["ms"], "vi": r["vi"], "hoi": bool(r.get("hoi")),
                    "cuoi_cau": words[i]["w"].rstrip('"')[-1:] in ".?!"})
    bo = set()
    for r in luat.get("khong_phai_cuoi_cau", []):
        bo |= {h + len(r["truoc"].split()) - 1 for h in tim(words, r["truoc"] + " " + r["sau"])}
    k = 0
    for i in range(len(words) - 1):
        if words[i]["w"].rstrip('"')[-1:] in ".?!" and i not in seen and i not in bo:
            k += 1
            d = luat["mac_dinh_cuoi_cau"]
            out.append({"i": i, "id": "C%02d" % k, "loai": d["loai"], "ms": d["ms"], "vi": "cuoi cau", "cuoi_cau": True})
    out.sort(key=lambda r: r["i"])
    return out, mat


def cua_so(words, i):
    a, b = words[i], words[i + 1]
    s = (a["t0"] + 0.35 * (a["t1"] - a["t0"])) / 1000.0
    e = (b["t0"] + 0.60 * (b["t1"] - b["t0"])) / 1000.0
    return s, max(e, s + 0.05)


def cham(N, words, luat, im=True):
    R, mat = ranh_gioi(words, luat)
    tol = luat["tol_ms"]
    for r in R:
        s, e = cua_so(words, r["i"])
        r["nghi"], r["s"], r["e"] = N.nghi(s, e, hoi=r.get("hoi", False))
        r["vad"] = N.nghi_vad(s, e)
        r["manh"] = N.manh_loi(s, e)
        r["ok"] = r["ms"][0] - tol <= r["nghi"] <= r["ms"][1] + tol
    ids = {r["i"] for r in R}
    giua = []
    for i in range(len(words) - 1):
        if i in ids:
            continue
        s, e = cua_so(words, i)
        d, a, b = N.nghi(s, e)
        if d >= 120:
            giua.append({"i": i, "nghi": d, "s": a, "e": b})
    allp = [(r["nghi"], r["i"]) for r in R] + [(g["nghi"], g["i"]) for g in giua]
    cc = [r for r in R if r["cuoi_cau"]]
    rieng = [r for r in R if not r["cuoi_cau"]]
    trn = luat["tran_moi_cho_nghi_ms"]
    tg = luat["tran_ngap_ngung_giua_ve_ms"]

    def nm(i):
        return "%s | %s" % (words[i]["w"], words[i + 1]["w"])
    res = []

    def ck(code, ok, what, meas):
        res.append((code, bool(ok), what, meas))
        if not im:
            print("%s %s %s | %s" % ("PASS" if ok else "FAIL", code, what, meas), flush=True)
    b1 = [r for r in cc if not r["ok"]]
    ck("N1", not b1 and cc, "moi cuoi cau trong dai (+-%d ms)" % tol, "%d/%d dat; truot: %s" % (
        len(cc) - len(b1), len(cc), "; ".join("%s %s %.0f [%d-%d]" % (r["id"], nm(r["i"]), r["nghi"], *r["ms"]) for r in b1) or "-"))
    b2 = [r for r in rieng if not r["ok"]]
    ck("N2", not b2, "cho ghi rieng giua cau trong dai", "%d/%d dat; truot: %s" % (
        len(rieng) - len(b2), len(rieng), "; ".join("%s %s %.0f [%d-%d]" % (r["id"], nm(r["i"]), r["nghi"], *r["ms"]) for r in b2) or "-"))
    ck("N3", not mat, "tim du cum tu trong luat", ", ".join(mat) or "du %d" % len(luat["cho"]))
    b4 = [x for x in allp if x[0] > trn]
    ck("N4", not b4, "khong nghi > %d ms" % trn, "dai nhat %.0f ms (%s)" % (max(allp)[0], nm(max(allp)[1])))
    b5 = [r for r in R if r["manh"] > 60]
    ck("N5", not b5, "khoang nghi khong con manh loi > 60 ms", "; ".join("%s %s manh %.0f ms" % (r["id"], nm(r["i"]), r["manh"]) for r in b5) or "sach")
    b6 = [g for g in giua if g["nghi"] > tg]
    mc = float(np.median([r["nghi"] for r in cc])) if cc else 0.0
    mg = float(np.median([g["nghi"] for g in giua])) if giua else 0.0
    ck("N6", not b6 and (mg == 0 or mc >= 1.5 * mg), "ngap ngung giua ve <= %d ms; trung vi cuoi cau >= 1,5 x giua ve" % tg,
       "trung vi cuoi cau %.0f, giua ve %.0f (%d cho >= 120 ms); vuot: %s" % (
           mc, mg, len(giua), "; ".join("%s %.0f" % (nm(g["i"]), g["nghi"]) for g in b6) or "-"))
    # N7: doc lap voi transcript: diem tieng VAO sau moi khoang lang >= 120 ms phai trung t0 cua mot tu
    lech = []
    m = N.e < N.thr
    k = 0
    while k < len(m):
        if m[k]:
            j = k
            while j + 1 < len(m) and m[j + 1]:
                j += 1
            on = (j + 1) * HOP / SR + WIN / SR - 0.005
            if (j - k + 1) * HOP / SR >= 0.12 and k > 0 and j + 1 < len(m):
                n_on = m[j + 1:j + 13].sum()
                if n_on <= 4 and max(vad_at(N.p, on + d) for d in (0.02, 0.06, 0.1)) >= 0.5:
                    d, w = min((abs(x["t0"] / 1000.0 - on), x["w"]) for x in words)
                    lech.append((d * 1000, w, on))
            k = j + 1
        else:
            k += 1
    xa = [x for x in lech if x[0] > 80]
    ck("N7", lech and len(xa) <= 0.05 * len(lech), "tu sau khoang lang: |t0 - tieng vao| <= 80 ms o >= 95 %", "%d cho, lech %d: %s" % (
        len(lech), len(xa), "; ".join("%s @%.2f s lech %.0f ms" % (w, on, d) for d, w, on in xa[:8]) or "-"))
    return R, giua, res


def cau(words):
    out, st = [], 0
    for i, w in enumerate(words):
        if w["w"].rstrip('"')[-1:] in ".?!" or i == len(words) - 1:
            out.append((st, i))
            st = i + 1
    return out


def tong_quan(N, t0, t1):
    """ti le nghi, so nghi >= 400 ms /60 s, doan noi lien dai nhat (khong nghi VAD >= 192 ms)."""
    k0, k1 = int(t0 * SR / 512), int(t1 * SR / 512)
    sp = N.p[k0:k1] >= 0.5
    tot = len(sp) * 0.032
    runs, i = [], 0
    while i < len(sp):
        j = i
        while j + 1 < len(sp) and sp[j + 1] == sp[i]:
            j += 1
        runs.append((bool(sp[i]), (j - i + 1) * 0.032))
        i = j + 1
    ng = sum(d for s, d in runs if not s)
    n4 = sum(1 for s, d in runs if not s and d >= 0.4)
    best = cur = 0.0
    for s, d in runs:
        if not s and d >= 0.19:
            best, cur = max(best, cur), 0.0
        else:
            cur += d
    return 100 * ng / max(tot, 1e-6), n4 * 60 / max(tot, 1e-6), max(best, cur)


def asr_words(path, cache):
    if os.path.exists(cache):
        return jl(cache)["words"]
    from faster_whisper import WhisperModel
    m = WhisperModel("large-v3", device="cpu", compute_type="int8")
    segs, _ = m.transcribe(path, language="en", word_timestamps=True, vad_filter=False, beam_size=5)
    ws = [{"w": w.word.strip(), "t0": int(w.start * 1000), "t1": int(w.end * 1000)} for s in segs for w in (s.words or [])]
    with open(cache, "w", encoding="utf-8") as f:
        json.dump({"src": path, "asr": "faster-whisper large-v3", "words": ws}, f, ensure_ascii=False, indent=1)
    return ws


def khop(words, other):
    sm = difflib.SequenceMatcher(a=[norm(w["w"]) for w in words], b=[norm(w["w"]) for w in other], autojunk=False)
    mp = {}
    for b in sm.get_matching_blocks():
        for k in range(b.size):
            mp[b.a + k] = b.b + k
    return mp


def selftest(N, words, luat, y):
    """dung tieng thu: dat moi cho trong luat / cuoi cau vao giua dai bang nen phong cua chinh file."""
    R, _ = ranh_gioi(words, luat)
    e = N.e
    m = e < N.floor + 6
    best, i = (0, 0), 0
    while i < len(m):                      # nen phong dai nhat
        if m[i]:
            j = i
            while j + 1 < len(m) and m[j + 1]:
                j += 1
            if j - i > best[1] - best[0]:
                best = (i, j)
            i = j + 1
        else:
            i += 1
    rt = y[best[0] * HOP + WIN:best[1] * HOP]
    if len(rt) < 800:
        rt = np.random.RandomState(0).randn(8000) * 10 ** (N.floor / 20)

    def dung(dich, chen=None):
        """dich: {i: ms}; chen: {i: mau tieng chen giua khoang nghi}"""
        parts, pos, sh, W = [], 0, 0, [dict(w) for w in words]
        for r in sorted(R, key=lambda r: r["i"]):
            i = r["i"]
            s, en = cua_so(words, i)
            d, a, b = N.nghi(s, en)
            if d < 30:
                a = b = words[i + 1]["t0"] / 1000.0
            ia, ib = int(a * SR), int(b * SR)
            want = int(dich[i] / 1000.0 * SR)
            gap = np.tile(rt, want // max(1, len(rt)) + 1)[:want].copy()
            if chen and i in chen:
                c = chen[i]
                q = (want - len(c)) // 2
                gap[q:q + len(c)] += c
            parts += [y[pos:ia], gap]
            pos = ib
            sh += (want - (ib - ia)) / SR * 1000.0
            t_mid = (a + b) / 2 * 1000
            for k in range(len(W)):
                if words[k]["t0"] >= t_mid - 1 or k > i:
                    W[k] = dict(W[k], t0=int(words[k]["t0"] + sh), t1=int(words[k]["t1"] + sh))
            W[i]["t1"] = min(int(W[i]["t1"]), int(W[i + 1]["t0"]))
        parts.append(y[pos:])
        return np.concatenate(parts), W
    mid = {r["i"]: sum(r["ms"]) / 2.0 for r in R}
    ok_all = True

    def chay(ten, yy, W, ky_vong):
        nonlocal ok_all
        N2 = Nghe(yy, thr=N.thr)
        RR, gg, res = cham(N2, W, luat)
        fails = [c for c, ok, _, _ in res if not ok]
        ok = ky_vong(fails, RR, res)
        ok_all &= ok
        print("%s ca %s: truot %s" % ("PASS" if ok else "FAIL", ten, fails), flush=True)
        for c, o, w, mm in res:
            if not o:
                print("       %s %s" % (c, mm[:260]), flush=True)
    yy, W = dung(mid)
    chay("A (du nghi o moi cho)", yy, W, lambda f, R_, res: not ({"N1", "N2", "N3", "N4", "N5"} & set(f)))
    tgt = [r for r in R if r["cuoi_cau"]][3]["i"]
    d = dict(mid)
    d[tgt] = 150
    yy, W = dung(d)
    chay("B (rut 1 cuoi cau con 150 ms)", yy, W, lambda f, R_, res: "N1" in f and [r["i"] for r in R_ if r["cuoi_cau"] and not r["ok"]] == [tgt])
    w0 = max(words, key=lambda w: w["t1"] - w["t0"])
    c = y[int(w0["t0"] / 1000 * SR):int(w0["t0"] / 1000 * SR) + int(0.16 * SR)]
    yy, W = dung(mid, {tgt: c})
    chay("C (chen manh loi 160 ms vao 1 khoang nghi)", yy, W, lambda f, R_, res: "N5" in f or "N1" in f)
    d = dict(mid)
    d[tgt] = 1200
    yy, W = dung(d)
    chay("D (1 cho nghi 1,2 s)", yy, W, lambda f, R_, res: "N4" in f and "N1" in f)
    i2 = [r for r in R if not r["cuoi_cau"]][0]["i"]
    d = dict(mid)
    d[i2] = 60
    yy, W = dung(d)
    chay("E (bo 1 cho ghi rieng giua cau)", yy, W, lambda f, R_, res: "N2" in f and "N1" not in f)
    W3 = [dict(w, t0=w["t0"] + 250, t1=w["t1"] + 250) for w in words]
    chay("G (moi tu tre 250 ms so voi tieng)", y, W3, lambda f, R_, res: "N7" in f)
    W2 = [w for k, w in enumerate(words) if norm(w["w"]) != "reasons"]
    chay("F (mat cum tu trong luat)", y, W2, lambda f, R_, res: "N3" in f)
    # H: hoi tho gia (on dai 300-3000 Hz, 0,35 s, hit vao tang dan, giong - 28 dB) giua khoang nghi -> van du nghi nhu A
    rng = np.random.RandomState(7)
    nb = int(0.35 * SR)
    F = np.fft.rfft(rng.randn(nb))
    fq = np.fft.rfftfreq(nb, 1.0 / SR)
    F[(fq < 300) | (fq > 3000)] = 0
    br = np.fft.irfft(F, nb)
    br *= np.sin(np.linspace(0, np.pi, nb)) ** 0.7
    br *= 10 ** ((N.speech - 28.0) / 20) / max(1e-9, float(np.sqrt(np.mean(br ** 2))))
    yy, W = dung(mid, {tgt: br})
    chay("H (hoi tho 0,35 s, giong - 28 dB, giua khoang nghi cuoi cau)", yy, W,
         lambda f, R_, res: not ({"N1", "N2", "N4", "N5"} & set(f)))
    # I: manh loi THAT 0,3 s ha 12 dB (vd "and" doc nho) giua khoang nghi -> khoang nghi phai bi cat
    c2 = y[int(w0["t0"] / 1000 * SR):int(w0["t0"] / 1000 * SR) + int(0.30 * SR)] * 10 ** (-12 / 20)
    yy, W = dung(mid, {tgt: c2})
    chay("I (manh loi that 0,3 s nho 12 dB giua khoang nghi)", yy, W, lambda f, R_, res: "N5" in f or "N1" in f)
    print("TU KIEM %s" % ("DAT" if ok_all else "KHONG DAT"))
    return ok_all


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--job", required=True)
    ap.add_argument("--luat", default="work/p1/nhip_v5.json")
    ap.add_argument("--audio", default="work/preprocessed_9x16.mp4")
    ap.add_argument("--transcript", default="work/transcript_ms.json")
    ap.add_argument("--raw", default="work/.tmp/audio16k.wav")
    ap.add_argument("--raw-asr", default="work/.tmp/asr_raw_large-v3.json")
    ap.add_argument("--tacgia", default="qc/tacgia/kq_audio.m4a")
    ap.add_argument("--out", default=None)
    ap.add_argument("--selftest", action="store_true")
    a = ap.parse_args()

    def P(x):
        return x if os.path.isabs(x) else os.path.join(a.job, x)
    luat = jl(P(a.luat))
    d = jl(P(a.transcript))
    words = d["words"] if isinstance(d, dict) else d
    y = pcm(P(a.audio))
    N = Nghe(y)
    print("tieng %s: %.2f s, nen %.1f dB, giong %.1f dB, nguong nghi %.1f dB (nen+20 = %.1f), %d tu" % (
        os.path.basename(a.audio), N.dur, N.floor, N.speech, N.thr, N.thr_cu, len(words)))
    if a.selftest:
        sys.exit(0 if selftest(N, words, luat, y) else 1)
    R, giua, res = cham(N, words, luat, im=False)

    # so voi tac gia + goc
    tg = raw = None
    if a.tacgia and os.path.exists(P(a.tacgia)):
        tgw = asr_words(P(a.tacgia), os.path.join(os.path.dirname(P(a.tacgia)), "kq_words.json"))
        tg = (Nghe(pcm(P(a.tacgia))), tgw, khop(words, tgw))
    if a.raw and os.path.exists(P(a.raw)) and os.path.exists(P(a.raw_asr)):
        rw = [{"w": w["w"], "t0": int(w["s"] * 1000), "t1": int(w["e"] * 1000)} for w in jl(P(a.raw_asr))["words"]]
        raw = (Nghe(pcm(P(a.raw))), rw, khop(words, rw))
    L = ["# Bang nghe nhip (may do) - %s" % a.audio, "",
         "| ma | truoc / sau | dai (ms) | nghi do | VAD | nghi that cua nguoi noi (goc) | ban tac gia (VAD) | ket qua |", "|---|---|---|---|---|---|---|---|"]
    for r in R:
        g = t = "-"
        i = r["i"]
        for src, ten in ((raw, "g"), (tg, "t")):
            if not src:
                continue
            n_, w_, mp = src
            if i in mp and i + 1 in mp:
                if mp[i + 1] == mp[i] + 1:
                    s, e = cua_so(w_, mp[i])
                    v = "%.0f" % (n_.nghi(s, e)[0] if ten == "g" else n_.nghi_vad(s, e))
                else:
                    v = "khac cau"
                if ten == "g":
                    g = v
                else:
                    t = v
        r["goc"], r["tg"] = g, t
        kq = "dat" if r["ok"] else ("THIEU NGAT" if r["nghi"] < r["ms"][0] else "NGHI DAI")
        if r["manh"] > 60:
            kq += " + con manh loi %.0f ms" % r["manh"]
        L.append("| %s | %s / %s | %d-%d | %.0f | %.0f | %s | %s | %s |" % (
            r["id"], words[i]["w"], words[i + 1]["w"], r["ms"][0], r["ms"][1], r["nghi"], r["vad"], g, t, kq))
    f0 = f0_track(y)
    L += ["", "## Tung cau: toc do va cao do cuoi cau", "", "| cau | noi (s) | am tiet | am tiet/s (tru nghi) | cao do cuoi cau so voi ca cau |", "|---|---|---|---|---|"]
    rates = []
    for s, e in cau(words):
        t0, t1 = words[s]["t0"] / 1000.0, words[e]["t1"] / 1000.0
        ns = sum(syl(w["w"]) for w in words[s:e + 1])
        pau = sum(x["nghi"] for x in giua if s <= x["i"] < e) + sum(x["nghi"] for x in R if s <= x["i"] < e)
        sp = max(0.15, (t1 - t0) - pau / 1000.0)
        rates.append(ns / sp)
        seg = f0[int(t0 * 100):int(t1 * 100)]
        v = seg[~np.isnan(seg)]
        cd = "khong do duoc"
        if len(v) >= 25:
            tail = v[-15:]
            st = 12 * np.log2(np.median(tail) / np.median(v))
            cd = "%+.1f ban am %s" % (st, "(ha: nghe nhu het cau)" if st <= -1.5 else "(LEN: nghe nhu chua het, can nghi dai hon)" if st >= 1.5 else "(ngang)")
        L.append("| %s | %.2f | %d | %.1f | %s |" % (" ".join(w["w"] for w in words[s:e + 1])[:70], t1 - t0, ns, ns / sp, cd))
    L += ["", "## Toan bai", "", "| ban | % thoi gian nghi | so nghi >= 400 ms / 60 s | doan noi lien dai nhat (s) |", "|---|---|---|---|"]
    L.append("| minh | %.1f | %.1f | %.1f |" % tong_quan(N, 0, N.dur))
    if tg:
        L.append("| tac gia (VAD, co nhac nen) | %.1f | %.1f | %.1f |" % tong_quan(tg[0], tg[1][0]["t0"] / 1000.0, tg[1][-1]["t1"] / 1000.0))
    if raw:
        L.append("| tieng goc ca clip | %.1f | %.1f | %.1f |" % tong_quan(raw[0], 0, raw[0].dur))
    L += ["", "Toc do trung vi %.1f am tiet/s. Ngap ngung giua ve >= 120 ms: %s" % (
        float(np.median(rates)), "; ".join("%s | %s %.0f" % (words[g["i"]]["w"], words[g["i"] + 1]["w"], g["nghi"]) for g in giua) or "khong co")]
    txt = "\n".join(L)
    if a.out:
        with open(P(a.out), "w", encoding="utf-8") as f:
            f.write(txt + "\n\n## Phep kiem\n" + "\n".join("- %s %s: %s | %s" % ("PASS" if o else "FAIL", c, w, m) for c, o, w, m in res) + "\n")
    print(txt)
    n = sum(1 for r in res if r[1])
    print("TỔNG %d/%d" % (n, len(res)))
    sys.exit(0 if n == len(res) else 1)


if __name__ == "__main__":
    main()
