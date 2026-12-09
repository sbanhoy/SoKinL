"""Doc bang cmap (format 4/12) cua font TTF, liet ke ky tu trong cau thu ma font KHONG co glyph.
Khong can fontTools."""
import struct, sys

def cmap(path):
    b = open(path, "rb").read()
    n = struct.unpack(">H", b[4:6])[0]
    tabs = {}
    for i in range(n):
        tag, _, off, ln = struct.unpack(">4sIII", b[12 + 16 * i: 28 + 16 * i])
        tabs[tag] = off
    o = tabs[b"cmap"]
    nsub = struct.unpack(">H", b[o + 2:o + 4])[0]
    cps = set()
    for i in range(nsub):
        pid, eid, so = struct.unpack(">HHI", b[o + 4 + 8 * i: o + 12 + 8 * i])
        s = o + so
        fmt = struct.unpack(">H", b[s:s + 2])[0]
        if fmt == 4:
            segx2 = struct.unpack(">H", b[s + 6:s + 8])[0]; seg = segx2 // 2
            ends = struct.unpack(">%dH" % seg, b[s + 14:s + 14 + segx2])
            st = s + 16 + segx2
            starts = struct.unpack(">%dH" % seg, b[st:st + segx2])
            deltas = struct.unpack(">%dh" % seg, b[st + segx2:st + 2 * segx2])
            ro = st + 2 * segx2
            roffs = struct.unpack(">%dH" % seg, b[ro:ro + segx2])
            for k in range(seg):
                for c in range(starts[k], ends[k] + 1):
                    if c == 0xFFFF:
                        continue
                    if roffs[k] == 0:
                        g = (c + deltas[k]) & 0xFFFF
                    else:
                        a = ro + 2 * k + roffs[k] + 2 * (c - starts[k])
                        g = struct.unpack(">H", b[a:a + 2])[0]
                        if g:
                            g = (g + deltas[k]) & 0xFFFF
                    if g:
                        cps.add(c)
        elif fmt == 12:
            ng = struct.unpack(">I", b[s + 12:s + 16])[0]
            for k in range(ng):
                a, z, g0 = struct.unpack(">III", b[s + 16 + 12 * k: s + 28 + 12 * k])
                cps.update(range(a, z + 1))
    return cps

TEXT = "Ưỡn ẹo Đường NHỮNG ỳ Ặ ễ ở Ũ ự Tiết kiệm được gần chín mươi phần trăm 0123456789 $%"
MARKS = [0x0300, 0x0301, 0x0303, 0x0309, 0x0323, 0x0302, 0x0306, 0x031B]
for p in sys.argv[1:]:
    cps = cmap(p)
    miss = sorted({ch for ch in TEXT if ch != " " and ord(ch) not in cps})
    mk = [hex(m) for m in MARKS if m not in cps]
    print("%s: %d ma | thieu %d ky tu: %s | thieu dau ghep: %s" % (
        p.split("/")[-1], len(cps), len(miss), "".join(miss) or "-", ",".join(mk) or "-"))
