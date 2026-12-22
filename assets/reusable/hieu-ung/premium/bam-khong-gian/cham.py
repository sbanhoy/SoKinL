import sys; sys.path.insert(0,'src')
from cam import *
import cv2,json
s=sys.argv[1]; name=sys.argv[2]
cfg={'a':(14,{'quay':(0,0)},0)}
C=json.load(open('src/cham.json'))[s]; st0=C['tu']; 
try: cam,T,P=load(name)
except Exception as e: print(name,'loi',e); sys.exit()
cur=np.array(list(C['pts'].values()),np.float32)[:,None]; pr=cv2.imread(f'khung/{s}/{C["tu"]:04d}.jpg',0); tr={st0:cur[:,0].copy()}
for i in range(st0+1,C['den']+1):
    g=cv2.imread(f'khung/{s}/{i:04d}.jpg',0); n,_,_=cv2.calcOpticalFlowPyrLK(pr,g,cur,None,winSize=(41,41),maxLevel=4); cur=n;pr=g;tr[i]=cur[:,0].copy()
X=[];E=[]
for j,nm in enumerate(C['pts']):
    A=np.zeros((3,3));b=np.zeros(3);use=[]
    for i in range(st0,C['den']+1,3):
        u=tr[i][j]
        if i not in T or not(5<u[0]<715 and 5<u[1]<1275): continue
        o,d=ray(cam,T[i],u); d=d[0]/np.linalg.norm(d[0]); M=np.eye(3)-np.outer(d,d); A+=M;b+=M@o; use.append(i)
    x=np.linalg.solve(A,b); X.append(x); E.append(np.nanmean([np.linalg.norm(proj(cam,T[i],x)[0][0]-tr[i][j]) for i in use]))
X=np.array(X);c=X.mean(0);n=np.linalg.svd(X-c)[2][2];n*=-np.sign(n[1]);h=[float((-T[i][:,:3].T@T[i][:,3]-c)@n) for i in sorted(T)]
print(name,'reg',len(T),'pts',len(P),'f',cam.params.round(3),'| loi px',np.round(E,1),'| n',n.round(3),'du/cao',np.round(((X-c)@n)/np.mean(h),3),'cao min/max/tb',round(min(h),2),round(max(h),2),round(np.mean(h),2))
