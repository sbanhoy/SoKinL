"""Mechanical plain-language checks for narration (rules: kits/style-library/skill-docs/writing-voice.md).

  from plain_language_checks import check, check_parts, SLOP
  errors, warnings = check(script, theme)                                      # explainer script.json
  errors, warnings = check_parts(parts, theme, audience, require_audience)     # any kit: parts = [(label, spoken[, screen])]

Used by review-script.py (explainer gate A) and review-motion-script.py (motion gate A). Shared by both kits, copied beside
them in built skills. Stdlib only, NFC-normalised, case-insensitive, Vietnamese + English.
  Errors:   no `script.audience` (who/knows/wants/worry) when the video has narration; an AI-slop pattern in any `vo`
            (SLOP + theme "review.slop": [{pattern, note}]); a `vo` sentence over MAX_SENTENCE_WORDS words.
  Warnings: a theme "glossary" term shown or spoken that no narration explains (a plain-word swap anywhere, or a sentence
            holding both the term and an explaining cue), once per term at its first place; a scene `vo` with no viewer-address or situation cue (it reads like a rule, not like the viewer's life).
A music-only script (no `vo` anywhere) is skipped entirely: it has no narration to judge.
"""
import re
import unicodedata

MAX_SENTENCE_WORDS = 25
AUDIENCE_KEYS = ("who", "knows", "wants", "worry")
SENTENCE_END = r"[.!?…]"
OPENER = rf"(?:^|{SENTENCE_END}\s*|\n\s*)"  # start of a vo or of a sentence
NUMBER_WORDS = "một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười"
WITHIN = r"[^.!?…\n]*"  # same sentence

# (regex, reason). Each regex is word-bounded so an ordinary "một" inside a sentence is never hit.
SLOP = [
    (rf"{OPENER}(?:{NUMBER_WORDS})\s*[.,](?!\d)", "spoken numbered opener (\"Một.\", \"Hai.\"): sounds like reading a list; link scenes like speech"),
    (rf"{OPENER}thứ\s+nhất\b", "spoken ordinal opener (\"Thứ nhất\"): sounds like reading a list"),
    (rf"{OPENER}thứ\s+(?:hai|ba|tư|bốn|năm|sáu)\s*[,.:]", "spoken ordinal opener (\"Thứ hai,\"): sounds like reading a list"),
    (rf"\bcùng\s+(?:tìm hiểu|khám phá|xem|tính thử)\b{WITHIN}\bnhé\b", "empty promise (\"cùng tìm hiểu… nhé\"): start with the point"),
    (r"\bhãy cùng\b", "empty promise (\"hãy cùng…\"): start with the point"),
    (r"\blet['’]s dive in\b", "empty promise (\"let's dive in\"): start with the point"),
    (rf"\bkhông chỉ\b{WITHIN}\bmà còn\b", "filler symmetry (\"không chỉ… mà còn…\"): two plain sentences"),
    (rf"\bnot only\b{WITHIN}\bbut also\b", "filler symmetry (\"not only… but also…\"): two plain sentences"),
    (rf"\bđừng\b{WITHIN},\s*hãy\b", "slogan cadence (\"Đừng X, hãy Y\"): say what to do and why"),
    (rf"\bit['’]?s not\b{WITHIN},\s*it['’]?s\b", "slogan cadence (\"it's not X, it's Y\"): say what to do and why"),
    (r"\bđóng vai trò quan trọng\b", "marketing fog (\"đóng vai trò quan trọng\"): name the concrete thing"),
    (r"\bchìa kho[aá]\b|\bchìa khóa\b", "marketing fog (\"chìa khoá\"): name the concrete thing"),
    (r"\bbí quyết\b", "marketing fog (\"bí quyết\"): name the concrete thing"),
    (r"\bgiải pháp tối ưu\b", "marketing fog (\"giải pháp tối ưu\"): name the concrete thing"),
    (r"\bnâng tầm\b", "marketing fog (\"nâng tầm\"): name the concrete thing"),
    (r"\bhành trình\b", "marketing fog (\"hành trình\"): name the concrete thing"),
    (r"\btrong thời đại (?:số|ngày nay)\b", "throat-clearing (\"trong thời đại số/ngày nay\"): cut it"),
    (r"\bin today['’]s fast-paced world\b", "throat-clearing (\"in today's fast-paced world\"): cut it"),
    (r"\btóm lại\b", "summary opener (\"tóm lại\"): the outro already concludes; give the action"),
    (r"\bnói chung\b", "summary opener (\"nói chung\"): the outro already concludes; give the action"),
    (r"\bin conclusion\b", "summary opener (\"in conclusion\"): the outro already concludes; give the action"),
]

# A scene's narration should speak to the viewer or open from a situation.
VIEWER_CUES = ["bạn", "mình", "anh", "chị", "em", "ví dụ", "giả sử", "khi", "lúc", "nếu", "lỡ", "thử", "giờ", "hôm nay", "tuần này",
               "you", "imagine", "when", "if", "try"]
EXPLAIN_CUES = ["tức là", "tức", "nghĩa là", "hiểu đơn giản", "hiểu là", "gọi là", "là khoản", "là tiền", "that is", "which means", "called"]


def nfc(text):
    return unicodedata.normalize("NFC", text or "")


def compile_rule(pattern):
    return re.compile(nfc(pattern), re.I)


