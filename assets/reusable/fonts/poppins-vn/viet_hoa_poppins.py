"""Việt hoá Poppins (OFL): python viet_hoa_poppins.py <vao.ttf> <ra.ttf>

Poppins đã có á à â ă ã đ. Bộ này vẽ thêm dấu hỏi, dấu nặng, móc ơ/ư theo độ đậm của từng nét
(không mượn font khác), rồi ghép 89 chữ còn thiếu. Dấu chồng (ấ ầ ẩ ẫ ắ ằ ẳ ẵ) được trượt vào nhau
tới khi khe vừa đủ, nên khối chữ thấp, khoá dòng sát được.
Mọi phép tính ở không gian đứng, xem hinh.py.
"""
import sys
import unicodedata

from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.misc.transform import Transform
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import Glyph, GlyphComponent
import pathops
from shapely.affinity import translate
from shapely.geometry import box
from shapely.ops import unary_union

from hinh import da_giac, do_nghieng

HO_MOI = "PoppinsVN"
THANH = {"sac": "́", "huyen": "̀", "hoi": "̉", "nga": "̃", "nang": "̣"}
GLYPH_THANH = {"sac": "acute", "huyen": "grave", "hoi": "dauhoi", "nga": "tilde", "nang": "daunang"}
K = 0.5523  # tay cong của 1/4 đường tròn


def noi_suy(bang, x):
    """bang: [(độ đậm nét đứng của chữ l, trị số)...]"""
    if x <= bang[0][0]:
        return bang[0][1]
    for (x0, y0), (x1, y1) in zip(bang, bang[1:]):
        if x <= x1:
            return y0 + (y1 - y0) * (x - x0) / (x1 - x0)
    return bang[-1][1]


# Bảng theo độ đậm chữ «l»: Thin 20, ExtraLight 45, Light 70, Regular 91, Medium 114, SemiBold 140, Bold 171, ExtraBold 196, Black 222
NET_DUNG = [(20, 19), (45, 40), (70, 56), (91, 66), (114, 76), (140, 86), (171, 94), (196, 100), (222, 106)]
NET_NGANG = [(20, 18), (45, 34), (70, 46), (91, 53), (114, 58), (140, 62), (171, 65), (196, 67), (222, 69)]
HOI_RONG = [(20, 158), (45, 172), (91, 202), (140, 242), (171, 262), (196, 280), (222, 294)]
HOI_CAO = [(20, 180), (45, 190), (91, 214), (140, 242), (171, 257), (196, 269), (222, 276)]
HOI_NGANG = [(20, 18), (45, 34), (70, 46), (91, 53), (114, 59), (140, 66), (171, 71), (196, 74), (222, 77)]
HOI_DUNG = [(20, 19), (45, 38), (70, 51), (91, 57), (140, 77), (171, 86), (196, 93), (222, 100)]
HOI_VOM = [(91, 0.385), (171, 0.41), (222, 0.415)]  # bán kính đứng của vòm so với cao dấu: đủ to để lòng không bít
MOC_DUNG = [(20, 19), (45, 40), (70, 56), (91, 68), (114, 82), (140, 98), (171, 114), (196, 126), (222, 136)]
MOC_NGANG = [(20, 18), (45, 34), (70, 47), (91, 57), (114, 66), (140, 74), (171, 82), (196, 88), (222, 94)]
MOC_U_THO = [(20, 77), (45, 90), (91, 100), (171, 102), (196, 100), (222, 98)]  # móc ư thò ra ngoài thân
RONG_O = [(20, 6), (196, 18), (222, 20)]  # bề ngang ơ hơn o
RONG_U = [(20, 0), (91, 4), (140, 14), (171, 24), (196, 32), (222, 42)]  # bề ngang ư hơn u; phần còn lại do kern lo
KERN_I = [(20, 8), (70, 8), (171, 34), (222, 34)]  # ư + i
KERN_T = [(20, 12), (45, 16), (70, 22), (91, 28), (140, 32), (171, 34), (222, 36)]  # ư + t; Ư + T, I thêm 10
NGA_MOC = [(140, 1.0), (196, 0.86), (222, 0.78)]  # ngã trên ơ ư nét đậm thu lại cho khỏi vướng móc
NANG_CAO = [(20, 62), (45, 88), (70, 108), (91, 122), (114, 138), (140, 153), (171, 168), (196, 178), (222, 188)]
NANG_KHE = [(20, 78), (91, 66), (140, 54), (196, 44), (222, 40)]
KHE = [(20, 34), (91, 30), (140, 27), (196, 24), (222, 22)]  # khe giữa dấu và thân, trăng và thanh
KHE_MU = [(20, 34), (91, 35), (140, 39), (171, 42), (222, 44)]  # mũ và thanh: hai nét song song nên cần hở hơn
LUI_MU = 20  # mũ được lệch khỏi trục chữ nhiều nhất chừng này
THU = [(20, 0.92), (91, 0.88), (140, 0.83), (196, 0.78), (222, 0.75)]  # cỡ dấu thanh khi đứng cùng mũ


