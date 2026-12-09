#!/usr/bin/env bash
# skill-sync — kho skill chung MỘT NGUỒN cho 4 bên (chỉ huy/Pro = Claude, DSH = command-code, Gem = đọc SKILLS.md)
#
# Nguồn duy nhất: $WS/skills/<thư-mục>/SKILL.md  (git theo dõi; lý do chọn: map/cong-cu/kho-skill.md)
# Đích (symlink, tên link = `name:` trong frontmatter):
#   ~/.claude/skills/<name>        Claude Code (chỉ huy, Team, Pro)
#   ~/.commandcode/skills/<name>   DSH (command-code; thắng ~/.agents/skills khi trùng tên)
#   ~/.agents/skills/<name>        CHỈ khi đã có bản trùng tên ở đó: thay bản sao cũ bằng link (khử hai nguồn)
# Sinh: skills/SKILLS.md (tên · mô tả 1 dòng · ai dùng · đường) cho Gem đọc đầu phiếu.
# Không bao giờ xoá: cái bị thay được CHUYỂN vào ~/.agents/skill-archive/skill-sync-<ts>/<đích>/<name>.
# Cấm vào kho: gu `ds-gu-anh-long` (AGENTS §14.3), tầng đóng băng `agentvid-motion-*`, `sokinl-brand*` (§9).
#
# Dùng:
#   bash tools/skill-sync.sh                 # đồng bộ (idempotent) + sinh SKILLS.md
#   bash tools/skill-sync.sh --dry           # in việc sẽ làm, không đụng file
#   bash tools/skill-sync.sh --check         # kiểm kho + link 3 đích + SKILLS.md; đỏ thì exit 1
#   bash tools/skill-sync.sh --check-repo    # chỉ kiểm phần trong repo (dùng cho pre-commit, không đọc ~)
#   bash tools/skill-sync.sh --import <đường|tên-ở-~/.claude/skills> [...]   # chép skill vào kho rồi sync
#   bash tools/skill-sync.sh --prune-broken  # chuyển link hỏng ở các đích vào archive
# «Cài skill» = thả thư mục vào skills/ (hoặc --import) + chạy lệnh này + (tuỳ) 1 dòng ở skills/.ai-dung.tsv.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
exec python3 - "$ROOT" "$@" <<'PY'
import os, re, sys, shutil, time, subprocess

root = sys.argv[1]
args = sys.argv[2:]
KHO = os.path.join(root, "skills")
HOME = os.path.expanduser("~")
T_CLAUDE = os.path.join(HOME, ".claude/skills")
T_CC = os.path.join(HOME, ".commandcode/skills")
T_AGENTS = os.path.join(HOME, ".agents/skills")
ARCHIVE = os.path.join(HOME, ".agents/skill-archive", "skill-sync-" + time.strftime("%Y%m%d-%H%M%S"))
SKILLS_MD = os.path.join(KHO, "SKILLS.md")
AI_DUNG = os.path.join(KHO, ".ai-dung.tsv")
GU = "ds-gu-anh-long"
DENY_PREFIX = ("agentvid-motion-", "sokinl-brand")
GU_STUB = f"""---
name: {GU}
description: "KHOÁ. Gu riêng của anh Long, worker (DSH, Gem, subagent) KHÔNG được đọc, chép hay suy ra (AGENTS.md §14.3). Không dùng skill này."
---
# {GU}: khoá

Bản này do `tools/skill-sync.sh` đặt để che bản gu ở `~/.agents/skills/` (command-code ưu tiên `~/.commandcode/skills/`).
Worker gặp việc cần gu: dừng, ghi vào báo cáo «cần chỉ huy/anh Long duyệt gu».
"""

dry = "--dry" in args
mode = "sync"
for m in ("--check", "--check-repo", "--import", "--prune-broken"):
    if m in args:
        mode = m.lstrip("-")
errors, notes = [], []

def denied(name):
    return name == GU or name.startswith(DENY_PREFIX)

def frontmatter(path):
    try:
        txt = open(path, encoding="utf-8").read()
    except OSError:
        return {}
    m = re.match(r"^---\s*\n(.*?)\n---", txt, re.S)
    if not m:
        return {}
    fm, lines, i = {}, m.group(1).split("\n"), 0
    while i < len(lines):
        mm = re.match(r"^([A-Za-z0-9_-]+):\s*(.*)$", lines[i])
        if mm:
            k, v = mm.group(1), mm.group(2).strip()
            if v in ("|", ">", "|-", ">-", ">+", "|+"):
                buf = []
                while i + 1 < len(lines) and (lines[i + 1].startswith((" ", "\t")) or not lines[i + 1].strip()):
                    i += 1
                    buf.append(lines[i].strip())
                v = " ".join(b for b in buf if b)
            fm[k] = v.strip().strip('"').strip("'")
        i += 1
    return fm

