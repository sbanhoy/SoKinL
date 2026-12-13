"""Build direct upload.wikimedia.org URLs for Commons files (md5 prefix path, no API call).

Usage: python3 scripts/commons-urls.py <titles.txt> > <out.tsv>
Output: <slug>\t<url>  (one line per title, in input order)
"""
import hashlib
import pathlib
import re
import sys
import urllib.parse


def slug(title):
    name = title.replace("File:", "").rsplit(".", 1)[0]
    name = re.sub(r"\s*\(.*?\)", "", name)
    name = re.sub(r"[^0-9A-Za-zÀ-ỹ]+", "-", name).strip("-").lower()
    return name[:60]


def main(list_file):
    titles = [l.strip() for l in pathlib.Path(list_file).read_text(encoding="utf8").splitlines()
              if l.strip() and not l.startswith("#")]
    for t in titles:
        name = t.replace("File:", "").replace(" ", "_")
        h = hashlib.md5(name.encode("utf8")).hexdigest()
        url = f"https://upload.wikimedia.org/wikipedia/commons/{h[0]}/{h[:2]}/{urllib.parse.quote(name, safe='')}"
        print(f"{slug(t)}\t{url}\t{t}")


if __name__ == "__main__":
    main(sys.argv[1])
