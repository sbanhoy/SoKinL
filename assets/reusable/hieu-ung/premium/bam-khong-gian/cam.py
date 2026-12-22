import pycolmap,numpy as np,pathlib
def load(s):
    r=max((pycolmap.Reconstruction(str(p)) for p in pathlib.Path(f'sfm/{s}').iterdir() if p.is_dir()),key=lambda r:r.num_reg_images())
    cam=list(r.cameras.values())[0]; T={int(i.name[:4]):i.cam_from_world().matrix() for i in r.images.values()}
    P=np.array([p.xyz for p in r.points3D.values() if p.track.length()>=5 and p.error<1.6]); return cam,T,P
def proj(cam,T,X):
    X=np.atleast_2d(X); Y=X@T[:,:3].T+T[:,3]; u=np.full((len(X),2),np.nan); ok=Y[:,2]>.05
    if ok.any(): u[ok]=cam.img_from_cam(Y[ok])
    return u,Y[:,2]
def ray(cam,T,px):
    xy=cam.cam_from_img(np.atleast_2d(np.array(px,float))); d=np.c_[xy,np.ones(len(xy))]@T[:,:3]; o=-T[:,:3].T@T[:,3]; return o,d
def hit(cam,T,px,n,c):
    o,d=ray(cam,T,px); t=((c-o)@n)/(d@n); return o+d*t[:,None]
