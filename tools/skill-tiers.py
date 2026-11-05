#!/usr/bin/env python3
"""skill-tiers — quản lý 3 tầng skill: HOT (nạp mọi turn) / LIBRARY (ngoài catalog, gọi qua skill-router) / ARCHIVE (rác, ngoài catalog).

Nguyên tắc an toàn:
- KHÔNG xoá file nào. Chỉ MOVE ra khỏi 2 root nạp skill (~/.claude/skills, ~/.agents/skills).
- LIBRARY -> ~/.agents/skill-library/<name>/, ARCHIVE -> ~/.agents/skill-archive/<name>/
- Khôi phục/hạ tầng bằng 1 lệnh: --restore <name> | --hide <name>
- Kits sokinl-*/agentvid-* và ds-* luôn được bảo vệ (tầng đóng băng theo COORDINATION.md)
- Đã cập nhật 2026-11-05: giữ trọn bộ vũ khí cốt lõi (GSAP core/timeline/plugins/utils/performance,
  motion-design, design-dna, threejs-webgl, impeccable, emil suite, superpowers core) ở tầng HOT.

Dùng:
  python3 tools/skill-tiers.py --plan      # xem phân loại, không đụng file
  python3 tools/skill-tiers.py --apply     # thực thi (idempotent)
  python3 tools/skill-tiers.py --status    # đếm hiện trạng
  python3 tools/skill-tiers.py --restore <name>   # kéo về catalog HOT
  python3 tools/skill-tiers.py --hide <name>      # đẩy ra LIBRARY
"""
import os, re, shutil, argparse

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
m_user = re.match(r'^(/Users/[^/]+)', BASE)
HOME = m_user.group(1) if m_user else os.path.expanduser('~')

ROOTS = {
    'claude': os.path.join(HOME, '.claude/skills'),
    'agents': os.path.join(HOME, '.agents/skills'),
}
VIS = ROOTS['agents']      # root DUY NHẤT nạp vào catalog mỗi turn
STORE = ROOTS['claude']    # bản thật, KHÔNG tự nạp
LIB = os.path.join(HOME, '.agents/skill-library')
ARC = os.path.join(HOME, '.agents/skill-archive')
TSV = os.path.join(BASE, '.agents/catalog/SKILLS-TIERS.tsv')

# Tầng HOT: toàn bộ vũ khí chiến lược cho Video Engine (HTML/DOM + GSAP + Three.js + Puppeteer),
# Thẩm mỹ UI (Impeccable + Emil + Design DNA), Kịch bản Việt, và Cổng Superpowers.
HOT = set("""
ds-tao-video ds-flow-video ds-viet-writing sokinl-video quy-luat-content-viet
motion-design framejam design-dna threejs-webgl impeccable
gsap-core gsap-timeline gsap-plugins gsap-utils gsap-performance
emil-design-eng animate review-animations animation-vocabulary animation-performance
find-animation-opportunities improve-animations remove-animations break-ui apple-design
mobile-native prototype pick-ui-library
brainstorming writing-plans executing-plans subagent-driven-development
test-driven-development systematic-debugging verification-before-completion
diagnosing-superpowers writing-skills using-superpowers
ds-top-skill skill-stocktake
""".split())

# Tầng PLAYBOOK: các kit video chuyên biệt (nằm ở STORE, đọc trực tiếp khi trúng kit)
PLAYBOOK = set("""
agentvid-motion-big-canvas-mindmap-9x16 agentvid-motion-comic-hype-9x16 agentvid-motion-farm-market-9x16
agentvid-motion-option-compare-basic-9x16 agentvid-motion-option-compare-pro-9x16
agentvid-motion-product-promo-9x16 agentvid-motion-profile-intro-16x9 agentvid-motion-tech-brief-9x16
agentvid-motion-kinetic-type-9x16 agentvid-motion-saas-demo-9x16
agentvid-property-9x16 agentvid-house-review-9x16
explainer-ai-for-business-music explainer-english-learning-voice
sokinl-kit-farm-market sokinl-kit-tech-brief sokinl-kit-comic-hype sokinl-kit-option-compare
sokinl-kit-explainer sokinl-kit-product-promo sokinl-kit-big-canvas sokinl-kit-life-problem
sokinl-kit-property sokinl-kit-review sokinl-kit-kinetic-type sokinl-kit-saas-demo
""".split())

# Tầng LIBRARY: giữ nguyên trong máy để gọi theo ngữ cảnh (React/Web cuộn, viết bài dài, PR/worktree),
# không xoá nhưng không tốn token catalog mỗi turn nếu ẩn sang skill-library.
LIBRARY_EXPLICIT = set("""
gsap-scrolltrigger gsap-react gsap-frameworks ask-sonner
article-writing content-engine crosspost brand-voice
fal-ai-media remotion-video-creation video-editing ui-demo sokinl-custom-formats
requesting-code-review receiving-code-review using-git-worktrees
finishing-a-development-branch dispatching-parallel-agents find-skills
""".split())