class Bo:
    """Một font đang sửa: gom các phép đo và phép thêm glyph."""

    def __init__(self, font):
        self.f, self.tan = font, do_nghieng(font)
        self.glyf, self.hmtx = font["glyf"], font["hmtx"]
        self.thu_tu = list(font.getGlyphOrder())
        self.cmap = dict(font.getBestCmap())
        h = da_giac(font.getGlyphSet(), "l", self.tan).bounds
        self.dam = h[2] - h[0]

    def so(self, bang):
        return noi_suy(bang, self.dam)

    def hinh(self, ten, ti_le=1.0, dx=0.0, dy=0.0):
        return da_giac(self.f.getGlyphSet(), ten, self.tan, ti_le, dx, dy)

    def hinh_ghep(self, manh):
        return unary_union([self.hinh(*m) for m in manh])

    def them(self, ten, glyph, rong, ma=None):
        self.glyf.glyphs[ten] = glyph
        if ten not in self.thu_tu:
            self.thu_tu.append(ten)
            self.f.setGlyphOrder(self.thu_tu)
            self.glyf.glyphOrder = self.thu_tu
            self.glyf._reverseGlyphOrder = {}
            self.f._reverseGlyphOrderDict = {}
        glyph.recalcBounds(self.glyf)
        self.hmtx[ten] = (int(round(rong)), getattr(glyph, "xMin", 0))
        if ma is None:
            return
        for bang in self.f["cmap"].tables:
            if bang.isUnicode():
                bang.cmap[ma] = ten
        self.cmap[ma] = ten

    def ghep(self, manh):
        """manh: [(tên, tỉ lệ, dx, dy)] ở không gian đứng. Trả glyph ghép."""
        g = Glyph()
        g.numberOfContours, g.components = -1, []
        for ten, ti_le, dx, dy in manh:
            c = GlyphComponent()
            c.glyphName, c.flags = ten, 0
            c.x, c.y = int(round(dx + self.tan * dy)), int(round(dy))
            if ti_le != 1.0:
                c.transform = [[ti_le, 0], [0, ti_le]]
            g.components.append(c)
        return g

    def ve(self, lenh):
        """Vẽ nét cong bậc ba ở không gian đứng, trả glyph TrueType đã nghiêng đúng độ."""
        but = TTGlyphPen(None)
        lenh(TransformPen(Cu2QuPen(but, 0.6, reverse_direction=False), Transform(1, 0, self.tan, 1, 0, 0)))
        return but.glyph()


# ---------- ba dấu vẽ mới ----------

def ve_hoi(bo):
    """Dấu hỏi: vòm tròn như nửa trên của «?» Poppins, đầu cắt ngang, đuôi cắt thẳng. Chân ở y = 0."""
    w, h, d, n = bo.so(HOI_RONG), bo.so(HOI_CAO), bo.so(HOI_DUNG), bo.so(HOI_NGANG)
    ry = bo.so(HOI_VOM) * h
    cx, cy, day = w / 2, h - ry, h - 2 * ry
    phai_duoi = cx + 0.24 * d
    trai_duoi = phai_duoi - d
    rxi, ryi = cx - d, ry - n

    def lenh(p):
        p.moveTo((0, cy))
        p.curveTo((0, cy + K * ry), (cx - K * cx, h), (cx, h))
        p.curveTo((cx + K * cx, h), (w, cy + K * ry), (w, cy))
        p.curveTo((w, cy - K * ry), (cx + K * cx, day), (phai_duoi, day))
        p.lineTo((phai_duoi, 0))
        p.lineTo((trai_duoi, 0))
        p.lineTo((trai_duoi, day + n))
        p.lineTo((cx, day + n))
        p.curveTo((cx + K * rxi, day + n), (w - d, cy - K * ryi), (w - d, cy))
        p.curveTo((w - d, cy + K * ryi), (cx + K * rxi, h - n), (cx, h - n))
        p.curveTo((cx - K * rxi, h - n), (d, cy + K * ryi), (d, cy))
        p.closePath()

    return bo.ve(lenh)


