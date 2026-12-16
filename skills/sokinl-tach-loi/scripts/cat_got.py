"""Cắt gọt lời: CHỈ BỎ CHỮ. Kiểm cứng rồi sinh bản lời chuẩn + danh sách đoạn giữ cho bước cắt.

Dùng: python3 cat_got.py --loi <loi_tho.json> --chon <chon.json> --out <thư mục> [--luot nc]
chon.json (người đọc hiểu nội dung viết):
  {"y": "<1-2 câu: bài nói gì, ý chính theo thứ tự>",
   "giu": [[i_dau, i_cuoi], ...],          # khoảng số thứ tự chữ GIỮ (gồm hai đầu), tăng dần, không chồng
   "dau": {"<i>": "." | "," | "?" | "!"},   # dấu câu SAU chữ i (chỉ dấu, không phải chữ)
   "nghe_nham": {"<i>": {"w": "Gem", "ly_do": "anh nói Gem, whisper ghi game"}},  # 1 chữ -> 1 chữ, cùng vị trí
   "chuyen_y": [<i cuối khoảng>, ...],      # sau khoảng này là chuyển ý (nghỉ 0,70 s, khớp chỗ Y trong luật nhịp)
   "loi_that": {"<i>": {"w": "ý nghĩa", "nguon": "anh Long xác nhận 15/12"}}}     # người nói xác nhận: được nhiều chữ, cùng vị trí
Luật kiểm (sai là dừng, exit 1):
  - chữ giữ là dãy con của lời thô, đúng thứ tự, mốc giữ nguyên (không thêm, không đảo, không dời);
  - nghe_nham: thay 1 chữ bằng đúng 1 chữ (không dấu cách), chỉ ở chữ được giữ, bắt buộc có ly_do;
  - dau: chỉ , . ? ! và chỉ đặt sau chữ được giữ; khoảng cuối kết bằng . ? !; chữ đầu câu tự viết hoa.
Ra: loi_chuan.json, loi_chuan.txt (bản đọc), bo.txt (chữ đã bỏ, để anh dò), keep_<luot>.json (dạng minimal-talking-head P1).
"""
import argparse
import json
import re
import sys
from pathlib import Path

DAU = {".": "sent", ",": "comma", "?": "sent", "!": "sent"}   # tu vung p1d_auto GAP_END: comma 0,30 / sent 0,52 / sec 0,70
KHE_LANG = 0.12
MIN_MANH = 0.2  # mảnh ngắn hơn = vụn, p1d không thấy đảo tiếng (v10 P09; mốc CTC thì 1 âm tiết ~0,2-0,4 s vẫn có đảo)
DIEM_TIN = 0.3  # điểm căn CTC tối thiểu để tin mốc ranh chữ
TACH_KHE = 0.40  # khe nguồn >= 400 ms giữa hai chữ giữ liền nhau (dưới trần ngập ngừng N6 430 ms) -> tách mảnh để p1d/p1i đặt lại


def bare(w):
    return re.sub(r"[^\w]", "", w.lower())


def _chu_dau_duyet(W, ws, i):
    """Chữ whisper W[i] mang dấu câu của lời DUYỆT (16/12, v11 C07): «tốn tiền.» whisper vs «tốn tiền,» duyệt
    -> p1f/nghe-nhip đọc dấu từ «text», bắt nhầm cuối câu. Chỉ thay dấu khi cùng chữ; chữ khác thì giữ nguyên."""
    w = W[i]["w"]
    d = next((x["w"] for x in ws if x["i_goc"] == i), None)
    if d is None or bare(d) != bare(w):
        return w
    goc = re.sub(r"[^\w]+$", "", w)
    return goc + d[len(re.sub(r"[^\w]+$", "", d)):]


