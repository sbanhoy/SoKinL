"""Fetch public-domain woodcuts from Wikimedia Commons by file title.

Usage: python3 scripts/fetch-woodcuts.py <out_dir> <titles.txt>
Writes <out_dir>/<slug>.jpg plus <out_dir>/manifest.json (title, artist, license, page, sizes).
Metadata comes from ONE batched API call (the API throttles per-request bursts); files come from
upload.wikimedia.org (the thumbnail CDN throttles far harder than the origin).
"""
import json
import pathlib
import re
import sys
import time
import urllib.parse
import urllib.request

UA = {"User-Agent": "SoKinL-kit/1.0 (woodcut-film kit; contact: local)"}
API = "https://commons.wikimedia.org/w/api.php"


def get(url, tries=6):
    """GET with retry on the 429s Commons throws at bursty clients (limits lift after 30-90 s)."""
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503) or i == tries - 1:
                raise
            print(f"  … {e.code}, retry in {8 + 8 * i}s", flush=True)
            time.sleep(8 + 8 * i)
    raise RuntimeError("unreachable")


def clean(v):
    return re.sub(r"<[^>]+>", "", v or "").strip()


def batch_meta(titles):
    out = {}
    for i in range(0, len(titles), 10):
        chunk = titles[i:i + 10]
        params = {
            "action": "query", "format": "json", "prop": "imageinfo",
            "iiprop": "url|extmetadata|size", "titles": "|".join(chunk),
        }
        data = json.loads(get(API + "?" + urllib.parse.urlencode(params)))
        for page in data["query"]["pages"].values():
            if "imageinfo" not in page:
                print(f"! {page.get('title')}: no image")
                continue
            ii = page["imageinfo"][0]
            em = ii.get("extmetadata", {})
            out[page["title"]] = {
                "title": page["title"],
                "artist": clean(em.get("Artist", {}).get("value")),
                "license": clean(em.get("LicenseShortName", {}).get("value")),
                "licenseUrl": clean(em.get("LicenseUrl", {}).get("value")),
                "credit": clean(em.get("Credit", {}).get("value")),
                "page": ii.get("descriptionurl"),
                "orig": ii.get("url"),
                "width": ii.get("width"),
                "height": ii.get("height"),
            }
        time.sleep(2)
    return out


def slug(title):
    name = title.replace("File:", "").rsplit(".", 1)[0]
    name = re.sub(r"\s*\(.*?\)", "", name)
    name = re.sub(r"[^0-9A-Za-zÀ-ỹ]+", "-", name).strip("-").lower()
    return name[:60]


def main(out_dir, list_file):
    out = pathlib.Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    titles = [l.strip() for l in pathlib.Path(list_file).read_text(encoding="utf8").splitlines()
              if l.strip() and not l.startswith("#")]
    meta = batch_meta(titles)
    manifest_file = out / "manifest.json"
    manifest = {m["file"]: m for m in json.loads(manifest_file.read_text(encoding="utf8"))} if manifest_file.exists() else {}
    for t in titles:
        # the API normalises titles (e.g. strips the File: prefix case); match on the file name
        key = next((k for k in meta if k.lower().replace("_", " ") == t.lower().replace("_", " ")), None)
        if not key:
            print(f"! {t}: not in the API answer")
            continue
        m = meta[key]
        name = slug(t) + ".jpg"
        if not (out / name).exists():
            if not m["orig"]:
                print(f"! {t}: no file url")
                continue
            (out / name).write_bytes(get(m["orig"]))
            time.sleep(2)
        m = {**m, "file": name}
        manifest[name] = m
        print(f"ok {name}  {m['license']}  {m['width']}x{m['height']}  — {m['artist'][:50]}")
    manifest_file.write_text(json.dumps(list(manifest.values()), ensure_ascii=False, indent=2), encoding="utf8")
    print(f"{len(manifest)} files in {out}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
