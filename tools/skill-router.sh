#!/usr/bin/env bash
# skill-router — tra skill theo ý định, deterministic (không phụ thuộc việc model "nhớ" key nào)
# Dùng: bash tools/skill-router.sh "motion easing" [số kết quả]
#       bash tools/skill-router.sh --list     # liệt kê mọi skill + 1 dòng mô tả
#       bash tools/skill-router.sh --stats    # số skill & chi phí token catalog/turn
set -uo pipefail
python3 - "$@" <<'PY'
import os, re, sys, glob, math
ROOTS = [('hot', os.path.expanduser(p)) for p in ('~/.agents/skills', '~/.claude/skills')]
ROOTS += [('lib', os.path.expanduser('~/.agents/skill-library')),
          ('arc', os.path.expanduser('~/.agents/skill-archive'))]
SYN = {
    'motion': ['animat', 'animation'],
    'easing': ['ease', 'curve', 'bezier'],
    'thumbnail': ['poster', 'cover', 'og-image'],
    'caption': ['subtitle', 'srt'],
    'chu': ['text', 'caption'], 'chữ': ['text', 'caption'],
    'hook': ['opening', '3 giây'],
    'review': ['audit'],
    'qc': ['verify', 'check'],
}
SK = {}
for kind, root in ROOTS:
    if not os.path.isdir(root):
        continue
    for f in glob.glob(os.path.join(root, '*', 'SKILL.md')):
        t = open(f, encoding='utf-8', errors='ignore').read()
        m = re.search(r'^name:\s*(.+)$', t, re.M)
        name = (m.group(1) if m else os.path.basename(os.path.dirname(f))).strip().strip('"\'')
        m = re.search(r'^description:\s*(.+?)(?=\n[a-z-]+:|\n---)', t, re.S | re.M)
        desc = re.sub(r'\s+', ' ', m.group(1)).strip() if m else ''
        if re.match(r'^(agentvid-motion-|sokinl-kit-)', name):
            kind = 'pb'
        cur = SK.get(name)
        rank = {'hot': 0, 'pb': 1, 'lib': 2, 'arc': 3}
        if cur is None or rank[kind] < rank[cur[2]] or (rank[kind] == rank[cur[2]] and len(desc) > len(cur[1])):
            SK[name] = (os.path.dirname(f), desc, kind)
args = sys.argv[1:]
if not args or args[0] in ('-h', '--help'):
    print('Dùng: skill-router.sh "<từ khoá>" [n] | --list | --stats'); sys.exit(0)
if args[0] == '--list':
    for k in sorted(SK):
        print(f"{k:<40} {SK[k][1][:110]}")
    print(f"\n{len(SK)} skill"); sys.exit(0)
if args[0] == '--stats':
    tot = sum(len(v[1]) for v in SK.values())
    c = {k: sum(1 for v in SK.values() if v[2] == k) for k in ('hot', 'pb', 'lib', 'arc')}
    hotok = sum(len(v[1]) for v in SK.values() if v[2] == 'hot') / 3.6
    print(f"{len(SK)} skill · HOT {c['hot']} (≈ {hotok:,.0f} token/turn) · PLAYBOOK {c['pb']} · "
          f"LIBRARY {c['lib']} · ARCHIVE {c['arc']}")
    sys.exit(0)

q = args[0]
n = int(args[1]) if len(args) > 1 and args[1].isdigit() else 8
words = [w for w in re.split(r'[\s,]+', q.lower()) if len(w) > 1]

def variants(w):
    return [w] + SYN.get(w, [])

blob = {k: (k.lower() + ' ' + v[1].lower()) for k, v in SK.items()}
df = {w: sum(1 for b in blob.values() if any(re.search(r'\b' + re.escape(v), b) for v in variants(w))) for w in words}
idf = {w: round(1 + math.log(len(SK) / max(df[w], 1)), 2) for w in words}

res = []
for name, (path, desc, kind) in SK.items():
    nl, dl = name.lower(), desc.lower()
    norm = min(1.0, (400.0 / max(len(desc), 400)) ** 0.5)
    nh = sum(idf[w] for w in words if any(v in nl for v in variants(w)))
    dh = sum(idf[w] for w in words if any(re.search(r'\b' + re.escape(v), dl) for v in variants(w)))
    sc = nh * 6 + dh * 2 * norm
    if nh and len(words) > 1:
        sc += 3
    if sc > 0:
        res.append((round(sc, 2), name, path, desc, kind))
res.sort(key=lambda r: (-r[0], r[1]))
if not res:
    print(f"Không khớp '{q}'. Thử: bash tools/skill-router.sh --list"); sys.exit(0)
for sc, name, path, desc, kind in res[:n]:
    tag = {'hot': 'HOT', 'pb': 'PLAYBOOK', 'lib': 'LIBRARY', 'arc': 'ARCHIVE'}[kind]
    print(f"[{sc:>5}] {tag:<7} {name}")
    print(f"        {path}")
    print(f"        {desc[:220]}{'…' if len(desc) > 220 else ''}")
print(f"\n({len(res)} khớp · hiện {min(n, len(res))})  → gọi skill {{ tên }} hoặc read SKILL.md")
PY
