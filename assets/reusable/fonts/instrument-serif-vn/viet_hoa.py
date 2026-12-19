"""Việt hoá font OFL thiếu dấu tiếng Việt (bắt đầu với Instrument Serif).

Dấu mới lấy nét từ chính font: dấu hỏi = phần móc của «?», dấu nặng = dấu chấm trên
hạ xuống chân, móc ơ/ư = «’». Chữ ghép bằng composite (nhẹ, giữ nét gốc).
Dùng: python viet_hoa.py <vao.ttf> <ra.ttf> "<Tên họ mới>"
"""
import math
import sys

from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import GlyphComponent

# chỉnh tay sau khi soi bảng mẫu
HOOK_H = 1.22        # cao dấu hỏi / cao dấu sắc
STACK_SCALE = 0.82   # dấu thanh đứng cạnh/trên mũ ^ và trăng
HORN_SCALE_LC = 0.80
HORN_SCALE_UC = 0.95
HOOK_SX = 1.55      # nong ngang móc cho nét dày bằng dấu sắc
Y_DOT_DX = 0.22     # dấu nặng của y lệch phải (tránh chân y)
GAP = 12             # khe giữa hai dấu chồng
HOOK_UC_GAP = 40     # khe đỉnh chữ hoa -> chân dấu hỏi
STACK_TOP_SCALE = 0.62  # huyền/hỏi chồng trên mũ ^
STACK_TOP_DX = 0.30     # lệch phải (theo bề rộng mũ) khi chồng trên mũ

TONES = {"acute": "́", "grave": "̀", "hook": "̉", "tilde": "̃", "dot": "̣"}
MARK_GLYPH = {"acute": "acutecomb", "grave": "gravecomb", "hook": "hookabovecomb", "tilde": "tildecomb"}


