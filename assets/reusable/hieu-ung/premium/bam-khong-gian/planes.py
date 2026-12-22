import sys,pycolmap,numpy as np,cv2,pathlib
s=sys.argv[1]; fr=[int(x) for x in sys.argv[2].split(',')]
best=max((pycolmap.Reconstruction(str(p)) for p in pathlib.Path(f'sfm/{s}').iterdir() if p.is_dir()),key=lambda r:r.num_reg_images())
cam=list(best.cameras.values())[0]; ims={int(i.name[:4]):i for i in best.images.values()}
P=np.array([p.xyz for p in best.points3D.values() if p.track.length()>=5 and p.error<1.6]); print('pts',len(P))
rng=np.random.default_rng(1); C=np.array([ims[k].projection_center() for k in sorted(ims)]); print('path',np.linalg.norm(np.diff(C,axis=0),axis=1).sum(),'start',C[0].round(2),'end',C[-1].round(2))
scale=np.median(np.linalg.norm(P-C.mean(0),axis=1)); th=0.006*scale
left=np.arange(len(P)); planes=[]
for k in range(8):
    b=None;bn=0
    Q=P[left]
    if len(Q)<60: break
    for _ in range(3000):
        t=Q[rng.choice(len(Q),3,False)]; n=np.cross(t[1]-t[0],t[2]-t[0]); l=np.linalg.norm(n)
        if l<1e-9: continue
        n/=l; d=-n@t[0]; m=abs(Q@n+d)<th; c=m.sum()
        if c>bn: bn=c;b=m
    q=Q[b]; c0=q.mean(0); n=np.linalg.svd(q-c0)[2][2]
    if n@(C.mean(0)-c0)<0:n=-n
    planes.append((n,c0,q)); left=left[~b]; print(k,bn,'n',n.round(3),'c',c0.round(2),'d',round(float(-n@c0),3))
col=[(0,0,255),(0,255,0),(255,0,0),(0,255,255),(255,0,255),(255,255,0),(0,128,255),(255,255,255)]
out=[]
for f in fr:
    im=cv2.imread(f'khung/{s}/{f:04d}.jpg'); 
    T=ims[f].cam_from_world(); T=T.matrix()
    for i,(n,c0,q) in enumerate(planes):
        X=(T[:,:3]@q.T+T[:,3:]).T; X=X[X[:,2]>0]
        for u in cam.img_from_cam(X):
            if 0<u[0]<720 and 0<u[1]<1280: cv2.circle(im,(int(u[0]),int(u[1])),4,col[i],-1)
    out.append(cv2.resize(im,(450,800)))
cv2.imwrite(f'qc/mp-{s}.jpg',np.hstack(out))
np.savez(f'sfm/{s}/planes.npz',n=[p[0] for p in planes],c=[p[1] for p in planes])
