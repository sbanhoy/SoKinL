import numpy as np, wave
SR=48000
with wave.open('public/audio/v2-mix.wav','rb') as w:
    ch=w.getnchannels(); n=w.getnframes()
    x=np.frombuffer(w.readframes(n),dtype='<i2').astype(np.float32)/32768
    x=x.reshape(-1,ch)
N=len(x)
rng=np.random.default_rng(5)

def add(sig, at, gain=1.0):
    i=int(at*SR); j=min(N,i+len(sig))
    if i<N: x[i:j]+=np.stack([sig[:j-i],sig[:j-i]],axis=1)*gain

# marker scratch at the strike-through (~0.42s)
n=int(0.22*SR); t=np.arange(n)/SR
noise=rng.standard_normal(n)
hp=np.diff(np.concatenate([[0.0],noise]))
scratch=hp*np.exp(-t*30)*0.10
add(scratch,0.40,1.0)

# soft ding when 44,4% appears (~3.15s)
n=int(0.6*SR); t=np.arange(n)/SR
ding=(np.sin(2*np.pi*1900*t)+0.5*np.sin(2*np.pi*2850*t))*np.exp(-t*7)*0.055
add(ding,3.15,1.0)

# gentle gain to avoid clipping
m=np.max(np.abs(x)); x=x*(0.95/m if m>0 else 1)
with wave.open('public/audio/v3-mix.wav','wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes())
print('v3-mix.wav', x.shape, float(np.max(np.abs(x))))
