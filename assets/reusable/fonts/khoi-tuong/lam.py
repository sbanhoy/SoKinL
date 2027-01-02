# lam.py <ra.ttf> [nghiêng=.224] [ép=.993]: KhoiTuongVN-Italic-700 = Stack Sans Text 700 (OFL) + bộ dấu PoppinsVN-Bold (OFL), nâng đầu t ngang đầu h, kéo nghiêng
import sys,unicodedata,pathops
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
ra=sys.argv[1]; NG,EP=[float(x) for x in (sys.argv[2:]+['.224','.993'][len(sys.argv)-2:])]
f=TTFont('39/stack/s700.ttf'); d=TTFont('../../2026-12-24-chu-melissaorta/ma-89/so-sanh/pub/melissaorta/fonts/PoppinsVN-Bold.ttf')
cf,cd=dict(f.getBestCmap()),d.getBestCmap(); tt=f['glyf'][cf[ord('t')]]; hh=f['glyf'][cf[ord('h')]].yMax; Y=sorted({y for _,y in tt.coordinates}); xp=max(x for x,y in tt.coordinates if y>440); print('t',list(tt.coordinates),'h cao',hh)
for i,(x,y) in enumerate(tt.coordinates):
    if y>600: tt.coordinates[i]=(x,round(hh-6+(y-tt.yMax)))
    elif y>400 and x>=xp-2: tt.coordinates[i]=(x+16,y)
for i,(x,y) in enumerate(tt.coordinates): tt.coordinates[i]=(x+9,y)
aa=f['glyf'][cf[ord('a')]]; x0=min(x for x,y in aa.coordinates if y<330)
def bung(ps): return [(x-14 if (y<330 and x<x0+150) else x,y) for x,y in ps]   # bụng a nở trái 14
aa.coordinates[:]=type(aa.coordinates)(bung(aa.coordinates))
gf,gd=f.getGlyphSet(),d.getGlyphSet()
def duong(gs,n,T=(1,0,0,1,0,0)):
    p=pathops.Path(); q=DecomposingRecordingPen(gs); gs[n].draw(q); q.replay(TransformPen(p.getPen(glyphSet=None),T)); p.simplify(fix_winding=True,keep_starting_points=False); return p
def giua(p): b=p.bounds; return (b[0]+b[2])/2
VN=[a for a in map(chr,range(0xC0,0x1EFA)) if (lambda z:z and z[0] in 'aeiouydAEIOUYD' and all(c in '\u0300\u0301\u0302\u0303\u0306\u0309\u0323\u031b' for c in z[1:]) and len(z)>1)(unicodedata.normalize('NFD',a)) and ord(a) in cd]
ket={}
for a in VN:
    z=unicodedata.normalize('NFD',a); g=z[0]; 
    if g=='i': b0,bd=cf.get(0x131),cd.get(0x131)
    else: b0,bd=cf[ord(g)],cd[ord(g)]
    nang=z[1:]=='\u0323'
    if g=='i' and nang: b0,bd=cf[ord('i')],cd[ord('i')]
    B=duong(gf,b0); D=duong(gd,bd); rong=gf[b0].width; C=duong(gd,cd[ord(a)]); moc='\u031b' in z
    # phần dấu = chữ Poppins có dấu trừ chữ gốc Poppins
    M=pathops.op(C,D,pathops.PathOp.DIFFERENCE,fix_winding=True); M2=pathops.Path(); mocP=pathops.Path()
    for ct in M.contours:
        q=pathops.Path(); ct.draw(q.getPen(glyphSet=None)); 
        if abs(q.area)<250: continue
        if moc and q.bounds[0]>giua(D) and q.bounds[1]<(760 if g.isupper() else 640) and q.bounds[3]>(480 if g=='u' or g=='o' else 560) and (q.bounds[2]>D.bounds[2]-12): ct.draw(mocP.getPen(glyphSet=None))
        else: ct.draw(M2.getPen(glyphSet=None))
    dx=giua(B)-giua(D); o=pathops.Path(); B.draw(o.getPen(glyphSet=None)); q=DecomposingRecordingPen(None); M2.draw(q); q.replay(TransformPen(o.getPen(glyphSet=None),(1,0,0,1,dx,0)))
    if moc:
        ex=B.bounds[2]-D.bounds[2]; q=DecomposingRecordingPen(None); mocP.draw(q); q.replay(TransformPen(o.getPen(glyphSet=None),(1,0,0,1,ex-3,0))); q2=DecomposingRecordingPen(None); mocP.draw(q2); q2.replay(TransformPen(o.getPen(glyphSet=None),(1,0,0,1,ex+3,0))); rong+=max(0,gd[cd[ord(a)]].width-gd[bd].width)*.55
        if not list(mocP.contours): print('KHÔNG THẤY MÓC',a)
    o.simplify(fix_winding=True); ket[a]=(o,round(rong))
thu=f.getGlyphOrder()[:]; ten={}
def ghi(p,T):
    t=TTGlyphPen(None); c=Cu2QuPen(t,.6,reverse_direction=False); p.draw(TransformPen(c,T)); return t.glyph()
T=(EP,0,NG,1,0,0); moi={}; rongm={}
gf=f.getGlyphSet(); so=TTFont('39/t-760-0.ttf'); gs=so.getGlyphSet(); cs=so.getBestCmap()   # chữ số dáng Archivo 760
for n in thu: moi[n]=ghi(duong(gf,n),T); rongm[n]=gf[n].width
for c in '0123456789': n=cf[ord(c)]; moi[n]=ghi(duong(gs,cs[ord(c)]),(1,0,0,1,0,0)); rongm[n]=gs[cs[ord(c)]].width/EP
for c in ',.': rongm[cf[ord(c)]]+=62   # dấu phẩy, dấu chấm trong số («2,5») khỏi dính chữ số sau khi siết -0,071
for a,(p,w) in ket.items():
    n=cf.get(ord(a)) or 'uni%04X'%ord(a); ten[a]=n; moi[n]=ghi(p,T); rongm[n]=w
    if n not in thu: thu.append(n)
f.setGlyphOrder(thu)
for n,g in moi.items():
    f['glyf'][n]=g; g.recalcBounds(f['glyf']); f['hmtx'][n]=(round(rongm[n]*EP),getattr(g,'xMin',0) if g.numberOfContours else 0)
for t in f['cmap'].tables:
    if t.isUnicode(): t.cmap.update({ord(a):n for a,n in ten.items()})
for r in f['name'].names:
    if r.nameID in(1,4,16): r.string='Khoi Tuong VN'
    if r.nameID==6: r.string='KhoiTuongVN-Italic-700'
for t in ('fpgm','prep','cvt ','gasp','STAT','GDEF','GSUB','HVAR','MVAR'):
    if t in f: del f[t]
f['maxp'].numGlyphs=len(thu); f['hhea'].ascent=max(f['hhea'].ascent,1050); f.save(ra); print(ra,len(ket),'chữ Việt; thiếu',[c for c in 'ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ' if c not in ten and ord(c) not in cf])
