import numpy as np, wave, os

SR = 48000
DUR = 20.0
N = int(SR * DUR)
rng = np.random.default_rng(23)

def env(n, a=0.005, d=0.25):
    x = np.arange(n)/SR
    return np.minimum(1, x/max(a,1e-4)) * np.exp(-x/max(d,1e-4))

def add(track, sig, at, gain=1.0):
    i=int(at*SR); j=min(len(track), i+len(sig))
    if i < len(track): track[i:j] += sig[:j-i]*gain

def kick(dur=0.55):
    n=int(dur*SR); x=np.arange(n)/SR
    f=46+105*np.exp(-x*28)
    return np.sin(2*np.pi*f*x)*np.exp(-x*7.5)*0.62

def snare(dur=0.3):
    n=int(dur*SR); x=np.arange(n)/SR
    noise=rng.standard_normal(n)
    body=np.sin(2*np.pi*185*x)*np.exp(-x*26)
    return (noise*0.55+body*0.45)*np.exp(-x*17)*0.26

def hat(dur=0.08, open_=False):
    n=int((0.26 if open_ else dur)*SR); x=np.arange(n)/SR
    noise=rng.standard_normal(n)
    hp=np.diff(np.concatenate([[0.0],noise]))
    return hp*np.exp(-x*(14 if open_ else 55))*(0.07 if open_ else 0.04)

def bass(freq, dur=0.55):
    n=int(dur*SR); x=np.arange(n)/SR
    s=np.sin(2*np.pi*freq*x)+0.4*np.sin(4*np.pi*freq*x)+0.18*np.sin(6*np.pi*freq*x)
    return np.tanh(s*1.5)*np.exp(-x*2.8)*0.22

def rhodes(freqs, dur=2.2):
    n=int(dur*SR); x=np.arange(n)/SR
    e=np.minimum(1,x/0.03)*np.minimum(1,np.maximum(0,(dur-x)/0.7))
    s=np.zeros(n)
    for f in freqs:
        mod=np.sin(2*np.pi*f*2.0*x)*1.4
        s += np.sin(2*np.pi*f*x + mod)*0.09
    return s*e*0.16

def pad(freqs, dur=2.4):
    n=int(dur*SR); x=np.arange(n)/SR
    e=np.minimum(1,x/0.4)*np.minimum(1,np.maximum(0,(dur-x)/0.8))
    s=np.zeros(n)
    for f in freqs:
        s += np.sin(2*np.pi*f*x)*0.045 + np.sin(2*np.pi*f*1.003*x)*0.035
    return s*e*0.12

def whoosh(dur=0.5):
    n=int(dur*SR); x=np.arange(n)/SR
    noise=rng.standard_normal(n)
    k=22; lp=np.convolve(noise,np.ones(k)/k,mode='same')
    return (noise-lp)*np.sin(np.pi*np.clip(x/dur,0,1))**2*0.25

def impact(amp=0.5):
    n=int(0.8*SR); x=np.arange(n)/SR
    return (np.sin(2*np.pi*(46+70*np.exp(-x*13))*x)*0.6 + rng.standard_normal(n)*0.2)*np.exp(-x*5.5)*amp

# --- music ---
BPM=100.0; BEAT=60/BPM; BAR=BEAT*4
music=np.zeros(N)
# chords: Fmaj7, Dm7, Bbmaj7, C
chords=[([174.61,220,261.63,329.63],87.31),([146.83,174.61,220,261.63],73.42),([116.54,146.83,174.61,233.08],58.27),([130.81,164.81,196,246.94],65.41)]
prog=(chords*2)
# intro 0-3: pad only
for i,(ch,root) in enumerate(prog[:2]):
    add(music, pad(ch, 3.4), i*BAR, 0.9)
# vinyl / air
n=N; air=rng.standard_normal(n)*0.0035
k=60; air=np.convolve(air,np.ones(k)/k,mode='same')
music += air
# groove 3-19.2
for bar in range(1,8):
    t0=bar*BAR
    if t0>=19.2: break
    ch,root=prog[bar%len(prog)]
    add(music, rhodes(ch,2.2), t0, 1.0)
    if bar>=2:
        add(music, pad(ch,2.6), t0, 0.7)
    for b in range(4):
        bt=t0+b*BEAT
        if bt>=19.2: break
        add(music, kick(), bt, 1.0)
        if b in (1,3): add(music, snare(), bt, 1.0)
        for h in (0,0.5):
            add(music, hat(open_=(h==0.5 and bar>=5)), bt+h*BEAT, 1.0)
    for e in range(8):
        et=t0+e*BEAT/2
        if et>=19.2: break
        f=root*(2 if e in (3,6) else 1)
        add(music, bass(f), et, 1.0)
