"""Mechanical plain-language checks for narration (rules: kits/style-library/skill-docs/writing-voice.md).

  from plain_language_checks import check, check_parts, SLOP
  errors, warnings = check(script, theme)                                      # explainer script.json
  errors, warnings = check_parts(parts, theme, audience, require_audience)     # any kit: parts = [(label, spoken[, screen])]

Used by review-script.py (explainer gate A) and review-motion-script.py (motion gate A). Shared by both kits, copied beside
them in built skills. Stdlib only, NFC-normalised, case-insensitive, Vietnamese + English.
  Errors:   no `script.audience` (who/knows/wants/worry) when the video has narration; an AI-slop pattern in any `vo`
            (SLOP + theme "review.slop": [{pattern, note}]); a `vo` sentence over MAX_SENTENCE_WORDS words.
  Warnings: wording typical of another region than the voice's (script.voice.region, else theme voice.region: south | north,
            extendable with theme voice.regionRules); a stiff closing (a "Việc cần làm" / "Làm ngay tuần này" title, a closing
            narration opening with "Tuần này,"), a formal "Cảm ơn quý khách"; a theme "glossary" term shown or spoken that no narration explains (a plain-word swap anywhere, or a sentence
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

# Voice region: the narrator speaks one regional Vietnamese; the words and on-screen text should read like that region, not like
# another one. Each rule = (regex, what to say instead). Lists are short on purpose: only phrasing that clearly marks the other
# region, never heavy dialect. A theme adds more in theme.json "voice": {"region": "south", "regionRules": {"south": [{"pattern": "...", "say": "..."}]}}.
REGION_RULES = {
    "south": [  # phrasing that reads Northern, for a Southern voice
        (r"\brõ việc\b", "\"rõ ràng\", or say what happens after the tap (\"bấm xong biết ra sao\")"),
        (r"\b(?:như )?thế này\b", "\"(như) vầy\""),
        (r"\bđấy\b", "\"đó\""),
        (r"\bnhỉ\b", "\"hen\" / \"ha\""),
        (r"\bvâng\b", "\"dạ\""),
        (r"\bthìa\b", "\"muỗng\""),
        (r"\bbát\b", "\"chén\""),
        (r"\blợn\b", "\"heo\""),
        (r"(?<!\w)hộ(?!\w)(?!\s+(?:kinh|gia|khẩu|dân))", "\"giùm\" / \"dùm\" (not the \"hộ kinh doanh\" sense)"),
    ],
    "north": [  # phrasing that reads Southern, for a Northern voice
        (r"\b(?:như )?vầy\b", "\"(như) thế này\""),
        (r"\bnghen\b|\bhen\b", "\"nhé\" / \"nhỉ\""),
        (r"\bdạ\b", "\"vâng\""),
        (r"\b(?:giùm|dùm)\b", "\"hộ\""),
        (r"\bmuỗng\b", "\"thìa\""),
        (r"\bchén\b", "\"bát\""),
        (r"\bheo\b", "\"lợn\""),
    ],
}

# Stiff closings. A closing that reads like a form ("Việc cần làm", "Làm ngay tuần này") feels like a slide, not a person.
# Closing narration = the last scene and the outro. Say it like you would to a friend: "Bắt đầu thử ngay: ... xem sao".
CLOSING_VO = [
    (rf"{OPENER}tuần này\b", "closing opens with \"Tuần này,\" (stiff, and the same in every video): invite the try in your own words, e.g. \"Bắt đầu thử ngay, mở trang sản phẩm của bạn…\""),
    (r"\bviệc cần làm\b", "\"việc cần làm\" in a closing reads like a form: invite the try like a person (\"Bắt đầu thử ngay…\", \"…với website của bạn xem sao\")"),
    (r"\blàm ngay tuần này\b", "\"làm ngay tuần này\" reads like a form: invite the try like a person"),
]
# On-screen text (titles, widget headings, labels, outro) must sound as natural as the narration.
STIFF_SCREEN = [
    (r"(?<!\w)việc cần làm(?!\w)", "stiff on-screen title \"Việc cần làm\": name what the viewer will actually try (\"Thử ngay với trang của bạn\")"),
    (r"(?<!\w)làm ngay tuần này(?!\w)", "stiff heading \"Làm ngay tuần này\": say it like a person (\"Thử ngay hôm nay\")"),
    (r"(?<!\w)cảm ơn quý khách(?!\w)", "formal receipt heading \"Cảm ơn quý khách\": the channel talks to viewers, say \"Cảm ơn đã theo dõi\""),
    (r"(?<!\w)lưu ý quan trọng(?!\w)", "form-like heading \"Lưu ý quan trọng\": say what to watch out for in plain words"),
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


def script_region(script, theme):
    """The voice's region: script.voice.region, else theme voice.region, else None (no region checks)."""
    for src in ((script or {}).get("voice"), (theme or {}).get("voice")):
        if isinstance(src, dict) and src.get("region"):
            return str(src["region"]).strip().lower()
    return None


