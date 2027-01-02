# lam.py <ra.ttf>: KhoiSanVN-900 = Kumbh Sans 900 (OFL) làm đậm 24/2048 + chữ G, S và bộ dấu Montserrat 800 (OFL)
import sys,unicodedata; sys.path.insert(0,'40'); from thuve import *
from fontTools import subset
D=24; f=inst(TTFont('40/full/KumbhSans-VF.ttf'),{'wght':900,'YOPQ':None}); m=inst(TTFont(MO),{'wght':800})
giu=[c for c in f.getBestCmap() if c<0x250 or 0x2010<=c<=0x2044 or c in(0x20AB,0x20AC,0x2122,0x2212)]
o=subset.Options(); o.layout_features=['kern']; o.glyph_names=True; o.notdef_outline=True; s=subset.Subsetter(o); s.populate(unicodes=giu); s.subset(f)
cf,cm=dict(f.getBestCmap()),m.getBestCmap(); gf,gm=f.getGlyphSet(),m.getGlyphSet(); cap=f['glyf'][cf[ord('H')]].yMax; xh=f['glyf'][cf[ord('x')]].yMax; k=cap/700; kx0=k
giua=lambda b:(b[0]+b[2])/2
def nen(ch):
    n=cf[ord(ch)] if ch!='ı' else cf[0x131]; p=duong(gf,n)
    if ch in 'GS': b0=p.bounds; q=duong(gm,cm[ord(ch)]); b=q.bounds; kx=(b0[2]-b0[0])/(b[2]-b[0]); p=duong(gm,cm[ord(ch)],(kx,0,0,k,b0[0]-b[0]*kx,0))
    return p
VN=[a for a in map(chr,range(0xC0,0x1EFA)) if (lambda z:len(z)>1 and z[0] in 'aeiouyAEIOUY' and all(c in '\u0300\u0301\u0302\u0303\u0306\u0309\u0323\u031b' for c in z[1:]))(unicodedata.normalize('NFD',a)) and ord(a) in cm]
moi={}; rong={}
for n in f.getGlyphOrder(): moi[n]=duong(gf,n); rong[n]=f['hmtx'][n][0]
for ch in 'GS': moi[cf[ord(ch)]]=nen(ch)
ten={}
for a in VN:
    z=unicodedata.normalize('NFD',a); g=z[0]; g1='ı' if g=='i' and z[1:]!='\u0323' else g
    if g1=='ı' and 0x131 not in cf: print('thiếu ı'); continue
    B=nen(g1); K=(k,0,0,k,0,0); Dm=duong(gm,cm[0x131] if g1=='ı' else cm[ord(g)],K); C=duong(gm,cm[ord(a)],K); M=pathops.op(C,Dm,pathops.PathOp.DIFFERENCE,fix_winding=True); moc='\u031b' in z
    hg=cap if g.isupper() else xh; hgm=Dm.bounds[3]; o=pathops.Path(); B.draw(o.getPen(glyphSet=None)); w=f['hmtx'][cf[0x131] if g1=='ı' else cf[ord(g)]][0]; co=False
    for ct in M.contours:
        q=pathops.Path(); ct.draw(q.getPen(glyphSet=None)); b=q.bounds
        if abs(q.area)<1500: continue
        la_moc=moc and b[0]>giua(Dm.bounds) and b[2]>Dm.bounds[2]-30 and b[1]<hgm and b[1]>0
        if la_moc: dx=B.bounds[2]-Dm.bounds[2]-6; dy=hg-hgm if g not in 'iI' else 0; co=True
        else: dx=giua(B.bounds)-giua(Dm.bounds); dy=0 if b[3]<hgm*.5 else (hg-hgm)*(1 if g.islower() else 0)
        # dấu nặng: nằm sàn thì bị kéo xiên ra xa chân chữ, nên ép dẹt và kéo sát chân (khe 0,035 em)
        if b[3]<0 and not la_moc: day=B.bounds[1]; q.draw(TransformPen(o.getPen(glyphSet=None),(1.08,0,0,.78,dx-.08*giua(b),min(0,day)-.035*2048-b[3]*.78)))
        else: q.draw(TransformPen(o.getPen(glyphSet=None),(1,0,0,1,dx,dy)))
    if moc:
        w+=max(0,C.bounds[2]-Dm.bounds[2])*.6
        if not co: print('KHÔNG THẤY MÓC',a)
    o.simplify(fix_winding=True); n=cf.get(ord(a)) or 'uni%04X'%ord(a); ten[a]=n; moi[n]=o; rong[n]=w
thu=f.getGlyphOrder()[:]+[n for n in moi if n not in f.getGlyphOrder()]; f.setGlyphOrder(thu); e=cap/(cap+D)
for n,p in moi.items():
    g=ghi(dam(p,D),(1,0,0,e,0,D/2*e)); f['glyf'][n]=g; g.recalcBounds(f['glyf']); f['hmtx'][n]=(round(rong[n]),getattr(g,'xMin',0) if g.numberOfContours else 0)
for t in f['cmap'].tables:
    if t.isUnicode(): t.cmap.update({ord(a):n for a,n in ten.items()})
for r in f['name'].names:
    if r.nameID in(1,4,16): r.string='Khoi San VN'
    if r.nameID==6: r.string='KhoiSanVN-900'
for t in ('fpgm','prep','cvt ','gasp','STAT','GDEF','GSUB','HVAR','MVAR','DSIG','avar'):
    if t in f: del f[t]
f['maxp'].numGlyphs=len(thu); f['hhea'].ascent=max(f['hhea'].ascent,2250); f['OS/2'].usWinAscent=max(f['OS/2'].usWinAscent,2250); f.save(sys.argv[1]); c=f.getBestCmap(); print(len(ten),'chữ Việt; cap',cap,'kern','GPOS' in f or 'kern' in f,'thiếu',[x for x in 'ĂÂĐÊÔƠƯẠẢẤẦẨẪẬẮẰẲẴẶẸẺẼẾỀỂỄỆỈỊỌỎỐỒỔỖỘỚỜỞỠỢỤỦỨỪỬỮỰỲỴỶỸđưạộ0123456789.,-%²' if ord(x) not in c])
