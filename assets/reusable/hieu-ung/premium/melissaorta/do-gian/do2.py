import json,re,csv,glob,os,sys,unicodedata
import numpy as np
from PIL import Image,ImageDraw,ImageFont
from multiprocessing import Pool
W='work/2026-12-24-chu-melissaorta/';FD='/tmp/mel-pub/melissaorta/fonts/'
# họ: (tệp, các nét, nghiêng)
F={'InterTight':('InterTight-VF.ttf',(300,400,500,600,700)),'InterTightI':('InterTight-Italic-VF.ttf',(300,400,500,600,700)),
'Poppins800':('PoppinsVN-ExtraBold.ttf',(0,)),'Poppins700':('PoppinsVN-Bold.ttf',(0,)),'Poppins300':('PoppinsVN-Light.ttf',(0,)),'Poppins200':('PoppinsVN-ExtraLight.ttf',(0,)),
'Lexend':('Lexend-VF.ttf',(250,450,680,850)),'Playfair':('PlayfairDisplay-VF.ttf',(400,600,800)),'NotoSerifI':('NotoSerifDisplay-Italic-VF.ttf',(400,600,800)),'Newsreader':('Newsreader-Medium36.ttf',(0,)),'BodoniI':('LibreBodoni-Italic-VF.ttf',(400,600))}
C={}
def font(h,n,co):
    k=(h,n,co)
    if k not in C:
        f=ImageFont.truetype(FD+F[h][0],co)
        if n: f.set_variation_by_axes([n if (a['name'] in (b'Weight','Weight')) else a['default'] for a in f.get_variation_axes()])
        C[k]=f
    return C[k]
def cao(h,n,loai):
    b=font(h,n,1000).getbbox({'hoa':'H','x':'x','len':'h'}[loai],anchor='ls');return -b[1]/1000
def ve(s,h,n,co,g):
    f=font(h,n,co);x=0.;xs=[]
    for i,c in enumerate(s):
        xs.append(x);x+=(f.getlength(s[i:i+2])-f.getlength(s[i+1:i+2]) if i+1<len(s) else f.getlength(c))+g*co
    im=Image.new('L',(int(x+co),int(co*1.7)));d=ImageDraw.Draw(im)
    for c,p in zip(s,xs):
        t=Image.new('L',im.size);ImageDraw.Draw(t).text((p+co*.3,co*1.15),c,font=f,fill=255,anchor='ls');im=Image.fromarray(np.maximum(np.asarray(im),np.asarray(t)))
    b=im.getbbox();
    if not b:return None
    m=3;return np.asarray(im.crop((b[0]-m,b[1]-m,b[2]+m,b[3]+m))).astype(np.float32)/255
def vien(a):
    gy,gx=np.gradient(a);return np.sqrt(gx*gx+gy*gy)
def kenh(im,mau):
    a=np.asarray(im.convert('RGB')).astype(np.float32)
    if 'đảo' in mau or 'chuyển sắc' in mau:return 'v',np.minimum(vien(a.mean(2)),25)*8
    m=re.search(r'#([0-9a-fA-F]{6})',mau)
    if not m:return 'v',np.minimum(vien(a.mean(2)),25)*8
    c=np.array([int(m[1][i:i+2],16) for i in (0,2,4)],np.float32)
    if c.min()>215:return 'm',np.clip((a.min(2)-150)/80,0,1)*255
    return 'm',np.clip(1-np.abs(a-c).max(2)/90,0,1)*255
class Anh:
    def __init__(s,a):
        s.a=a-a.mean();s.H,s.W=a.shape;s.fh,s.fw=[int(2**np.ceil(np.log2(v))) for v in (s.H*1.3,s.W*1.3)]
        s.F=np.fft.rfft2(s.a,(s.fh,s.fw));p=np.pad(s.a.astype(np.float64),((1,0),(1,0)));s.S=p.cumsum(0).cumsum(1);s.Q=(p**2).cumsum(0).cumsum(1)
    def khop(s,t):
        h,w=t.shape
        if h>=s.H or w>=s.W:return -1
        t=t-t.mean();c=np.fft.irfft2(s.F*np.conj(np.fft.rfft2(t,(s.fh,s.fw))),(s.fh,s.fw))[:s.H-h+1,:s.W-w+1]
        q=lambda Z:Z[h:,w:]-Z[:-h,w:]-Z[h:,:-w]+Z[:-h,:-w]
        v=q(s.Q)-q(s.S)**2/(h*w);return float((c/np.sqrt(np.maximum(v,h*w*30)*(t**2).sum())).max())
def so(v):
    v=str(v).replace(',','.')
    for loai,ten in (('hoa','chữ hoa'),('x','chữ x'),('len','nét lên')):
        for r in (rf'{ten}[^\d]{{0,14}}(\d+)',rf'(\d+)(?:\s*px)?\s*\([^)]*{ten}'):
            m=re.search(r,v)
            if m and 12<int(m[1])<500:return loai,int(m[1])
