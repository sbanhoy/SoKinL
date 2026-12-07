#!/usr/bin/env python3
"""xuat5.py — Buoc 7 cua task v5: xuat lai `presets.json`, `PRESETS.md`,
`presets.css`, `NGHI-TRON.md`, `HANDOFF-CHO-TEAM.md` tu `ghep/<id>.json`.

Khac ban v4b:
  - Moi bo co `ten_mau` lay tu TEN TAC GIA NOI (`ghep/<id>.json`), khong phai
    dat theo sac do. `ten_bo` ghep cac ten do theo thu tu xuat hien.
  - `loi_luc_do` cau tac gia noi luc bo hien; khong de rong.
  - `the_khong_noi` / `thieu_the` / `lech_hue` giu de soi (khong xoa).
  - `khung_nguon` la khung DU the nhat cua bo (do `the5.py` chon).
  - Ban v4b giu o `presets-v4b.json` / `presets-v4b.css` / `PRESETS-v4b.md`.
"""
import json
import os
import re
import shutil
import sys
import unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GHEP = os.path.join(ROOT, "ghep")

HO = {"do": "đỏ", "hong": "hồng", "cam": "cam", "vang": "vàng", "tim": "tím",
      "xam": "xám", "nau": "nâu", "xanh la": "xanh lá",
      "xanh duong": "xanh dương", "xanh": "xanh", "trang": "trắng",
      "kem": "kem", "den": "đen", "bac": "bạc", "mint": "xanh mint"}


VAI_VN = {"nen": "nền", "chu": "chữ", "nhan": "nhấn"}


def doc(p):
    return json.load(open(p, encoding="utf-8"))


def ghi(p, obj):
    with open(p, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=1)
        f.write("\n")


def slug(s, dai=26):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    s = s.replace("đ", "d")
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s[:dai].strip("-") or "bo"


def tuong_phan(a, b):
    def lum(h):
        c = [int(h[k:k + 2], 16) / 255 for k in (1, 3, 5)]
        c = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
        return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
    la, lb = sorted((lum(a), lum(b)), reverse=True)
    return round((la + 0.05) / (lb + 0.05), 1)


def bo_tu_ghep(vid, g):
    """Mot bo v5 -> mot ban ghi presets.json (giu ten khoa cua ban v4)."""
    mau = []
    for m in sorted(g["mau"], key=lambda z: (z["t_hien"], z["hang"], z["cot"])):
        mau.append({
            "vai_tro": m.get("vai_tro"),
            "hex": m["hex"],
            "ten_mau": m.get("ten_noi"),
            "t_hien": m["t_hien"],
            "loi_luc_do": g["loi_luc_do"],
            "do_tin_cay": round(float(m.get("do_tin_cay") or 0.45), 2),
            "nguon": m.get("nguon") or "pixel",
            "mau_pixel": m.get("mau_pixel"),
            "sua_tu": m.get("sua_tu"),
            "khung_nguon": [os.path.basename(m["khung_bang_chung"])],
            "khoi_phuc": False,
            "vi_tri": None,
        })
        if m.get("ghi_chu"):
            mau[-1]["ghi_chu"] = m["ghi_chu"]
        if m.get("nhan_in"):
            mau[-1]["nhan_in"] = m["nhan_in"]
    return {
        "video_id": vid,
        "tieu_de": g.get("tieu_de") or "",
        "ngay": g.get("ngay") or "",
        "ten_bo": g["ten_bo"],
        "ten_tu_dat": bool(g.get("ten_tu_dat")),
        "ten_tu_tac_gia": not g.get("ten_tu_dat"),
        "ghi_chu_ten": g.get("ghi_chu_ten"),
        "thu_tu": g["thu_tu"],
        "t_bat_dau": g["t_bat_dau"],
        "t_ket_thuc": g["t_ket_thuc"],
        "mau_noi": g.get("ten_mau") or [],
        "so_the": len(mau),
        "mau": mau,
        "ten_mau": g.get("ten_mau") or [],
        "tap_hex": sorted({m["hex"] for m in mau}),
        "khung_nguon": [os.path.basename(g["bang_chung"])],
        "bang_chung": g["bang_chung"],
        "loi_luc_do": g["loi_luc_do"],
        "the_khong_noi": g.get("the_khong_noi") or [],
        "thieu_the": [{"ten": x["ten"], "t_noi": x["t_noi"],
                        "khung": x.get("khung_thieu") or []}
                       for x in (g.get("thieu_the") or [])],
        "lech_hue": [{"ten": x["ten"], "hex": x["hex"], "t_noi": x["t_noi"],
                      "ly_do": x.get("lech_hue")} for x in (g.get("lech_hue") or [])],
        "tuong_phan_nen_chu": (tuong_phan(mau[0]["hex"], mau[1]["hex"])
                               if len(mau) > 1 else None),
        "truong_bo_sung": "v5: mau tac gia NOI tung mau dung luc the hien; "
                          "the tim bang luoi + anh trung vi (the5.py)",
    }