_COMPILED = [(compile_rule(p), why) for p, why in SLOP]


def plain(text):
    """NFC, braces of mixed-language spans removed, spaces collapsed (a `{English}` span reads as its words)."""
    return re.sub(r"[ \t]+", " ", nfc(text).replace("{", "").replace("}", ""))


def has_word(text, phrase):
    return re.search(rf"(?<!\w){re.escape(nfc(phrase))}(?!\w)", text, re.I) is not None


def sentences(text):
    return [s.strip() for s in re.split(rf"(?<={SENTENCE_END})\s+|\n+", text) if s.strip()]


def screen_text(part):
    """All written text of an intro/scene/outro except its narration."""
    out = []

    def walk(node):
        if isinstance(node, str):
            out.append(nfc(node))
        elif isinstance(node, dict):
            for k, v in node.items():
                if k != "vo":
                    walk(v)
        elif isinstance(node, list):
            for v in node:
                walk(v)

    walk(part)
    return " ".join(out)


def parts_of(script):
    """[(label, part dict)] for intro, each scene, outro: the labels review-script.py and the retell template use."""
    scenes = script.get("scenes") or []
    return [("intro", script.get("intro") or {})] + [(f"scene {i}", sc) for i, sc in enumerate(scenes, 1)] \
        + [("outro", script.get("outro") or {})]


def has_narration(script):
    return any(str(p.get("vo") or "").strip() for _, p in parts_of(script))


def glossary_plain_words(value):
    items = value if isinstance(value, (list, tuple)) else [value]
    return [nfc(str(x)).strip().lower() for x in items if str(x).strip()]


def check(script, theme):
    """Explainer wrapper: (errors, warnings) for script.json; strings start with the place, e.g. "scene 3: ...".
    Music-only scripts return ([], []). The viewer-cue warning applies to scenes only (not intro / outro)."""
    parts = [(label, str(part.get("vo") or ""), screen_text(part)) for label, part in parts_of(script)]
    return check_parts(parts, theme, script.get("audience"), True, cue_for=lambda label: label.startswith("scene"))


def check_parts(parts, theme, audience=None, require_audience=True, cue_for=None):
    """(errors, warnings) for narration split into places.
      parts:            [(label, spoken text[, on-screen text])]; the on-screen text only feeds the glossary check.
      audience:         the script's {who, knows, wants, worry}; judged only when require_audience.
      require_audience: error when the audience is missing or has an empty key.
      cue_for:          label -> bool, which parts must address the viewer (default: all of them).
    No spoken text anywhere returns ([], [])."""
    errors, warnings = [], []
    parts = [(p[0], plain(p[1]), nfc(p[2]) if len(p) > 2 else "") for p in parts]
    if not any(vo.strip() for _, vo, _ in parts):
        return errors, warnings
    if require_audience:
        if not isinstance(audience, dict):
            errors.append("script.audience is missing: write who/knows/wants/worry for THIS topic (writing-voice.md section 1)")
        else:
            for key in AUDIENCE_KEYS:
                if not str(audience.get(key) or "").strip():
                    errors.append(f"script.audience.{key} is empty: describe this viewer concretely")
    rv = (theme or {}).get("review", {}) or {}
    rules = _COMPILED + [(compile_rule(r["pattern"]), r.get("note", "theme slop rule")) for r in rv.get("slop", [])]
    glossary = {nfc(t): glossary_plain_words(w) for t, w in ((theme or {}).get("glossary") or {}).items()}
    for label, vo, _ in parts:
        if not vo.strip():
            continue
        for rx, why in rules:
            hit = rx.search(vo)
            if hit:
                errors.append(f"{label}: \"{hit.group(0).strip()}\": {why}")
        for sentence in sentences(vo):
            words = [w for w in sentence.split() if re.search(r"\w", w)]
            if len(words) > MAX_SENTENCE_WORDS:
                errors.append(f"{label}: sentence of {len(words)} words (max {MAX_SENTENCE_WORDS}), starts \"{' '.join(words[:8])}\": split it")
        if (cue_for is None or cue_for(label)) and "?" not in vo and not any(has_word(vo, c) for c in VIEWER_CUES):  # a question speaks to the viewer
            warnings.append(f"{label}: narration never addresses the viewer or opens from a situation: reads like a rule, open from the viewer's life")
    if require_audience:
        warnings[:0] = glossary_warnings(parts, glossary)
    return errors, warnings


def glossary_warnings(parts, glossary):
    """One warning per glossary term that appears (screen or narration) but is explained nowhere in the narration.
    A term is explained once for the whole video: by a plain-word swap in any `vo`, or by a `vo` sentence that holds the
    term together with an explaining cue ("phí sàn, tức là tiền sàn thu", "con số đó gọi là biên lãi")."""
    all_vo = " ".join(vo for _, vo, _ in parts).lower()
    said = [s for _, vo, _ in parts for s in sentences(vo)]
    out = []
    for term, swaps in glossary.items():
        first = next((label for label, vo, screen in parts if has_word(screen, term) or has_word(vo, term)), None)
        if first is None or any(s in all_vo for s in swaps):
            continue
        if any(has_word(s, term) and any(has_word(s, c) for c in EXPLAIN_CUES) for s in said):
            continue
        out.append(f"{first}: term \"{term}\" is never explained in the narration (say it in plain words once: "
                   f"{', '.join(swaps) or 'see the theme glossary'})")
    return out
