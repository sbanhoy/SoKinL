import numpy as np, wave

SR = 48000
DUR = 20.0
N = int(SR * DUR)
t = np.arange(N) / SR
rng = np.random.default_rng(7)
mix = np.zeros(N)
BPM = 120.0
BEAT = 60.0 / BPM  # 0.5s
BAR = BEAT * 4      # 2s

def add(sig, at):
    i = int(at * SR)
    if i >= N: return
    j = min(N, i + len(sig))
    mix[i:j] += sig[:j-i]

def env(n, a=0.005, d=0.2):
    x = np.arange(n) / SR
    e = np.minimum(1.0, x / max(a, 1e-4)) * np.exp(-x / max(d, 1e-4))
    return e

def kick(dur=0.42):
    n = int(dur*SR); x = np.arange(n)/SR
    f = 48 + 110*np.exp(-x*26)
    return np.sin(2*np.pi*f*x) * np.exp(-x*8.5) * 0.55

def snare(dur=0.26):
    n = int(dur*SR); x = np.arange(n)/SR
    noise = rng.standard_normal(n)
    body = np.sin(2*np.pi*185*x) * np.exp(-x*24)
    return (noise*0.55 + body*0.45) * np.exp(-x*18) * 0.28

def hat(dur=0.07, open_=False):
    n = int((0.22 if open_ else dur)*SR); x = np.arange(n)/SR
    noise = rng.standard_normal(n)
    # cheap high-pass
    hp = np.diff(np.concatenate([[0.0], noise]))
    return hp * np.exp(-x*(18 if open_ else 55)) * (0.09 if open_ else 0.055)

def bass(freq, dur=0.45):
    n = int(dur*SR); x = np.arange(n)/SR
    sig = np.sin(2*np.pi*freq*x) + 0.35*np.sin(4*np.pi*freq*x) + 0.15*np.sin(6*np.pi*freq*x)
    return np.tanh(sig*1.6) * np.exp(-x*3.2) * 0.22

def chord(freqs, dur=1.8):
    n = int(dur*SR); x = np.arange(n)/SR
    e = np.minimum(1.0, x/0.08) * np.minimum(1.0, np.maximum(0, (dur-x)/0.5))
    s = np.zeros(n)
    for f in freqs:
        s += np.sin(2*np.pi*f*x) * 0.12 + np.sin(2*np.pi*f*2.003*x) * 0.03
    return s * e * 0.11

def tick():
    n = int(0.09*SR); x = np.arange(n)/SR
    return np.sin(2*np.pi*1450*x) * np.exp(-x*60) * 0.12

def impact():
    n = int(0.6*SR); x = np.arange(n)/SR
    noise = rng.standard_normal(n)
    return (np.sin(2*np.pi*(50+60*np.exp(-x*14))*x)*0.5 + noise*0.18) * np.exp(-x*7) * 0.5

def whoosh(dur=0.45):
    n = int(dur*SR); x = np.arange(n)/SR
    noise = rng.standard_normal(n)
    # moving average low-pass, then high-pass
    k = 24
    lp = np.convolve(noise, np.ones(k)/k, mode='same')
    sig = noise - lp
    e = np.sin(np.pi*np.clip(x/dur, 0, 1))**2
    return sig * e * 0.16

# chord map (F major / D minor)
F  = [174.61, 220.00, 261.63, 329.63]   # F A C E (Fmaj7)
C  = [130.81, 196.00, 261.63, 329.63]   # C E G (C)
Dm = [146.83, 174.61, 220.00, 261.63]   # D F A C (Dm7)
Bb = [116.54, 174.61, 233.08, 293.66]   # Bb D F (Bb)
ROOTS = [87.31, 65.41, 73.42, 58.27]    # F2 C2 D2 Bb1

# intro 0-2.5: ticks + sub + riser
for tt in np.arange(0, 2.5, 0.35):
    add(tick(), tt)
x = np.arange(int(2.5*SR))/SR
sub = np.sin(2*np.pi*(55 - 8*x)*x) * np.minimum(1, x/1.8) * 0.16
add(sub, 0)
riser_n = int(2.5*SR); xr = np.arange(riser_n)/SR
riser = rng.standard_normal(riser_n) * (xr/2.5)**2 * 0.10
add(riser, 0)

# impact at drop 2.5 and scene cuts
for at in [2.5, 6.0, 12.0, 16.0, 19.0]:
    add(impact(), at)
for at in [2.4, 5.9, 11.9, 15.9]:
    add(whoosh(), at)

# groove: bars from 2.5 to 17.5
# chord per bar (2s), 8 bars: F C Dm Bb F C Dm Bb
prog = [(F, 87.31), (C, 65.41), (Dm, 73.42), (Bb, 58.27)] * 2
for bar in range(8):
    bar_t = 2.5 + bar * BAR
    if bar_t >= 17.4: break
    freqs, root = prog[bar]
    # chords: skip during breakdown 12-13 for tension
    if not (12.0 <= bar_t < 12.5):
        add(chord(freqs), bar_t)
    # drums
    for b in range(4):
        bt = bar_t + b * BEAT
        if bt >= 17.4: break
        if not (12.0 <= bt < 12.5):
            add(kick(), bt)
        if b in (1, 3):
            add(snare(), bt)
        # 8th hats
        for h in (0, 0.5):
            add(hat(open_=(h == 0.5 and bar >= 3)), bt + h * BEAT)
    # bass 8ths
    for e in range(8):
        et = bar_t + e * BEAT/2
        if et >= 17.4: break
        if 12.0 <= et < 12.5:
            continue
        f = root * (2 if e in (3, 6) else 1)
        add(bass(f), et)
    # breakdown heartbeat 12-13
    if 12.0 <= bar_t < 12.5:
        for hb in [12.0, 12.3, 12.6, 12.9]:
            add(kick(0.3), hb)

# sparkle at CTA
n = int(1.2*SR); x = np.arange(n)/SR
spark = (np.sin(2*np.pi*2637*x) + np.sin(2*np.pi*3136*x) + np.sin(2*np.pi*3951*x)) * np.exp(-x*3.5) * 0.05
add(spark, 16.0)

# final chord at 17.5 (Fmaj7), long
add(chord([174.61, 220, 261.63, 329.63], 2.2), 17.4)
add(kick(0.8), 17.4)
add(impact(), 17.4)

# master: gentle glue + fade out
mix = np.tanh(mix * 1.15)
fade = np.ones(N)
fo = int(0.5*SR)
fade[-fo:] = np.linspace(1, 0, fo)
mix *= fade
mix *= 0.92 / max(1e-6, np.max(np.abs(mix)))
# stereo widen: slight delay on right
left = mix.copy()
right = mix.copy()
d = int(0.008*SR)
right[d:] = 0.92*right[d:] + 0.08*mix[:-d]
stereo = np.stack([left, right], axis=1)
pcm = (np.clip(stereo, -1, 1) * 32767).astype('<i2')
with wave.open('public/audio/beat.wav','w') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print('wrote beat.wav', pcm.shape, 'peak', np.max(np.abs(stereo)))
