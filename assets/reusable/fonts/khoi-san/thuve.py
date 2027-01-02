# thử biến thể Kumbh: YOPQ, làm đậm thêm (đơn vị 2048), G/S lấy từ Montserrat
import pathops,sys,itertools
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont as inst
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
MO='../../2026-12-24-chu-melissaorta/ma-89/so-sanh/pub/melissaorta/fonts/Montserrat-VF.ttf'
def duong(gs,n,T=(1,0,0,1,0,0)):
    p=pathops.Path(); q=DecomposingRecordingPen(gs); gs[n].draw(q); q.replay(TransformPen(p.getPen(glyphSet=None),T)); p.simplify(fix_winding=True,keep_starting_points=False); return p
def dam(p,d):
    if not d: return p
    s=pathops.Path(); p.draw(s.getPen(glyphSet=None)); s.stroke(d,pathops.LineCap.BUTT_CAP,pathops.LineJoin.MITER_JOIN,4); o=pathops.op(p,s,pathops.PathOp.UNION,fix_winding=True); return o
def ghi(p,T=(1,0,0,1,0,0)): t=TTGlyphPen(None); p.draw(TransformPen(Cu2QuPen(t,1.,reverse_direction=False),T)); return t.glyph()
if __name__=='__main__':
    for y,d,mw in itertools.product((None,160,200,240),(0,24,48),(0,800)):
        f=inst(TTFont('40/full/KumbhSans-VF.ttf'),{'wght':900,'YOPQ':y} if y else {'wght':900,'YOPQ':None}); c=f.getBestCmap(); gs=f.getGlyphSet(); N={}
        cap=f['glyf'][c[ord('H')]].yMax
        for ch in 'NEIGHBORDS': N[ch]=dam(duong(gs,c[ord(ch)]),d)
        if mw:
            m=inst(TTFont(MO),{'wght':mw}); mc=m.getBestCmap(); mg=m.getGlyphSet(); k=cap/700
            for ch in 'GS':
                w=f['hmtx'][c[ord(ch)]][0]; q=duong(mg,mc[ord(ch)]); b0=duong(gs,c[ord(ch)]).bounds; b=q.bounds; kx=(b0[2]-b0[0])/(b[2]-b[0]); N[ch]=dam(duong(mg,mc[ord(ch)],(kx,0,0,k,b0[0]-b[0]*kx,0)),d)
        # làm đậm thì nén lại chiều cao hoa
        for ch,p in N.items(): f['glyf'][c[ord(ch)]]=ghi(p,(1,0,0,cap/(cap+d),0,d/2*cap/(cap+d)))
        for t in ('GSUB','GPOS'):
            if t=='GSUB' and t in f: del f[t]
        f.save(f'40/gf/x-{y or 0}-{d}-{mw}.ttf')
