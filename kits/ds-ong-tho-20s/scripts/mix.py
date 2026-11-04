import numpy as np, wave, os

SR = 48000
DUR = 20.0
N = int(SR * DUR)
rng = np.random.default_rng(11)

def read_wav(path):
    with wave.open(path, 'rb') as w:
        ch = w.getnchannels(); sw = w.getsampwidth(); sr = w.getframerate(); n = w.getnframes()
        data = np.frombuffer(w.readframes(n), dtype='<i2').astype(np.float32)/32768.0
        if ch > 1: data = data.reshape(-1, ch)
        return data, sr, ch

def to_stereo(x):
    if x.ndim == 1: return np.stack([x, x], axis=1)
    return x

def trim(x, thresh=0.008):
    idx = np.where(np.abs(x) > thresh)[0]
    if len(idx) == 0: return x
    a = max(0, idx[0]-int(0.03*SR))
    b = min(len(x), idx[-1]+int(0.08*SR))
    return x[a:b]

def env_follow(x, atk=0.02, rel=0.18):
    # simple one-pole envelope
    e = np.zeros_like(x)
    a = 1 - np.exp(-1/(SR*atk)); r = 1 - np.exp(-1/(SR*rel))
    v = 0.0
    for i, s in enumerate(np.abs(x)):
        target = s
        coef = a if target > v else r
        v = v + coef*(target-v)
        e[i] = v
    return e

def norm(x, peak=0.94):
    m = np.max(np.abs(x))
    return x * (peak/m) if m > 1e-9 else x

beat, sr, ch = read_wav('public/audio/beat.wav')
beat = to_stereo(beat)
if sr != SR:
    raise SystemExit(f'beat sr {sr}')

vo = np.zeros(N, dtype=np.float32)
starts = {
    '01': 0.30,
    '02': 2.70,
    '03': 6.00,
    '04': 12.00,
    '06': 14.00,
    '05': 17.00,
}
for name, at in starts.items():
    x, _, _ = read_wav(f'_tmp/gtts/proc/{name}.wav')
    x = trim(x)
    x = norm(x, 0.90)
    i = int(at*SR); j = min(N, i+len(x))
    vo[i:j] += x[:j-i]

# Duck beat under VO
ve = env_follow(vo, atk=0.03, rel=0.25)
ve = np.clip(ve / 0.10, 0, 1)
duck = 1.0 - 0.62*ve
beat = beat * duck[:,None] * 0.30

# SFX helpers
def add_sig(track, sig, at, gain=1.0):
    i = int(at*SR); j = min(len(track), i+len(sig))
    if i < len(track): track[i:j] += sig[:j-i]*gain

def whoosh(dur=0.45, amp=0.22):
    n=int(dur*SR); x=np.arange(n)/SR
    noise=rng.standard_normal(n)
    k=20; lp=np.convolve(noise,np.ones(k)/k,mode='same')
    sig=(noise-lp)*np.sin(np.pi*np.clip(x/dur,0,1))**2
    return sig*amp

def impact(amp=0.4):
    n=int(0.7*SR); x=np.arange(n)/SR
    noise=rng.standard_normal(n)
    return (np.sin(2*np.pi*(48+70*np.exp(-x*14))*x)*0.55 + noise*0.2)*np.exp(-x*6)*amp

def pour(dur=1.5, amp=0.18):
    n=int(dur*SR); x=np.arange(n)/SR
    noise=rng.standard_normal(n)
    k=8; lp=np.convolve(noise,np.ones(k)/k,mode='same')
    # band-ish
    sig=(noise-lp*0.8)
    e=np.minimum(1,x/0.08)*np.minimum(1,np.maximum(0,(dur-x)/0.25))
    bubbles=np.zeros(n)
    for bt in np.arange(0.15, dur-0.1, 0.16):
        i=int(bt*SR); nn=min(n-i,int(0.05*SR)); xx=np.arange(nn)/SR
        bubbles[i:i+nn]+=np.sin(2*np.pi*(500+300*rng.random())*xx)*np.exp(-xx*45)*0.5
    return (sig*0.5+bubbles)*e*amp

def ice(amp=0.16):
    n=int(0.18*SR); x=np.arange(n)/SR
    return (np.sin(2*np.pi*2450*x)+0.5*np.sin(2*np.pi*3100*x))*np.exp(-x*35)*amp

def stir(dur=1.3, amp=0.10):
    n=int(dur*SR); x=np.arange(n)/SR
    noise=rng.standard_normal(n)
    k=5; lp=np.convolve(noise,np.ones(k)/k,mode='same')
    e=np.sin(np.pi*np.clip(x/dur,0,1))**2
    return (noise-lp)*e*amp

sfx = np.zeros(N, dtype=np.float32)
for at in [2.45, 5.95, 11.95, 15.95]:
    add_sig(sfx, whoosh(), at, 0.9)
for at in [0.0, 2.5, 12.0, 16.0, 19.0]:
    add_sig(sfx, impact(), at, 0.8)
add_sig(sfx, pour(), 6.25, 1.0)
for at in [7.05, 7.28, 7.52]:
    add_sig(sfx, ice(), at, 1.0)
add_sig(sfx, stir(), 8.4, 1.0)

mix = beat + np.stack([vo, vo], axis=1) + np.stack([sfx, sfx], axis=1)*0.65
# soft clip / normalize
mix = np.tanh(mix*1.05)
mix = norm(mix, 0.95)
pcm=(np.clip(mix,-1,1)*32767).astype('<i2')
with wave.open('public/audio/mix.wav','w') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(pcm.tobytes())
# vo reference
vo_out = norm(np.stack([vo,vo],axis=1),0.92)
with wave.open('public/audio/vo.wav','w') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((vo_out*32767).astype('<i2').tobytes())
print('mix.wav written, peak', float(np.max(np.abs(mix))), 'vo peak', float(np.max(np.abs(vo))))