def ve_nang(bo):
    """Dấu nặng: dấu chấm của Poppins, thu theo độ đậm, đỉnh nằm ở y = 0."""
    from fontTools.pens.recordingPen import DecomposingRecordingPen
    x0, y0, _, y1 = bo.hinh("period").bounds
    s = bo.so(NANG_CAO) / (y1 - y0)
    ghi = DecomposingRecordingPen(bo.f.getGlyphSet())
    bo.f.getGlyphSet()["period"].draw(ghi)
    but = TTGlyphPen(None)
    dy = -s * y1
    ghi.replay(TransformPen(but, (s, 0, 0, s, -s * x0 + bo.tan * dy, dy)))
    return but.glyph()


def ve_moc(bo, trong, day_tren, phai, dinh, he_so):
    """Móc ơ/ư: dải ngang mọc từ vai chữ rồi cong đứng lên, đầu cắt phẳng."""
    d, n = bo.so(MOC_DUNG) * he_so, bo.so(MOC_NGANG) * he_so
    trai = phai - d
    cao = dinh - day_tren
    rx, ry = min(0.62 * cao + 0.2 * d, phai - d - trong), 0.78 * cao  # chặn bán kính để không thòi gai vào lòng chữ
    rxo, ryo = rx + d, ry + n

    def lenh(p):
        p.moveTo((trong, day_tren))
        p.lineTo((trai - rx, day_tren))
        p.curveTo((trai - rx + K * rx, day_tren), (trai, day_tren + ry - K * ry), (trai, day_tren + ry))
        p.lineTo((trai, dinh))
        p.lineTo((phai, dinh))
        p.lineTo((phai, day_tren + ry))
        p.curveTo((phai, day_tren + ry - K * ryo), (phai - rxo + K * rxo, day_tren - n), (phai - rxo, day_tren - n))
        p.lineTo((min(trong, phai - rxo), day_tren - n))
        p.closePath()

    return bo.ve(lenh)


# ---------- thân chữ ----------

def than(bo, ten):
    return "dotlessi" if ten == "i" else ten


def tam(bo, ten):
    """Trục giữa để đặt dấu đối xứng: lấy theo mũ có sẵn của Poppins, không có thì giữa chữ."""
    mu = ten + "circumflex"
    if mu in bo.glyf.glyphs and bo.glyf[mu].isComposite():
        for c in bo.glyf[mu].components:
            if c.glyphName == "circumflex":
                b = bo.hinh("circumflex", 1.0, c.x - bo.tan * c.y, c.y).bounds
                return (b[0] + b[2]) / 2
    b = bo.hinh(than(bo, ten)).bounds
    return (b[0] + b[2]) / 2


def nang_hoa(bo, ten):
    """Độ nâng dấu của Poppins trên chữ này (chữ hoa +147, chữ thường 0)."""
    if ten.islower():
        return 0.0
    return next(float(c.y) for c in bo.glyf["Aacute"].components if c.glyphName == "acute")


def dat_giua(bo, ten_dau, cx, chan, ti_le=1.0):
    """Đặt dấu: tâm ngang cx, chân ở y = chan."""
    b = bo.hinh(ten_dau, ti_le).bounds
    return (ten_dau, ti_le, cx - (b[0] + b[2]) / 2, chan - b[1])


