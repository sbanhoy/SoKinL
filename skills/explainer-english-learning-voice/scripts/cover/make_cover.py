"""Make the cover image (PNG) of one video: 1080x1920 (9:16) or 1920x1080 (16:9), three looks.

  A  theme background + big title (key words highlighted) + one line below + mascot
  B  one big number / button on a card + title below (a number or a UI element is the hook)
  C  dark background, light text + mascot (high contrast; good for a grid of covers)

Palette and mascot come from the built skill: cover-theme.json next to this script (written by the kit build from the
theme's style profile; see kits/shared-cover/README.md). Chromium is Playwright's own headless build, closed in `finally`.

  python <SKILL_DIR>/scripts/cover/make_cover.py --project <project>                       # reads cover.json
  python <SKILL_DIR>/scripts/cover/make_cover.py --title "Khách tắt|vì phí|[[hiện trễ]]" --sub "Ví dụ áo 199k" --style A --out cover.png
  python <SKILL_DIR>/scripts/cover/make_cover.py --title "Nút mua ở đâu?" --style B --big "1 tay" --big-label "Ngón cái với tới không?"

cover.json (in <project>/ or <project>/data/): {"style":"A|B|C", "title":"...", "sub":"...", "big":"...", "bigLabel":"...",
"bigKind":"number|button", "example":true, "tag":"CRO", "tagNum":"Tập 5", "mascot":"waving|none|<path>",
"brand":{"name":"...", "logo":"assets/watermark.png"}}.
Title: "|" breaks a line, [[ ]] highlights; without "|" the lines are balanced for you (no single-word last line).
Exit code 1 when a check fails (title under the minimum size, overflow, text outside the safe zone, text on the mascot,
sub line over 2 lines); the PNG is still written so you can look at it. --no-fail turns that into a warning.
"""
import argparse
import json
import sys
import urllib.parse
from pathlib import Path

HERE = Path(__file__).resolve().parent
SKILL_ROOT = HERE.parent.parent  # <skill>/scripts/cover/ -> <skill>
SIZES = {"9x16": (1080, 1920), "16x9": (1920, 1080)}


def load_json(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))


def find_cover_json(project):
    for rel in ("cover.json", "data/cover.json"):
        f = project / rel
        if f.is_file():
            return f
    raise SystemExit(f"no cover.json in {project} (or {project / 'data'}): write one or pass --title")


def resolve_file(value, bases):
    """A path given in cover.json: absolute, or relative to the project, or to the skill. None when it does not exist."""
    p = Path(value)
    for cand in ([p] if p.is_absolute() else [b / p for b in bases]):
        if cand.is_file():
            return cand
    return None


def build_data(spec, theme, project):
    """Merge cover.json + theme defaults into the data object cover.html takes."""
    style = (spec.get("style") or theme.get("style") or "A").upper()
    if style not in "ABC" or len(style) != 1:
        raise SystemExit(f"style must be A, B or C (got {spec.get('style')!r})")
    aspect = spec.get("aspect") or theme.get("aspect") or "9x16"
    if aspect not in SIZES:
        raise SystemExit(f"aspect must be 9x16 or 16x9 (got {aspect!r})")
    if not (spec.get("title") or "").strip():
        raise SystemExit("cover needs a title (3-7 words)")
    if style == "B" and not str(spec.get("big") or "").strip():
        raise SystemExit("style B needs `big` (the number or button text)")
    bases = [project, SKILL_ROOT] if project else [Path.cwd(), SKILL_ROOT]
    mascots = theme.get("mascots") or {}
    pick = spec.get("mascot", theme.get("defaultMascot"))
    mascot = None
    if pick and pick != "none" and not (style == "B" and aspect == "9x16"):
        rel = mascots.get(pick)
        f = resolve_file(rel, [SKILL_ROOT]) if rel else resolve_file(pick, bases)
        if not f:
            raise SystemExit(f"mascot {pick!r} not found; the theme has: {', '.join(sorted(mascots)) or 'none'} (or pass a file path, or none)")
        mascot = f.resolve().as_uri()
    brand = None
    if spec.get("brand"):
        brand = {"name": spec["brand"].get("name", "")}
        if spec["brand"].get("logo"):
            f = resolve_file(spec["brand"]["logo"], bases)
            if not f:
                raise SystemExit(f"brand logo not found: {spec['brand']['logo']}")
            brand["logo"] = f.resolve().as_uri()
    data = {k: spec[k] for k in ("title", "sub", "big", "bigLabel", "bigKind", "example", "exampleLabel", "tag", "tagNum") if spec.get(k) not in (None, "")}
    data.update(style=style, aspect=aspect, palette={**(theme.get("palette") or {}), **(spec.get("palette") or {})})
    if mascot:
        data["mascot"] = mascot
    if brand:
        data["brand"] = brand
    return data


