"""Storyboard warnings shared by validate-script.py and review-script.py. Warnings only: they never change an exit code.

  - neighbouring scenes that look the same: same `widget.kind`, same `pose`, same non-default `layout`
    (three or more in a row are reported as one "N in a row" line)
  - `mustNotShow`: a banned term found on that scene's screen text or in its `vo`
  - concept leak: a `mustShow` term of scene M already said (screen or `vo`) by an EARLIER scene; later scenes may recap
  - an interface scene drawn with generic icons: the scene is about buttons, a screen or a page (words like "nút", "màn hình",
    "trang sản phẩm") but its widget is a row of icons / dots (perk-strip, flow-3step, analogy, deadline-timeline): draw the interface
Terms match whole words, ignoring case and accents ("gio hang" matches "Giỏ hàng").
"""
import re
import unicodedata

DEFAULT_LAYOUT = "notes"
HIDDEN_KEYS = {"kind", "src", "icon", "from"}  # widget keys that hold ids/file names, never visible words


def fold(text):
    """Lowercase, accents removed, every run of non-alphanumerics collapsed to one space, padded for whole-word search."""
    plain = unicodedata.normalize("NFD", str(text or "")).replace("đ", "d").replace("Đ", "D")
    plain = "".join(c for c in plain if not unicodedata.combining(c)).lower()
    return " " + re.sub(r"[^a-z0-9]+", " ", plain).strip() + " "


def contains_term(folded_text, term):
    folded = fold(term).strip()
    return bool(folded) and f" {folded} " in folded_text


def terms_of(scene, key):
    """The scene's mustShow/mustNotShow terms; anything that is not a list of non-empty strings is ignored (the schema reports it)."""
    value = scene.get(key)
    return [t for t in value if isinstance(t, str) and t.strip()] if isinstance(value, list) else []


def _strings(node, path):
    if isinstance(node, str):
        yield path, node
    elif isinstance(node, dict):
        for key, value in node.items():
            if key not in HIDDEN_KEYS:
                yield from _strings(value, f"{path}.{key}")
    elif isinstance(node, list):
        for i, value in enumerate(node):
            yield from _strings(value, f"{path}[{i}]")


def screen_fields(scene):
    """(field path, text) for the scene's on-screen strings: title, before, after and every widget string."""
    fields = [(key, scene[key]) for key in ("title", "before", "after") if isinstance(scene.get(key), str)]
    return fields + list(_strings(scene.get("widget", {}), "widget"))


# Widgets that show an idea with generic icons, dots or cards: they cannot show what a button or a page looks like.
ICON_WIDGETS = {"perk-strip", "flow-3step", "analogy", "deadline-timeline"}
INTERFACE_TERMS = ["nút", "nút mua", "button", "màn hình", "giao diện", "trang sản phẩm", "trang quảng cáo", "trang đích", "landing page", "ô nhập"]


def _repeats(scenes, label, value_of, skip=()):
    """Warn about neighbouring scenes sharing one value; a run of 3+ becomes a single "N in a row" line."""
    warnings, i = [], 0
    while i < len(scenes):
        value = value_of(scenes[i])
        j = i
        while j + 1 < len(scenes) and value_of(scenes[j + 1]) == value:
            j += 1
        if value and value not in skip and j > i:
            if j - i + 1 >= 3:
                warnings.append(f"scenes {i + 1}-{j + 1}: {j - i + 1} in a row use the same {label} \"{value}\": vary it")
            else:
                warnings.append(f"scenes {i + 1} and {j + 1} use the same {label} \"{value}\": vary it")
        i = j + 1
    return warnings


def storyboard_warnings(script, music=False):
    """All storyboard warnings for a script; `music` ignores `vo` (a music-only skill never speaks it)."""
    scenes = [sc if isinstance(sc, dict) else {} for sc in script.get("scenes", [])]
    # A widget with a `variant` (ui-mock page / landing) looks different per variant: only the same kind AND variant repeats.
    out = _repeats(scenes, "widget", lambda sc: "/".join(x for x in ((sc.get("widget") or {}).get("kind"), (sc.get("widget") or {}).get("variant")) if x) or None)
    out += _repeats(scenes, "pose", lambda sc: sc.get("pose"))
    out += _repeats(scenes, "layout", lambda sc: sc.get("layout", DEFAULT_LAYOUT), skip=(DEFAULT_LAYOUT,))
    for m, sc in enumerate(scenes):
        kind = (sc.get("widget") or {}).get("kind")
        if kind in ICON_WIDGETS:
            shown = " ".join(fold(text) for _, text in screen_fields(sc))
            hit = next((t for t in INTERFACE_TERMS if contains_term(shown, t)), None)
            if hit:
                out.append(f"scene {m + 1}: the screen talks about an interface (\"{hit}\") but `{kind}` only draws generic icons: "
                           f"draw the real screen with `ui-mock` (variants: cart, notice, chat, chat-link, filter-*, clip-*, ab-*, live, orders...) "
                           f"or `phone-ui` (a themed widget list may call it differently)")
    folded = []
    for sc in scenes:
        fields = screen_fields(sc)
        if not music and isinstance(sc.get("vo"), str):
            fields.append(("vo", sc["vo"]))
        folded.append([(name, fold(text)) for name, text in fields])
    for m, sc in enumerate(scenes):
        for term in terms_of(sc, "mustNotShow"):
            for name, text in folded[m]:
                if contains_term(text, term):
                    out.append(f"scene {m + 1}.{name}: says \"{term}\", which the scene's mustNotShow forbids")
        for term in terms_of(sc, "mustShow"):  # one line per term, naming every earlier scene that says it
            early = [n + 1 for n in range(m) if any(contains_term(text, term) for _, text in folded[n])]
            if early:
                who = f"scene {early[0]}" if len(early) == 1 else f"scenes {', '.join(map(str, early))}"
                out.append(f"{who} already say{'s' if len(early) == 1 else ''} the idea of scene {m + 1} (\"{term}\"): "
                           f"save it for scene {m + 1}")
    return out
