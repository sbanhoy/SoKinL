import os, re, subprocess, collections
S = "skills/minimal-talking-head"
def git(*a): return subprocess.run(["git", *a], capture_output=True).stdout
def zl(b): return [p for p in b.decode("utf-8", "replace").split("\0") if p]
un = zl(git("ls-files", "-o", "--exclude-standard", "-z", S))
mod = [l for l in git("status", "--porcelain", "-uno", S).decode().splitlines()]
print("chưa theo dõi: %d file, %.2f MB | tracked bị sửa: %d" % (len(un), sum(os.path.getsize(p) for p in un if os.path.isfile(p))/1e6, len(mod)))
for l in mod: print("  sửa:", l[3:].replace(S + "/", ""))
g = collections.defaultdict(lambda: [0, 0])
for p in un:
    q = p[len(S) + 1:].split("/"); k = "/".join(q[:2]) if len(q) > 2 else (q[0] if len(q) > 1 else "(gốc)")
    g[k][0] += 1; g[k][1] += os.path.getsize(p)
print("-- theo thư mục (chưa theo dõi):")
for k, (n, sz) in sorted(g.items(), key=lambda kv: -kv[1][1])[:14]: print("  %4d file %6.2f MB  %s" % (n, sz/1e6, k))
big = sorted(un, key=lambda p: -os.path.getsize(p))[:4]
print("-- 4 file lớn nhất:", "; ".join("%s (%.2f MB)" % (p[len(S)+1:], os.path.getsize(p)/1e6) for p in big))
bak = [p for p in un if re.search(r"\.bak(\.|$|-|_)", p)]
print("-- .bak: %d file" % len(bak), "; ".join("%s (%d KB)" % (p[len(S)+1:], os.path.getsize(p)//1024) for p in bak))
tp = [p for p in un if "/tmp-p2look/" in p]
print("-- tmp-p2look: %d file, %.2f MB" % (len(tp), sum(os.path.getsize(p) for p in tp)/1e6))
# quét khoá: KHÔNG in giá trị, chỉ file:dòng + tên mẫu
strict = {"AIza": r"AIza[0-9A-Za-z_\-]{20,}", "sk-": r"\bsk-[A-Za-z0-9_\-]{20,}", "ghp_": r"\bghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}",
 "Bearer": r"Bearer\s+[A-Za-z0-9_\-\.]{20,}", "PRIVATE KEY": r"-----BEGIN [A-Z ]*PRIVATE KEY-----", "figd_": r"\bfigd_[A-Za-z0-9_\-]{20,}",
 "AKIA": r"\bAKIA[0-9A-Z]{16}\b", "cred=": r"(?i)(api[_-]?key|secret|token|passwd|password)[\"']?\s*[:=]\s*[\"'][A-Za-z0-9_\-\./+]{16,}[\"']"}
broad = {"Authorization": r"Authorization", "cookie": r"(?i)cookie", "token": r"(?i)token", "api_key": r"(?i)api[_-]?key"}
sc = {k: re.compile(v) for k, v in strict.items()}; bc = {k: re.compile(v) for k, v in broad.items()}
hits = []; bcount = {k: collections.Counter() for k in broad}; scanned = 0; skipped = 0
for p in un:
    if "node_modules" in p or not os.path.isfile(p) or os.path.getsize(p) > 6_000_000: skipped += 1; continue
    try: raw = open(p, "rb").read()
    except Exception: skipped += 1; continue
    if b"\0" in raw[:4096]: skipped += 1; continue
    scanned += 1
    for i, ln in enumerate(raw.decode("utf-8", "replace").splitlines(), 1):
        for k, rx in sc.items():
            if rx.search(ln): hits.append("%s:%d [%s]" % (p[len(S)+1:], i, k))
        for k, rx in bc.items():
            if rx.search(ln): bcount[k][p[len(S)+1:]] += 1
print("-- quét khoá: %d file văn bản quét, %d bỏ qua (nhị phân/node_modules/lớn)" % (scanned, skipped))
print("   mẫu CHẶT (giống khoá thật):", "KHÔNG THẤY" if not hits else "; ".join(hits[:12]))
for k, c in bcount.items(): print("   rộng %-13s %4d dòng / %3d file; top: %s" % (k, sum(c.values()), len(c), ", ".join("%s(%d)" % (f.split('/')[-1][:28], n) for f, n in c.most_common(3))))
d = git("diff", "-U0", "--", S).decode("utf-8", "replace").splitlines()
dh = [l for l in d if l.startswith("+") and not l.startswith("+++") and any(rx.search(l) for rx in sc.values())]
print("   diff file tracked bị sửa, dòng thêm khớp mẫu chặt: %d" % len(dh))
def tracked(prefix): return zl(git("ls-files", "-z", prefix))
for dname in ("skill_knowledge", "bang-gu"):
    t = tracked("%s/%s" % (S, dname)); u = sorted(p for p in un if p.startswith("%s/%s/" % (S, dname)))
    print("-- %s: đã theo dõi %d, chưa theo dõi %d" % (dname, len(t), len(u)))
    for p in u:
        first = ""
        if dname == "bang-gu" and p.lower().endswith((".md", ".txt", ".json", ".csv")):
            try: first = next((l.strip()[:80] for l in open(p, encoding="utf-8", errors="replace") if l.strip()), "")
            except Exception: pass
        print("   %5d KB  %s%s" % (os.path.getsize(p)//1024, p.split("/", 2)[2][:70], ("  | " + first) if first else ""))
