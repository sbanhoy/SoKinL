#!/usr/bin/env python3
"""map-lint — kiểm bản đồ công ty ($WS/map). Chạy: python3 tools/map-lint.py [thu-muc-map]
Lỗi (exit 1): thiếu frontmatter/khoá bắt buộc, wikilink chết, chuỗi giống khoá bí mật.
Cảnh báo: ghi chú quá dài, cap_nhat quá 14 ngày, nhắc vùng cấm mà thiếu chữ "cấm".
"""
import os, re, sys, datetime

ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "map")
ROOT = os.path.abspath(ROOT)
REQ = ("loai", "cap_nhat", "nguon", "chu_so_huu")
SECRET = re.compile(r"sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY|xox[bp]-[A-Za-z0-9-]{10,}|AIza[0-9A-Za-z_-]{30,}|[Bb]earer [A-Za-z0-9._-]{24,}")
LINK = re.compile(r"\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|[^\]]*)?\]\]")
TODAY = datetime.date.today()

notes = {}
for d, _, files in os.walk(ROOT):
    if "/." in d.replace(ROOT, ""):
        continue
    for f in files:
        if f.endswith(".md"):
            notes[f[:-3]] = os.path.join(d, f)

errs, warns = [], []
for name, path in sorted(notes.items()):
    rel = os.path.relpath(path, ROOT)
    text = open(path, encoding="utf-8").read()
    lines = text.split("\n")
    if not text.startswith("---"):
        errs.append(f"{rel}: thiếu frontmatter")
        fm = {}
    else:
        end = text.find("\n---", 3)
        fm, last = {}, None
        for l in text[3:end].split("\n"):
            if l.startswith((" ", "\t")) and last and l.strip().startswith("-"):
                fm[last] = (fm[last] + " " + l.strip()).strip()   # gia tri dang danh sach YAML
            elif ":" in l:
                k, v = l.split(":", 1)
                last = k.strip()
                fm[last] = v.strip().strip("'\"")
        for k in REQ:
            if not fm.get(k):
                errs.append(f"{rel}: thiếu khoá frontmatter '{k}'")
    cn = fm.get("cap_nhat", "")
    try:
        age = (TODAY - datetime.date.fromisoformat(cn[:10])).days
        if age > 14:
            warns.append(f"{rel}: cap_nhat {cn} đã {age} ngày")
    except ValueError:
        if cn:
            errs.append(f"{rel}: cap_nhat sai dạng YYYY-MM-DD ({cn})")
    limit = 150 if name == "00-bat-dau" else 120
    if len(lines) > limit:
        warns.append(f"{rel}: {len(lines)} dòng (> {limit})")
    for i, l in enumerate(lines, 1):
        for m in LINK.finditer(l):
            target = os.path.basename(m.group(1).strip())
            if target.endswith(".md"):
                target = target[:-3]
            if target not in notes:
                errs.append(f"{rel}:{i}: link chết [[{m.group(1)}]]")
        if SECRET.search(l):
            errs.append(f"{rel}:{i}: có chuỗi giống khoá bí mật")
        if (re.search(r"rm-bridge|rm-snapshot|minimal-talking-head", l)
                and not l.lstrip().startswith(("#", "|", "-"))
                and not re.search(r"cấm|không|vùng|chỉ|đụng|giữ|pro cá nhân", l, re.I)):
            warns.append(f"{rel}:{i}: nhắc vùng cấm mà không ghi rõ là cấm")

print(f"map-lint: {len(notes)} ghi chú | {len(errs)} lỗi | {len(warns)} cảnh báo")
for e in errs:
    print("LỖI  ", e)
for w in warns[:40]:
    print("CẢNH ", w)
sys.exit(1 if errs else 0)
