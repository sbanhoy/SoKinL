#!/usr/bin/env python3
"""research-gate.py — kiểm G1 research của kit: mỗi file trong thư mục phải có >=3 URL thật,
có mục G2 (khác biệt) và không phải link nhiễu (bỏ link tự trỏ).

Dùng: python3 tools/kit-gate/research-gate.py sokinl-ai/docs/research [--min-urls 3]
"""
import glob, os, re, sys

NOISE = re.compile(r'(localhost|127\.0\.0\.1|example\.com|github\.com/Vincentwei1021|sokinl\.ai$)')

def main():
    d = sys.argv[1] if len(sys.argv) > 1 else 'sokinl-ai/docs/research'
    min_urls = 3
    if '--min-urls' in sys.argv:
        min_urls = int(sys.argv[sys.argv.index('--min-urls') + 1])
    files = sorted(glob.glob(os.path.join(d, 'KIT-*.md')))
    if not files:
        print(f'FAIL: không có file KIT-*.md trong {d}'); return 1
    bad = []
    print(f"{'file':<44}{'URL':>5}  G2")
    for p in files:
        s = open(p, encoding='utf-8').read()
        urls = {u.rstrip('.,;') for u in re.findall(r'https?://[^\s)\]"<>]+', s) if not NOISE.search(u)}
        has_g2 = ('G2' in s) or ('khác biệt' in s.lower()) or ('luật tách' in s.lower())
        print(f"{os.path.basename(p):<44}{len(urls):>5}  {'✓' if has_g2 else '✗'}")
        if len(urls) < min_urls: bad.append(f'{p}: chỉ {len(urls)} URL < {min_urls}')
        if not has_g2: bad.append(f'{p}: thiếu mục G2 (khác biệt)')
    if bad:
        print('\nFAIL:'); [print('  -', b) for b in bad]; return 1
    print('\nPASS: đủ URL + G2'); return 0

if __name__ == '__main__':
    sys.exit(main())