def _extra_region_rules(theme):
    voice = (theme or {}).get("voice")
    return (voice.get("regionRules") or {}) if isinstance(voice, dict) else {}


def region_rules(region, theme):
    """[(compiled regex, say-instead)] for phrasing that belongs to ANOTHER region than `region`; theme voice.regionRules
    (keyed by the voice's region) adds more."""
    rules = [(compile_rule(p), say) for p, say in REGION_RULES.get(region, [])]
    return rules + [(compile_rule(r["pattern"]), r.get("say", "the voice's own regional wording")) for r in _extra_region_rules(theme).get(region, [])]


def known_regions(theme):
    return sorted(set(REGION_RULES) | set(_extra_region_rules(theme)))


def check(script, theme):
    """Explainer wrapper: (errors, warnings) for script.json; strings start with the place, e.g. "scene 3: ...".
    Music-only scripts return ([], []). The viewer-cue warning applies to scenes only (not intro / outro).
    The closing rules apply to the last scene and the outro; the region rules to every narration and on-screen text."""
    parts = [(label, str(part.get("vo") or ""), screen_text(part)) for label, part in parts_of(script)]
    last_scene = f"scene {len(script.get('scenes') or [])}"
    return check_parts(parts, theme, script.get("audience"), True, cue_for=lambda label: label.startswith("scene"),
                       region=script_region(script, theme), closing={"outro", last_scene})


def check_parts(parts, theme, audience=None, require_audience=True, cue_for=None, region=None, closing=None):
    """(errors, warnings) for narration split into places.
      parts:            [(label, spoken text[, on-screen text])]; the on-screen text only feeds the glossary check.
      audience:         the script's {who, knows, wants, worry}; judged only when require_audience.
      require_audience: error when the audience is missing or has an empty key.
      cue_for:          label -> bool, which parts must address the viewer (default: all of them).
      region:           the voice's region ("south" | "north" | a theme-defined one): narration and on-screen text with another
                        region's phrasing warn (the reviewer fixes it or writes why it stays).
      closing:          labels of the closing parts (stiff-closing rules on their narration); None skips that check.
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
    warnings += stiff_screen_warnings(parts) + closing_warnings(parts, closing)
    if region:
        if region not in known_regions(theme):
            errors.append(f"voice.region \"{region}\" is unknown: choose {', '.join(known_regions(theme))} (or define theme voice.regionRules.{region})")
        else:
            warnings += region_warnings(parts, region, theme)
    if require_audience:
        warnings[:0] = glossary_warnings(parts, glossary)
    return errors, warnings


def region_warnings(parts, region, theme):
    """One warning per place, source and phrase: text that sounds like another region than the voice's."""
    out, rules = [], region_rules(region, theme)
    for label, vo, screen in parts:
        for rx, say in rules:
            for where, text in (("narration", vo), ("on-screen text", screen)):
                hit = rx.search(text)
                if hit:
                    out.append(f"{label}: {where} \"{hit.group(0).strip()}\" reads like another region than the {region} voice: "
                               f"say {say}, or write why it stays")
    return out


def stiff_screen_warnings(parts):
    return [f"{label}: {why}" for label, _, screen in parts for pattern, why in STIFF_SCREEN if re.search(nfc(pattern), screen, re.I)]


def closing_warnings(parts, closing):
    return [f"{label}: {why}" for label, vo, _ in parts if closing and label in closing and vo.strip()
            for pattern, why in CLOSING_VO if re.search(nfc(pattern), vo, re.I)]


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
