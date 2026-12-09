"""Platform content-safety lint for spoken text, on-screen text and the post caption (TikTok / Facebook Reels reach).

  from content_safety_checks import check_explainer, check_motion, check_caption_files, qr_warnings
  errors, warnings = check_explainer(script, theme)            # explainer script.json
  errors, warnings = check_motion(script, board, theme)        # motion data/script.json + data/storyboard.json
  errors, warnings = check_caption_files(project_dir, theme)   # publish-copy.md / caption.txt next to the project, when present

Shared by review-script.py (explainer gate A) and review-motion-script.py (motion gate A); copied beside them, with
content-safety-terms.json, in built skills. Stdlib only, NFC-normalised, case-insensitive. Rules and why: content-safety.md.

The word table (content-safety-terms.json) is community experience, not a published TikTok list: the platform judges by
behaviour. So the lint is cheap risk reduction:
  error  a table word of level "error" in the opening line (first sentence of the intro narration), the cover (intro screen
         text), a scene title, or the first caption line: these are what the platform and the viewer read first
  warn   the same word anywhere else, and every "warn" word anywhere
The lint never blocks money amounts. A theme adds or removes words in theme.json "contentSafety": {"add": [{group, pattern,
level, say}], "remove": ["pattern or phrase"]}; one video allows a word it chose on purpose in script.json "contentSafety":
{"allow": [{"term": "chết hàng", "why": "chủ kênh duyệt: tên chủ đề"}]} (an allow entry without a `why` is ignored and warned).
"""
import json
import pathlib
import re
import unicodedata

TERMS_FILE = pathlib.Path(__file__).resolve().with_name("content-safety-terms.json")
STRICT_ZONES = {"opening", "cover", "title", "caption-first"}
CAPTION_FILES = ("publish-copy.md", "caption.txt", "captions.txt", "post-caption.txt")
# keys whose strings are identifiers, enums, files or colours, not words a viewer reads
NOT_TEXT_KEYS = {"id", "type", "kind", "icon", "color", "colour", "bg", "fg", "pose", "prop", "style", "src", "path", "url", "font",
                 "align", "side", "anchor", "ease", "easing", "variant", "mode", "shape", "asset", "image", "photo", "logo", "layout",
                 "slug", "lang", "language", "cues", "voice", "audience", "contentSafety"}
SENTENCE_END = re.compile(r"(?<=[.!?…])\s+|\n+")


def nfc(text):
    return unicodedata.normalize("NFC", text or "")


def load_table(path=TERMS_FILE):
    return json.loads(pathlib.Path(path).read_text(encoding="utf-8"))


def compile_pattern(pattern):
    """Word-bounded so "mập" never fires inside another word; `pattern` is a regex written for NFC text."""
    return re.compile(rf"(?<!\w)(?:{nfc(pattern)})(?!\w)", re.I)


def rules_for(theme=None):
    """[(group, compiled regex, level, say, source pattern)] = the table, minus theme contentSafety.remove, plus .add."""
    table = load_table()
    cfg = ((theme or {}).get("contentSafety") or {}) if isinstance((theme or {}).get("contentSafety"), dict) else {}
    removed = {nfc(str(x)).strip().lower() for x in cfg.get("remove", [])}
    rows = [t for t in table["terms"] if nfc(t["pattern"]).lower() not in removed
            and not any(compile_pattern(t["pattern"]).fullmatch(r) for r in removed)]
    rows += [dict(group=r.get("group", "theme"), pattern=r["pattern"], level=r.get("level", "warn"), say=r.get("say", "plain words"))
             for r in cfg.get("add", []) if isinstance(r, dict) and r.get("pattern")]
    return [(r["group"], compile_pattern(r["pattern"]), r["level"], r.get("say", ""), r["pattern"]) for r in rows]


