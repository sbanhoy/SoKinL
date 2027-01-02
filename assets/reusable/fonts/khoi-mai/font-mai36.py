# font-mai36.py <thư mục ra> [nét đứng] [nét nghiêng]: KhoiMaiVN-<nét> (thân KhoiBacVN-VF opsz 14 = Inter, l đuôi cong) và KhoiMaiVN-Italic-<nét> (thân Inter Tight nghiêng): đầu nét e, g cắt ngang, nét cao nghiêng thêm 20, khe riêng từng chữ đo theo gốc 111. OFL.
import sys,unicodedata
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont as iv
F='../../2026-12-24-chu-melissaorta/ma-89/so-sanh/pub/melissaorta/fonts/'
ra=sys.argv[1]; WD=int((sys.argv+['']*3)[2] or 770); WN=int((sys.argv+['']*3)[3] or 500)
VIET='ạảãàáâậầấẩẫăắằặẳẵđêếềệểễéèẻẽẹôốồộổỗơớờợởỡóòỏõọưứừựửữíìỉĩịúùủũụýỳỷỹỵĐÂĂÊÔƠƯẤỐỘ²'
def lam(goc,truc,w,ten,sua,khe,cao=0):
    f=iv(TTFont(F+goc),truc); g=f['glyf']; m=f.getBestCmap(); hm=f['hmtx']
    for c,ds in sua.items():
        q=g[m[ord(c)]]; assert not q.isComposite()
        for i,cu,moi in ds:
            x,y=q.coordinates[i]; assert abs(x-cu[0])<40 and abs(y-cu[1])<40,(c,i,x,y); q.coordinates[i]=moi
    if cao:
        hoa={m[ord(c)] for c in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'}; dai={m[ord(c)] for c in 'bdhkl'}
        for n in hoa|dai:
            q=g[n]
            if q.isComposite(): print('ghép, bỏ qua',n); continue
            for i,(x,y) in enumerate(q.coordinates):
                if n in hoa and y>0: d=cao*y/1490
                elif n in dai and y>1140: d=cao*(y-1140)/350
                else: continue
                q.coordinates[i]=(round(x+d*.168),round(y+d))
    nen=lambda u:unicodedata.normalize('NFD',chr(u))[0].replace('đ','d').replace('Đ','D')
    xong=set()
    for u,n in m.items():
        b=nen(u)
        if n in xong: continue
        if b in khe: hm[n]=(hm[n][0]+round(khe[b]*2048),hm[n][1]); xong.add(n)
        if cao and len(unicodedata.normalize('NFD',chr(u)))>1 and b.isupper() and g[n].isComposite():
            for k in g[n].components[1:]:
                if hasattr(k,'y') and k.y>=0: k.y+=cao
    for n in g.keys():
        if g[n].numberOfContours: g[n].recalcBounds(g); hm[n]=(hm[n][0],g[n].xMin)
    for r in f['name'].names:
        if r.nameID in(1,16): r.string='Khoi Mai VN'
        elif r.nameID==4: r.string=f'Khoi Mai VN {w}'
        elif r.nameID==6: r.string=ten
    f['OS/2'].usWeightClass=w; print(ten,'thiếu',[c for c in VIET if ord(c) not in m]); f.save(f'{ra}/{ten}.ttf')
import json
q=TTFont(F+'KhoiBacVN-VF.ttf'); q=iv(q,dict(opsz=14,wght=WD)); e=q['glyf'][q.getBestCmap()[ord('e')]]
if len(sys.argv)>4: print([(i,round(x),round(y)) for i,(x,y) in enumerate(e.coordinates)]); sys.exit()
K=json.load(open('36/v3/khe.json')) if __import__('os').path.exists('36/v3/khe.json') else {'d':{},'n':{}}
lam('KhoiBacVN-VF.ttf',dict(opsz=14,wght=WD),WD,f'KhoiMaiVN-{WD}',{'e':[(35,e.coordinates[35],(815,368)),(36,e.coordinates[36],(1128,368))]},K['d'])
lam('InterTight-Italic-VF.ttf',dict(wght=WN),WN,f'KhoiMaiVN-Italic-{WN}',{'e':[(35,(803,321),(815,362)),(36,(1004,274),(1022,362))],'g':[(4,(-29,-189),(-24,-82)),(5,(172,-112),(180,-82))]},K['n'],20)