ARCHIVE = set("""
learned
defi-amm-security django-security evm-token-decimals healthcare-phi-compliance hipaa-compliance
laravel-security llm-trading-agent-security nodejs-keccak256 perl-security springboot-security
security-bounty-hunter security-review security-scan typesafe-ai
""".split()) | {'source-command-' + n for n in """
aside build-fix cpp-build cpp-review cpp-test evolve feature-dev flutter-build flutter-review
flutter-test go-build go-review gradle-build hookify hookify-configure hookify-help hookify-list
instinct-export instinct-import instinct-status jira kotlin-build kotlin-test learn learn-eval
plan projects promote prune python-review refactor-clean resume-session review-pr rust-build
rust-review save-session setup-pm skill-create skill-health test-coverage update-codemaps update-docs
""".split()}

NOTE = {
    'HOT': 'vũ khí chủ lực nạp mọi turn (Motion/GSAP/3D/Impeccable/Emil/Kịch bản Việt/Superpowers)',
    'LIBRARY': 'vũ khí dự bị — tra bằng tools/skill-router.sh, kéo về bằng --restore khi mở dự án tương ứng',
    'PLAYBOOK': 'kit video: file nằm nguyên ở ~/.claude/skills, đọc theo path khi chạy kit',
    'ARCHIVE': 'rác hoặc không thuộc lĩnh vực studio — giữ bản lưu ngoài catalog',
}


def scan():
    """-> {name: [(root_key, path, is_symlink)]}"""
    out = {}
    for rk, root in ROOTS.items():
        if not os.path.isdir(root):
            continue
        for d in sorted(os.listdir(root)):
            p = os.path.join(root, d)
            f = os.path.join(p, 'SKILL.md')
            if not os.path.isfile(f):
                continue
            t = open(f, encoding='utf-8', errors='ignore').read()
            m = re.search(r'^name:\s*(.+)$', t, re.M)
            name = (m.group(1) if m else d).strip().strip(chr(34)).strip(chr(39))
            if name == 'ds-gu-anh-long':
                continue
            out.setdefault(name, []).append((rk, p, os.path.islink(p)))
    return out


def tier_of(name):
    if name in HOT:
        return 'HOT'
    if name in PLAYBOOK or name.startswith('sokinl-kit-') or name.startswith('agentvid-'):
        return 'PLAYBOOK'
    if name in ARCHIVE:
        return 'ARCHIVE'
    return 'LIBRARY'


def desc_chars(path):
    f = os.path.join(path, 'SKILL.md')
    if not os.path.isfile(f):
        return 0
    m = re.search(r'^description:\s*(.+?)(?=\n[a-z-]+:|\n---)',
                  open(f, encoding='utf-8', errors='ignore').read(), re.S | re.M)
    return len(m.group(1)) if m else 0


def write_tsv(sk):
    os.makedirs(os.path.dirname(TSV), exist_ok=True)
    order = {'HOT': 0, 'PLAYBOOK': 1, 'LIBRARY': 2, 'ARCHIVE': 3}
    rows = [(tier_of(n), n, ';'.join(p for _, p, _ in sk[n]), NOTE[tier_of(n)]) for n in sorted(sk)]
    rows.sort(key=lambda r: (order[r[0]], r[1]))
    with open(TSV, 'w', encoding='utf-8') as f:
        f.write('# tier\tname\tpaths\tnote  (sinh tự động bởi tools/skill-tiers.py — đừng sửa tay)\n')
        for r in rows:
            f.write('\t'.join(r) + '\n')
    return rows


def dest_for(tier, name):
    return os.path.join(LIB if tier == 'LIBRARY' else ARC, name)


def apply(sk, dry):
    moves = []
    for name, entries in sorted(sk.items()):
        tier = tier_of(name)
        if tier == 'HOT':
            continue
        if tier == 'PLAYBOOK':
            for _, path, is_link in entries:
                if is_link and path.startswith(VIS):
                    moves.append((f'unlink {path} (playbook giữ file thật)', tier))
                    if not dry:
                        os.unlink(path)
            continue
        target = dest_for(tier, name)
        reals = [e for e in entries if not e[2]]
        links = [e for e in entries if e[2]]
        for rk, path, _ in reals:
            if not os.path.exists(target):
                moves.append((f'move-dir {path} -> {target}', tier))
                if not dry:
                    os.makedirs(os.path.dirname(target), exist_ok=True)
                    shutil.move(path, target)
            else:
                dup = os.path.join(os.path.dirname(target), '_dups', f'{name}__{rk}')
                moves.append((f'move-dup {path} -> {dup}', tier))
                if not dry:
                    os.makedirs(os.path.dirname(dup), exist_ok=True)
                    shutil.move(path, dup)
        for _, path, _ in links:
            moves.append((f'unlink {path}', tier))
            if not dry and os.path.islink(path):
                os.unlink(path)
    for name in sorted(HOT):
        entries = sk.get(name, [])
        if any(p.startswith(VIS) for _, p, _ in entries):
            continue
        real = next((p for _, p, l in entries if not l), None)
        if not real:
            for base in (LIB, ARC):
                src = os.path.join(base, name)
                if os.path.isdir(src):
                    dst = os.path.join(STORE, name)
                    if not dry:
                        os.makedirs(STORE, exist_ok=True)
                        shutil.move(src, dst)
                    moves.append((f'restore {src} -> {dst}', 'HOT'))
                    real = dst
                    break
        if not real:
            continue
        link = os.path.join(VIS, name)
        moves.append((f'hot-link {link} -> {real}', 'HOT'))
        if not dry:
            os.makedirs(VIS, exist_ok=True)
            os.symlink(real, link)
    return moves


