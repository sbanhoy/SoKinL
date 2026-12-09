#!/usr/bin/env python3
"""assets-lib.py — kiểm kê thư viện nhạc/SFX/icon đã có trong workspace.

Vì sao: mỗi lần dựng video mà quên thư viện sẵn có thì lại tải nhạc ngoài (license
không rõ) hoặc bảo người dùng "gửi lại tài nguyên" trong khi file đã nằm trên máy.

Dùng:
  python3 assets-lib.py                 # quét workspace hiện tại
  python3 assets-lib.py --root /path/ws
  python3 assets-lib.py --json          # để script khác đọc
  python3 assets-lib.py --icons-only

Thoát: 0 = có tài nguyên, 1 = không tìm thấy thư viện nào.
"""
import argparse
import json
import os
import re
import subprocess
import sys
from pathlib import Path

AUDIO_EXT = {".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg"}
LICENSE_HINTS = [
    (r"CC0[ -]?1\.0|CC0", "CC0-1.0"),
    (r"pixabay", "Pixabay Free"),
    (r"mixkit", "Mixkit Free"),
    (r"freesound", "Freesound CC0"),
    (r"CC[- ]BY", "CC-BY"),
    (r"\bMIT\b", "MIT"),
    (r"apache", "Apache-2.0"),
    (r"AGPL", "AGPL-3.0"),
]

# (thư mục, nhãn) — đường dẫn tương đối gốc workspace
AUDIO_DIRS = [
    ("video-lib/audio/assets/music", "music"),
    ("video-lib/audio/assets/sfx", "sfx"),
    ("agentvid-kits-2026-10/audio-cc0/music", "music"),
    ("agentvid-kits-2026-10/audio-cc0/sfx", "sfx"),
    ("video-lib/audio/assets/forge-music", "music"),
    ("video-lib/audio/assets/forge-sfx", "sfx"),
]
ICON_DIRS = ["agentvid-kits-2026-10/icon-packs", "video-lib/icons/library"]
VIDEO_DIRS = [("video-lib/broll/motion", "b-roll motion (local)"),
              ("video-lib/broll/clips", "b-roll Flow")]


def dur(path):
    try:
        r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                            "-of", "csv=p=0", str(path)], capture_output=True, text=True, timeout=15)
        return float(r.stdout.strip() or 0)
    except Exception:
        return 0.0


def license_for(folder, root):
    """Quét README/license gần thư mục để gắn nhãn ngắn."""
    for cand in [folder / "catalog.json", folder / "MUSIC-LICENSE.md", folder / "NOTICE.md", folder / "README.md",
                 folder.parent / "README.md", folder.parent / "MUSIC-LICENSE.md",
                 root / "video-lib/audio/README.md", root / "agentvid-kits-2026-10/SOKINL-AUDIO-RESOURCES.md"]:
        if cand.exists():
            txt = cand.read_text(errors="replace")[:4000].lower()
            if "pixabay" in txt and "mixkit" in txt:
                return "Pixabay+Mixkit+CC0 (xem README)"
            for pat, label in LICENSE_HINTS:
                if re.search(pat, txt, re.I):
                    return label
    return "xem README"


def scan_audio(root):
    out = {"music": [], "sfx": []}
    for rel, kind in AUDIO_DIRS:
        folder = root / rel
        if not folder.is_dir():
            continue
        lic = license_for(folder, root)
        stems_mp3 = {f.stem for f in folder.iterdir() if f.suffix.lower() == ".mp3"}
        for f in sorted(folder.iterdir()):
            if f.suffix.lower() in AUDIO_EXT and f.is_file():
                if f.suffix.lower() != ".mp3" and f.stem in stems_mp3:
                    continue  # đã có bản mp3 (bản giao), bỏ trùng
                out[kind].append({
                    "path": str(f.relative_to(root)), "seconds": round(dur(f), 1), "license": lic,
                })
    return out