def viet_presets_md(ra):
    d = ["# Preset phối màu — @hoanganh_thrive (bản v5)", "",
         "Mỗi dòng là một BỘ màu đọc từ khung hình video. Vai trò theo thứ tự tác giả nói:",
         "**nền** (A) → **chữ** (B) → **nhấn** (C, “thêm chút…”); bộ 2 màu: nền + chữ.",
         "Cột “tác giả nói” là",
         "đúng những tên màu tác giả NÓI khi thẻ màu đó hiện lên — lời nói là",
         "danh sách đáp án, khung hình chỉ là nơi lấy mã hex.", "",
         "| # | Bộ | Video | Số thẻ | Mã hex + tên tác giả nói | Tác giả nói | Thời điểm (s) |",
         "|---|---|---|---|---|---|---|"]
    for i, b in enumerate(ra, 1):
        mau = "<br>".join("**%s** `%s` %s%s" % (
            VAI_VN.get(m.get("vai_tro"), "?"), m["hex"], m.get("ten_mau") or "?",
            " ⚠ màu thật của thẻ; tác giả in nhầm nhãn `%s`" % m.get("nhan_in")
            if (m.get("ghi_chu") or "").startswith("tac gia in nham") else "")
            for m in b["mau"])
        tp = b.get("tuong_phan_nen_chu")
        canh = (" ⚠ chữ/nền chỉ %.1f:1 — B hợp tít lớn hoặc mảng phụ, chữ thường dùng trắng" % tp
                if tp is not None and tp < 3 else "")
        d.append("| %d | %s | [%s](https://www.tiktok.com/@hoanganh_thrive/video/%s) "
                 "| %d | %s | %s | %.2f-%.2f |"
                 % (i, b["ten_bo"] + canh, b["video_id"], b["video_id"],
                    b["so_the"], mau, ", ".join(b["ten_mau"]),
                    b["t_bat_dau"], b["t_ket_thuc"]))
    so_noi = sum(len(b["mau_noi"]) for b in ra)
    so_lech = sum(len(b["lech_hue"]) for b in ra)
    so_thieu = sum(len(b["thieu_the"]) for b in ra)
    so_khong_noi = sum(len(b["the_khong_noi"]) for b in ra)
    d += ["", "Tổng: **%d bộ** trên **%d video**; **%d thẻ**; **%d tên màu tác giả nói**;"
          " lệch màu %d; thiếu thẻ %d; thẻ không nói %d."
          % (len(ra), len({b["video_id"] for b in ra}),
             sum(b["so_the"] for b in ra), so_noi, so_lech, so_thieu,
             so_khong_noi)]
    open(os.path.join(ROOT, "PRESETS.md"), "w", encoding="utf-8").write("\n".join(d) + "\n")


def viet_css(ra):
    d = ["/* presets.css — biến màu đọc từ video @hoanganh_thrive (v5).",
         "   Sinh từ presets.json; tên biến: --hoanganh-<bộ>-<n>.", ":root {"]
    da = set()
    for b in ra:
        s = slug(b["ten_bo"])
        goc, n = s, 2
        while s in da:
            s = "%s-%d" % (goc, n)
            n += 1
        da.add(s)
        for i, m in enumerate(b["mau"], 1):
            nham = (m.get("ghi_chu") or "").startswith("tac gia in nham")
            d.append("  --hoanganh-%s-%d: %s; /* %s%s */"
                     % (s, i, m["hex"], m.get("ten_mau") or "",
                        " — mau that; tac gia in nham nhan %s" % m.get("nhan_in") if nham else ""))
            if m.get("vai_tro"):
                d.append("  --hoanganh-%s-%s: var(--hoanganh-%s-%d);"
                         % (s, m["vai_tro"], s, i))
    d.append("}")
    open(os.path.join(ROOT, "presets.css"), "w", encoding="utf-8").write("\n".join(d) + "\n")


def viet_nghi_tron(ra):
    d = ["# Nghi tron — bộ màu lệch họ so với tên tác giả nói", "",
         "Bản v5: KHÔNG hạ cờ bằng tay. Mỗi dòng là một ca `khop_hue: false`:",
         "tác giả nói một tên màu nhưng thẻ hiện ra lệch họ. Giữ nguyên thẻ",
         "(khung hình là sự thật), chỉ ghi lại để soi.", "",
         "| Video | Bộ | Tên tác giả nói | Hex thẻ | Lý do |",
         "|---|---|---|---|---|"]
    n = 0
    for b in ra:
        for x in b["lech_hue"]:
            n += 1
            d.append("| %s | %s | %s | `%s` | %s |"
                     % (b["video_id"], b["ten_bo"], x["ten"], x["hex"],
                        x.get("ly_do") or ""))
    if not n:
        d.append("| — | — | — | — | không có ca lệch họ màu |")
    d += ["", "## Thẻ có mà tác giả KHÔNG nói", "",
          "| Video | Bộ | Hex | Thời điểm hiện (s) |", "|---|---|---|---|"]
    m = 0
    for b in ra:
        for hx in b["the_khong_noi"]:
            m += 1
            mm = next((x for x in b["mau"] if x["hex"] == hx), {})
            d.append("| %s | %s | `%s` | %.2f |"
                     % (b["video_id"], b["ten_bo"], hx, mm.get("t_hien") or 0))
    if not m:
        d.append("| — | — | — | — |")
    open(os.path.join(ROOT, "NGHI-TRON.md"), "w", encoding="utf-8").write("\n".join(d) + "\n")