def problems(m, data):
    """Human-readable failures from the page metrics (see cover.html metrics())."""
    out = []
    words = len(data["title"].replace("[[", "").replace("]]", "").replace("|", " ").split())
    if not 3 <= words <= 7:
        out.append(f"title has {words} words (aim for 3-7)")
    if not m.get("titleOk"):
        out.append(f"title does not fit at {m['fs']:.0f}px in the title box (shorten it or break lines by hand with |)")
    if m["fs"] < (110 if m["aspect"] == "P" else 100):
        out.append(f"title font {m['fs']:.0f}px is under the minimum")
    if m["lines"] > 1 and m["lastWords"] < 2 and len(data["title"].split()) > 3:
        out.append("last title line is a single word (orphan)")
    if m["overflow"]:
        out.append("text reaches within 40px of a frame edge")
    if m.get("safeZoneOk") is False:
        out.append("title or sub is outside the 9:16 safe zone (y 360-1560)")
    if m.get("mascotOverlap"):
        out.append("text overlaps the mascot")
    if (m.get("subLines") or 1) > 2:
        out.append(f"sub line wraps to {m['subLines']} lines (max 2)")
    if m["style"] == "B" and not m.get("bigFits", True):
        out.append("big text does not fit its card")
    return out


def render(data, out_png):
    from playwright.sync_api import sync_playwright  # imported late so --help works without Playwright
    w, h = SIZES[data["aspect"]]
    url = (HERE / "cover.html").as_uri() + "?" + urllib.parse.urlencode({"data": json.dumps(data, ensure_ascii=False)})
    pw = sync_playwright().start()
    browser = None
    try:
        browser = pw.chromium.launch()
        page = browser.new_page(viewport={"width": w, "height": h})
        page.goto(url)
        page.wait_for_selector('body[data-ready="1"]', timeout=20000)
        page.wait_for_timeout(150)
        out_png.parent.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(out_png))
        return page.evaluate("window.__m")
    finally:
        if browser:
            browser.close()
        pw.stop()


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--project", help="project folder holding cover.json (or data/cover.json)")
    ap.add_argument("--title")
    ap.add_argument("--sub")
    ap.add_argument("--big")
    ap.add_argument("--big-label")
    ap.add_argument("--big-kind", choices=["number", "button"])
    ap.add_argument("--style", choices=list("ABC"))
    ap.add_argument("--aspect", choices=list(SIZES))
    ap.add_argument("--mascot", help="pose name from the theme, a file path, or none")
    ap.add_argument("--tag")
    ap.add_argument("--tag-num")
    ap.add_argument("--example", action="store_true", help="show the VÍ DỤ pill on a style B card (the number is an example)")
    ap.add_argument("--theme-json", help="override cover-theme.json (default: the one next to this script)")
    ap.add_argument("--out", help="PNG path (default <project>/cover.png or ./cover.png)")
    ap.add_argument("--no-fail", action="store_true", help="report failed checks as warnings, exit 0")
    a = ap.parse_args()
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")

    project = Path(a.project).resolve() if a.project else None
    spec = load_json(find_cover_json(project)) if project and not a.title else {}
    for key, val in (("title", a.title), ("sub", a.sub), ("big", a.big), ("bigLabel", a.big_label), ("bigKind", a.big_kind),
                     ("style", a.style), ("aspect", a.aspect), ("mascot", a.mascot), ("tag", a.tag), ("tagNum", a.tag_num)):
        if val is not None:
            spec[key] = val
    if a.example:
        spec["example"] = True
    tj = Path(a.theme_json) if a.theme_json else HERE / "cover-theme.json"
    theme = load_json(tj) if tj.is_file() else {}
    if not theme:
        print("note: no cover-theme.json (using the neutral default palette, no mascot)")
    data = build_data(spec, theme, project)
    out = Path(a.out) if a.out else (project or Path.cwd()) / "cover.png"
    m = render(data, out)
    bad = problems(m, data)
    print(f"cover {out}  style {m['style']} {m['aspect']}  title {m['fs']:.0f}px x {m['lines']} lines")
    for p in bad:
        print("FAIL:" if not a.no_fail else "warn:", p)
    print("next: open the PNG and read it; then embed_cover.py --video <final.mp4> --cover", out)
    return 0 if (not bad or a.no_fail) else 1


if __name__ == "__main__":
    sys.exit(main())