def icon_license(pack):
    for name in ("LICENSE-MANIFEST.txt", "LICENSE-MANIFEST", "README.md"):
        man = pack / name
        if man.exists():
            txt = man.read_text(errors="replace")
            found = re.findall(r"(CC0-1\.0|Apache-2\.0|MIT|CC-BY[^ |]*|AGPL-3\.0)", txt)
            if found:
                uniq = sorted(set(found))
                return " · ".join(uniq) if len(uniq) <= 3 else "nhiều license (xem manifest)"
    return "xem manifest"


def scan_icons(root):
    packs = []
    for rel in ICON_DIRS:
        base = root / rel
        if not base.is_dir():
            continue
        subdirs = [p for p in sorted(base.iterdir()) if p.is_dir()]
        # layout phẳng: base chứa *.svg trực tiếp (thư viện icon tải về)
        if any(f.suffix.lower() == ".svg" for f in base.iterdir() if f.is_file()):
            subdirs = [base] + subdirs
        for pack in subdirs:
            files = [f for f in pack.iterdir() if f.is_file() and f.suffix.lower() in {".svg", ".png"}]
            if not files:
                continue
            svg = sum(1 for f in files if f.suffix.lower() == ".svg")
            packs.append({
                "path": str(pack.relative_to(root)), "svg": svg,
                "png": len(files) - svg, "license": icon_license(pack),
                "files": [f.name for f in files][:40],
            })
    return packs


def scan_videos(root):
    out = []
    for rel, label in VIDEO_DIRS:
        folder = root / rel
        if not folder.is_dir():
            continue
        for f in sorted(folder.glob("*.mp4")):
            r = subprocess.run(["ffprobe", "-v", "error", "-show_entries",
                                "format=duration:stream=width,height",
                                "-of", "json", str(f)], capture_output=True, text=True)
            try:
                d = json.loads(r.stdout or "{}")
                v = next((x for x in d.get("streams", []) if x.get("width")), {})
                secs = round(float(d.get("format", {}).get("duration", 0)), 1)
                size = f"{v.get('width')}x{v.get('height')}"
            except Exception:
                secs, size = 0, "?"
            out.append({"path": str(f.relative_to(root)), "label": label,
                        "seconds": secs, "size": size,
                        "license": "xem CATALOG.md cạnh thư mục"})
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=".")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--icons-only", action="store_true")
    a = ap.parse_args()
    root = Path(a.root).expanduser().resolve()
    if not root.is_dir():
        print(f"FAIL: không thấy {root}", file=sys.stderr)
        return 1

    audio = {"music": [], "sfx": []} if a.icons_only else scan_audio(root)
    icons = scan_icons(root)
    videos = [] if a.icons_only else scan_videos(root)
    data = {"root": str(root), **audio, "icons": icons, "broll": videos}
    if a.json:
        print(json.dumps(data, ensure_ascii=False, indent=1))
        return 0 if (audio["music"] or audio["sfx"] or icons or videos) else 1

    if audio["music"] or audio["sfx"]:
        for kind, label in (("music", "MUSIC"), ("sfx", "SFX")):
            items = audio[kind]
            if not items:
                continue
            by_dir = {}
            for it in items:
                by_dir.setdefault(str(Path(it["path"]).parent), []).append(it)
            print(f"{label} ({len(items)})")
            for d, group in by_dir.items():
                print(f"  [{d}] — {group[0]['license']}")
                for it in group:
                    print(f"    {os.path.basename(it['path']):<26} {it['seconds']:>6.1f}s")
    if icons:
        print(f"ICONS ({len(icons)} pack)")
        for p in icons:
            print(f"  {os.path.basename(p['path']):<16} {p['svg']} svg + {p['png']} png  {p['license']}")
    if videos:
        print(f"B-ROLL ({len(videos)})")
        for v in videos:
            print(f"  {os.path.basename(v['path']):<22} {v['seconds']:>5.1f}s {v['size']:<10} {v['label']}")
    if not (audio["music"] or audio["sfx"] or icons or videos):
        print("KHÔNG thấy thư viện chuẩn. Xem references/07-production-pipeline.md mục 2.")
        return 1
    print("\nDùng: nhạc → bed 0.25-0.35 dưới VO (sidechain); SFX 3-6 cái ở điểm cắt; icon ưu tiên SVG (đổi màu được).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
