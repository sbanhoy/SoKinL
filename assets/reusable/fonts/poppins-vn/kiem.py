"""Bộ kiểm Poppins VN: python kiem.py <thư mục ttf> <thư mục Poppins gốc>. Thoát 1 nếu có lỗi.

Đo trên hình thật và trên chữ đã dàn bằng HarfBuzz (có kern), không tin số của bộ sinh. Các nhóm phép thử:
 chữ      đủ 135 ký tự, đúng tên từng dấu theo NFD, mảnh rời đúng số, khe giữa mảnh, cao thấp, dấu ngay trục
 lòng     diện tích có trừ lòng = thân + dấu (bắt chữ bị bít ruột)
 bề ngang bằng chữ thân; ơ ư chỉ được hơn chút ít
 dàn      dấu không đụng chữ sau, cả khi siết -0,05em; «ưn» không hở hơn «un» quá 1,45 lần
 gốc      mọi ký tự sẵn có của Poppins giữ nguyên hình và bề ngang
kiem_am.py làm hỏng font theo 6 kiểu rồi bắt bộ kiểm này phải báo lỗi.
"""
import itertools
import sys
import unicodedata
from pathlib import Path

import uharfbuzz as hb
from fontTools.pens.areaPen import AreaPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont
from shapely.affinity import translate
from shapely.geometry import box

from hinh import KY_TU_VIET, da_giac, do_nghieng

KHE_NHO, KHE_CHU_SAU, KHE_SIET = 13, 8, 10
DINH, DAY = 1165, -330  # dấu chữ hoa cao nhất (Ắ Ằ)
CO_SAN = set("àãáăâèéêìíòóôõùúýỳÀÃÁĂÂÈÉÊÌÍÒÓÔÕÙÚÝỲĩĨũŨẽẼỹỸđĐ")  # hình của Poppins gốc
TEN_DAU = {"́": "acute", "̀": "grave", "̉": "dauhoi", "̃": "tilde", "̣": "daunang", "̂": "circumflex", "̆": "breve"}
LECH = {"acute": 45, "grave": 45, "dauhoi": 32, "tilde": 34, "daunang": 5, "circumflex": 22, "breve": 5}  # dấu so với trục chữ
CAP_SIET = ["ơi", "ời", "ới", "ưi", "ửi", "ứt", "ưỡ", "ướ", "ối", "ồi", "ổi", "ấi", "ầu", "ẩy", "ỨT", "ƯỢ"]


class Phong:
    """Một tệp font kèm mọi phép đo cần dùng."""

    def __init__(self, tep):
        self.f = TTFont(tep)
        self.cmap, self.bo, self.tan = self.f.getBestCmap(), self.f.getGlyphSet(), do_nghieng(self.f)
        self.hb = hb.Font(hb.Face(hb.Blob.from_file_path(str(tep))))

    def hinh(self, ch):
        return da_giac(self.bo, self.cmap[ord(ch)], self.tan)

    def rong(self, ch):
        return self.f["hmtx"][self.cmap[ord(ch)]][0]

    def dien_tich(self, ch):
        but = AreaPen(self.bo)
        self.bo[self.cmap[ord(ch)]].draw(but)
        return abs(but.value)

    def net(self, ma):
        but = DecomposingRecordingPen(self.bo)
        self.bo[self.cmap[ma]].draw(but)
        return but.value

    def khe_cap(self, cap, siet=0):
        """Khe thật giữa hai chữ sau khi HarfBuzz dàn (có kern), trừ thêm độ siết."""
        dem = hb.Buffer()
        dem.add_str(cap)
        dem.guess_segment_properties()
        hb.shape(self.hb, dem)
        return self.hinh(cap[0]).distance(translate(self.hinh(cap[1]), dem.glyph_positions[0].x_advance - siet, 0))


def tach(ch):
    nfd = unicodedata.normalize("NFD", ch)
    return nfd[0], [d for d in nfd[1:] if d != "̛"], "̛" in nfd


def manh_roi(hinh):
    return list(hinh.geoms) if hinh.geom_type == "MultiPolygon" else [hinh]


def giua(b):
    return (b[0] + b[2]) / 2


def kiem_hinh(p, ch):
    goc, dau, _ = tach(ch)
    hinh, loi = p.hinh(ch), []
    manh = manh_roi(hinh)
    can = 1 + len(dau) + (1 if goc == "i" and not any(d != "̣" for d in dau) else 0)
    if len(manh) != can:
        loi.append(f"{ch}: {len(manh)} mảnh, cần {can}")
    khe = min((a.distance(b) for a, b in itertools.combinations(manh, 2)), default=999)
    if khe < KHE_NHO:
        loi.append(f"{ch}: khe {khe:.0f}")
    if hinh.bounds[3] > DINH or hinh.bounds[1] < DAY:
        loi.append(f"{ch}: cao {hinh.bounds[1]:.0f}..{hinh.bounds[3]:.0f}")
    return loi


def tam_dau(p, ch, ten):
    """Tâm ngang (không gian đứng) của một dấu trong chữ ghép; None nếu chữ không có dấu đó."""
    g = p.f["glyf"][p.cmap[ord(ch)]]
    for c in g.components if g.isComposite() else ():
        if c.glyphName == ten:
            s = c.transform[0][0] if hasattr(c, "transform") else 1.0
            return giua(da_giac(p.bo, ten, p.tan, s, c.x - p.tan * c.y, c.y).bounds)
    return None


def than_giua(p, goc):
    """Thân chữ để lấy tâm; i, I chỉ lấy khúc giữa để bỏ chấm."""
    than = p.hinh(goc)
    return than.intersection(box(-2000, 100, 3000, 400)) if goc in "iI" else than


