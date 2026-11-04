#!/usr/bin/env python3
"""skill-tiers — quản lý 3 tầng skill: HOT (nạp mọi turn) / LIBRARY (ngoài catalog) / ARCHIVE (rác, ngoài catalog).

Nguyên tắc an toàn:
- KHÔNG xoá file nào. Chỉ MOVE ra khỏi 2 root nạp skill (~/.claude/skills, ~/.agents/skills).
- LIBRARY -> ~/.agents/skill-library/<name>/, ARCHIVE -> ~/.agents/skill-archive/<name>/
- Khôi phục/hạ tầng bằng 1 lệnh: --restore <name> | --hide <name>
- Kits sokinl-*/agentvid-* và ds-* luôn thuộc HOT (tầng đóng băng theo COORDINATION.md)

Dùng:
  python3 tools/skill-tiers.py --plan      # xem phân loại, không đụng file
  python3 tools/skill-tiers.py --apply     # thực thi (idempotent)
  python3 tools/skill-tiers.py --status    # đếm hiện trạng
  python3 tools/skill-tiers.py --restore <name>   # kéo về catalog HOT
  python3 tools/skill-tiers.py --hide <name>      # đẩy ra LIBRARY
"""
import os, re, shutil, argparse

HOME = os.path.expanduser('~')
ROOTS = {
    'claude': os.path.join(HOME, '.claude/skills'),
    'agents': os.path.join(HOME, '.agents/skills'),
}
# SỰ THẬT ĐO ĐƯỢC 2026-10-30: catalog skill của DSH chỉ đọc ~/.agents/skills.
# ~/.claude/skills chỉ là nơi giữ bản thật (Claude Code đọc) -> dùng làm STORE.
VIS = ROOTS['agents']      # root DUY NHẤT nạp vào catalog mỗi turn
STORE = ROOTS['claude']    # bản thật, KHÔNG tự nạp
LIB = os.path.join(HOME, '.agents/skill-library')
ARC = os.path.join(HOME, '.agents/skill-archive')
BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TSV = os.path.join(BASE, '.agents/catalog/SKILLS-TIERS.tsv')

HOT = set("""
ds-tao-video ds-flow-video ds-viet-writing sokinl-video sokinl-custom-formats
article-writing content-engine crosspost brand-voice quy-luat-content-viet
emil-design-eng animate review-animations animation-vocabulary animation-performance
find-animation-opportunities improve-animations remove-animations break-ui apple-design
remotion-video-creation video-editing ui-demo fal-ai-media
ds-top-skill skill-stocktake find-skills
""".split())

PLAYBOOK = set("""agentvid-motion-big-canvas-mindmap-9x16 agentvid-motion-comic-hype-9x16 agentvid-motion-farm-market-9x16
agentvid-motion-option-compare-basic-9x16 agentvid-motion-option-compare-pro-9x16
agentvid-motion-product-promo-9x16 agentvid-motion-profile-intro-16x9 agentvid-motion-tech-brief-9x16
sokinl-kit-farm-market sokinl-kit-tech-brief sokinl-kit-comic-hype sokinl-kit-option-compare
sokinl-kit-explainer sokinl-kit-product-promo sokinl-kit-big-canvas""".split())

ARCHIVE = set("""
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
    'HOT': 'nạp mọi turn — việc chính của workspace',
    'LIBRARY': 'ngoài catalog — tra bằng tools/skill-router.sh, kéo về bằng --restore',
    'PLAYBOOK': 'kit video: file nằm nguyên ở ~/.claude/skills, KHÔNG nạp catalog — đọc theo path',
    'ARCHIVE': 'rác với workspace content/video — giữ file, không nạp',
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
            out.setdefault(name, []).append((rk, p, os.path.islink(p)))
    return out


def tier_of(name):
    if name in HOT:
        return 'HOT'
    if name in PLAYBOOK:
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
                # bản trùng ở root còn lại: KHÔNG xoá, dời vào _dups/
                dup = os.path.join(os.path.dirname(target), '_dups', f'{name}__{rk}')
                moves.append((f'move-dup {path} -> {dup}', tier))
                if not dry:
                    os.makedirs(os.path.dirname(dup), exist_ok=True)
                    shutil.move(path, dup)
        for _, path, _ in links:
            moves.append((f'unlink {path}', tier))
            if not dry and os.path.islink(path):
                os.unlink(path)
    # HOT: bảo đảm có mặt trong VIS (symlink -> bản thật ở STORE)
    for name in sorted(HOT):
        entries = sk.get(name, [])
        if any(p.startswith(VIS) for _, p, _ in entries):
            continue
        real = next((p for _, p, l in entries if not l), None)
        if not real:
            # HOT sống ở library/archive -> đưa về STORE rồi mới link vào catalog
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
    # PLAYBOOK: bản thật nằm ở STORE -> chỉ cần symlink lại vào VIS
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
    rows = write_tsv(sk)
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
    for t, base in (('LIBRARY', LIB), ('ARCHIVE', ARC)):
        if cnt[t] == 0 and os.path.isdir(base):
            ds = [d for d in os.listdir(base) if os.path.isdir(os.path.join(base, d)) and d != '_dups']
            cnt[t] = len(ds)
            tok[t] = sum(desc_chars(os.path.join(base, d)) for d in ds) / 3.6
    total = sum(tok.values())
    print(f"quản lý {len(sk)} skill · catalog DSH {len(in_catalog)} entry · "
          f"mô tả đang nạp ≈ {tok['HOT']:,.0f} token/turn (nếu nạp tất cả: {total:,.0f})")
    for t in ('HOT', 'PLAYBOOK', 'LIBRARY', 'ARCHIVE'):
        print(f"  {t:<8}{cnt[t]:>4} skill  ≈ {tok[t]:>6,.0f} token/turn")
    after = total - tok['LIBRARY'] - tok['ARCHIVE']
    print(f"  sau dọn: {after:,.0f} token/turn · catalog {len(sk)} -> {cnt['HOT']} entry "
          f"(-{100 * (1 - cnt['HOT'] / max(len(sk), 1)):.0f}%), token -{100 * (1 - after / max(total, 1)):.0f}%")
    if a.status:
        print(f"\nLIBRARY dir: {len(os.listdir(LIB)) if os.path.isdir(LIB) else 0} · "
              f"ARCHIVE dir: {len(os.listdir(ARC)) if os.path.isdir(ARC) else 0}")
        print(f"TSV: {TSV}")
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
