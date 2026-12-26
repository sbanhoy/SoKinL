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
    key,i,d,hop=a;s=unicodedata.normalize('NFC',re.sub(r'\s+',' ',d['chu'])).strip('«» ').replace('’',"'")
    r={'key':key,'chu':s,'mat':str(d.get('gian_chu_em')),'mau':d.get('mau','')[:40]}
    c=so(d.get('co_px',''))
    if not c or not 3<=len(s)<=22 or not re.fullmatch(r"[A-Za-z0-9'$., %?!¡&-]+",s) :return {**r,'bo':'không có cỡ hoặc chữ lạ'}
    loai,px=c
    fs=[] 
    x,y,w,h=hop;x0,y0,x1,y1=max(0,x-40),max(0,y-40),min(1080,x+w+40),min(1920,y+h+40)
    k=min(1,42/px) if px>42 else 1. # chữ thấp chừng 42 px là đủ mịn
    anh=[]
    for q in range(3):
        p=f'/tmp/mel-gian/khung/{key}.{q}.png'
        if os.path.exists(p):
            im=Image.open(p).convert('RGB').crop((x0,y0,x1,y1));im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS);kn,z=kenh(im,str(d.get('mau','')));anh.append(Anh(z))
    if not anh:return {**r,'bo':'không có khung'}
    ft=d.get('font','').lower();tay=any(t in ft for t in ('viết tay','script','thư pháp','bút sắt'))
    if tay:return {**r,'bo':'chữ viết tay'}
    best=[]
    def thu(h,n,ti,g,cac):
        co=max(8,round(px*k/cao(h,n,loai)*ti));t=ve(s,h,n,co,g);t=np.minimum(vien(t*255),25*2) if kn=='v' and t is not None else t;return max((A.khop(t) for A in cac),default=-1) if t is not None else -1
    for h in F:
        for n in F[h][1][::2] if len(F[h][1])>3 else F[h][1]:
            for ti in (.86,.94,1.02,1.1):
                for g in (-.1,-.06,-.02,.02): best.append((thu(h,n,ti,g,anh),h,n,ti,g))
    best.sort(reverse=True)
    tinh=[]
    for (_,h,n0,t0,g0) in best[:4]:
        for n in [m for m in F[h][1] if abs(m-n0)<=110]:
            for ti in (t0-.04,t0-.02,t0,t0+.02,t0+.04):
                for g in np.arange(g0-.03,g0+.031,.01): tinh.append((thu(h,n,ti,g,anh),h,n,round(ti,2),round(float(g),3)))
    tinh=sorted(set(tinh),reverse=True);b=tinh[0]
    # độ chắc: mức giãn 0 kém đi bao nhiêu khi được tự do đổi cỡ
    kh=max(thu(b[1],b[2],b[3]+e,0.,anh) for e in np.arange(-.14,.05,.02))
    return {**r,'diem':round(b[0],3),'ho':b[1],'net':b[2],'ti':b[3],'gian':b[4],'diem_gian0':round(kh,3),'px':px,'kenh':kn}
if __name__=='__main__':
    hop={r['key']:tuple(map(int,r['hop_x,y,w,h'].split(','))) for r in csv.DictReader(open(W+'soat/ty-le.tsv'),delimiter='\t')}
    V=[]
    for f in sorted(glob.glob(W+'soat/mo/*.json')):
        j=json.load(open(f))
        for i,d in enumerate(j['dong']):
            if j['key'] in hop:V.append((j['key'],i,d,hop[j['key']]))
    if len(sys.argv)>1:V=[v for v in V if v[0][:3] in sys.argv[1].split(',')]
    with Pool(8) as p:
        ra=[]
        for r in p.imap_unordered(viec,V):
            ra.append(r)
            if len(sys.argv)>1:print(r)
    json.dump(ra,open('/tmp/mel-gian/'+('thu' if len(sys.argv)>1 else 'ra')+'.json','w'),ensure_ascii=False,indent=0);print('xong',len(ra))
