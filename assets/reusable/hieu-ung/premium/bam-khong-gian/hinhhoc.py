import sys; sys.path.insert(0,'src')
from cam import *
import cv2,json
C=json.load(open('src/cham.json'))
def tri(s,name,step=3):
    cam,T,P=load(name); c=C[s]; cur=np.array(list(c['pts'].values()),np.float32)[:,None]; pr=cv2.imread(f"khung/{s}/{c['tu']:04d}.jpg",0); tr={c['tu']:cur[:,0]}
    for i in range(c['tu']+1,c['den']+1):
        g=cv2.imread(f'khung/{s}/{i:04d}.jpg',0); cur,_,_=cv2.calcOpticalFlowPyrLK(pr,g,cur,None,winSize=(41,41),maxLevel=4); pr=g; tr[i]=cur[:,0]
    X={}
    for j,nm in enumerate(c['pts']):
        A=np.zeros((3,3));b=np.zeros(3)
        for i in range(c['tu'],c['den']+1,step):
            u=tr[i][j]
            if 5<u[0]<715 and 5<u[1]<1275:
                o,d=ray(cam,T[i],u); d=d[0]/np.linalg.norm(d[0]); M=np.eye(3)-np.outer(d,d); A+=M;b+=M@o
        X[nm]=np.linalg.solve(A,b)
    return cam,T,P,X
if __name__=='__main__':
    cam,T,P,X=tri('a','af600'); print({k:v.round(2).tolist() for k,v in X.items()})
    for i in range(12,101,8): print(i,(-T[i][:,:3].T@T[i][:,3]).round(2),T[i][2,:3].round(2))
    cam,T,P,X=tri('b','bf600'); print({k:v.round(2).tolist() for k,v in X.items()})
    for i in range(0,101,10): print(i,(-T[i][:,:3].T@T[i][:,3]).round(2),T[i][2,:3].round(2))