def kho_skills():
    out = []
    for d in sorted(os.listdir(KHO)):
        p = os.path.join(KHO, d)
        if d.startswith((".", "_")) or not os.path.isdir(p) or os.path.islink(p):
            continue
        sk = os.path.join(p, "SKILL.md")
        if not os.path.isfile(sk):
            notes.append(f"bỏ qua skills/{d}: không có SKILL.md")
            continue
        fm = frontmatter(sk)
        name = fm.get("name") or d
        out.append({"dir": d, "path": p, "name": name, "desc": fm.get("description", ""), "fm": fm})
    return out

def ai_dung_map():
    m = {}
    if os.path.isfile(AI_DUNG):
        for ln in open(AI_DUNG, encoding="utf-8"):
            if ln.strip() and not ln.startswith("#") and "\t" in ln:
                k, v = ln.rstrip("\n").split("\t", 1)
                m[k.strip()] = v.strip()
    return m

def one_line(s, n=150):
    s = re.sub(r"\s+", " ", s).strip().replace("|", "/")
    return s if len(s) <= n else s[: n - 1].rstrip() + "…"

def render_md(skills):
    ad = ai_dung_map()
    rows = [
        "# SKILLS.md: kho skill chung (sinh bởi `tools/skill-sync.sh`, đừng sửa tay)",
        "",
        "Nguồn duy nhất: `skills/<thư-mục>/SKILL.md` trong repo. Claude (chỉ huy, Team, Pro) và DSH (command-code) thấy qua link;",
        "**Gem: đầu mỗi phiếu đọc bảng này, cần skill nào thì mở `SKILL.md` theo cột «đường»** (đọc, làm theo; không sửa skill).",
        "Cài skill mới: thả thư mục vào `skills/` rồi chạy `bash tools/skill-sync.sh`. Luật: `map/cong-cu/kho-skill.md`.",
        "Không có trong kho (cố ý): gu `ds-gu-anh-long` (§14.3, chỉ anh mở), tầng đóng băng `agentvid-motion-*` (§9).",
        "",
        f"Tổng: {len(skills)} skill.",
        "",
        "| skill | mô tả (1 dòng) | ai dùng | đường |",
        "|---|---|---|---|",
    ]
    for s in sorted(skills, key=lambda x: x["name"]):
        rows.append(f"| `{s['name']}` | {one_line(s['desc'])} | {ad.get(s['name'], 'cả 4')} | `skills/{s['dir']}/SKILL.md` |")
    return "\n".join(rows) + "\n"

ARCHIVED = []

def archive(path, target_label):
    ARCHIVED.append(path)
    dst = os.path.join(ARCHIVE, target_label, os.path.basename(path))
    if dry:
        print(f"  [dry] chuyển {path} -> {dst}")
        return
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    shutil.move(path, dst)

def link_state(lp, src):
    if os.path.islink(lp):
        return "ok" if os.path.realpath(lp) == os.path.realpath(src) else "khac"
    if os.path.exists(lp):
        return "that"   # thư mục/tệp thật
    return "thieu"

def ensure_link(target, label, name, src, only_if_exists=False):
    lp = os.path.join(target, name)
    st = link_state(lp, src)
    if st == "ok":
        return 0
    if st == "thieu" and only_if_exists:
        return 0
    if mode.startswith("check"):
        errors.append(f"{label}/{name}: {st} (cần link -> {src})")
        return 1
    if st in ("khac", "that"):
        archive(lp, label)
    if dry:
        print(f"  [dry] link {lp} -> {src}")
    else:
        os.makedirs(target, exist_ok=True)
        os.symlink(src, lp)
    print(f"  {label}: {name} ({st} -> link)")
    return 1

def gu_guard():
    if not os.path.exists(os.path.join(T_AGENTS, GU)):
        return
    stub_dir = os.path.join(T_CC, GU)
    stub = os.path.join(stub_dir, "SKILL.md")
    ok = os.path.isfile(stub) and not os.path.islink(stub_dir) and "KHOÁ" in open(stub, encoding="utf-8").read()
    if ok:
        return
    if mode.startswith("check"):
        errors.append(f"gu lọt sang DSH: ~/.agents/skills/{GU} chưa bị che ở ~/.commandcode/skills")
        return
    if os.path.lexists(stub_dir):
        archive(stub_dir, "commandcode")
    if dry:
        print(f"  [dry] đặt bản khoá {stub}")
        return
    os.makedirs(stub_dir, exist_ok=True)
    open(stub, "w", encoding="utf-8").write(GU_STUB)
    print(f"  commandcode: {GU} (đặt bản KHOÁ che gu)")