def restore(name, dry):
    for base in (LIB, ARC):
        src = os.path.join(base, name)
        if os.path.isdir(src):
            dst = os.path.join(VIS, name)
            if os.path.exists(dst) or os.path.islink(dst):
                print(f'! {dst} đã tồn tại, bỏ qua')
                return
            print(f'ln -s {src} {dst}')
            if not dry:
                os.symlink(src, dst)
            return
    if name in PLAYBOOK:
        for d in os.listdir(STORE):
            f = os.path.join(STORE, d, 'SKILL.md')
            if not os.path.isfile(f):
                continue
            t = open(f, encoding='utf-8', errors='ignore').read()
            m = re.search(r'^name:\s*(.+)$', t, re.M)
            if (m.group(1) if m else d).strip().strip(chr(34)).strip(chr(39)) == name:
                dst = os.path.join(VIS, name)
                print(f'ln -s {os.path.join(STORE, d)} {dst}')
                if not dry:
                    os.symlink(os.path.join(STORE, d), dst)
                return
    print(f'! không thấy "{name}" trong library/archive/playbook (xem --status hoặc SKILLS-TIERS.tsv)')


def hide(name, dry):
    if name in PLAYBOOK:
        p = os.path.join(VIS, name)
        if os.path.islink(p):
            print(f'unlink {p} (playbook giữ file thật)')
            if not dry:
                os.unlink(p)
        else:
            print(f'! {name}: không có symlink trong catalog')
        return
    dst = os.path.join(LIB, name)
    hit = False
    for root in ROOTS.values():
        p = os.path.join(root, name)
        if not os.path.exists(p) and not os.path.islink(p):
            continue
        hit = True
        print(f'dời {p} -> {dst}')
        if dry:
            continue
        if os.path.islink(p):
            os.unlink(p)
        elif not os.path.exists(dst):
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            shutil.move(p, dst)
        else:
            shutil.rmtree(p)
    if not hit:
        print(f'! không thấy "{name}" trong 2 root')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--plan', action='store_true')
    ap.add_argument('--apply', action='store_true')
    ap.add_argument('--status', action='store_true')
    ap.add_argument('--restore')
    ap.add_argument('--hide')
    a = ap.parse_args()
    if a.restore:
        return restore(a.restore, False)
    if a.hide:
        return hide(a.hide, False)
    sk = scan()
    if sk:
        rows = write_tsv(sk)
    else:
        rows = []
        if os.path.isfile(TSV):
            for line in open(TSV, encoding='utf-8'):
                if not line.startswith('#') and line.strip():
                    parts = line.rstrip('\n').split('\t')
                    if len(parts) >= 4:
                        rows.append((tier_of(parts[1]), parts[1], parts[2], NOTE[tier_of(parts[1])]))
    in_catalog = {n for n, e in sk.items() if any(p.startswith(VIS) for _, p, _ in e)}
    cnt, tok = {}, {}
    for t in ('HOT', 'PLAYBOOK', 'LIBRARY', 'ARCHIVE'):
        cnt[t] = sum(1 for r in rows if r[0] == t)
        chars = 0
        for r in rows:
            if r[0] != t:
                continue
            for p in r[2].split(';'):
                c = desc_chars(p)
                if c:
                    chars += c
                    break
        tok[t] = chars / 3.6
    total = max(sum(tok.values()), 1)
    print(f"quản lý {len(rows)} skill · catalog DSH {len(in_catalog)} entry · "
          f"mô tả đang nạp ≈ {tok['HOT']:,.0f} token/turn")
    for t in ('HOT', 'PLAYBOOK', 'LIBRARY', 'ARCHIVE'):
        print(f"  {t:<8}{cnt[t]:>4} skill  ≈ {tok[t]:>6,.0f} token/turn  ({NOTE[t]})")
    if a.status:
        print(f"\nTSV: {TSV}")
        return
    if a.apply or a.plan:
        moves = apply(sk, dry=not a.apply)
        print(f"\n{'KẾ HOẠCH' if a.plan else 'ĐÃ THỰC THI'} ({len(moves)} thao tác):")
        for msg, tier in moves:
            print(f"  [{tier}] {msg}")
        print(f"\nTSV: {TSV}")
        print("Khôi phục 1 skill: python3 tools/skill-tiers.py --restore <name>")


if __name__ == '__main__':
    main()