def main(src, dst, family):
    f = TTFont(src)
    glyf, hmtx = f["glyf"], f["hmtx"]
    gs = f.getGlyphSet()
    tan = math.tan(math.radians(-f["post"].italicAngle))
    cmap = f.getBestCmap()
    rev = {v: k for k, v in cmap.items()}  # glyph -> codepoint (đủ dùng)

    def bounds(name):
        p = BoundsPen(gs)
        gs[name].draw(p)
        return p.bounds  # xMin,yMin,xMax,yMax

    def add_simple(name, draw):
        pen = TTGlyphPen(gs)
        draw(pen)
        glyf[name] = pen.glyph()
        f.setGlyphOrder(f.getGlyphOrder() + [name]) if name not in f.getGlyphOrder() else None
        hmtx[name] = (0, 0)
        gs = None  # noqa

    order = f.getGlyphOrder()

    def new_glyph(name, glyph, adv):
        glyf.glyphs[name] = glyph
        if name not in order:
            order.append(name)
        glyph.recalcBounds(glyf)
        hmtx[name] = (adv, getattr(glyph, "xMin", 0))

    # --- 1. dấu hỏi từ «?» (bỏ contour dấu chấm thấp nhất)
    rec = DecomposingRecordingPen(gs)
    gs["question"].draw(rec)
    contours, cur = [], []
    for op, args in rec.value:
        cur.append((op, args))
        if op in ("closePath", "endPath"):
            contours.append(cur)
            cur = []
    def cbox(c):
        pts = [p for _, a in c for p in a]
        return min(p[1] for p in pts), max(p[1] for p in pts), min(p[0] for p in pts), max(p[0] for p in pts)
    hook_c = max(contours, key=lambda c: cbox(c)[1])  # contour cao nhất = móc
    ymin, ymax, xmin, xmax = cbox(hook_c)
    ab = bounds("acutecomb")
    s = HOOK_H * (ab[3] - ab[1]) / (ymax - ymin)
    sx = s * HOOK_SX
    # đặt chân dấu hỏi ngang chân dấu sắc, tâm ngang tâm dấu sắc
    tx = (ab[0] + ab[2]) / 2 - sx * (xmin + xmax) / 2
    ty = ab[1] - s * ymin
    pen = TTGlyphPen(None)
    tp = TransformPen(pen, (sx, 0, 0, s, tx, ty))
    for op, args in hook_c:
        getattr(tp, op)(*args)
    new_glyph("hookabovecomb", pen.glyph(), 0)

    # --- 2. dấu nặng: dấu chấm trên (uni0307) hạ xuống dưới chân chữ
    db = bounds("uni0307")
    pen = TTGlyphPen(None)
    dy = -110 - db[3]  # đỉnh chấm ở y = -110... chỉnh sau
    rec = DecomposingRecordingPen(gs)
    gs["uni0307"].draw(rec)
    rec.replay(TransformPen(pen, (1, 0, 0, 1, -tan * (-dy), dy)))
    new_glyph("dotbelowcomb", pen.glyph(), 0)

    gs = f.getGlyphSet()

    def comp(name, x, y, scale=None):
        c = GlyphComponent()
        c.glyphName, c.x, c.y, c.flags = name, int(round(x)), int(round(y)), 0
        if scale:
            c.transform = [[scale, 0], [0, scale]]
        return c

    def composite(name, parts, adv, code):
        from fontTools.ttLib.tables._g_l_y_f import Glyph
        g = Glyph()
        g.numberOfContours = -1
        g.components = parts
        new_glyph(name, g, adv)
        for t in f["cmap"].tables:
            if t.isUnicode():
                t.cmap[code] = name
        nonlocal_gs[0] = f.getGlyphSet()

    nonlocal_gs = [gs]

    def B(name):
        p = BoundsPen(nonlocal_gs[0])
        nonlocal_gs[0][name].draw(p)
        return p.bounds

    def flatten(name):
        """Thành phần (tên, x, y) của glyph, mở 1 tầng composite."""
        g = glyf[name]
        if g.isComposite():
            return [comp(c.glyphName, c.x, c.y, c.transform[0][0] if hasattr(c, "transform") else None) for c in g.components]
        return [comp(name, 0, 0)]

    def top_anchor(base):
        """Lệch (dx,dy) của acutecomb trên chữ base, lấy từ <base>acute có sẵn."""
        for cand in (base + "acute",):
            if cand in glyf.glyphs and glyf[cand].isComposite():
                for c in glyf[cand].components:
                    if c.glyphName == "acutecomb":
                        return c.x, c.y
        raise KeyError(base)

    def place_tone(tone, ax, ay, ref_bounds=None, scale=None):
        """Đặt dấu thanh: mặc định cùng tâm + cùng chân với dấu sắc ở neo (ax,ay)."""
        mg = MARK_GLYPH[tone]
        mb = B(mg)
        sc = scale or 1.0
        cx_ac = (ab[0] + ab[2]) / 2 + ax
        x = cx_ac - sc * (mb[0] + mb[2]) / 2
        y = ab[1] + ay - sc * mb[1]
        if ref_bounds is not None:
            return mg, mb, sc
        return comp(mg, x, y, scale)

    def dot_under(base_name, parts_base):
        bb = B(base_name)
        mid_y = (bb[1] + min(bb[3], 520)) / 2
        cx = (bb[0] + bb[2]) / 2 - tan * (mid_y - 0)  # tâm chữ tại chân
        if base_name in ("y",):
            cx += Y_DOT_DX * (bb[2] - bb[0])
        d = B("dotbelowcomb")
        dcx = (d[0] + d[2]) / 2
        return comp("dotbelowcomb", cx - dcx, 0)

    def hook_uc(base):
        """Dấu hỏi trên chữ hoa: chân dấu = đỉnh chữ + HOOK_UC_GAP, tâm theo neo dấu sắc."""
        bb, mb = B(base), B("hookabovecomb")
        ax, _ = top_anchor(base)
        cx = (ab[0] + ab[2]) / 2 + ax
        return comp("hookabovecomb", cx - (mb[0] + mb[2]) / 2, bb[3] + HOOK_UC_GAP - mb[1])

    made = 0
    letters = {"a": "aA", "e": "eE", "i": "iI", "o": "oO", "u": "uU", "y": "yY"}
    for low, pair in letters.items():
        for base in pair:
            bname = "dotlessi" if base == "i" else base
            ax, ay = top_anchor(base if base != "i" else "i") if (base + "acute") in glyf.glyphs else top_anchor(base)
            for tone, cm_ in TONES.items():
                ch = __import__("unicodedata").normalize("NFC", base + cm_)
                code = ord(ch)
                if code in cmap or len(ch) != 1:
                    continue
                adv = hmtx[bname if base != "i" else "dotlessi"][0]
                if tone == "dot":
                    keep = "i" if base == "i" else bname
                    parts = flatten(keep) if glyf[keep].isComposite() else [comp(keep, 0, 0)]
                    parts.append(dot_under(keep, parts))
                    adv = hmtx[keep][0]
                elif tone == "hook" and base.isupper():
                    parts = [comp(bname, 0, 0), hook_uc(bname)]
                else:
                    parts = [comp(bname, 0, 0), place_tone(tone, ax, ay)]
                composite(f"uni{code:04X}", parts, adv, code)
                made += 1
    print("dau don", made)

    # --- 3. ơ ư Ơ Ư
    qb = B("quoteright")
    for base, sc in (("o", HORN_SCALE_LC), ("u", HORN_SCALE_LC), ("O", HORN_SCALE_UC), ("U", HORN_SCALE_UC)):
        bb = B(base)
        top = bb[3] if base in "OU" else min(bb[3], 520)
        # đuôi «’» (góc dưới trái) chạm vai phải chữ
        x = bb[2] - 0.45 * sc * (qb[2] - qb[0]) - sc * qb[0] + tan * 0
        y = top - 0.55 * sc * (qb[3] - qb[1]) - sc * qb[1]
        code = ord(__import__("unicodedata").normalize("NFC", base + "̛"))
        name = f"uni{code:04X}"
        adv = max(hmtx[base][0], int(x + sc * qb[2]) - 10)
        composite(name, [comp(base, 0, 0), comp("quoteright", x, y, sc)], adv, code)
        cmap[code] = name
        made += 1
        # thanh trên ơ ư: neo theo o/u
        ax, ay = top_anchor(base)
        for tone, cm_ in TONES.items():
            ch = __import__("unicodedata").normalize("NFC", base + "̛" + cm_)
            c2 = ord(ch)
            parts = flatten(name)
            if tone == "dot":
                parts.append(dot_under(base, parts))
            elif tone == "hook" and base.isupper():
                parts.append(hook_uc(base))
            else:
                parts.append(place_tone(tone, ax, ay))
            composite(f"uni{c2:04X}", parts, adv, c2)
            made += 1

    # --- 4. â ê ô ă (+ hoa): thanh cạnh/trên mũ
    for hat, comb in (("circumflex", "̂"), ("breve", "̆")):
        for base in "aeoAEO" if hat == "circumflex" else "aA":
            hname = base + hat
            hparts = flatten(hname)
            mark = [p for p in hparts if p.glyphName != base][0]
            mb = B(mark.glyphName)
            mx0, my0, mx1, my1 = mb[0] + mark.x, mb[1] + mark.y, mb[2] + mark.x, mb[3] + mark.y
            for tone, cm_ in TONES.items():
                c2 = ord(__import__("unicodedata").normalize("NFC", base + comb + cm_))
                if c2 in cmap:
                    continue
                parts = flatten(hname)
                if tone == "dot":
                    parts.append(dot_under(base, parts))
                else:
                    mg = MARK_GLYPH[tone]
                    tb = B(mg)
                    s = STACK_SCALE
                    w, h = s * (tb[2] - tb[0]), s * (tb[3] - tb[1])
                    if hat == "circumflex" and tone in ("grave", "hook"):
                        s = STACK_TOP_SCALE
                        w = s * (tb[2] - tb[0])
                        y = my1 + GAP - s * tb[1]
                        x = (mx0 + mx1) / 2 + STACK_TOP_DX * (mx1 - mx0) + tan * GAP - w / 2 - s * tb[0]
                    elif hat == "circumflex" and tone == "acute":
                        # bên phải mũ, chân ngang lưng mũ
                        hoa = base.isupper()
                        x = mx1 - (0.0 if hoa else 0.08) * w - s * tb[0]
                        y = my0 + (0.78 if hoa else 0.6) * (my1 - my0) - s * tb[1]
                    else:
                        # chồng lên trên, giữa mũ (lệch theo nghiêng)
                        y = my1 + GAP - s * tb[1]
                        x = (mx0 + mx1) / 2 + tan * GAP - w / 2 - s * tb[0]
                    parts.append(comp(mg, x, y, s))
                composite(f"uni{c2:04X}", parts, hmtx[hname][0], c2)
                made += 1

    f.setGlyphOrder(order)
    # --- 5. đổi tên họ (OFL: bản sửa đổi không mang tên cũ y nguyên cho rõ)
    name = f["name"]
    old = name.getDebugName(1)
    for rec in name.names:
        if rec.nameID in (1, 3, 4, 6, 16):
            s_ = rec.toUnicode()
            rec.string = s_.replace(old, family).replace(old.replace(" ", ""), family.replace(" ", ""))
    f["maxp"].recalc(f)
    f.save(dst)
    print("tong glyph moi", made, "->", dst)


if __name__ == "__main__":
    main(*sys.argv[1:4])
