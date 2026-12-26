"""Hình học dùng chung cho bộ sinh và bộ kiểm Poppins VN. Mọi số đo ở «không gian đứng»:
font nghiêng thì kéo thẳng lại (x - y*tan) rồi mới đo, nên đứng và nghiêng dùng chung một công thức."""
import math

from fontTools.pens.basePen import BasePen
from fontTools.pens.transformPen import TransformPen
from shapely.geometry import Polygon
from shapely.ops import unary_union

NGUYEN_AM = "aàảãáạăằẳẵắặâầẩẫấậeèẻẽéẹêềểễếệiìỉĩíịoòỏõóọôồổỗốộơờởỡớợuùủũúụưừửữứựyỳỷỹýỵ"
KY_TU_VIET = NGUYEN_AM + "đ" + NGUYEN_AM.upper() + "Đ₫"


class ButDaGiac(BasePen):
    """Vẽ glyph thành các đa giác (mỗi nét cong chia 10 đoạn)."""

    def __init__(self, bo_glyph, buoc=10):
        super().__init__(bo_glyph)
        self.buoc, self.vien, self.dang = buoc, [], []

    def _moveTo(self, p):
        self.dang = [p]

    def _lineTo(self, p):
        self.dang.append(p)

    def _curveToOne(self, a, b, c):
        o = self.dang[-1]
        for i in range(1, self.buoc + 1):
            t = i / self.buoc
            u = 1 - t
            self.dang.append(tuple(u**3 * o[k] + 3 * u * u * t * a[k] + 3 * u * t * t * b[k] + t**3 * c[k] for k in (0, 1)))

    def _closePath(self):
        if len(self.dang) > 2:
            self.vien.append(self.dang)
        self.dang = []

    _endPath = _closePath


def do_nghieng(font):
    return math.tan(math.radians(-font["post"].italicAngle))


def da_giac(bo_glyph, ten, tan=0.0, ti_le=1.0, dx=0.0, dy=0.0):
    """Hình phủ của glyph trong không gian đứng (lấp lỗ), sau khi phóng ti_le rồi dời (dx, dy)."""
    but = ButDaGiac(bo_glyph)
    bo_glyph[ten].draw(TransformPen(but, (ti_le, 0, -tan * ti_le, ti_le, dx, dy)))
    return unary_union([Polygon(v).buffer(0) for v in but.vien])