def truc(p, goc):
    """Trục đặt dấu của chính Poppins: chỗ nó đặt mũ trên â ê ô (E, A không đối xứng nên giữa hộp là sai); chữ khác lấy giữa thân."""
    co_mu = unicodedata.normalize("NFC", goc + "\u0302")
    if len(co_mu) == 1 and ord(co_mu) in p.cmap and (t := tam_dau(p, co_mu, "circumflex")) is not None:
        return t
    return giua(than_giua(p, goc).bounds)


def kiem_dau(p, ch):
    """Đúng dấu nào ra dấu nấy, và dấu đứng ngay trục thân chữ."""
    goc, dau, _ = tach(ch)
    can = {TEN_DAU[d] for d in dau}
    co = {t for t in TEN_DAU.values() if tam_dau(p, ch, t) is not None}
    if can != co:
        return [f"{ch}: dấu {sorted(co)}, cần {sorted(can)}"]
    loi = []
    for ten in can:
        if goc in "yY" and ten == "daunang":
            continue  # ỵ né đuôi
        if "circumflex" in can and ten in ("acute", "grave", "dauhoi"):
            continue  # đứng bên phải mũ là chủ ý; đụng chữ sau thì nhóm «dàn» bắt
        moc = giua(than_giua(p, goc).bounds) if ten == "daunang" and goc not in "aA" else truc(p, goc)
        lech = tam_dau(p, ch, ten) - moc
        if abs(lech) > LECH[ten]:
            loi.append(f"{ch}: {ten} lệch trục {lech:+.0f}")
    return loi


def kiem_long(p, ch):
    """Phần nở thêm khi lấp lòng phải bằng phần nở thêm khi không lấp: khác nhau là lòng chữ bị bít hay bị khoét."""
    goc, dau, co_moc = tach(ch)
    if not co_moc or dau:
        return []
    dac = p.hinh(ch).area - p.hinh(goc).area
    rong = p.dien_tich(ch) - p.dien_tich(goc)
    return [f"{ch}: lòng lệch {rong - dac:.0f}"] if abs(rong - dac) > 700 else []


def kiem_dan(p, ch):
    goc, _, co_moc = tach(ch)
    loi = []
    than = "ı" if goc == "i" and "̣" not in unicodedata.normalize("NFD", ch) else goc
    hon = p.rong(ch) - (p.rong(than) if ord(than) in p.cmap else p.rong(goc))
    if not (0 <= hon <= 45 if co_moc else abs(hon) <= 1):
        loi.append(f"{ch}: bề ngang hơn thân {hon}")
    return loi + [f"{ch}{s}: khe chữ sau {k:.0f}" for s in "ilhđ" if (k := p.khe_cap(ch + s)) < KHE_CHU_SAU]


def kiem_nhip(p):
    """Móc không được đụng chữ sau khi siết, cũng không được làm hở từ («nhữ ng»)."""
    loi = []
    for c in CAP_SIET:
        tran = "".join(tach(x)[0] for x in c)  # «ẩy» không đòi hở hơn «ay» của chính Poppins
        k, moc = p.khe_cap(c, 50), min(KHE_SIET, p.khe_cap(tran, 50))
        if k < moc - 0.5:
            loi.append(f"{c} ở -0,05em: khe {k:.0f}, cần {moc:.0f}")
    dai = box(-3000, 60, 5000, 300)
    for a, b in (("u", "ư"), ("U", "Ư")):
        n = "n" if a == "u" else "N"
        k = [p.rong(x) - p.hinh(x).intersection(dai).bounds[2] + p.hinh(n).intersection(dai).bounds[0] for x in (a, b)]
        if k[1] / k[0] > 1.45:
            loi.append(f"{b}{n} hở gấp {k[1] / k[0]:.2f} lần {a}{n}")
    return loi


def kiem_goc(p, goc):
    loi = [f"U+{ma:04X}: bề ngang đổi" for ma, ten in goc.cmap.items() if p.f["hmtx"][p.cmap[ma]] != goc.f["hmtx"][ten]]
    return loi + [f"U+{ma:04X}: hình đổi" for ma in goc.cmap if p.net(ma) != goc.net(ma)]


def kiem_tep(tep, thu_muc_goc=None):
    p = Phong(tep)
    thieu = [c for c in KY_TU_VIET if ord(c) not in p.cmap]
    if thieu:
        return [f"thiếu {len(thieu)}: {''.join(thieu)}"]
    moi = [c for c in KY_TU_VIET if c not in CO_SAN and c not in "aăâeêioôuyAĂÂEÊIOÔUY₫"]
    loi = [x for c in moi for phep in (kiem_hinh, kiem_dau, kiem_long, kiem_dan) for x in phep(p, c)] + kiem_nhip(p)
    if thu_muc_goc:
        loi += kiem_goc(p, Phong(Path(thu_muc_goc) / Path(tep).name.replace("PoppinsVN", "Poppins")))
    return loi


def main():
    cac_tep = sorted(Path(sys.argv[1]).glob("*.ttf"))
    goc = sys.argv[2] if len(sys.argv) > 2 else None
    if not cac_tep:
        sys.exit("không có tệp ttf nào")
    if not goc:
        print("CHÚ Ý: không có thư mục gốc, bỏ nhóm phép thử «gốc»")
    tong = 0
    for tep in cac_tep:
        loi = kiem_tep(tep, goc)
        tong += len(loi)
        print(("ĐẠT " if not loi else "LỖI ") + tep.name, "" if not loi else f"({len(loi)}) " + " · ".join(loi[:12]))
    print(f"{len(cac_tep)} tệp, {tong} lỗi")
    sys.exit(1 if tong else 0)


if __name__ == "__main__":
    main()