def allowed(script):
    """([compiled regexes of the words this video allows], [warnings about malformed allow entries]) from script.contentSafety.allow."""
    cfg = (script or {}).get("contentSafety") if isinstance((script or {}).get("contentSafety"), dict) else {}
    rx, warns = [], []
    for entry in cfg.get("allow", []) or []:
        term = nfc(str((entry or {}).get("term") or "")).strip() if isinstance(entry, dict) else ""
        if not term:
            warns.append("contentSafety.allow: an entry has no `term`")
        elif not str(entry.get("why") or "").strip():
            warns.append(f"contentSafety.allow \"{term}\": no `why`; the word is NOT allowed until you say why the owner accepts it")
        else:
            rx.append(re.compile(rf"(?<!\w){re.escape(term)}(?!\w)", re.I))
    return rx, warns


def scan(places, theme=None, allow=()):
    """(errors, warnings) for [(label, text, zone)]; zone: opening | cover | title | caption-first | body | caption.
    One finding per place and word; when two table patterns overlap the longer one wins."""
    errors, warnings, seen = [], [], set()
    rules = rules_for(theme)
    for label, text, zone in places:
        text = nfc(text)
        if not text.strip():
            continue
        hits = []
        for group, rx, level, say, _ in rules:
            for m in rx.finditer(text):
                if not any(_overlaps(a, text, m) for a in allow):
                    hits.append((m.start(), m.end(), group, level, say, m.group(0)))
        hits.sort(key=lambda h: (h[0], -(h[1] - h[0])))
        taken_to = -1
        for start, end, group, level, say, word in hits:
            if start < taken_to:
                continue
            taken_to = end
            key = (label, word.lower(), zone)
            if key in seen:
                continue
            seen.add(key)
            strict = zone in STRICT_ZONES and level == "error"
            msg = (f"{label} [{zone}]: \"{word}\" ({group}): "
                   f"{'reads on the first frame / first line' if strict else 'platform reach risk'}; say {say or 'it in plain words'}, "
                   f"or allow it in script.contentSafety.allow with a reason")
            (errors if strict else warnings).append(msg)
    return errors, warnings


def _overlaps(allow_rx, text, match):
    """True when an allowed phrase covers the matched words (the allowed phrase may be longer than the hit)."""
    return any(a.start() <= match.start() and a.end() >= match.end() for a in allow_rx.finditer(text))


def _texts(node, key=""):
    """Every reader-facing string of a structure: identifier-like keys, file names, bare numbers and colours are skipped."""
    if isinstance(node, str):
        s = node.strip()
        if key not in NOT_TEXT_KEYS and re.search(r"[^\W\d_]{2,}", s) and not re.fullmatch(r"[#\w./:-]+\.(?:png|jpe?g|svg|webp|mp4|m4a|json|js)", s, re.I):
            yield nfc(s)
    elif isinstance(node, dict):
        for k, v in node.items():
            if k != "vo":
                yield from _texts(v, k)
    elif isinstance(node, list):
        for v in node:
            yield from _texts(v, key)


def _first_sentence(vo):
    parts = SENTENCE_END.split(nfc(vo).strip(), maxsplit=1)
    return parts[0], (parts[1] if len(parts) > 1 else "")


def explainer_places(script):
    """[(label, text, zone)]: intro narration (opening line strict, rest body), the intro screen text = the cover (strict), every
    scene title (strict), everything else body."""
    places = []
    intro = script.get("intro") or {}
    first, rest = _first_sentence(intro.get("vo") or "")
    places += [("intro opening line", first, "opening"), ("intro narration", rest, "body")]
    places += [("intro screen text", t, "cover") for t in _texts(intro)]
    places += [("script title", t, "cover") for t in _texts({k: script.get(k) for k in ("title", "subtitle")})]
    for i, sc in enumerate(script.get("scenes") or [], 1):
        title = sc.get("title") if isinstance(sc, dict) else None
        if isinstance(title, str):
            places.append((f"scene {i} title", title, "title"))
        places.append((f"scene {i} narration", (sc or {}).get("vo") or "", "body"))
        places += [(f"scene {i} screen text", t, "body") for t in _texts({k: v for k, v in (sc or {}).items() if k != "title"})]
    outro = script.get("outro") or {}
    places.append(("outro narration", outro.get("vo") or "", "body"))
    places += [("outro screen text", t, "body") for t in _texts(outro)]
    return places


