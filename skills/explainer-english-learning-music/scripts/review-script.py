"""Gate A (content review): audit script.json BEFORE voicing and rendering.

  python review-script.py --project <project> [--strict]

Deterministic checks for the mistakes a one-pass author does not see in their own script. Errors fail the gate (exit 1);
warnings are things the reviewer must reconcile or confirm in writing. Writes <project>/review/content-review.{json,md};
the .md ends with a checklist for the human/agent reviewer, who must be a different session or model than the author.
Then: python review-gate.py stamp --gate A ... (refuses a stale or failing report).

Errors
  - stat item whose `to` equals `value` (renders "55-55%")
  - a number in a heading ("5 chi phí") that differs from the items it lists
  - outro.credit that neither says "example" nor names a source
  - a real brand/platform name on screen, outro included (theme.json "review.brandBlocklist")
  - text a theme forbids on screen or in the narration, e.g. dashes and arrows (theme.json "review.forbiddenText": [{pattern, note}])
  - plain-language rules for the narration (plain_language_checks.py, writing-voice.md): no script.audience, AI-slop phrases
    (spoken "Một.", "cùng tìm hiểu nhé", "không chỉ… mà còn"), a vo sentence over 25 words
  - content safety (content_safety_checks.py, content-safety.md): a violence / body / get-rich-quick / hack word of level "error" in the
    opening line, the intro screen text (cover), a scene title or the first line of the post caption (publish-copy.md, caption.txt)
Warnings
  - the same brand name in the narration only (the hard rule is about the screen)
  - a number spoken but never shown, or shown but never spoken (reconcile hook, narration, receipt, stat, tiers)
  - receipt total that is not the sum of its lines; tier ranges with a gap ("<30", "30-60", ">90")
  - the same content-safety words elsewhere, "warn" level words, a QR code asset or mention (run the media-redact scan)
  - absolute claims ("tuyệt đối", "always"), cited sources to verify, policy/legal risk phrases (theme.json "review.risks")
  - neighbouring scenes with the same widget/pose/layout, a banned `mustNotShow` term, a `mustShow` idea told by an earlier scene
  - a glossary term not explained in a scene's narration; a scene narration that never addresses the viewer
  - no hook, a hook cue that is not in the narration, a widget without heading, too few scenes with a picture
`vo` is ignored for a music-only skill. Numbers in `vo` are read from Vietnamese number words and digits.
"""
import argparse
import hashlib
import json
import pathlib
import re
import sys
import unicodedata

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
# built skills carry plain_language_checks.py beside this file; the kit source keeps the shared copy in kits/review-gates
sys.path.append(str(pathlib.Path(__file__).resolve().parents[3] / "review-gates"))
from plain_language_checks import check as plain_language_check, parts_of, screen_text  # noqa: E402
import content_safety_checks as safety  # noqa: E402  (platform reach lint: content-safety.md)
from storyboard_rules import storyboard_warnings, terms_of  # noqa: E402
import voice_common as vc  # noqa: E402

SUFFIX_MUL = {"đ": 1, "₫": 1, "k": 1e3, "nghìn": 1e3, "ngàn": 1e3, "triệu": 1e6, "tr": 1e6, "tỷ": 1e9}
UNITS = {"một": 1, "mốt": 1, "hai": 2, "ba": 3, "bốn": 4, "tư": 4, "năm": 5, "lăm": 5, "sáu": 6, "bảy": 7, "tám": 8,
         "chín": 9}
SCALES = {"nghìn": 1e3, "ngàn": 1e3, "triệu": 1e6, "tỷ": 1e9}
NUM_RE = re.compile(r"(?<![\w.#])(\d{1,3}(?:\.\d{3})+|\d+(?:,\d+)?)\s*(k|nghìn|ngàn|triệu|tr|tỷ|%|đ|₫)?(?![\w])", re.I)
ABSOLUTE = ["tuyệt đối", "chắc chắn", "luôn luôn", "không bao giờ", "100%", "một trăm phần trăm", "guaranteed",
            "always", "never", "definitely", "absolutely"]
