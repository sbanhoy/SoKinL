# lam35.py: dựng KhoiMat từ KhoiBacVN-VF (Inter, l có chân): hạ nét đứng cao b d đ h k l (A), nâng chữ t (T), chữ hoa (C). lam(nét,A,T,C,ra)
import os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont as iv
G=os.path.expanduser('~/melissa-ws/work/2026-12-24-chu-melissaorta/ma-89/so-sanh/pub/melissaorta/fonts/KhoiBacVN-VF.ttf')
if not os.path.exists(G): G=os.path.expanduser('~/sokinl-ws/skills/ds-review-bds-moi/remotion/public/melissaorta/fonts/KhoiBacVN-VF.ttf')
_C={}
def goc(w):
    if w not in _C:
        f=TTFont(G); ax={a.axisTag for a in f['fvar'].axes}; f=iv(f,{k:v for k,v in dict(opsz=32,wght=w).items() if k in ax}); p=f'/tmp/b35/kb{w}.ttf'; f.save(p); _C[w]=p
    return TTFont(_C[w])
def lam(w,A=1490,T=1344,C=1490,ra=None,ten=None):
    if not ra and os.path.exists(f'/tmp/b35/km{w}-{A}-{T}-{C}.ttf'): return f'/tmp/b35/km{w}-{A}-{T}-{C}.ttf'
    f=goc(w); g=f['glyf']; m=f.getBestCmap()
    def keo(c,tu,den,tran=1056):
        n=m.get(ord(c)); 
        if n is None: return
        q=g[n]
        if q.isComposite(): return
        for i,(x,y) in enumerate(q.coordinates):
            if y>(tran+20 if c.islower() else -99): q.coordinates[i]=(x,round(tran+(y-tran)*(den-tran)/(tu-tran))) if c.islower() else (x,round(y*C/1490))
        q.recalcBounds(g)
    for c in 'bdhklđ': keo(c,1490,A)
    keo('t',1344,T)
    if C!=1490:
        for c in 'WSVTH': keo(c,1490,C)
    ra=ra or f'/tmp/b35/km{w}-{A}-{T}-{C}.ttf'; f.save(ra); return ra
if __name__=='__main__':
    import sys; f=goc(300); print([ (t.axisTag) for t in TTFont(G)['fvar'].axes]); m=f.getBestCmap(); print('thiếu',[c for c in 'ạảãàáâậầấẩẫăắằặẳẵđêếềệểễôốồộổỗơớờợởỡưứừựửữĐ²' if ord(c) not in m]); print(f['glyf'][m[ord('đ')]].isComposite())
