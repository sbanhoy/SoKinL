# font-mat35.py <thư mục ra>: KhoiMatVN-Italic-300 (xô 0,1755, W rộng 1,03) và KhoiMatVN-600, từ KhoiBacVN-VF (Inter, OFL)
import sys,os; sys.path[:0]=['35/v3']
import lam35,unicodedata
from fontTools.pens.recordingPen import DecomposingRecordingPen
A=T=C=1440; ra=sys.argv[1]
def lam(w,xo,ten,italic):
    f=lam35.goc(w); g=f['glyf']; m=f.getBestCmap(); nc={}
    hoa={m[ord(c)] for c in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' if ord(c) in m}; cao={m[ord(c)] for c in 'bdhkl'}; t=m[ord('t')]
    print(w,'hoa ghép',[n for n in hoa if g[n].isComposite()],'thường ghép',[n for n in cao|{t} if g[n].isComposite()])
    for n in g.keys():
        q=g[n]
        if q.isComposite() or q.numberOfContours<=0: continue
        k=0
        for i,(x,y) in enumerate(q.coordinates):
            if n in hoa: y=y*C/1490
            elif n in cao and y>1076: y=1056+(y-1056)*(A-1056)/(1490-1056)
            elif n==t and y>1076: y=1056+(y-1056)*(T-1056)/(1344-1056)
            if n==m[ord('W')] and xo: x=x*1.03
            q.coordinates[i]=(round(x+xo*y),round(y))
    dau={m[c] for c in m if unicodedata.category(chr(c))=='Lu' and c>127}
    for n in g.keys():
        q=g[n]
        if not q.isComposite(): continue
        for j,c in enumerate(q.components):
            if not hasattr(c,'x'): print('neo điểm',n); continue
            if n in dau and j>0 and c.y>=0: c.y-=50
            c.x=round(c.x+xo*c.y)
    for n in g.keys():
        if g[n].numberOfContours: g[n].recalcBounds(g)
    if xo: n=m[ord('W')]; a,_=f['hmtx'][n]; f['hmtx'][n]=(round(a*1.03),g[n].xMin)
    for n in g.keys():
        if g[n].numberOfContours: f['hmtx'][n]=(f['hmtx'][n][0],g[n].xMin)
    for r in f['name'].names:
        if r.nameID in(1,16): r.string='Khoi Mat VN'
        elif r.nameID in(4,): r.string=f'Khoi Mat VN {w}'
        elif r.nameID==6: r.string=ten
    f['OS/2'].usWeightClass=w
    thieu=[c for c in 'ạảãàáâậầấẩẫăắằặẳẵđêếềệểễôốồộổỗơớờợởỡưứừựửữíìỉĩịúùủũụýỳỷỹỵĐÂĂÊÔƠƯẤỐỘ²' if ord(c) not in m]; print('thiếu',thieu)
    f.save(f'{ra}/{ten}.ttf')
lam(300,.1755,'KhoiMatVN-Italic-300',1); lam(600,0,'KhoiMatVN-600',0)