def truc_chan(bo, ten):
    """Trục đặt dấu nặng: giữa thân thật. a, A lấy theo trục mũ (nét đứng bên phải kéo thị giác)."""
    if ten in "aA":
        return tam(bo, ten)
    hinh = bo.hinh(ten)
    if ten in "iI":
        hinh = hinh.intersection(box(-2000, 100, 3000, 400))  # bỏ chấm i
    return (hinh.bounds[0] + hinh.bounds[2]) / 2


def dat_nang(bo, ten, manh):
    """Dấu nặng dưới thân; y/Y có đuôi thì đẩy sang phải đuôi."""
    dinh = -bo.so(NANG_KHE)
    b = bo.hinh("daunang").bounds
    rong, cao = b[2] - b[0], b[3] - b[1]
    trai = truc_chan(bo, ten) - rong / 2
    if ten == "y":
        duoi = bo.hinh("y").intersection(box(-2000, dinh - cao, 3000, dinh))
        trai = max(trai, duoi.bounds[2] + bo.so(KHE) + 8)
    return manh + [("daunang", 1.0, trai - b[0], dinh - b[3])]


def truot(bo, vat, manh_dau, khe, huong, buoc=2, toi_da=400):
    """Dời dấu theo huong=(x, y) từng bước nhỏ tới khi cách `vat` ít nhất `khe`."""
    ten, s, dx, dy = manh_dau
    goc = bo.hinh(ten, s, dx, dy)
    for i in range(toi_da):
        x, y = huong[0] * buoc * i, huong[1] * buoc * i
        if translate(goc, x, y).distance(vat) >= khe:
            return (ten, s, dx + x, dy + y)
    raise ValueError(f"không đặt được {ten}")


# ---------- ghép từng nhóm chữ ----------

def ma_chu(goc, *dau):
    s = unicodedata.normalize("NFC", goc + "".join(dau))
    assert len(s) == 1, s
    return ord(s)


def them_chu(bo, ma, manh, rong):
    bo.them(f"uni{ma:04X}", bo.ghep(manh), rong, ma)


def dau_don(bo, ten):
    """Thanh đứng một mình trên a e i o u y."""
    t = than(bo, ten)
    chan_sac = bo.hinh("acute").bounds[1] + nang_hoa(bo, ten)
    for thanh, ky in THANH.items():
        ma = ma_chu(ten, ky)
        if ma in bo.cmap:
            continue
        if thanh == "nang":
            manh = dat_nang(bo, ten, [(ten, 1.0, 0, 0)] if ten != "i" else [("i", 1.0, 0, 0)])
        else:
            manh = [(t, 1.0, 0, 0), dat_giua(bo, GLYPH_THANH[thanh], tam(bo, ten), chan_sac)]
        them_chu(bo, ma, manh, bo.hmtx[ten][0] if thanh == "nang" else bo.hmtx[t][0])


def cap_mu(bo, ten_mu, thanh, y_nang):
    """Mũ hoặc trăng kèm thanh, quanh trục x = 0. Trả [mũ, thanh]."""
    khe, s = bo.so(KHE_MU if ten_mu == "circumflex" else KHE), bo.so(THU)
    b = bo.hinh(ten_mu).bounds
    mu = (ten_mu, 1.0, -(b[0] + b[2]) / 2, y_nang)
    hinh_mu = bo.hinh(*mu)
    x0, y0, x1, y1 = hinh_mu.bounds
    ten = GLYPH_THANH[thanh]
    if ten_mu == "circumflex" and thanh != "nga":
        nang = {"sac": 0.85, "huyen": 0.85, "hoi": 0.80}[thanh]  # trèo lên sườn mũ thay vì đi ngang, kẻo chạm chấm i trong «ối»
        t = dat_giua(bo, ten, 0, y0 + nang * (y1 - y0), s)
        t = truot(bo, hinh_mu, t, khe, (1, 0))
        du = max(0.0, bo.hinh(*t).bounds[2] - x1)
        lui = min(LUI_MU, 0.42 * du)
        return [(mu[0], 1.0, mu[2] - lui, mu[3]), (t[0], t[1], t[2] - lui, t[3])]
    if ten_mu == "breve" and thanh in ("sac", "huyen"):
        s *= 0.9  # ắ ằ chồng thẳng đứng nên thu thêm cho khối chữ thấp
    t = dat_giua(bo, ten, 0, y0 + 0.2 * (y1 - y0), s)
    return [mu, truot(bo, hinh_mu, t, khe, (0, 1))]