SOURCE_CUES = ["khảo sát", "báo cáo", "nghiên cứu", "survey", "according to", "study", "report"]
CREDIT_OK = ["ví dụ", "minh hoạ", "minh họa", "nguồn", "example", "illustrative", "source", "survey", "khảo sát"]
HEADING_KINDS = ["stat", "tier-steps", "faq-flip", "checklist", "deadline-timeline"]
LIST_KEYS = ["items", "tiers", "steps", "reviews"]


YEAR_LEAD = {"từ", "vào", "trong", "đến", "tới", "sau", "trước", "tháng", "năm", "hồi", "cuối", "đầu", "của", "thế", "ngày"}  # words that put the year word "năm" after them
CLOCK = r"(?<!\d)(?:[01]?\d|2[0-3]):[0-5]\d(?!\d)"
SCALE_ONLY = {"k", "nghìn", "ngàn", "triệu", "tr", "tỷ"}
MONEY_UNITS = {"đ", "₫", "k", "nghìn", "ngàn", "triệu", "tr", "tỷ"}
CLAUSE = re.compile(r"[.,;:!?()" + chr(10) + "]")
NOT_MONEY = re.compile(r"(?<!\w)(?:km|mét|m2|cây số|kg|cân|ngày|đêm|giờ|phút|tiếng|tuổi|người|phần trăm|%)(?!\w)")


def squash(text):
    """Lowercase letters and digits only, accents removed: catches "Phuong Trang", "GoogleMaps" for a listed brand."""
    plain = unicodedata.normalize("NFD", text or "").replace("đ", "d").replace("Đ", "D")
    return re.sub(r"[^a-z0-9]", "", "".join(c for c in plain if not unicodedata.combining(c)).lower())


LAYOUT_KEY = re.compile(r"^(?:at|times|secs|top|left|gap|max|delay|dur|duration|chipTimes|\w+(?:At|Ats|Secs|Times))$")


def strings(node, skip=()):
    """Every string in a structure; bare numbers (a stat's `value`) count as written text too. Fields that only place or time
    something (`at`, `times`, `top`, `max`, `sceneSecs`, `lineAt`...) are not text a viewer reads, so their numbers are left out."""
    if isinstance(node, str):
        yield unicodedata.normalize("NFC", node)
    elif isinstance(node, (int, float)) and not isinstance(node, bool):
        yield str(node)
    elif isinstance(node, dict):
        joined = isinstance(node.get("value"), (int, float)) and isinstance(node.get("suffix"), str)
        if joined:  # a stat/total shows value and suffix as one figure: "420" + " triệu"
            yield f"{node['value']}{node['suffix']}"
        for k, v in node.items():
            if k not in skip and not (joined and k in ("value", "suffix")) and not LAYOUT_KEY.match(str(k)):
                yield from strings(v, skip)
    elif isinstance(node, list):
        for v in node:
            yield from strings(v, skip)


def screen_money(text):
    """Like screen_numbers, but only figures written with a currency unit ("500.000đ", "2 triệu"), never "500.000 người"."""
    out = set()
    masked = re.sub(CLOCK, " ", text or "")  # offsets below refer to the masked text
    for m in NUM_RE.finditer(masked):
        tail = masked[m.end():].lower()
        unit = (m.group(2) or "").lower()
        # "500 nghìn" is money only when nothing but punctuation or a money word follows ("500 nghìn lượt xem" is a count)
        if unit in SCALE_ONLY and not re.match(r"\s*(?:$|[^\w\s]|đồng|vnd|vnđ|mỗi|một|cho|per)", tail):
            continue
        if not unit and NOT_MONEY.match(tail.lstrip()):
            continue
        alone = not m.group(2) and m.group(0).strip() == masked.strip()  # a cost-table row holds a bare đồng integer
        named = not m.group(2) and re.match(r"\s*(?:đồng|vnd|vnđ)(?!\w)", tail)
        if (m.group(2) or "").lower() in MONEY_UNITS or alone or named:
            out |= screen_numbers(m.group(0))
    return out


