"""Căn lại mốc TỪNG CHỮ của loi_tho.json bằng forced alignment (torchaudio MMS_FA, CTC đa ngữ).

Vì sao (15/12, Kin 14/12 v10): mốc chữ whisper giãn (chữ «rất» dài 5 s, ranh chữ lệch 1 chữ) → cat_got tách mảnh sai chỗ,
p1d dừng «piece P09 khong co dao speech». Whisper giữ vai NGHE CHỮ; mốc lấy từ căn CTC trên đúng chữ đó.

Dùng (venv riêng có torch): ~/ext/align-venv/bin/python can_moc.py --loi <J>/work/loi/loi_tho.json --wav <J>/work/loi/sach48.wav
Ghi đè loi_tho.json (bản whisper lưu loi_tho.whisper.json): mỗi chữ thêm t0_w/t1_w (mốc whisper), moc = "ctc"|"whisper",
diem = điểm căn trung bình (0..1). Chữ không đọc được bằng chữ cái (dấu câu) giữ mốc whisper.
Tiếng Việt → chữ Latin không dấu (đ→d), số → cách đọc tiếng Việt; MMS_FA chỉ cần chuỗi ký tự a-z.
"""
import argparse
import json
import re
import shutil
import unicodedata
from pathlib import Path

import numpy as np

NOI = 0.3  # nới mốc theo năng lượng tối đa mỗi bên (giây)
SO = ["khong", "mot", "hai", "ba", "bon", "nam", "sau", "bay", "tam", "chin"]


def doc_so(n):
    """Đọc số nguyên 0..9999 thành chữ không dấu (đủ cho lời nói: «12h», «10 phút»)."""
    if n < 10:
        return [SO[n]]
    if n < 100:
        c, d = divmod(n, 10)
        dau = ["muoi"] if c == 1 else [SO[c], "muoi"]
        if d == 0:
            return dau
        return dau + [{5: "lam"}.get(d, SO[d])]
    if n < 1000:
        t, r = divmod(n, 100)
        return [SO[t], "tram"] + ([] if r == 0 else (["linh", SO[r]] if r < 10 else doc_so(r)))
    ng, r = divmod(n, 1000)
    return doc_so(ng) + ["nghin"] + ([] if r == 0 else (["khong", "tram"] + doc_so(r) if r < 100 else doc_so(r)))