def dau_chong(bo, ten, ten_mu, ky_mu):
    """â ê ô ă kèm thanh."""
    y_nang = nang_hoa(bo, ten)
    c = tam(bo, ten)
    rong = bo.hmtx[ten][0]
    for thanh, ky in THANH.items():
        ma = ma_chu(ten, ky_mu, ky)
        if thanh == "nang":
            b = bo.hinh(ten_mu).bounds
            manh = dat_nang(bo, ten, [(ten, 1.0, 0, 0), (ten_mu, 1.0, c - (b[0] + b[2]) / 2, y_nang)])
        else:
            manh = [(ten, 1.0, 0, 0)] + [(n, s, dx + c, dy) for n, s, dx, dy in cap_mu(bo, ten_mu, thanh, y_nang)]
        them_chu(bo, ma, manh, rong)


def than_moc(bo, ten):
    """Dựng ơ ư Ơ Ư: gộp thân và móc thành một hình, không để đường chồng bên trong."""
    x0, y0, x1, y1 = bo.hinh(ten).bounds
    hoa = ten.isupper()
    he_so = 1.12 if hoa else 1.0
    if ten in "oO":
        cx, cy, rx, ry = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2
        lech = 0.47 if hoa else 0.44
        trong = cx + lech * rx + bo.so([(20, 11), (45, 0)])
        day_tren = cy + ry * (1 - lech**2) ** 0.5 - 2
        phai = x1 + bo.so([(20, 8), (91, 4), (196, -6), (222, -8)])
    else:
        trong, day_tren = x1 - (7 if bo.dam < 30 else 0.45 * bo.dam), y1
        phai = x1 + bo.so(MOC_U_THO)
    dinh = y1 + bo.so([(20, 118), (196, 108), (222, 106)]) * (1.05 if hoa else 1.0)
    moc = ve_moc(bo, trong, day_tren, phai, dinh, he_so)
    bo.them("moctam", moc, 0)
    duong = pathops.Path()
    but = duong.getPen(glyphSet=bo.f.getGlyphSet())
    bo.f.getGlyphSet()[ten].draw(but)
    bo.f.getGlyphSet()["moctam"].draw(but)
    duong.simplify(fix_winding=True, keep_starting_points=True, clockwise=True)
    ra = TTGlyphPen(None)
    duong.draw(ra)
    return ra.glyph(), bo.hmtx[ten][0] + bo.so(RONG_O if ten in "oO" else RONG_U)


def chu_moc(bo, ten):
    glyph, rong = than_moc(bo, ten)
    ma = ma_chu(ten, "̛")
    ten_moc = f"uni{ma:04X}"
    bo.them(ten_moc, glyph, rong, ma)
    hinh_than = bo.hinh(ten_moc)
    chan = bo.hinh("acute").bounds[1] + nang_hoa(bo, ten)
    for thanh, ky in THANH.items():
        goc = (ten_moc, 1.0, 0, 0)
        if thanh == "nang":
            manh = dat_nang(bo, ten, [goc])
        else:
            dau = dat_giua(bo, GLYPH_THANH[thanh], tam(bo, ten), chan, bo.so(NGA_MOC) if thanh == "nga" else 1.0)
            dau = truot(bo, bo.hinh(ten), dau, bo.so(KHE), (0, 1), 1)  # nâng cho đủ khe với thân
            manh = [goc, truot(bo, hinh_than, dau, 23, (-0.55, 0.83), 1)]  # rồi né móc theo đường chéo
        them_chu(bo, ma_chu(ten, "̛", ky), manh, rong)


def dong_tien(bo):
    """₫ = đ thu nhỏ, gạch chân ngang."""
    b = bo.hinh("dcroat", 0.8).bounds
    n = bo.so([(20, 18), (45, 30), (70, 42), (91, 52), (114, 60), (140, 70), (171, 82), (196, 92), (222, 100)])
    nang = n + bo.so([(20, 70), (91, 64), (222, 48)])

    def lenh(p):
        p.moveTo((b[0], 0))
        p.lineTo((b[0], n))
        p.lineTo((b[2], n))
        p.lineTo((b[2], 0))
        p.closePath()

    bo.them("gachdong", bo.ve(lenh), 0)
    them_chu(bo, 0x20AB, [("dcroat", 0.8, 0, nang), ("gachdong", 1.0, 0, 0)], 0.8 * bo.hmtx["dcroat"][0])


