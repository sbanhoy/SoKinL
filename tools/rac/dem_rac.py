#!/usr/bin/env python3
"""Đếm rác workspace (kế hoạch tinh gọn 2.3, anh Long duyệt 15/12/2026).

Rác = file mới/sửa trong ngày (chưa theo dõi hoặc đã sửa trong git, không tính file git bỏ qua)
nằm ngoài mọi `write_scope` của phiếu chạy trong ngày và ngoài vùng hệ thống.
Đồ cũ = file chưa theo dõi, sửa lần cuối > 14 ngày (ứng viên cuộn lưu trữ, luật 2.4).

Chỉ đọc, không xoá gì. In 1 dòng; báo cáo đầy đủ ở .agents/reports/rac/<ngày>.md (git bỏ qua).
Dùng: python3 tools/rac/dem_rac.py [--root R] [--tg]
"""
import argparse
import datetime as dt
import fnmatch
import glob
import os
import re
import subprocess

VUNG_HE_THONG = [
    ".agents/runs/**", ".agents/tasks/**", ".agents/inbox/**", ".agents/handoff/**",
    ".agents/night-queue/**", ".agents/night-queue-shadow/**", ".agents/reports/**",
    ".claims/**", "map/**",
]
NGAY_CU = 14


def _git_list(root, *args):
    out = subprocess.run(["git", *args], cwd=root, capture_output=True, text=True, check=True).stdout
    return [ln for ln in out.splitlines() if ln.strip()]


def _cung_ngay(path, hom_nay):
    return dt.date.fromtimestamp(os.path.getmtime(path)) == hom_nay


def scope_hom_nay(root, hom_nay):
    """write_scope của các phiếu có .agents/runs/<id>/started trong ngày."""
    scopes = []
    for started in glob.glob(os.path.join(root, ".agents/runs/*/started")):
        if not _cung_ngay(started, hom_nay):
            continue
        tid = os.path.basename(os.path.dirname(started))
        tf = os.path.join(root, ".agents/tasks", tid + ".md")
        if os.path.isfile(tf):
            with open(tf, encoding="utf-8", errors="replace") as f:
                scopes += re.findall(r"^write_scope=(\S+)\s*$", f.read(), flags=re.M)
    return scopes


def _khop(rel, mau):
    return any(fnmatch.fnmatch(rel, m) or rel == m.rstrip("/*") for m in mau)


def dem(root, hom_nay=None):
    hom_nay = hom_nay or dt.date.today()
    chua_theo_doi = _git_list(root, "ls-files", "-o", "--exclude-standard")
    da_sua = _git_list(root, "diff", "--name-only")
    scopes = scope_hom_nay(root, hom_nay) + VUNG_HE_THONG
    ngoai, cu = [], []
    moi = 0
    for rel in sorted(set(chua_theo_doi + da_sua)):
        p = os.path.join(root, rel)
        if not os.path.isfile(p):
            continue
        if _cung_ngay(p, hom_nay):
            moi += 1
            if not _khop(rel, scopes):
                ngoai.append(rel)
        elif rel in chua_theo_doi and (dt.date.today() - dt.date.fromtimestamp(os.path.getmtime(p))).days > NGAY_CU:
            cu.append(rel)
    return {"ngay": hom_nay.isoformat(), "moi": moi, "ngoai_scope": ngoai, "cu": cu,
            "chua_theo_doi": len(chua_theo_doi)}


def dong_bao(r):
    return (f"RAC {r['ngay']}: mới {r['moi']}, ngoài scope {len(r['ngoai_scope'])}, "
            f"chưa theo dõi {r['chua_theo_doi']} (cũ >{NGAY_CU} ngày {len(r['cu'])})")


def ghi_bao_cao(root, r):
    d = os.path.join(root, ".agents/reports/rac")
    os.makedirs(d, exist_ok=True)
    p = os.path.join(d, r["ngay"] + ".md")
    with open(p, "w", encoding="utf-8") as f:
        f.write(f"# {dong_bao(r)}\n\n## Ngoài scope (file mới/sửa hôm nay)\n")
        f.writelines(f"- {x}\n" for x in r["ngoai_scope"] or ["(không)"])
        f.write(f"\n## Đồ cũ chưa theo dõi (> {NGAY_CU} ngày)\n")
        f.writelines(f"- {x}\n" for x in r["cu"] or ["(không)"])
    return p


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=os.getcwd())
    ap.add_argument("--tg", action="store_true", help="gửi 1 dòng cho anh qua tools/tg.sh")
    a = ap.parse_args()
    r = dem(a.root)
    p = ghi_bao_cao(a.root, r)
    line = f"{dong_bao(r)} → {os.path.relpath(p, a.root)}"
    print(line)
    if a.tg:
        subprocess.run(["bash", os.path.join(a.root, "tools/tg.sh"), line], cwd=a.root, check=False)


if __name__ == "__main__":
    main()
