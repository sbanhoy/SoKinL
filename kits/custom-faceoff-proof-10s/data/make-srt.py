import json, pathlib, re

FPS = 30
vo = json.loads(pathlib.Path('data/vo-timing.json').read_text())
fr = lambda s: round(s * FPS)

def chunk_text(text):
    text = text.strip()
    parts = re.split(r'(?<=[,.!?…:;])\s+', text)
    chunks, buf = [], ''
    for part in parts:
        buf = f'{buf} {part}' if buf else part
        if len(buf.split()) >= 5:
            chunks.append(buf.strip()); buf = ''
    if buf.strip():
        if chunks and len(buf.split()) < 3:
            chunks[-1] += ' ' + buf.strip()
        else:
            chunks.append(buf.strip())
    capped = []
    for c in (chunks or [text]):
        words = c.split()
        if len(words) <= 7:
            capped.append(c)
        else:
            for i in range(0, len(words), 6):
                capped.append(' '.join(words[i:i + 6]))
    return capped

def cues(text, start, frames):
    chunks = chunk_text(text)
    total = sum(len(c) for c in chunks) or 1
    out, t = [], start
    for c in chunks:
        d = max(10, round(frames * len(c) / total))
        out.append((t, t + d, c)); t += d
    return out

def ts(frames):
    ms = round(frames / FPS * 1000)
    h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f'{h:02d}:{m:02d}:{s:02d},{ms:03d}'

# ---- FACE ----
d = vo['faceoff']
# scene frames theo src/timeline.js
hook = fr(d['face-hook'] + 0.9)
five = fr(d['face-5g'] + 1.0)
six = fr(d['face-6g'] + 1.1)
crit_start = hook + five + six
intro, gap = 6, 14
c1 = intro + fr(d['face-crit-intro']) + gap
c2 = c1 + fr(d['face-crit-1']) + gap
c3 = c2 + fr(d['face-crit-2']) + gap
crit_dur = c3 + fr(d['face-crit-3']) + 30
insight_start = crit_start + crit_dur
cta_start = insight_start + fr(d['face-insight'] + 1.7)
face_lines = [
    ('face-hook', 0 + 10, fr(d['face-hook'])),
    ('face-5g', hook + 12, fr(d['face-5g'])),
    ('face-6g', hook + five + 12, fr(d['face-6g'])),
    ('face-crit-intro', crit_start + intro, fr(d['face-crit-intro'])),
    ('face-crit-1', crit_start + c1, fr(d['face-crit-1'])),
    ('face-crit-2', crit_start + c2, fr(d['face-crit-2'])),
    ('face-crit-3', crit_start + c3, fr(d['face-crit-3'])),
    ('face-insight', insight_start + 12, fr(d['face-insight'])),
    ('face-cta', cta_start + 15, fr(d['face-cta'])),
]
texts = {l['id']: l['text'] for l in json.loads(pathlib.Path('data/vo-lines.json').read_text())['faceoff']}
entries = []
for lid, start, frames in face_lines:
    for a, b, text in cues(texts[lid], start, frames):
        entries.append((a, b, text))
entries.sort()
srt = ''.join(f'{i}\n{ts(a)} --> {ts(b)}\n{t}\n\n' for i, (a, b, t) in enumerate(entries, 1))
pathlib.Path('out/faceoff/captions.srt').write_text(srt, encoding='utf8')

# ---- MYTH ----
d = vo['myth']
m1 = fr(d['myth-1'] + 1.2)
f1 = fr(d['myth-fact-1'] + 1.0)
m2 = fr(d['myth-2'] + 1.2)
f2 = fr(d['myth-fact-2'] + 1.1)
myth_start = m1 + f1 + m2 + f2
myth_lines = [
    ('myth-1', 8, fr(d['myth-1'])),
    ('myth-fact-1', m1 + 8, fr(d['myth-fact-1'])),
    ('myth-2', m1 + f1 + 8, fr(d['myth-2'])),
    ('myth-fact-2', m1 + f1 + m2 + 8, fr(d['myth-fact-2'])),
    ('myth-cta', myth_start + 12, fr(d['myth-cta'])),
]
texts = {l['id']: l['text'] for l in json.loads(pathlib.Path('data/vo-lines.json').read_text())['myth']}
entries = []
for lid, start, frames in myth_lines:
    for a, b, text in cues(texts[lid], start, frames):
        entries.append((a, b, text))
entries.sort()
srt = ''.join(f'{i}\n{ts(a)} --> {ts(b)}\n{t}\n\n' for i, (a, b, t) in enumerate(entries, 1))
pathlib.Path('out/mythfact/captions.srt').write_text(srt, encoding='utf8')
print('SRT done:', len(entries), 'cues (myth); face cues written')