def fail(msg):
    print("LOI: " + msg)
    sys.exit(1)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--loi", required=True)
    ap.add_argument("--chon", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--luot", default="nc")
    ap.add_argument("--wav", help="tiếng để dò lặng (mặc định: nguon trong loi_tho.json)")
    a = ap.parse_args()
    W = json.load(open(a.loi, encoding="utf-8"))["words"]
    C = json.load(open(a.chon, encoding="utf-8"))
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    if not C.get("y", "").strip():
        fail("chon.json thiếu 'y' (bài nói gì): phải đọc hiểu cả bài trước khi cắt")

    giu, prev = [], -1
    for r in C["giu"]:
        s, e = int(r[0]), int(r[1])
        if not (0 <= s <= e < len(W)):
            fail("khoảng %s ngoài lời thô (0..%d)" % (r, len(W) - 1))
        if s <= prev:
            fail("khoảng %s chồng hoặc đảo thứ tự (khoảng trước kết thúc ở %d)" % (r, prev))
        giu.append((s, e))
        prev = e
    kept = {i for s, e in giu for i in range(s, e + 1)}

    dau = {int(k): v for k, v in C.get("dau", {}).items()}
    for i, v in dau.items():
        if v not in DAU:
            fail("dau[%d] = %r: chỉ được , . ? !" % (i, v))
        if i not in kept:
            fail("dau[%d] đặt sau chữ đã bỏ" % i)
    s_, e_ = giu[-1]
    if e_ not in dau and not re.search(r"[.?!]$", W[e_]["w"]):
        fail("khoảng cuối [%d, %d] («%s») chưa có dấu kết: thêm dau[%d]" % (s_, e_, W[e_]["w"], e_))

    # moc_tay (16/12, Kin P24): mốc căn CTC sai có bằng chứng nghe lại («yêu» CTC 106,06 s, nghe khúc 105,6–107,2 s:
    # «yêu cầu bạn làm bằng», đảo tiếng từ 105,68 s) -> mảnh xén đầu chữ. Chỉ sửa t0/t1 chữ giữ, phải ghi 'nguon' đo được.
    for k, v in C.get("moc_tay", {}).items():
        i = int(k)
        if i not in kept or not isinstance(v, dict) or not v.get("nguon", "").strip():
            fail("moc_tay[%d]: chỉ cho chữ giữ, phải có 'nguon' (cách đo lại)" % i)
        t0, t1 = float(v.get("t0", W[i]["t0"])), float(v.get("t1", W[i]["t1"]))
        lo = W[i - 1]["t1"] if i > 0 else 0.0
        hi = W[i + 1]["t0"] if i + 1 < len(W) else 1e9
        if not (lo <= t0 < t1 <= hi):
            fail("moc_tay[%d] = %.3f-%.3f chồng chữ kề (%.3f / %.3f)" % (i, t0, t1, lo, hi))
        W[i] = dict(W[i], t0=round(t0, 3), t1=round(t1, 3), moc="tay")
    lt = {int(k): v for k, v in C.get("loi_that", {}).items()}
    for i, v in lt.items():
        if not isinstance(v, dict) or "anh" not in v.get("nguon", "").lower() or not v.get("w", "").strip():
            fail("loi_that[%d] phải có 'w' và 'nguon' ghi anh Long xác nhận (người nói là nguồn duy nhất được thêm chữ)" % i)
        if i in C.get("nghe_nham", {}) or str(i) in C.get("nghe_nham", {}):
            fail("chữ %d vừa nghe_nham vừa loi_that" % i)
    nn = {int(k): v for k, v in C.get("nghe_nham", {}).items()}
    for i, v in nn.items():
        if i not in kept:
            fail("nghe_nham[%d] ở chữ đã bỏ" % i)
        if not isinstance(v, dict) or not v.get("ly_do"):
            fail("nghe_nham[%d] thiếu ly_do" % i)
        if len(v["w"].split()) != 1 or not bare(v["w"]):
            fail("nghe_nham[%d] = %r: phải đúng 1 chữ (không thêm chữ)" % (i, v["w"]))
    for i, v in lt.items():
        if i not in kept:
            fail("loi_that[%d] ở chữ đã bỏ" % i)
    nn_all = dict(nn)
    nn_all.update({i: {"w": v["w"].strip(), "ly_do": v["nguon"]} for i, v in lt.items()})

    words = []
    for i in sorted(kept):
        w = W[i]
        t = nn_all[i]["w"] if i in nn_all else re.sub(r"[.,?!]+$", "", w["w"])
        if i in dau:
            t += dau[i]
        elif re.search(r"[.,?!]$", w["w"]) and i not in nn_all:
            t = w["w"]
        words.append({"i_goc": i, "w": t, "w_nghe": w["w"], "t0": w["t0"], "t1": w["t1"]})
    # viết hoa chữ đầu câu; giữa câu thì hạ chữ whisper tự viết hoa («tốn tiền, Dùng») nếu lời thô có chữ đó viết thường ở chỗ
    # khác (tên riêng như Pro, Gem, DSH không bao giờ viết thường nên giữ). Chỉ đổi hoa/thường, không đổi chữ.
    thuong = {bare(w["w"]) for w in W if w["w"][:1].islower()}
    for k, x in enumerate(words):
        if k == 0 or re.search(r"[.?!]$", words[k - 1]["w"]):
            x["w"] = x["w"][:1].upper() + x["w"][1:]
        elif x["w"][:1].isupper() and x["i_goc"] not in nn_all and bare(x["w"]) in thuong:
            x["w"] = x["w"][:1].lower() + x["w"][1:]
    # kiểm lại: dãy con, đúng thứ tự, mốc giữ nguyên
    for x in words:
        g = W[x["i_goc"]]
        if (x["t0"], x["t1"]) != (g["t0"], g["t1"]):
            fail("mốc chữ %d bị đổi" % x["i_goc"])
        if x["i_goc"] not in nn_all and bare(x["w"]) != bare(g["w"]):
            fail("chữ %d bị sửa ngoài nghe_nham: %r -> %r" % (x["i_goc"], g["w"], x["w"]))

    chuyen = {int(i) for i in C.get("chuyen_y", [])}   # chu cuoi khoang giu ma sau no la CHUYEN Y (khoang nghi 0,70 s)
    for i in chuyen:
        if i not in {e for _, e in giu}:
            fail("chuyen_y %d khong phai chu cuoi cua mot khoang giu" % i)
    # Tach khoang giu thanh MANH tai: cuoi cau (. ? !) va cho nguon ngung that (khe whisper >= TACH_KHE). Khoang nghi giua manh
    # do p1d/p1i dat theo luat nhip; khoang nghi TRONG manh giu nguyen nguon -> manh dai om ca ngap ngung 0,5-0,9 s va cham cau
    # noi liền 55 ms (v9 15/12: N1/N4/N6 do). Phay noi lien KHONG tach (tach la chen lang vao giua tieng).
    # mốc whisper bị giãn (khe giữa chữ ~0) -> dò lặng bằng NĂNG LƯỢNG trên tiếng (nguon của loi_tho), ngưỡng như nghe-nhip:
    # min(nền p5 + 20, giọng p50 - 12) dB, cửa sổ 20 ms bước 5 ms; mỗi đoạn lặng >= TACH_KHE nằm giữa hai chữ giữ liền nhau
    # -> tách tại ranh chữ có t0 gần cuối đoạn lặng nhất.
    lang = []
    src = Path(a.wav or json.load(open(a.loi, encoding="utf-8")).get("nguon", ""))
    if src.exists():
        import numpy as np
        import soundfile as sf
        y, sr = sf.read(str(src))
        y = y if y.ndim == 1 else y.mean(axis=1)
        hop, win = sr // 200, sr // 50
        cs = np.concatenate([[0.0], np.cumsum(y.astype(np.float64) ** 2)])
        n = 1 + max(0, len(y) - win) // hop
        idx = np.arange(n) * hop
        env = 10 * np.log10(np.maximum((cs[idx + win] - cs[idx]) / win, 1e-12))
        thr = min(np.percentile(env, 5) + 20, np.percentile(env, 50) - 12)
        m = env < thr
        # đảo tiếng theo đúng luật p1d_auto: env > nền p12 + 6,5 dB, gộp khe < 120 ms
        on = env > np.percentile(env, 12) + 6.5
        dao, k = [], 0
        while k < n:
            if on[k]:
                j = k
                while j + 1 < n and on[j + 1]:
                    j += 1
                t0, t1 = k * hop / sr + 0.01, (j + 1) * hop / sr + 0.01
                if dao and t0 - dao[-1][1] < 0.12:
                    dao[-1][1] = t1
                else:
                    dao.append([t0, t1])
                k = j + 1
            else:
                k += 1
        k = 0
        while k < n:
            if m[k]:
                j = k
                while j + 1 < n and m[j + 1]:
                    j += 1
                if (j - k + 1) * hop / sr >= TACH_KHE:
                    lang.append((k * hop / sr + 0.01, (j + 1) * hop / sr + 0.01))
                k = j + 1
            else:
                k += 1
    else:
        print("CANH BAO: không thấy tiếng %s -> chỉ tách ở cuối câu, cat_giua chỉ theo khe chữ" % src)
        dao = []

    def hut(A, B, mep):
        """Đảo tiếng vắt qua mép mà mảnh phủ < 50 % đảo -> p1d bỏ đảo đó (luật OVL_FRAC), trừ khi mép khai cat_giua."""
        t = A if mep == "dau" else B
        for q0, q1 in dao:
            if q0 < t - 0.015 and q1 > t + 0.015:
                return (min(q1, B) - max(q0, A)) / (q1 - q0) < 0.5
        return False
    # Có mốc căn CTC (can_moc.py): tách ở KHE giữa hai chữ giữ liền nhau >= TACH_KHE, khi cả hai chữ có mốc tin cậy
    # (điểm >= DIEM_TIN) hoặc khe >= 1 s. Khe CTC = lặng HOẶC tiếng ngập ngừng whisper không chép («ờ»): cả hai phải để
    # p1d/p1i đặt lại; dò năng lượng bỏ sót loại sau (15/12: khe 3,4 s trong mảnh «Banana 3, | tạo»).
    # Chưa căn: mốc whisper giãn (khe ~0) -> chỉ dùng đoạn lặng năng lượng ở trên, mảnh dễ lệch 1 chữ (v10: «phút yêu | cầu»).
    cat_lang = set()
    # noi_lien (16/12, Kin P24 «yêu cầu làm [bằng làm] bằng flow»: anh nói lắp, gọt bỏ giữa câu): tách mảnh SAU chữ i,
    # khe tới mảnh sau là «lien» (p1d GAP_END 0,08 s, không chèn ngắt phẩy vào giữa câu).
    noi_lien = {int(i) for i in C.get("noi_lien", [])}
    for i in noi_lien:
        if i not in kept or i + 1 not in kept:
            fail("noi_lien[%d]: chữ i và i+1 phải cùng được giữ" % i)
    cat_lang |= noi_lien
    if any(w.get("moc") == "ctc" for w in W):
        tin = lambda q: W[q].get("moc") == "tay" or (W[q].get("moc") == "ctc" and (W[q].get("diem") or 0) >= DIEM_TIN)
        for s, e in giu:
            for q in range(s, e):
                g = W[q + 1]["t0"] - W[q]["t1"]
                if g >= TACH_KHE and ((tin(q) and tin(q + 1)) or g >= 1.0):
                    cat_lang.add(q)
    else:
        print("CANH BAO: loi_tho.json chưa căn mốc (can_moc.py) -> tách theo lặng năng lượng, mốc whisper có thể lệch 1 chữ")
        for s, e in giu:
            for l0, l1 in lang:
                if W[s]["t0"] + 0.1 < l0 and l1 < W[e]["t1"] - 0.1:
                    cat_lang.add(min(range(s, e), key=lambda q: abs(W[q + 1]["t0"] - l1)))
    sub = []
    for s, e in giu:
        st = s
        for i in range(s, e + 1):
            w = next(x for x in words if x["i_goc"] == i)
            if i == e or re.search(r"[.?!]$", w["w"]) or i in cat_lang:
                sub.append([st, i, i == e])
                st = i + 1
    # Không để mảnh < MIN_MANH s (mảnh vụn không có đảo tiếng riêng): gộp vào mảnh kề CÙNG khoảng giữ có khe nhỏ hơn
    # (khe lớn là chỗ ngập ngừng, gộp qua đó là ôm lại ngập ngừng vào mảnh).
    k = 0
    while k < len(sub):
        s, e, het = sub[k]
        if W[e]["t1"] - W[s]["t0"] < MIN_MANH:
            ke = []
            if k > 0 and not sub[k - 1][2]:
                ke.append((W[s]["t0"] - W[sub[k - 1][1]]["t1"], k - 1))
            if not het:
                ke.append((W[sub[k + 1][0]]["t0"] - W[e]["t1"], k + 1))
            if ke:
                j = min(ke)[1]
                if j < k:
                    sub[j][1], sub[j][2] = e, het
                else:
                    sub[j][0] = s
                del sub[k]
                k = max(0, k - 1)
                continue
            print("CANH BAO: mảnh %.2f-%.2f (%.2f s) ngắn mà đứng riêng một khoảng giữ" % (W[s]["t0"], W[e]["t1"], W[e]["t1"] - W[s]["t0"]))
        k += 1
    pieces = []
    for k, (s, e, het_khoang) in enumerate(sub):
        ws = [x for x in words if s <= x["i_goc"] <= e]
        # mép giữa tiếng: khe < 120 ms tới chữ kề, HOẶC đảo tiếng (luật p1d) vắt qua mép mà mảnh phủ < 50 %: chữ kéo dài /
        # ngập ngừng dính liền («qua» 52,95-53,40 trong đảo 52,98-54,28: phủ 32 %, p1d bỏ đảo -> «không có đảo speech»).
        A, B = W[s]["t0"], W[e]["t1"]
        dau_cut = (s > 0 and A - W[s - 1]["t1"] < KHE_LANG) or hut(A, B, "dau")
        cuoi_cut = (e + 1 < len(W) and W[e + 1]["t0"] - B < KHE_LANG) or hut(A, B, "cuoi")
        # noi_lien = cắt GIỮA tiếng theo định nghĩa (v16: mảnh «Nó … đang có» phủ 52 % đảo 109,65–112,61 -> p1d giữ cả đảo,
        # chồng mảnh «Banana» -> p1e «khung nguon khong tien dan»): luôn khai cat_giua hai bên.
        cuoi_cut = cuoi_cut or e in noi_lien
        dau_cut = dau_cut or (s - 1) in noi_lien
        cg = "ca_hai" if dau_cut and cuoi_cut else "dau" if dau_cut else "cuoi" if cuoi_cut else None
        vi = " ".join(x["w"] for x in ws)
        p = {"id": "P%02d" % (k + 1), "src": [W[s]["t0"], W[e]["t1"]], "i": [s, e],
             "text": " ".join(_chu_dau_duyet(W, ws, i) for i in range(s, e + 1)), "vi": vi,
             "end": "lien" if e in noi_lien else "sec" if (het_khoang and e in chuyen) else DAU[vi[-1]] if vi[-1] in DAU else "comma"}
        if cg:
            p["cat_giua"] = cg
        pieces.append(p)

    bo, run = [], []
    for i in range(len(W)):
        if i not in kept:
            run.append(i)
        if run and (i in kept or i == len(W) - 1):
            bo.append(run)
            run = []
    dur = sum(W[e]["t1"] - W[s]["t0"] for s, e in giu)
    json.dump({"y": C["y"], "nguon_loi": a.loi, "words": words, "nghe_nham": {str(k): v for k, v in nn.items()}, "loi_that": {str(k): v for k, v in lt.items()}},
              open(out / "loi_chuan.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    (out / "loi_chuan.txt").write_text(
        "Ý: %s\n\n" % C["y"] + "\n".join("%s %7.2f-%7.2f  %s" % (p["id"], p["src"][0], p["src"][1], p["vi"]) for p in pieces)
        + "\n\nĐỌC LIỀN:\n" + " ".join(p["vi"] for p in pieces) + "\n", encoding="utf-8")
    (out / "bo.txt").write_text("\n".join("%7.2f  %s" % (W[r[0]]["t0"], " ".join(W[i]["w"] for i in r)) for r in bo) + "\n",
                                encoding="utf-8")
    json.dump({"_note": "sokinl-tach-loi: chữ = lời nghe thật (chỉ bỏ chữ, thêm dấu, sửa nghe nhầm 1:1). Ý: " + C["y"],
               "pieces": pieces}, open(out / ("keep_%s.json" % a.luot), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("giữ %d/%d chữ, %d đoạn, ~%.1f s lời (chưa tính khoảng nghỉ); bỏ %d cụm; sửa nghe nhầm %d; lời thật anh xác nhận %d" % (
        len(words), len(W), len(pieces), dur, len(bo), len(nn), len(lt)))


if __name__ == "__main__":
    main()