def latin(w):
    """«Đúng» → ['dung']; «12h» → ['muoi', 'hai', 'h']; «3,» → ['ba']; dấu câu → []."""
    out = []
    for m in re.finditer(r"\d+|[^\W\d_]+", w.lower()):
        s = m.group()
        if s.isdigit():
            out += doc_so(int(s)) if int(s) < 10000 else list(s)
        else:
            s = unicodedata.normalize("NFD", s.replace("đ", "d"))
            s = "".join(c for c in s if c.isascii() and c.isalpha())
            if s:
                out.append(s)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--loi", required=True)
    ap.add_argument("--wav", required=True)
    ap.add_argument("--dem", type=float, default=0.3, help="đệm hai đầu khúc (giây)")
    a = ap.parse_args()

    import torch
    import torchaudio
    from torchaudio.pipelines import MMS_FA as B

    loi = Path(a.loi)
    d = json.load(open(loi, encoding="utf-8"))
    words = d["words"]
    if any("t0_w" in w for w in words):
        raise SystemExit("loi_tho.json đã căn rồi (có t0_w); chạy lại từ loi_tho.whisper.json")
    import soundfile as sf
    y, sr = sf.read(a.wav, dtype="float32", always_2d=True)
    wav = torch.from_numpy(y.mean(1)).unsqueeze(0)
    wav = torchaudio.functional.resample(wav, sr, B.sample_rate)
    model, tok, aligner = B.get_model(), B.get_tokenizer(), B.get_aligner()
    dur = wav.shape[1] / B.sample_rate

    # Chữ thuộc khúc nào: tâm mốc whisper trong [k0-0.15, k1+0.15] (đúng luật lọc của chep_loi.py).
    khuc = d.get("khuc") or [[0.0, dur]]
    nhom = [[] for _ in khuc]
    for w in words:
        c = (w["t0"] + w["t1"]) / 2
        k = min(range(len(khuc)), key=lambda j: 0 if khuc[j][0] - 0.15 <= c <= khuc[j][1] + 0.15
                else min(abs(c - khuc[j][0]), abs(c - khuc[j][1])))
        nhom[k].append(w)

    new = {w["i"]: dict(w, t0_w=w["t0"], t1_w=w["t1"], moc="whisper", diem=None) for w in words}
    for (k0, k1), ws in zip(khuc, nhom):
        o0, o1 = max(0.0, k0 - a.dem), min(dur, k1 + a.dem)
        doc = [(w, latin(w["w"])) for w in ws]
        doc = [(w, p) for w, p in doc if p]
        if not doc:
            continue
        seg = wav[:, int(o0 * B.sample_rate):int(o1 * B.sample_rate)]
        with torch.inference_mode():
            em, _ = model(seg)
        # Mỗi chữ whisper có thể thành nhiều «từ» Latin (số); căn theo từ Latin rồi gộp lại.
        flat = [x for _, p in doc for x in p]
        spans = aligner(em[0], tok(flat))
        ratio = seg.shape[1] / em.shape[1] / B.sample_rate
        j = 0
        for w, p in doc:
            sp = [s for ss in spans[j:j + len(p)] for s in ss]
            j += len(p)
            t0, t1 = o0 + sp[0].start * ratio, o0 + sp[-1].end * ratio
            sc = sum(s.score * (s.end - s.start) for s in sp) / max(1, sum(s.end - s.start for s in sp))
            new[w["i"]].update(t0=round(t0, 3), t1=round(t1, 3), moc="ctc", diem=round(float(sc), 3))

    out = [new[w["i"]] for w in words]
    for x, y in zip(out, out[1:]):  # giữ thứ tự: mốc không chồng chữ sau
        if x["t1"] > y["t0"]:
            x["t1"] = y["t0"]
    # Span CTC là «đỉnh» ký tự: đầu chữ đúng, cuối chữ hụt (đo 15/12: «ba», «qua» < 0,2 s) -> p1d thấy đảo tiếng giao < 50 %
    # với mảnh và bỏ đảo. Nới mốc theo NĂNG LƯỢNG (khung 10 ms, ngưỡng như nghe-nhip: min(nền p5 + 20, giọng p50 − 12) dB):
    # cuối chữ đi tới khi hết tiếng, đầu chữ lùi khi còn tiếng; mỗi bên <= NOI s và không chồng chữ kề.
    y = wav[0].numpy()
    hop = B.sample_rate // 100
    n = len(y) // hop
    db = 10 * np.log10(np.maximum((y[:n * hop].reshape(n, hop) ** 2).mean(1), 1e-12))
    thr = min(np.percentile(db, 5) + 20, np.percentile(db, 50) - 12)
    on = db > thr
    for k, x in enumerate(out):
        if x["moc"] != "ctc":
            continue
        lo = out[k - 1]["t1"] if k else 0.0
        hi = out[k + 1]["t0"] if k + 1 < len(out) else dur
        f = int(x["t1"] * 100)
        while f < n and on[f] and (f + 1) / 100 <= min(hi, x["t1"] + NOI):
            f += 1
        x["t1"] = round(max(x["t1"], f / 100), 3)
        f = int(x["t0"] * 100) - 1
        while f >= 0 and on[f] and f / 100 >= max(lo, x["t0"] - NOI):
            f -= 1
        x["t0"] = round(min(x["t0"], (f + 1) / 100), 3)
    shutil.copy(loi, loi.with_name("loi_tho.whisper.json"))
    d["words"] = out
    d["can_moc"] = {"cach": "torchaudio MMS_FA", "wav": a.wav}
    json.dump(d, open(loi, "w", encoding="utf-8"), ensure_ascii=False, indent=1)

    ctc = [w for w in out if w["moc"] == "ctc"]
    lech = sorted(abs(w["t0"] - w["t0_w"]) for w in ctc)
    dai_w = sum(1 for w in out if w["t1_w"] - w["t0_w"] > 1.2)
    dai_c = sum(1 for w in ctc if w["t1"] - w["t0"] > 1.2)
    print("%d/%d chữ căn CTC; lệch đầu chữ so whisper: trung vị %.0f ms, p90 %.0f ms" % (
        len(ctc), len(out), 1000 * lech[len(lech) // 2], 1000 * lech[int(len(lech) * 0.9)]))
    print("chữ dài > 1,2 s: whisper %d → CTC %d; điểm căn < 0,3: %d chữ" % (
        dai_w, dai_c, sum(1 for w in ctc if w["diem"] < 0.3)))


if __name__ == "__main__":
    main()