def them_kern(bo):
    """Poppins không có kern Latin. Thêm một bảng nhỏ: móc ư tránh chấm i và ngọn t; giữ nguyên GPOS Devanagari."""
    tam_ = TTFont()
    tam_.setGlyphOrder(bo.thu_tu)
    u = " ".join(bo.cmap[ord(c)] for c in "ưừứửữự")
    hoa = " ".join(bo.cmap[ord(c)] for c in "ƯỪỨỬỮỰ")
    i, t = round(bo.so(KERN_I)), round(bo.so(KERN_T))
    addOpenTypeFeaturesFromString(tam_, f"languagesystem DFLT dflt; languagesystem latn dflt; feature kern {{ pos [{u}] i {i}; pos [{u}] t {t}; pos [{hoa}] [T I] {t + 10}; }} kern;", tables=["GPOS"])
    moi, cu = tam_["GPOS"].table, bo.f["GPOS"].table
    dau = len(cu.LookupList.Lookup)
    cu.LookupList.Lookup.extend(moi.LookupList.Lookup)
    cu.LookupList.LookupCount = len(cu.LookupList.Lookup)
    ghi = moi.FeatureList.FeatureRecord[0]
    ghi.Feature.LookupListIndex = [i + dau for i in ghi.Feature.LookupListIndex]
    so = len(cu.FeatureList.FeatureRecord)
    cu.FeatureList.FeatureRecord.append(ghi)
    cu.FeatureList.FeatureCount = so + 1
    co = {r.ScriptTag: r.Script for r in cu.ScriptList.ScriptRecord}
    for r in moi.ScriptList.ScriptRecord:
        if r.ScriptTag in co:
            for ngon_ngu in [co[r.ScriptTag].DefaultLangSys] + [x.LangSys for x in co[r.ScriptTag].LangSysRecord]:
                if ngon_ngu is not None:
                    ngon_ngu.FeatureIndex.append(so)
        else:
            r.Script.DefaultLangSys.FeatureIndex = [so]
            cu.ScriptList.ScriptRecord.append(r)
    cu.ScriptList.ScriptRecord.sort(key=lambda r: r.ScriptTag)
    cu.ScriptList.ScriptCount = len(cu.ScriptList.ScriptRecord)


def doi_ten(f):
    for r in f["name"].names:
        s = r.toUnicode()
        if r.nameID in (1, 3, 4, 6, 16):
            f["name"].setName(s.replace("Poppins", HO_MOI), r.nameID, r.platformID, r.platEncID, r.langID)
    if "DSIG" in f:
        del f["DSIG"]
    f["OS/2"].ulUnicodeRange1 |= 1 << 29
    if hasattr(f["OS/2"], "ulCodePageRange1"):
        f["OS/2"].ulCodePageRange1 |= 1 << 8


def viet_hoa(vao, ra):
    f = TTFont(vao)
    bo = Bo(f)
    bo.them("dauhoi", ve_hoi(bo), 0)
    bo.them("daunang", ve_nang(bo), 0)
    for ten in "aeiouyAEIOUY":
        dau_don(bo, ten)
    for ten in "aeoAEO":
        dau_chong(bo, ten, "circumflex", "̂")
    for ten in "aA":
        dau_chong(bo, ten, "breve", "̆")
    for ten in "ouOU":
        chu_moc(bo, ten)
    dong_tien(bo)
    del bo.glyf.glyphs["moctam"]
    del bo.hmtx.metrics["moctam"]
    bo.thu_tu.remove("moctam")
    f.setGlyphOrder(bo.thu_tu)
    bo.glyf.glyphOrder = bo.thu_tu
    them_kern(bo)
    doi_ten(f)
    f.save(ra)


if __name__ == "__main__":
    viet_hoa(*sys.argv[1:3])
