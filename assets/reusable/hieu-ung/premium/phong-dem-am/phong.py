# phòng tối ấm có phối cảnh thật: dò tia từng điểm ảnh vào 3 mặt phẳng (tường sau xoay 14 độ, tường trái, trần có khe đèn hắt)
import numpy as np,cv2,sys
W,H=1296,2304  # rộng hơn khung 1,2 lần để trôi máy
f=1500.0;cx,cy=W/2,H*0.5
u,v=np.meshgrid(np.arange(W),np.arange(H)); d=np.stack([(u-cx)/f,(v-cy)/f,np.ones_like(u,float)],-1)
yaw=np.radians(14); nb=np.array([np.sin(yaw),0,-np.cos(yaw)]); tb=np.array([np.cos(yaw),0,np.sin(yaw)])
def mp(n,p): 
    dn=d@n; t=np.where(abs(dn)>1e-6,(np.array(p)@n)/np.where(abs(dn)>1e-6,dn,1),1e9); return np.where(t>0.05,t,1e9)
P0=np.array([0,0,3.2]); tB=mp(nb,P0)
corner=P0-tb*1.02; nl=np.array([tb[0],0,tb[2]]); tL=mp(nl,corner)
tC=mp(np.array([0,1.,0]),[0,-1.62,0])
t=np.minimum(np.minimum(tB,tL),tC); X=d*t[...,None]; k=np.where(t==tC,2,np.where(t==tL,1,0))
s=np.where(k==1,((X-corner)@nb),(X-corner)@tb); y=X[...,1]
rng=np.random.default_rng(3)
def nhieu(a,b,sc,oc=5):
    o=np.zeros_like(a)
    for i in range(oc):
        g=rng.standard_normal((256,256)).astype(np.float32); g=cv2.GaussianBlur(g,(0,0),1.1,borderType=cv2.BORDER_WRAP) if False else cv2.GaussianBlur(np.tile(g,(3,3)),(0,0),1.1)[256:512,256:512]; g/=g.std()
        q=2**i*sc; o+=cv2.remap(np.tile(g,(2,2)),((a*q)%256).astype(np.float32),((b*q)%256).astype(np.float32),cv2.INTER_LINEAR)*0.55**i
    return o
b=nhieu(s*60+400,y*60+400,.55,5); gy=np.gradient(b,axis=0); bump=np.clip(1-gy*0.55,0.6,1.5)
kc=y+1.62  # cách trần
den=1.25*np.exp(-kc/0.30)+0.42*np.exp(-kc/1.05)               # khe đèn hắt chạy dọc trần
den*=np.where(k==1,0.62,1)*np.clip(1.06-0.20*np.abs(s-0.9),.45,1.1)
q=np.stack([X[...,0]-0.95,X[...,1]-0.55,X[...,2]-2.9],-1); r2=(q**2).sum(-1); den+=0.30*0.12/(0.12+r2)      # đèn bàn khuất sau vai phải
goc=np.exp(-np.abs(s)/0.10); den*=1-0.38*goc*(k<2)            # góc tường tối
L=den*bump*0.62+0.022
tr=0.30*np.exp(-np.abs(X[...,2]-3.0)/0.5)+0.03; L=np.where(k==2,tr,L)
al=np.array([1.0,0.70,0.44]); im=L[...,None]*al
im=im/(1+im*0.35); im=np.clip(im,0,1)**np.array([0.86,0.95,1.06])*1.05
im=im*np.array([1,0.985,0.95]); im=cv2.GaussianBlur(im.astype(np.float32),(0,0),2.2)   # nền ngoài vùng nét
im+=rng.normal(0,0.006,im.shape)
cv2.imwrite(sys.argv[1],(np.clip(im,0,1)[...,::-1]*255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,95]); print(im.mean(),im.max())