def broken_links():
    out = []
    for label, t in (("claude", T_CLAUDE), ("commandcode", T_CC), ("agents", T_AGENTS)):
        if os.path.isdir(t):
            for n in sorted(os.listdir(t)):
                p = os.path.join(t, n)
                if os.path.islink(p) and not os.path.exists(p):
                    out.append((label, p))
    return out

def check_repo(skills):
    names = {}
    for s in skills:
        if denied(s["name"]) or denied(s["dir"]):
            errors.append(f"skills/{s['dir']}: bị cấm vào kho chung (gu/đóng băng)")
        if s["name"] in names:
            errors.append(f"trùng name `{s['name']}`: skills/{names[s['name']]} và skills/{s['dir']}")
        names[s["name"]] = s["dir"]
        if not s["desc"]:
            errors.append(f"skills/{s['dir']}/SKILL.md: thiếu description")
    want = render_md(skills)
    have = open(SKILLS_MD, encoding="utf-8").read() if os.path.isfile(SKILLS_MD) else ""
    if want != have:
        if mode.startswith("check"):
            errors.append("skills/SKILLS.md cũ: chạy `bash tools/skill-sync.sh`")
        elif dry:
            print("  [dry] ghi skills/SKILLS.md")
        else:
            open(SKILLS_MD, "w", encoding="utf-8").write(want)
            print("  ghi skills/SKILLS.md")

def do_import(items):
    for it in items:
        src = it if os.path.isdir(it) else os.path.join(T_CLAUDE, it)
        src = os.path.realpath(src)
        sk = os.path.join(src, "SKILL.md")
        if not os.path.isfile(sk):
            errors.append(f"import {it}: không thấy SKILL.md ({src})")
            continue
        name = frontmatter(sk).get("name") or os.path.basename(src)
        if denied(name) or denied(os.path.basename(src)):
            errors.append(f"import {it}: cấm (gu/đóng băng)")
            continue
        dst = os.path.join(KHO, name)
        if os.path.exists(dst):
            notes.append(f"import {name}: đã có trong kho, bỏ qua")
            continue
        if src.startswith(os.path.realpath(KHO) + os.sep):
            continue
        if dry:
            print(f"  [dry] chép {src} -> skills/{name}")
            continue
        subprocess.run(["rsync", "-a", "--exclude", "node_modules", "--exclude", "__pycache__",
                        "--exclude", ".DS_Store", "--exclude", ".git", src + "/", dst + "/"], check=True)
        print(f"  nhập: {name} <- {src}")

# ---------- chạy ----------
if mode == "import":
    items = [a for a in args if not a.startswith("--")]
    if not items:
        sys.exit("--import cần ít nhất một đường/tên")
    do_import(items)
    mode = "sync"

skills = kho_skills()
check_repo(skills)

if mode != "check-repo":
    if mode == "prune-broken":
        for label, p in broken_links():
            print(f"  link hỏng {p} -> archive")
            archive(p, label)
    else:
        changed = 0
        for s in skills:
            if denied(s["name"]):
                continue
            changed += ensure_link(T_CLAUDE, "claude", s["name"], s["path"])
            changed += ensure_link(T_CC, "commandcode", s["name"], s["path"])
            changed += ensure_link(T_AGENTS, "agents", s["name"], s["path"], only_if_exists=True)
        gu_guard()
        for label, p in broken_links():
            notes.append(f"link hỏng {p} (chạy --prune-broken để chuyển vào archive)")
        if mode == "sync":
            print(f"skill-sync: {len(skills)} skill trong kho, {changed} link đổi" + (" [dry]" if dry else ""))

for n in notes:
    print("  ghi chú:", n)
if ARCHIVED and not dry:
    print("  bản bị thay nằm ở:", ARCHIVE)
if errors:
    print(f"ĐỎ ({len(errors)}):")
    for e in errors:
        print("  -", e)
    sys.exit(1)
if mode.startswith("check"):
    print(f"XANH: {len(skills)} skill" + ("" if mode == "check-repo" else ", link 3 đích đúng, gu đã che"))
PY