# final chord 19.2
add(music, rhodes([174.61,220,261.63,329.63],2.0), 19.2, 1.2)
add(music, pad([174.61,220,261.63,329.63],2.0), 19.2, 1.2)
add(music, kick(0.9), 19.2, 1.0)
add(music, impact(0.7), 19.2, 1.0)
# fade last 0.6s
fo=int(0.6*SR); music[-fo:]*=np.linspace(1,0,fo)

# --- sfx ---
sfx=np.zeros(N)
def pour_coffee(dur=2.6, amp=0.30):
    n=int(dur*SR); x=np.arange(n)/SR
    noise=rng.standard_normal(n)
    k=18; lp=np.convolve(noise,np.ones(k)/k,mode='same')
    sig=(noise*0.35+lp*0.65)
    e=np.minimum(1,x/0.08)*np.minimum(1,np.maximum(0,(dur-x)/0.3))
    return sig*e*amp
def pour_milk(dur=3.2, amp=0.30):
    n=int(dur*SR); x=np.arange(n)/SR
    noise=rng.standard_normal(n); k=10; lp=np.convolve(noise,np.ones(k)/k,mode='same')
    sig=(noise*0.25+lp*0.75)
    e=np.minimum(1,x/0.1)*np.minimum(1,np.maximum(0,(dur-x)/0.4))
    bub=np.zeros(n)
    for bt in np.arange(0.2,dur-0.1,0.18):
        i=int(bt*SR); nn=min(n-i,int(0.05*SR)); xx=np.arange(nn)/SR
        bub[i:i+nn]+=np.sin(2*np.pi*(420+500*rng.random())*xx)*np.exp(-xx*40)*0.5
    return (sig+bub)*e*amp
def ice(amp=0.25):
    n=int(0.22*SR); x=np.arange(n)/SR
    return (np.sin(2*np.pi*2450*x)+0.5*np.sin(2*np.pi*3150*x))*np.exp(-x*30)*amp
def spoon_tap(amp=0.22):
    n=int(0.25*SR); x=np.arange(n)/SR
    return (np.sin(2*np.pi*1800*x)+0.4*np.sin(2*np.pi*2600*x))*np.exp(-x*35)*amp
def can_pop(amp=0.35):
    n=int(0.35*SR); x=np.arange(n)/SR
    return (np.sin(2*np.pi*(90+80*np.exp(-x*30))*x)*0.7+rng.standard_normal(n)*0.15)*np.exp(-x*14)*amp
def clink(amp=0.2):
    n=int(0.3*SR); x=np.arange(n)/SR
    return (np.sin(2*np.pi*2100*x)+0.4*np.sin(2*np.pi*3300*x))*np.exp(-x*22)*amp

add(sfx, spoon_tap(0.16), 0.10, 1.0)
add(sfx, pour_coffee(), 0.18, 1.0)
add(sfx, impact(0.22), 2.95, 0.7)
add(sfx, can_pop(), 2.95, 1.0)
add(sfx, whoosh(), 2.9, 0.8)
add(sfx, spoon_tap(), 6.35, 1.0)
add(sfx, pour_milk(), 6.55, 1.0)
for at in [7.5,7.95,8.35]: add(sfx, ice(), at, 1.0)
add(sfx, whoosh(), 11.9, 0.7)
add(sfx, clink(), 12.15, 1.0)
add(sfx, whoosh(), 15.9, 0.6)
add(sfx, impact(0.35), 15.95, 1.0)
add(sfx, whoosh(), 19.15, 0.5)

# --- mix ---
music = np.tanh(music*1.2)
# leave music space for sfx roughly
mix = music*0.52 + sfx*0.9 + np.stack([sfx,sfx],axis=1).mean(axis=1)*0
# stereo: music mono, sfx stereo-ish
mix = np.stack([music*0.52 + sfx*0.88, music*0.52 + sfx*0.82],axis=1)
mix = np.tanh(mix*1.05)
m=np.max(np.abs(mix)); mix=mix*(0.95/m if m>0 else 1)
with wave.open('public/audio/v2-mix.wav','w') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix,-1,1)*32767).astype('<i2').tobytes())
print('v2-mix.wav', mix.shape, 'peak', float(np.max(np.abs(mix))))