def check_explainer(script, theme=None):
    allow, warns = allowed(script)
    errors, warnings = scan(explainer_places(script or {}), theme, allow)
    return errors, warns + warnings


TITLE_KEYS = ("title", "heading", "headline", "hook", "kicker")


def motion_places(script, board):
    """The spoken lines (the first line of the video = opening, strict), and the storyboard: the first scene and every title-like
    field are strict, the rest body."""
    places = []
    scenes = [sc for sc in (script or {}).get("scenes", []) if isinstance(sc, dict)]
    for i, sc in enumerate(scenes, 1):
        for j, ln in enumerate(sc.get("lines") or []):
            if not isinstance(ln, dict):
                continue
            for field in ("text", "say"):
                if ln.get(field):
                    places.append((f"scene {sc.get('id') or i} line {j + 1}", str(ln[field]), "opening" if (i == 1 and j == 0) else "body"))
    for i, sc in enumerate([s for s in (board or {}).get("scenes", []) if isinstance(s, dict)], 1):
        sid = sc.get("id") or i
        for k, v in sc.items():
            zone = "cover" if i == 1 else ("title" if k in TITLE_KEYS else "body")
            places += [(f"storyboard scene {sid} {k}", t, zone) for t in _texts({k: v}, "")]
    return places


def check_motion(script, board, theme=None):
    allow, warns = allowed(script)
    errors, warnings = scan(motion_places(script, board), theme, allow)
    return errors, warns + warnings


def caption_places(text, label="caption"):
    """First non-empty line = caption-first (strict); the rest = caption. Markdown headings / hashtags stay as written."""
    lines = [ln for ln in nfc(text).splitlines() if ln.strip()]
    return [(f"{label} first line", lines[0], "caption-first")] + [(label, "\n".join(lines[1:]), "caption")] if lines else []


def check_caption_files(proj, theme=None, allow=()):
    """Scan the post caption when the project keeps one (publish-copy.md, caption.txt...). No file = no findings."""
    proj = pathlib.Path(proj)
    errors, warnings = [], []
    for name in CAPTION_FILES:
        f = proj / name
        if f.is_file():
            e, w = scan(caption_places(f.read_text(encoding="utf-8-sig", errors="replace"), name), theme, allow)
            errors += e
            warnings += w
    return errors, warnings


QR_NAME = re.compile(r"(?<![a-z])qr(?![a-z])|qrcode|ma[-_ ]?qr", re.I)
SKIP_DIRS = {"node_modules", "snapshots", "review", ".git", "renders", "work", "out", "hf-draft"}


def qr_warnings(proj, script_texts=()):
    """A QR code on screen is a commercial signal and may carry a payment or contact: warn when an asset file name or the script
    mentions one, so the author runs the media-redact scan (kits/media-redact, `redact_media.py scan`) before render."""
    proj = pathlib.Path(proj)
    found = []
    if proj.is_dir():
        for p in proj.rglob("*"):
            if p.is_file() and not (set(p.relative_to(proj).parts[:-1]) & SKIP_DIRS) and p.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp", ".mp4", ".mov", ".svg"} \
                    and QR_NAME.search(p.stem):
                found.append(str(p.relative_to(proj)).replace("\\", "/"))
    said = any(QR_NAME.search(t) for t in script_texts)
    if not (found or said):
        return []
    what = ", ".join(found[:3]) if found else "the script mentions a QR code"
    return [f"QR code ({what}): a scannable QR on screen can leak a payment or contact and reads as a commercial signal; run the media-redact scan "
            f"(`redact_media.py scan <file>`, kits/media-redact) and blur it, or draw a non-scannable placeholder"]
