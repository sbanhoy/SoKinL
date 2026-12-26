import csv,subprocess,os,glob
from concurrent.futures import ThreadPoolExecutor
W='work/2026-12-24-chu-melissaorta/';R=[r for r in csv.DictReader(open(W+'soat/ty-le.tsv'),delimiter='\t')]
def f(a):
    r,k,q=a;v=W+'nguon/'+r['id']+'.mp4'
    if not os.path.exists(v):return 'thiếu '+r['id']
    t=float(r['t_vao'])+(float(r['t_ra'])-float(r['t_vao']))*q
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-ss',f'{t:.3f}','-i',v,'-frames:v','1','-vf','scale=1080:1920:flags=lanczos',f'/tmp/mel-gian/khung/{r["key"]}.{k}.png'],stdin=subprocess.DEVNULL)
with ThreadPoolExecutor(6) as p: ra=list(p.map(f,[(r,k,q) for r in R for k,q in enumerate((.45,.6,.72))]))
print(len(R),len(glob.glob('/tmp/mel-gian/khung/*.png')),set(x for x in ra if x))