def screen_numbers(text):
    """Values (>= 10) written as digits: '35.000đ' -> 35000, '7 triệu' -> 7e6, '55%' -> 55, '90k' -> 90000."""
    out = set()
    for m in NUM_RE.finditer(re.sub(CLOCK, " ", text or "")):  # clock times are not quantities
        raw, unit = m.group(1), (m.group(2) or "").lower()
        value = float(raw.replace(".", "")) if re.fullmatch(r"\d{1,3}(\.\d{3})+", raw) else float(raw.replace(",", "."))
        bare = not unit and "." not in raw
        value *= SUFFIX_MUL.get(unit, 1)
        if value >= 10 and not (bare and 1900 <= value <= 2100):  # a bare 1900-2100 is a year; "2.000đ" is money
            out.add(value)
    return out


def spoken_numbers(text):
    """Values (>= 10) spoken as Vietnamese number words or digits: 'hai mươi lăm nghìn' -> 25000."""
    out = set(screen_numbers(text))
    for clause in re.split(r"[.,;:!?()\n]", (text or "").lower()):
        tokens = re.findall(r"[\wÀ-ỹ]+", clause.replace("phần trăm", "phầntrăm"))
        total = cur = 0
        pend = None
        seen = False

        year_next = False  # the number after the word "năm" (year) is a year
        year_word_at = -1  # index of a "năm" that follows another number: it is the word for year

        def flush():
            nonlocal total, cur, pend, seen, year_next
            if seen:
                value = total + cur + (pend or 0)
                if value >= 10 and not (1900 <= value <= 2100 and (total == 0 or year_next)):  # a spoken year (after the word "năm"), not a quantity
                    out.add(float(value))
            total = cur = 0
            pend, seen, year_next = None, False, False

        skip_next = False  # the word "trăm" after "không" (a zero hundreds digit)
        for i, t in enumerate(tokens):
            if skip_next:
                skip_next = False
                continue
            if t in UNITS:
                # "từ năm một nghìn…", "Năm một nghìn…", "tháng một năm một nghìn…": the word năm is the year word, not a digit
                after_year_word = tokens[i - 1:i] == ["năm"] and t != "lăm" and (i == 1 or tokens[i - 2] in YEAR_LEAD or year_word_at == i - 1)
                if pend is not None and (t == "năm" or after_year_word):
                    flush()
                    year_next = True
                    year_word_at = i if t == "năm" else year_word_at
                pend = UNITS[t] if pend is None else pend * 10 + UNITS[t]
                seen = True
            elif t == "mười":
                cur += 10
                seen = True
            elif t == "mươi" and seen:
                cur += (pend or 1) * 10
                pend = None
            elif t == "không" and seen and tokens[i + 1:i + 2] == ["trăm"]:
                skip_next = True
            elif t == "trăm" and seen:
                cur += (pend or 1) * 100
                pend = None
            elif t in SCALES and seen and not (t == "tỷ" and tokens[i + 1:i + 2] == ["lệ"]):
                cur += pend or 0
                pend = None
                total += (cur or 1) * SCALES[t]
                cur = 0
            elif t == "phầntrăm":
                flush()
            elif t in ("lẻ", "linh", "rưỡi") and seen:
                continue
            else:
                flush()
        flush()
    return out


def parse_money(text):
    nums = list(NUM_RE.finditer(text or ""))
    if not nums:
        return None
    m = nums[0]
    raw = m.group(1)
    value = float(raw.replace(".", "")) if re.fullmatch(r"\d{1,3}(\.\d{3})+", raw) else float(raw.replace(",", "."))
    value *= SUFFIX_MUL.get((m.group(2) or "").lower(), 1)
    return -value if "-" in (text or "")[: m.start() + 1] else value


def parse_range(text):
    """(low, high) from "Dưới 30" / "Trên 90" / "30-60"; None for anything else (a lone price is not a range)."""
    low = (text or "").lower()
    one = re.search(r"(?<![\d.])(\d+)(?![\d.]*\d)", low)
    span = re.search(r"(?<![\d.])(\d+)\s*k?\s*[–-]\s*(\d+)(?![\d.]*\d)", low)
    if span:
        return float(span.group(1)), float(span.group(2))
    if one and re.search(r"dưới|under|below|<", low):
        return 0.0, float(one.group(1))
    if one and re.search(r"trên|over|above|>|\+", low):
        return float(one.group(1)), float("inf")
    return None


def list_of(widget):
    for key in LIST_KEYS:
        if isinstance(widget.get(key), list):
            return widget[key]
    return None


