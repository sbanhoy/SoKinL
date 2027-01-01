# lam.py: Khối Bậc = Inter (OFL) với chữ l có đuôi cong (l.ss02) làm mặc định, theo gốc 030 «and I'll», «listing». Giữ đủ trục opsz, wght và dấu Việt.
import os,sys
from fontTools.ttLib import TTFont
D=os.path.dirname(os.path.abspath(__file__)); t=TTFont(os.path.join(D,'../melissaorta/Inter-VF.ttf'))
for b in t['cmap'].tables:
    if ord('l') in b.cmap: b.cmap[ord('l')]='l.ss02'
for r in t['name'].names:
    if r.nameID in(1,3,4,6,16,25): s=r.toUnicode().replace('Inter','KhoiBacVN' if r.nameID in(6,25) else 'Khoi Bac VN'); t['name'].setName(s,r.nameID,r.platformID,r.platEncID,r.langID)
t.save(os.path.join(D,'KhoiBacVN-VF.ttf')); c=t.getBestCmap(); print('thiếu dấu:',[x for x in 'ăâđêôơưĂÂĐÊÔƠƯ'+''.join(map(chr,range(0x1EA0,0x1EFA))) if ord(x) not in c],c[ord('l')])
