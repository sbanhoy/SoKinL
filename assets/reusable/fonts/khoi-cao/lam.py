# lam.py: Khối Cao = Inter Tight nghiêng (OFL), chữ t cao bằng chữ h, dấu nháy tròn đuôi cong (lấy từ Inter ss03, nghiêng theo), theo gốc 114 «that's right». Nét 700-760 tĩnh theo tham số.
import os,sys,math
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont as I
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
D=os.path.dirname(os.path.abspath(__file__)); W=int(sys.argv[1]) if len(sys.argv)>1 else 700
t=I(TTFont(D+'/../melissaorta/InterTight-Italic-VF.ttf'),{'wght':W}); g=t['glyf']; cao=g['h'].yMax; xh=g['x'].yMax
def keo(n):
    c=g[n].coordinates; lim=max(y for _,y in c)-5; ng=math.tan(math.radians(9.4)); 
    for i,(x,y) in enumerate(c):
        if y>lim: c[i]=(round(x+(cao-y)*ng),cao)
    for i,(x,y) in enumerate(c):
        if x<260 and y<320: c[i]=(x-36,y)   # chân t gốc rộng hơn về trái
    g[n].recalcBounds(g)
keo('t')
# dấu nháy tròn
u=I(TTFont(D+'/../melissaorta/Inter-VF.ttf'),{'wght':W,'opsz':32}); G=u['GSUB'].table; alt={}
for r in G.FeatureList.FeatureRecord:
    if r.FeatureTag=='ss03':
        for li in r.Feature.LookupListIndex:
            for s in G.LookupList.Lookup[li].SubTable: alt.update(getattr(getattr(s,'ExtSubTable',s),'mapping',{}))
print('ss03',{n:alt.get(n) for n in('quoteright','quoteleft','comma','quotedblright')}, [r.FeatureTag for r in G.FeatureList.FeatureRecord if r.FeatureTag.startswith('ss')][:20])
gs=u.getGlyphSet(); s=2048/u['head'].unitsPerEm; ng=math.tan(math.radians(9.4))
def lay(n,src):
    p=TTGlyphPen(None); rec=DecomposingRecordingPen(gs); gs[src].draw(rec); rec.replay(TransformPen(p,(s,0,s*ng,s,-130,0))); q=p.glyph(); g[n]=q; q.recalcBounds(g); c=u['hmtx'][src]; t['hmtx'][n]=(round(c[0]*s),q.xMin); print(n,src,t['hmtx'][n],q.yMin,q.yMax)
for n in('quoteright',): 
    if alt.get(n): lay(n,alt[n])
for n in('comma','period'): w,l=t['hmtx'][n]; t['hmtx'][n]=(w-130,l)   # «12,5»: số sau dấu phẩy đứng sát hơn
for r in t['name'].names:
    if r.nameID in(1,3,4,6,16,25): t['name'].setName(r.toUnicode().replace('Inter Tight','Khoi Cao VN').replace('InterTight','KhoiCaoVN'),r.nameID,r.platformID,r.platEncID,r.langID)
t['OS/2'].usWeightClass=W; o=f'{D}/KhoiCaoVN-{W}.ttf'; t.save(o); c=t.getBestCmap(); print(o,'thiếu:',[x for x in 'ăâđêôơưĂÂĐÊÔƠƯ'+''.join(map(chr,range(0x1EA0,0x1EFA))) if ord(x) not in c])
