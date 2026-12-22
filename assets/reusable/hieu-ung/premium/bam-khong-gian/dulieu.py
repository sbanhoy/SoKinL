# xuất ma trận 3x3 (mặt phẳng chữ -> màn hình 1080x1920) + đường cắt che khuất cho từng khung
import sys; sys.path.insert(0,'src')
from hinhhoc import *
PX=260.0; S=1.5
K=np.array([[600,0,360],[0,600,640],[0,0,1.]])
def H(T,O,U,V):
    M=K@np.c_[T[:,:3]@U,T[:,:3]@V,T[:,:3]@O+T[:,3]]; M=np.diag([S,S,1])@M@np.diag([1/PX,1/PX,1]); return M/abs(M[2,2])
def pr(T,X):
    Y=T[:,:3]@X+T[:,3]; y=K@Y; return [float(y[0]/y[2]*S),float(y[1]/y[2]*S),float(Y[2])]
from scipy.signal import savgol_filter
from scipy.spatial.transform import Rotation as Rot
def muot(T,w=9):   # lọc rung đường máy: tâm máy + góc quay (Savitzky-Golay bậc 2)
    ks=sorted(T); C=np.array([-T[k][:,:3].T@T[k][:,3] for k in ks]); R0=Rot.from_matrix(T[ks[len(ks)//2]][:,:3])
    r=np.array([(Rot.from_matrix(T[k][:,:3])*R0.inv()).as_rotvec() for k in ks])
    C=savgol_filter(C,w,2,axis=0); r=savgol_filter(r,w,2,axis=0); o={}
    for i,k in enumerate(ks):
        M=(Rot.from_rotvec(r[i])*R0).as_matrix(); o[k]=np.c_[M,-M@C[i]]
    return o
CUA_SO=int(sys.argv[1]) if len(sys.argv)>1 else 11
out={'px':PX,'a':{},'b':{}}
cam,T,P,X=tri('a','af600')
san=8.29; zc=10.7
kn=X['tuong']; q=X['quay']
T=muot(T,CUA_SO)
for i in T:
    t=T[i]; e=lambda *x:np.array(x,float)
    zn=(-t[:,:3].T@t[:,3])[2]+1.2
    out['a'][i]=dict(
      chu=H(t,e(-5.0,san,zc),e(1,0,0),e(0,1,0)).tolist(),
      guong=H(t,e(-5.0,san,zc),e(1,0,0),e(0,-1,0)).tolist(),
      tuong=[pr(t,e(kn[0],-12,kn[2])),pr(t,e(kn[0],san,kn[2])),pr(t,e(kn[0],san,zn))],
      quay=[pr(t,e(q[0],4.0,q[2])),pr(t,e(q[0],san,q[2])),pr(t,e(q[0],san,zn))])
# b: mặt sàn RANSAC, tường qua 2 điểm chân tường
cam,T,P,X=tri('b','bf600')
pl=np.load('sfm/bf600/planes.npz'); n=pl['n'][0]; c=pl['c'][0]; assert abs(n[1])>.9 and n[1]<0,n
px=json.load(open('src/chan_tuong.json')); W=[]
for f,u,v in px:
    h=hit(cam,T[f],[u,v],n,c)[0]; W.append(h); print('chan tuong',f,h.round(2))
W=np.array(W); m=W.mean(0); d=np.linalg.svd(W-m)[2][0]; d=d if d[2]<0 else -d   # d: từ cửa về phía máy
up=n; d=d-(d@up)*up; d/=np.linalg.norm(d); print('huong tuong',d.round(3),'lech',[round(float(np.linalg.norm(np.cross(w-m,d))),3) for w in W])
cua=X['cuaPp']; base=m+d*((cua-m)@d); print('cua->chan tuong',np.linalg.norm(cua-base).round(2))
out_wall=dict(base=base.tolist(),d=d.tolist(),up=up.tolist())
def tri2(ps):
    M=np.zeros((3,3));v=np.zeros(3)
    for f,x,y in ps:
        o,r=ray(cam,T[f],[x,y]); r=r[0]/np.linalg.norm(r[0]); q=np.eye(3)-np.outer(r,r); M+=q; v+=q@o
    x=np.linalg.solve(M,v); print('cua',x.round(2),[np.round(proj(cam,T[f],x)[0][0]-[a,b],1).tolist() for f,a,b in ps]); return x
D=[tri2(p) for p in ([(50,62,373),(88,92,297)],[(50,241,393),(88,341,312)],[(50,240,822),(88,341,905)],[(50,68,838),(88,112,940)])]
ngang=np.cross(up,d); ngang/=np.linalg.norm(ngang); ngang*=np.sign(ngang[0])   # tường cuối phòng ngủ vuông góc với tường hành lang
u,z=proj(cam,T[88],P); m=(u[:,0]>100)&(u[:,0]<290)&(u[:,1]>395)&(u[:,1]<610)&(z>0); nt=np.cross(ngang,up); e=(P[m]-P[m].mean(0))@nt; w0=np.median(P[m],axis=0); print('tuong ngu',m.sum(),w0.round(1),'phan tan',np.percentile(e,[20,80]).round(2))
g=hit(cam,T[88],[224,440],nt,w0)[0]; l=hit(cam,T[88],[112,440],nt,w0)[0]; rong=2*abs((g-l)@ngang); print('rong chu (don vi)',rong.round(2))
T=muot(T,CUA_SO)
out['rong_ngu']=float(rong)
for i in T:
    out['b'][i]=dict(chu=H(T[i],base+d*0.8+up*4.0,d,-n).tolist(),ngu=H(T[i],g-ngang*rong/2,ngang,-up).tolist(),cua=[pr(T[i],x) for x in D])
json.dump(out,open('sfm/du-lieu.json','w')); np.savez('sfm/tuong_b.npz',**{k:np.array(v) for k,v in out_wall.items()})
# kiểm: vẽ lưới lên vài khung
def ve(im,T,O,U,V,w,h,col):
    for a in np.arange(0,w+.1,1):
        p=[pr(T,O+U*a+V*b) for b in (0,h)]; 
        if min(p[0][2],p[1][2])>.3: cv2.line(im,*[tuple(int(np.clip(z,-9e3,9e3)) for z in k[:2]) for k in p],col,2)
    for b in np.arange(0,h+.1,1):
        p=[pr(T,O+U*a+V*b) for a in (0,w)]
        if min(p[0][2],p[1][2])>.3: cv2.line(im,*[tuple(int(np.clip(z,-9e3,9e3)) for z in k[:2]) for k in p],col,2)
ims=[]
_,Ta,_,_=tri('a','af600')
for s,i in [('a',14),('a',50),('a',85),('b',20),('b',45),('b',110)]:
    im=cv2.resize(cv2.imread(f'khung/{s}/{i:04d}.jpg'),(1080,1920)); e=lambda *x:np.array(x,float)
    if s=='a': ve(im,Ta[i],e(-5.2,san,2),e(1,0,0),e(0,0,1),7.6,18,(0,120,255)); ve(im,Ta[i],e(-5,san,zc),e(1,0,0),e(0,-1,0),7.3,5,(0,220,0))
    else: ve(im,T[i],base,d,up,10,12,(0,120,255))
    ims.append(cv2.resize(im,(330,587)))
cv2.imwrite('qc/luoi3d.jpg',np.hstack(ims))