def viet_handoff(ra):
    so_thieu = [(b, x) for b in ra for x in b["thieu_the"]]
    d = ["# HANDOFF — preset màu @hoanganh_thrive (v5)", "",
         "## Đã xong", "",
         "- `ghep/<id>.json`: danh sách màu tác giả NÓI (từ `loi2`, mốc từng từ).",
         "- `the-luoi.json`: thẻ màu tìm bằng lưới + ảnh trung vi theo thời gian.",
         "- `presets.json` / `PRESETS.md` / `presets.css`: %d bộ / %d thẻ / %d video."
         % (len(ra), sum(b["so_the"] for b in ra),
            len({b["video_id"] for b in ra})),
         "- `NGHI-TRON.md`: %d ca lệch họ màu, %d thẻ không được nói."
         % (sum(len(b["lech_hue"]) for b in ra),
            sum(len(b["the_khong_noi"]) for b in ra)), "",
         "## Còn lại cho team", "",
         "1. %d ca THIẾU THẺ (`qc-mat/thieu-the/`, 3 khung quanh `t_noi` mỗi ca):"
         % len(so_thieu)]
    for b, x in so_thieu[:12]:
        d.append("   - `%s` bộ %d nói **%s** ở %.2f s (khung: %s)"
                 % (b["video_id"], b["thu_tu"], x["ten"], x["t_noi"],
                    ", ".join(os.path.basename(k) for k in x["khung"][:1]) or "—"))
    if len(so_thieu) > 12:
        d.append("   - … và %d ca nữa." % (len(so_thieu) - 12))
    d += ["2. %d ca lệch họ màu cần người soi (`NGHI-TRON.md`)."
          % sum(len(b["lech_hue"]) for b in ra),
          "3. 52 video còn lại chưa có thẻ màu (ngoài phạm vi task v5)."]
    open(os.path.join(ROOT, "HANDOFF-CHO-TEAM.md"), "w",
         encoding="utf-8").write("\n".join(d) + "\n")


def main():
    p = os.path.join(ROOT, "presets.json")
    # giu ban v4b (khong xoa)
    if os.path.exists(p) and not os.path.exists(os.path.join(ROOT, "presets-v4b.json")):
        shutil.copy(p, os.path.join(ROOT, "presets-v4b.json"))
        for a, b in (("PRESETS.md", "PRESETS-v4b.md"),
                     ("presets.css", "presets-v4b.css"),
                     ("NGHI-TRON.md", "NGHI-TRON-v4b.md"),
                     ("HANDOFF-CHO-TEAM.md", "HANDOFF-CHO-TEAM-v4b.md")):
            pa, pb = os.path.join(ROOT, a), os.path.join(ROOT, b)
            if os.path.exists(pa) and not os.path.exists(pb):
                shutil.copy(pa, pb)
    ra = []
    for f in sorted(os.listdir(GHEP)):
        if not f.endswith(".json") or f == "tong-hop.json":
            continue
        g = doc(os.path.join(GHEP, f))
        for b in g.get("bo") or []:
            b = dict(b)
            goc = b.get("goc_bo") or [b["thu_tu"]]
            # thieu_the gan vao bo co cua so thoi gian chua t_noi (neu co)
            b["thieu_the"] = [
                x for x in (g.get("thieu_the") or [])
                if x.get("bo") in goc or
                (x.get("bo") is None and
                 b["t_bat_dau"] - 0.5 <= x["t_noi"] <= b["t_ket_thuc"] + 3.0)]
            b["lech_hue"] = [x for x in (g.get("lech_hue") or [])
                             if x.get("bo") in goc]
            b["the_khong_noi"] = [x["hex"] for x in (g.get("the_khong_noi") or [])
                                  if x.get("bo") in (b.get("goc_bo") or [b["thu_tu"]])]
            ra.append(bo_tu_ghep(g["video_id"], b))
    ra.sort(key=lambda x: (x["video_id"], x["thu_tu"]))
    ghi(p, ra)
    viet_presets_md(ra)
    viet_css(ra)
    viet_nghi_tron(ra)
    viet_handoff(ra)
    print("OK %d bo / %d the / %d video; %d mau duoc noi; thieu the %d;"
          " lech hue %d; the khong noi %d"
          % (len(ra), sum(b["so_the"] for b in ra),
             len({b["video_id"] for b in ra}),
             sum(len(b["mau_noi"]) for b in ra),
             sum(len(b["thieu_the"]) for b in ra),
             sum(len(b["lech_hue"]) for b in ra),
             sum(len(b["the_khong_noi"]) for b in ra)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