ACRONYM = re.compile(r"(?<![\w])[A-Z]{2,6}(?![\w])")
ACRONYM_OK = {"AI", "OK", "VND", "USD", "QR", "SMS", "TV", "PC", "SEO"}  # read by letter or as a word without help


def unknown_acronyms(vo_parts, theme, script, project_words=()):
    """Capitalised abbreviations in the narration that no pronounce table respells: the voice may spell or say them its own way.
    Only for a theme that keeps a pronounce table (it cares about the sound of its jargon); a project adds its own words."""
    if not theme.get("pronounce"):
        return []
    known = {w.upper() for w in (*vc.PRONOUNCE, *theme["pronounce"], *(script.get("pronounce") or {}), *project_words)}
    ok = {w.upper() for w in (*ACRONYM_OK, *theme.get("review", {}).get("acronymOk", []))}
    found = {}
    for _, vo in vo_parts:
        for m in ACRONYM.finditer(re.sub(r"\{[^{}]*\}", " ", vo)):  # {English} pieces are voiced by the English voice
            if m.group(0) not in known | ok:
                found.setdefault(m.group(0), 0)
    return sorted(found)


def review(script, theme, music, project_words=(), proj=None):
    errors, warnings = [], []
    rv = theme.get("review", {})
    scenes = script.get("scenes", [])
    intro, outro = script.get("intro", {}), script.get("outro", {})
    hook = intro.get("hook") or {}
    vo_parts = [("intro", intro.get("vo", ""))] + [(f"scene {i}", sc.get("vo", "")) for i, sc in enumerate(scenes, 1)] \
        + [("outro", outro.get("vo", ""))]
    vo_parts = [(n, unicodedata.normalize("NFC", v or "")) for n, v in vo_parts]
    if music:
        vo_parts = []
    skip_map = rv.get("numberSkipKeys", {})  # widget kind -> fields that hold positions, not quantities (hours of a timeline)
    screen_parts = [("intro", [s for s in strings({k: v for k, v in intro.items() if k != "vo"})])]
    for i, sc in enumerate(scenes, 1):
        screen_parts.append((f"scene {i}", list(strings({k: v for k, v in sc.items() if k != "vo"}, tuple(skip_map.get(sc.get("widget", {}).get("kind"), ()))))))
    screen_parts.append(("outro", list(strings({k: v for k, v in outro.items() if k != "vo"}))))
    # Skipped fields only leave the number comparison; every other check reads the complete screen text.
    full_strings = [x for part in (intro, *scenes, outro) for x in strings({k: v for k, v in part.items() if k != "vo"})]
    all_screen = " ".join(full_strings)
    all_vo = " ".join(v for _, v in vo_parts)

    # --- errors: scene structure ---
    for i, sc in enumerate(scenes, 1):
        w = sc.get("widget", {})
        kind = w.get("kind", "")
        for it in w.get("items", []) if kind == "stat" else []:
            if it.get("to") is not None and it.get("to") == it.get("value"):
                errors.append(f"scene {i}: stat shows a range of one number ({it['value']}-{it['to']}): drop `to`")
        head, lst = w.get("heading", ""), list_of(w)
        units = "".join(re.escape(u) + "|" for u in rv.get("headingUnitWords", []))  # a theme's own units: "1 sào"
        m = re.match(r"^\D*?(\d{1,2})\s+(?!(?:" + units + r"ngày|tuần|tháng|năm|giờ|phút|giây|lần|vòng|cm|kg|k|%|triệu|nghìn|days?|weeks?|months?|years?|hours?|minutes?)(?!\w))\S", head or "", re.I)
        if m and lst is not None and int(m.group(1)) != len(lst) and kind != "deadline-timeline":
            errors.append(f"scene {i}: heading \"{head}\" says {m.group(1)} but the {kind} lists {len(lst)}")
        if kind in HEADING_KINDS and not head:
            warnings.append(f"scene {i}: {kind} has no heading")
    credit = unicodedata.normalize("NFC", outro.get("credit") or "").lower()
    if not any(c in credit for c in CREDIT_OK + [w.lower() for w in rv.get("creditWords", [])]):
        errors.append("outro.credit must say the numbers are an example or name the source")
    if rv.get("creditPattern") and not re.search(rv["creditPattern"], credit):
        errors.append(f"outro.credit must name an identifiable source (pattern {rv['creditPattern']})")
    for brand in rv.get("brandBlocklist", []):
        pat = re.compile(rf"(?<!\w){re.escape(unicodedata.normalize('NFC', brand))}(?!\w)", re.I)
        squashed = squash(brand)
        if pat.search(all_screen) or (len(squashed) >= 6 and any(squashed in squash(x) for x in full_strings)):
            errors.append(f"real brand/platform name on screen: {brand}")
        elif pat.search(all_vo) or (len(squashed) >= 6 and any(squashed in squash(v) for _, v in vo_parts)):
            warnings.append(f"real brand/platform name in the narration: {brand}")
    # forbiddenText is opt-in per theme and, unlike `risks`, fails the gate: it is a house rule, not a judgement call.
    for rule in rv.get("forbiddenText", []):
        forbidden = re.compile(unicodedata.normalize("NFC", rule["pattern"]))
        for where, text in [*vo_parts, ("screen", all_screen)]:
            hit = forbidden.search(text)
            if hit:
                errors.append(f"{where}: forbidden text {hit.group(0)!r}: {rule['note']}")

    if vo_parts:  # plain-language rules apply to narration only (a music-only skill has none)
        plain_errors, plain_warnings = plain_language_check(script, theme)
        errors += plain_errors
        warnings += plain_warnings

    safety_errors, safety_warnings = safety.check_explainer(script, theme)  # screen text is judged even for a music-only skill
    errors += safety_errors
    warnings += safety_warnings
    if proj is not None:
        allow, _ = safety.allowed(script)
        cap_errors, cap_warnings = safety.check_caption_files(proj, theme, allow)
        errors += cap_errors
        warnings += cap_warnings + safety.qr_warnings(proj, [*full_strings, *(v for _, v in vo_parts)])

    # --- warnings: numbers ---
    if vo_parts:
        spoken = set()
        for name, vo in vo_parts:
            spoken |= spoken_numbers(vo)
        shown = set()
        for _, ss in screen_parts:
            for s in ss:
                shown |= screen_numbers(s)
        def where(v, parts, fn):
            return next(n for n, x in parts if v in fn(x))

        by_place = {}

        def alias(v):  # colloquial money: "năm trăm" = 500 nghìn, "một triệu năm mươi" = 1.050.000
            out = {v}
            if 10 <= v < 1000:
                out.add(v * 1000)
            if v >= 1e6 and 0 < v % 1e6 < 1000:
                out.add(v - v % 1e6 + (v % 1e6) * 1000)
            return out

        said_ok, seen_ok = set(), set()
        if rv.get("colloquialMoney"):  # only inside one scene: the short form must be spoken where the full amount is shown
            shown_in = {name: set().union(*(screen_money(x) for x in ss)) for name, ss in screen_parts}  # money-tagged figures only
            spoken_in = {name: spoken_numbers(vo) for name, vo in vo_parts}
            for u in spoken - shown:
                spots = [n for n, vals in spoken_in.items() if u in vals]
                if any(u in spoken_numbers(c) and NOT_MONEY.search(c) for _, vo in vo_parts for c in CLAUSE.split(vo.lower())):
                    continue  # "năm trăm mét" is a distance, not 500.000đ
                if all(alias(u) & shown_in.get(n, set()) for n in spots):
                    said_ok.add(u)
            for n, vals in spoken_in.items():
                for u in vals & said_ok:
                    seen_ok |= (alias(u) - {u}) & shown_in.get(n, set())
        unsaid = {v for v in shown - spoken if v not in seen_ok}
        unseen = {v for v in spoken - shown if v not in said_ok}
        for v in sorted(unseen):
            by_place.setdefault(where(v, vo_parts, spoken_numbers), [[], []])[0].append(f"{v:,.0f}")
        for v in sorted(unsaid):
            hit = where(v, screen_parts, lambda ss: set().union(*(screen_numbers(s) for s in ss)))
            by_place.setdefault(hit, [[], []])[1].append(f"{v:,.0f}")
        for place, (said, seen) in by_place.items():
            if said:
                warnings.append(f"{place}: spoken but never shown on screen: {', '.join(said)}")
            if seen:
                warnings.append(f"{place}: shown but never spoken: {', '.join(seen)}")
    for i, sc in enumerate(scenes, 1):
        w = sc.get("widget", {})
        if w.get("kind") == "receipt" and w.get("total"):
            vals = [parse_money(str(l.get("value", ""))) for l in w.get("lines", [])]
            total = parse_money(f"{w['total'].get('value', '')}{w['total'].get('suffix', '')}")
            if total is not None and all(v is not None for v in vals) and vals:
                got = sum(vals)
                if abs(got - total) > 1:
                    warnings.append(f"scene {i}: receipt lines add to {got:,.0f} but the total shows {total:,.0f} "
                                    "(fine only if the total is price minus costs: say so in the note)")
        if w.get("kind") == "tier-steps":
            prev = None
            for t in w.get("tiers", []):
                rng = parse_range(f"{t.get('range', '')} {t.get('rate', '')}")
                if rng and prev and rng[0] > prev[1]:
                    warnings.append(f"scene {i}: tiers leave a gap between {prev[1]:g} and {rng[0]:g}")
                prev = rng or prev

    # --- warnings: claims ---
    flagged = set()
    for name, text in [*vo_parts, ("screen", all_screen)]:
        for word in ABSOLUTE:
            if word in text.lower() and word not in flagged:
                flagged.add(word)
                warnings.append(f"{name}: absolute claim \"{word}\": soften or give evidence")
    for name, vo in vo_parts:
        if any(c in vo.lower() for c in SOURCE_CUES):
            warnings.append(f"{name}: cites a source: record the exact URL/year/figure in the review notes before render")
    missing = unknown_acronyms(vo_parts, theme, script, project_words)
    if missing:
        warnings.append(f"narration has abbreviation(s) no pronounce table respells: {', '.join(missing)}: add them to the theme's "
                        "`pronounce` (words common to the niche) or to the project's pronounce.json, or confirm by ear that the voice says them right")
    for risk in rv.get("risks", []):
        if re.search(unicodedata.normalize("NFC", risk["pattern"]), " ".join([all_vo, all_screen]), re.I):
            warnings.append(f"policy/legal risk: {risk['note']}")

    # --- warnings: craft ---
    if theme.get("extra_hooks") and not hook:
        warnings.append("intro has no `hook`: the classic receipt intro is the weakest opening, pick a hook kind")
    if hook and not music:
        for cue, word in (hook.get("cues") or {}).items():
            # "word#2" = the second occurrence of the word (price-compare cues); only the word has to be in the narration.
            if unicodedata.normalize("NFC", str(word).split("#")[0]).lower() not in unicodedata.normalize("NFC", intro.get("vo") or "").lower():
                warnings.append(f"intro.hook.cues.{cue}: \"{word}\" is not in the intro narration")
    warnings += storyboard_warnings(script, music)
    visual = rv.get("visualWidgets")
    if visual:
        n = sum(sc.get("widget", {}).get("kind") in visual for sc in scenes)
        need = rv.get("minVisualScenes", 2)
        if n < need:
            warnings.append(f"only {n} of {len(scenes)} scenes have a picture-type widget ({', '.join(visual)}); "
                            f"aim for {need}+: a scene that only lists words needs an illustration")
    return errors, warnings