def viec(a):
    key,i,d,hop=a;s=unicodedata.normalize('NFC',re.sub(r'\s+',' ',d['chu'])).strip('«» ').replace('’',"'").replace('…','').strip()
    r={'key':key,'chu':s,'mat':str(d.get('gian_chu_em'))}
    if any(t in d.get('font','').lower() for t in ('viết tay','script','thư pháp','bút sắt')):return {**r,'bo':'chữ viết tay'}
    if len(s.replace(' ',''))<3 or len(s)>26 or not re.fullmatch(r"[A-Za-zÀ-ỹ0-9'$., %?!¡&:/-]+",s):return {**r,'bo':'quá ngắn hoặc không phải chữ'}
    v=str(d.get('co_px','')).replace(',','.');c=so(v)
    if c:cac=[c]
    else:
        n=[float(q) for q in re.findall(r'\d+(?:\.\d+)?',v) if 14<float(q)<420]
        if not n:return {**r,'bo':'không có số cỡ'}
        cac=[(l,n[0]) for l in ('hoa','x','len')]
    x,y,w,h=hop;x0,y0,x1,y1=max(0,x-60),max(0,y-60),min(1080,x+w+60),min(1920,y+h+60)
    k=min(1,36/min(p for _,p in cac));A={'m':[],'v':[]}
    for q in range(8):
        p=f'/tmp/mel-gian/khung/{key}.{q}.png'
        if not os.path.exists(p):continue
        im=Image.open(p).convert('RGB').crop((x0,y0,x1,y1));im=im.resize((max(20,round(im.width*k)),max(20,round(im.height*k))),Image.LANCZOS)
        kn,z=kenh(im,str(d.get('mau','')))
        if kn=='m':A['m'].append(Anh(z))
        A['v'].append(Anh(np.minimum(vien(np.asarray(im.convert('L')).astype(np.float32)),25)*8))
    def thu(kn,h,n,loai,px,ti,g,cc):
        co=max(8,round(px*k/cao(h,n,loai)*ti));t=ve(s,h,n,co,g)
        if t is None:return -1,0
        t=np.minimum(vien(t*255),50) if kn=='v' else t
        return max((X.khop(t),-e) for e,X in enumerate(cc)) if cc else (-1,0)
    ra={}
    for kn in ('m','v'):
        if not A[kn]:continue
        cc=A[kn][::3];b=[]
        for h in F:
            for n in F[h][1][::2] if len(F[h][1])>3 else F[h][1]:
                for loai,px in cac:
                    for ti in np.arange(.72,1.3,.07):
                        for g in (-.09,-.05,-.01,.04):b.append((thu(kn,h,n,loai,px,ti,g,cc)[0],h,n,loai,px,ti,g))
        b.sort(reverse=True);t2=[]
        for (_,h,n0,loai,px,t0,g0) in b[:3]:
            for n in [m for m in F[h][1] if abs(m-n0)<=110]:
                for ti in np.arange(t0-.05,t0+.051,.02):
                    for g in np.arange(g0-.03,g0+.031,.01):t2.append((thu(kn,h,n,loai,px,ti,g,A[kn][::2])[0],h,n,loai,px,round(float(ti),3),round(float(g),3)))
        t2.sort(reverse=True);z=t2[0]
        k0=max(thu(kn,z[1],z[2],z[3],z[4],z[5]*e,0.,A[kn])[0] for e in np.arange(.8,1.11,.03))
        khac=next((q[0] for q in t2 if abs(q[6]-z[6])>.025),0)
        ra[kn]=dict(diem=round(z[0],3),ho=z[1],net=z[2],gian=z[6],co=round(z[4]/cao(z[1],z[2],z[3])*z[5]),diem_gian0=round(k0,3),diem_khac=round(khac,3))
    return {**r,'do':ra}
if __name__=='__main__':
    hop={r['key']:tuple(map(int,r['hop_x,y,w,h'].split(','))) for r in csv.DictReader(open(W+'soat/ty-le.tsv'),delimiter='\t')}
    V=[]
    for f in sorted(glob.glob(W+'soat/mo/*.json')):
        j=json.load(open(f))
        for i,d in enumerate(j['dong']):
            if j['key'] in hop:V.append((j['key'],i,d,hop[j['key']]))
    if len(sys.argv)>1:V=[v for v in V if v[0][:3] in sys.argv[1].split(',')]
    cu={(r['key'],r['chu']) for r in json.load(open('/tmp/mel-gian/ra.json')) if r.get('diem',0)>=.78}
    if len(sys.argv)<2:V=[v for v in V if (v[0],unicodedata.normalize('NFC',re.sub(r'\s+',' ',v[2]['chu'])).strip('«» ').replace('’',"'")) not in cu]
    print(len(V),flush=True)
    with Pool(9) as p:
        ra=[]
        for r in p.imap_unordered(viec,V):
            ra.append(r)
            if len(sys.argv)>1:print(r)
    json.dump(ra,open('/tmp/mel-gian/'+('thu2' if len(sys.argv)>1 else 'ra2')+'.json','w'),ensure_ascii=False,indent=0);print('xong',len(ra))
