#!/usr/bin/env python3
"""DSH QC độc lập cho bản phát hành 2026-10-23 (6 master SoKinL AI).

Chỉ đọc file, không sửa gì. Chạy từ workspace root:
    python3 tools/verify-release-2026-10-23.py
Exit 0 = tất cả check pass; 1 = có fail.

Nguyên tắc: không tin MANIFEST worker khai — mọi sha/duration/dimension đều đo lại
từ file thật + so với file nguồn trong project gốc (byte-identical, không re-encode).
"""
import hashlib
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REL = ROOT / "releases" / "2026-10-23"

# kit -> (order, id, source project, has_social, has_caption, music_only)
EXPECTED = {
    "farm-market":   (1, "01-farm-market-chanh-mat-ong",  "test5-farm-market-9x16",  True,  True,  False),
    "tech-brief":    (2, "02-tech-brief-wifi7",           "test5-tech-brief-9x16",   True,  True,  False),
    "comic-hype":    (3, "03-comic-hype-5-kit-len-studio", "test5-comic-hype-9x16",  True,  True,  False),
    "option-compare":(4, "04-option-compare-editors",     "test5-option-compare-9x16", True, True,  False),
    "explainer":     (5, "05-explainer-ai-inbox",         "test5-explainer-9x16",    False, False, True),
    "product-promo": (6, "06-product-promo-nha-vuon",     "test6-product-promo-9x16", False, False, True),
}

checks = []


def chk(name, ok, evidence=""):
    checks.append((name, bool(ok), str(evidence)))
    print(("PASS  " if ok else "FAIL  ") + name + ((" | " + str(evidence)) if evidence else ""))


def sha256(p: Path) -> str:
    h = hashlib.sha256()
    with p.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def probe(p: Path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-print_format", "json", "-show_streams", "-show_format", str(p)],
        capture_output=True, text=True, timeout=120,
    )
    if out.returncode != 0:
        return None
    d = json.loads(out.stdout)
    v = next((s for s in d.get("streams", []) if s.get("codec_type") == "video"), None)
    a = next((s for s in d.get("streams", []) if s.get("codec_type") == "audio"), None)
    return {"video": v, "audio": a, "format": d.get("format", {})}


