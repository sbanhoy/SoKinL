import os, re, subprocess
from fontTools.ttLib import TTFont
S = "skills/minimal-talking-head"
def git(*a): return subprocess.run(["git", *a], capture_output=True).stdout.decode("utf-8", "replace")
un = [p for p in git("ls-files", "-o", "--exclude-standard", "-z", S).split("\0") if p]
print("-- tracked trong skill:", len([p for p in git("ls-files", "-z", S).split("\0") if p]), "file (0 = cả skill chưa từng commit)")
print("-- .bak đủ:", "; ".join(p[len(S)+1:] for p in un if re.search(r"\.bak(\.|$|-|_)", p)))
bins = []
for p in un:
    try:
        if b"\0" in open(p, "rb").read(4096): bins.append(p[len(S)+1:])
    except Exception: pass
print("-- nhị phân bỏ qua khi quét:", "; ".join(bins))
print("-- remotion/public chưa theo dõi:", "; ".join("%s(%dKB)" % (p.split("remotion/public/", 1)[1], os.path.getsize(p)//1024) for p in un if "remotion/public/" in p))
for p in [p for p in un if p.lower().endswith(".ttf")]:
    nm = TTFont(p, lazy=True)["name"]
    def g(i):
        r = nm.getName(i, 3, 1, 0x409) or nm.getName(i, 1, 0, 0)
        return r.toUnicode().replace("\n", " ") if r else "-"
    print("   font %-26s | bản quyền: %s | giấy phép: %s | url: %s" % (os.path.basename(p)[:26], g(0)[:55], g(13)[:70], g(14)[:40]))
lic = [os.path.join(r, f) for r, _, fs in os.walk(S + "/remotion/public") for f in fs if re.search(r"OFL|licen[cs]e", f, re.I)]
print("-- file giấy phép đi kèm font:", lic or "KHÔNG CÓ")
for q in ("remotion/out", "remotion/node_modules", "ref_raw", "Reference folder"):
    r = subprocess.run(["git", "check-ignore", "-v", "%s/%s" % (S, q)], capture_output=True, text=True)
    print("   ignore %-20s -> %s" % (q, (r.stdout.strip() or "không khớp luật ignore")[:100]))
rm = subprocess.run(["git", "remote", "-v"], capture_output=True, text=True).stdout
print("-- remote:", re.sub(r"://[^@/\s]*@", "://***@", rm).replace("\n", " | ")[:190])
