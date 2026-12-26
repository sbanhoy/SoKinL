"""Siết chữ được tới đâu: python sit.py <ttf>... In độ siết (em) lớn nhất mà cặp khó còn khe >= 10/1000 em (đã tính kern)."""
import sys

from kiem import Phong

CAP = ["ơi", "ới", "ưi", "ứt", "ưỡ", "ướ", "ườ", "ối", "ấi", "ổi", "ầu", "ất", "ốt", "ết", "ật", "ộc", "iề", "đấ", "tỷ", "ty", "nh", "oi", "ot"]
for tep in sys.argv[1:]:
    p = Phong(tep)
    ket = {c: next((s for s in range(0, 121, 5) if p.khe_cap(c, s + 5) < 10), 120) for c in CAP}
    print(tep, " ".join(f"{c}{-v / 1000:.3f}" for c, v in sorted(ket.items(), key=lambda x: x[1])))