BOUNDARY_CHECK = "Each scene shows its mustShow and none of its mustNotShow, on screen and in narration."


def checklist(theme, has_vo=False):
    items = ["Every real-world figure has a source you opened (URL + year recorded below), or says \"example\".",
             "The advice is safe on the platforms it mentions (no incentivised reviews, no tax/legal rule stated as fact).",
             "One example runs from hook to receipt to stat with the same numbers; the arithmetic is right.",
             "A viewer can follow it with no prior knowledge: each scene says one thing, no unexplained jargon.",
             "The hook promises something the video delivers; the closing action is concrete."]
    if has_vo:
        items += ["Outsider retell done: review/plain-retell.json (reviewer plays `script.audience`, retells every part, no \"không hiểu\").",
                  "Screen text read aloud (scene titles, widget headings, labels, outro) sounds like a person talking, in the voice's region; no stiff closing (\"Việc cần làm\", \"Làm ngay tuần này\") and the closing invites a try instead of giving orders."]
    return items + theme.get("review", {}).get("checklist", [])


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", required=True)
    ap.add_argument("--strict", action="store_true", help="warnings also fail the gate")
    ap.add_argument("--music-only", action="store_true")
    ap.add_argument("--theme", help="theme.json to read the review config from (default: the skill's own)")
    args = ap.parse_args()
    proj = pathlib.Path(args.project)
    raw = (proj / "script.json").read_bytes()
    script = json.loads(raw.decode("utf-8-sig"))
    theme_path = pathlib.Path(args.theme) if args.theme else pathlib.Path(__file__).resolve().parent.parent / "theme.json"
    if args.theme and not theme_path.is_file():
        sys.exit(f"--theme {theme_path} does not exist: the brand and risk checks would silently be off")
    theme = json.loads(theme_path.read_text(encoding="utf8")) if theme_path.exists() else {}
    music = args.music_only or not (pathlib.Path(__file__).resolve().parent / "tts.py").exists()
    errors, warnings = review(script, theme, music, vc.project_pronounce(proj), proj)
    sha = hashlib.sha256(raw).hexdigest()
    out = proj / "review"
    out.mkdir(exist_ok=True)
    (out / "content-review.json").write_text(json.dumps(
        {"gate": "A", "scriptSha": sha, "theme": str(theme_path.resolve()) if theme_path.exists() else "",
         "themeSha": hashlib.sha256(theme_path.read_bytes()).hexdigest() if theme_path.exists() else "", "errors": errors, "warnings": warnings, "strict": args.strict},
        ensure_ascii=False, indent=2), encoding="utf8")
    md = [f"# Gate A content review: {script.get('title', proj.name)}", "",
          f"script.json sha256 `{sha[:12]}` · {len(errors)} error(s) · {len(warnings)} warning(s)", "", "## Errors"]
    md += [f"- {e}" for e in errors] or ["- none"]
    md += ["", "## Warnings (reconcile each, or write why it is fine)"] + ([f"- {w}" for w in warnings] or ["- none"])
    has_vo = not music and any(str(p.get("vo") or "").strip() for _, p in parts_of(script))
    audience = script.get("audience") if isinstance(script.get("audience"), dict) else None
    if has_vo:
        md += ["", "## Người xem", ""]
        md += [f"- {k}: {audience.get(k) or '(empty)'}" for k in ("who", "knows", "wants", "worry")] if audience else ["- (script.audience missing)"]
        md += ["", "The reviewer plays this person and fills `review/plain-retell.json` from `review/plain-retell.template.json`."]
        template = {"scriptSha": sha, "audience": audience or {},
                    "scenes": [{"part": label, "vo": part["vo"], "screen": screen_text(part), "retell": "", "verdict": "", "fix": ""}
                               for label, part in parts_of(script) if str(part.get("vo") or "").strip()]}
        (out / "plain-retell.template.json").write_text(json.dumps(template, ensure_ascii=False, indent=2), encoding="utf8")
    bounds = [(i, terms_of(sc, "mustShow"), terms_of(sc, "mustNotShow")) for i, sc in enumerate(script.get("scenes", []), 1)]
    bounds = [b for b in bounds if b[1] or b[2]]
    items = checklist(theme, has_vo) + ([BOUNDARY_CHECK] if bounds else [])
    if bounds:
        md += ["", "## Ranh giới khái niệm", "", "| Scene | mustShow | mustNotShow |", "|---|---|---|"]
        md += [f"| {i} | {'; '.join(show) or '-'} | {'; '.join(never) or '-'} |" for i, show, never in bounds]
    md += ["", "## Reviewer checklist (different session/model than the author)"] + [f"- [ ] {c}" for c in items]
    md += ["", "## Sources checked", "- (URL, year, figure)", "", "## Verdict", "- pass / fail + notes", ""]
    (out / "content-review.md").write_text("\n".join(md), encoding="utf8")
    for e in errors:
        print("  x", e)
    for w in warnings:
        print("  !", w)
    failed = bool(errors) or (args.strict and bool(warnings))
    print(f"Gate A: {len(errors)} error(s), {len(warnings)} warning(s) -> {out / 'content-review.md'}")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