def main() -> int:
    chk("release dir tồn tại", REL.is_dir(), REL)
    manifest_path = REL / "MANIFEST.json"
    sums_path = REL / "SHA256SUMS.txt"
    readme = REL / "README.md"
    checklist = REL / "PUBLISH-CHECKLIST.md"

    chk("có MANIFEST.json / SHA256SUMS.txt / README.md / PUBLISH-CHECKLIST.md",
        all(p.is_file() for p in (manifest_path, sums_path, readme, checklist)),
        f"{manifest_path.name}, {sums_path.name}, {readme.name}, {checklist.name}")

    try:
        man = json.loads(manifest_path.read_text())
    except Exception as exc:  # noqa: BLE001
        chk("MANIFEST.json parse được", False, repr(exc))
        return 1

    vids = man.get("videos") or []
    chk("MANIFEST.videos đúng 6 video", len(vids) == 6, f"len={len(vids)}")
    chk("MANIFEST.brand = SoKinL AI", man.get("brand") == "SoKinL AI", man.get("brand"))

    by_kit = {v.get("kit"): v for v in vids if isinstance(v, dict)}
    chk("đủ 6 kit đúng tên", set(by_kit) == set(EXPECTED), sorted(by_kit))

    # ---- từng video ----
    for kit, (order, vid_id, src, has_social, has_caption, music_only) in EXPECTED.items():
        v = by_kit.get(kit)
        if not v:
            continue
        tag = f"[{vid_id}]"
        chk(f"{tag} order/id/source_project đúng",
            v.get("order") == order and v.get("id") == vid_id and v.get("source_project") == src,
            f"order={v.get('order')} id={v.get('id')} src={v.get('source_project')}")
        chk(f"{tag} has_social/has_caption/music_only đúng",
            v.get("has_social") is has_social and v.get("has_caption") is has_caption
            and v.get("music_only") is music_only,
            f"social={v.get('has_social')} caption={v.get('has_caption')} music_only={v.get('music_only')}")
        gates = v.get("gates") or {}
        chk(f"{tag} gates A/B/C = pass", all(gates.get(g) == "pass" for g in "ABC"), gates)
        chk(f"{tag} có caveats list", isinstance(v.get("caveats"), list))

        src_dir = ROOT / src / "out"
        master = REL / str(v.get("master", ""))
        social = REL / str(v.get("social")) if v.get("social") else None
        poster = REL / str(v.get("poster", ""))
        captions = REL / str(v.get("captions")) if v.get("captions") else None
        qc_report = REL / str(v.get("qc_report", ""))

        chk(f"{tag} master tồn tại", master.is_file(), master.name)
        chk(f"{tag} poster tồn tại", poster.is_file(), poster.name)
        chk(f"{tag} qc_report tồn tại", qc_report.is_file(), qc_report.name)
        chk(f"{tag} social khớp has_social", (social.is_file() if social else not has_social),
            social.name if social else "null")
        chk(f"{tag} captions khớp has_caption", (captions.is_file() if captions else not has_caption),
            captions.name if captions else "null")

        # byte-identical với source (không re-encode)
        if master.is_file() and (src_dir / "master-9x16.mp4").is_file():
            a, b = sha256(master), sha256(src_dir / "master-9x16.mp4")
            chk(f"{tag} master byte-identical source", a == b, f"{a[:12]}… vs {b[:12]}…")
        if social and social.is_file() and (src_dir / "master-9x16-social.mp4").is_file():
            chk(f"{tag} social byte-identical source",
                sha256(social) == sha256(src_dir / "master-9x16-social.mp4"))
        if poster.is_file() and (src_dir / "poster.jpg").is_file():
            chk(f"{tag} poster byte-identical source",
                sha256(poster) == sha256(src_dir / "poster.jpg"))
        if captions and captions.is_file() and (src_dir / "captions.srt").is_file():
            chk(f"{tag} captions byte-identical source",
                sha256(captions) == sha256(src_dir / "captions.srt"))

        # probe master: 1080x1920@30, h264/aac 48k stereo
        if master.is_file():
            pr = probe(master)
            if not pr or not pr["video"] or not pr["audio"]:
                chk(f"{tag} ffprobe đọc được", False)
            else:
                vv, aa = pr["video"], pr["audio"]
                dur = float(pr["format"].get("duration", 0) or 0)
                man_dur = float((v.get("probe") or {}).get("duration_s") or -1)
                ok = (vv.get("codec_name") == "h264" and vv.get("width") == 1080 and vv.get("height") == 1920
                      and vv.get("r_frame_rate") == "30/1" and aa.get("codec_name") == "aac"
                      and str(aa.get("sample_rate")) == "48000" and aa.get("channels") == 2)
                chk(f"{tag} master 1080x1920@30 h264/aac48k stereo", ok,
                    f"{vv.get('width')}x{vv.get('height')}@{vv.get('r_frame_rate')} {aa.get('codec_name')} {aa.get('sample_rate')}/{aa.get('channels')}")
                chk(f"{tag} duration khớp MANIFEST ±0.1s", abs(dur - man_dur) <= 0.1,
                    f"ffprobe={dur:.3f} manifest={man_dur}")

        # gates evidence file
        ge = ROOT / str(v.get("gates", {}).get("evidence", "")) if isinstance(v.get("gates"), dict) else None
        if ge and ge.is_file():
            try:
                gd = json.loads(ge.read_text())
                verdict = {}
                for g in "ABC":
                    x = gd.get(g)
                    verdict[g] = x.get("verdict") if isinstance(x, dict) else x
                chk(f"{tag} gates.json nguồn = pass", all(verdict.get(g) == "pass" for g in "ABC"), verdict)
            except Exception as exc:  # noqa: BLE001
                chk(f"{tag} đọc gates.json nguồn", False, repr(exc))

    # ---- file count ----
    def count(pat):
        return len(list(REL.glob(pat)))
    chk("đủ 6 master", count("master/*.mp4") == 6, count("master/*.mp4"))
    chk("đủ 5 social", count("social/*.mp4") == 5, count("social/*.mp4"))
    chk("đủ 6 poster", count("poster/*.jpg") == 6, count("poster/*.jpg"))
    chk("đủ 4 captions.srt", count("captions/*.srt") == 4, count("captions/*.srt"))
    chk("đủ 6 qc report", count("qc/*.txt") == 6, count("qc/*.txt"))

    # ---- SHA256SUMS.txt phủ toàn bộ file ----
    if sums_path.is_file():
        listed = {}
        for line in sums_path.read_text().splitlines():
            line = line.strip()
            if not line:
                continue
            parts = line.split(None, 1)
            if len(parts) != 2:
                continue
            listed[parts[1].lstrip("*")] = parts[0]
        on_disk = {
            str(p.relative_to(REL))
            for p in REL.rglob("*")
            if p.is_file() and p.name != "SHA256SUMS.txt"
        }
        chk("SHA256SUMS phủ đủ mọi file", set(listed) == on_disk,
            f"listed={len(listed)} on_disk={len(on_disk)} missing={sorted(on_disk - set(listed))[:3]} extra={sorted(set(listed) - on_disk)[:3]}")
        bad = [rp for rp, h in listed.items() if not (REL / rp).is_file() or sha256(REL / rp) != h]
        chk("mọi sha256 trong SHA256SUMS khớp", not bad, bad[:3])

    # ---- README ----
    if readme.is_file():
        txt = readme.read_text()
        chk("README.md có nội dung phát hành", len(txt) > 800 and "SoKinL AI" in txt, f"{len(txt)} chars")
        chk("README.md nhắc đủ 6 id", all(v[1] in txt for v in EXPECTED.values()))

    total, passed = len(checks), sum(1 for _, ok, _ in checks if ok)
    print(f"\n== RESULT {passed}/{total} pass ==")
    return 0 if passed == total else 1


if __name__ == "__main__":
    sys.exit(main())
