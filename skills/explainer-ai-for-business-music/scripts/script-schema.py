"""Structural script validation shared by music/voice editions; no media or credentials are read."""
import json
import math
import pathlib


def presets():
    here = pathlib.Path(__file__).resolve().parent
    path = here / "safe-zone-presets.js"
    if not path.exists():
        path = here.parent / "template" / path.name
    source = path.read_text(encoding="utf8")
    return json.loads(source.split("window.ExplainerSafeZonePresets =", 1)[1].strip().rstrip(";"))


def safe_zone(config=None):
    config = {} if config is None else config
    if not isinstance(config, dict):
        raise ValueError("safeZone: expected an object")
    preset = config.get("preset", "universal")
    available = presets()
    if not isinstance(preset, str) or preset not in (*available, "custom"):
        raise ValueError("safeZone.preset: expected universal, tiktok, instagram-reels, youtube-shorts or custom")
    overrides = config.get("insets", {})
    if not isinstance(overrides, dict) or set(overrides) - {"top", "right", "bottom", "left"}:
        raise ValueError("safeZone.insets: expected an object with top/right/bottom/left pixel values")
    if set(config) - {"preset", "insets", "guides"}:
        raise ValueError("safeZone: unknown configuration field")
    if "guides" in config and not isinstance(config["guides"], bool):
        raise ValueError("safeZone.guides: expected a boolean")
    values = dict(available.get(preset, {}), **overrides)
    for side in ("top", "right", "bottom", "left"):
        if type(values.get(side)) is not int or values[side] < 0:
            raise ValueError(f"safeZone.insets.{side}: expected a nonnegative integer pixel value")
    width, height = 1080 - values["left"] - values["right"], 1920 - values["top"] - values["bottom"]
    if width < 640 or height < 1180:
        raise ValueError(f"safeZone: {width}x{height} leaves too little readable space; require at least 640x1180")
    return values


def validate_script(script, theme=None):
    theme = theme or {}
    errors = []

    def fail(path, message):
        errors.append(f"{path}: {message}")

    def obj(value, path):
        if not isinstance(value, dict):
            fail(path, "expected an object")
            return {}
        return value

    def text(value, path, required=True):
        if not isinstance(value, str) or (required and not value.strip()):
            fail(path, "expected a nonempty string" if required else "expected a string")

    def array(value, path, lo, hi):
        if not isinstance(value, list):
            fail(path, "expected an array")
            return []
        if not lo <= len(value) <= hi:
            fail(path, f"expected {lo}–{hi} items; got {len(value)}")
        return value

    def finite(value, path, lo=None, hi=None):
        valid = isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(value)
        if not valid or (lo is not None and value < lo) or (hi is not None and value > hi):
            fail(path, f"expected a finite number{f' in {lo}..{hi}' if lo is not None else ''}")
            return False
        return True

    s = obj(script, "script")
    if "schemaVersion" in s and s["schemaVersion"] != "1.1":
        fail("schemaVersion", 'expected "1.1" (omission supports legacy scripts)')
    if "safeZone" in s:
        try:
            if theme and theme.get("runtime", {}).get("safeZoneDefault") != "universal":
                raise ValueError("safeZone: publication bounds are supported by the AI-business theme only")
            if s["safeZone"] is None:
                raise ValueError("safeZone: expected an object")
            safe_zone(s["safeZone"])
        except ValueError as exc:
            errors.append(str(exc))
    text(s.get("title"), "title")
    if "subtitle" in s:
        text(s["subtitle"], "subtitle", False)
    for part, keys in (("intro", ("prompt", "line1", "line2a", "line2b")), ("outro", ("line1", "line2", "line3"))):
        section = obj(s.get(part), part)
        for key in keys:
            text(section.get(key), f"{part}.{key}")
        for key in ("vo", "credit"):
            if key in section:
                text(section[key], f"{part}.{key}", False)
    labels = obj(s.get("labels"), "labels")
    for key in ("before", "after"):
        text(labels.get(key), f"labels.{key}")
        if isinstance(labels.get(key), str) and len(labels[key]) > 24:
            fail(f"labels.{key}", "maximum 24 characters; shorten the note label")
    known = set(theme.get("widgets", []))
    if not known:
        known = {p.stem for p in (pathlib.Path(__file__).resolve().parent.parent / "widgets").glob("*.js")}
    art = theme.get("art", {})
    for i, scene in enumerate(array(s.get("scenes"), "scenes", 1, 20), 1):
        path = f"scene {i}"
        scene = obj(scene, path)
        for key in ("title", "before", "after", "pose"):
            text(scene.get(key), f"{path}.{key}")
        if "vo" in scene:
            text(scene["vo"], f"{path}.vo", False)
        if scene.get("layout", "notes") not in ("notes", "card", "speaker"):
            fail(f"{path}.layout", "expected notes, card or speaker")
        for key, asset in (("pose", "poses"), ("prop", "props")):
            # extra_poses / extra_props = a second art sheet (generate-theme-assets.py draws 4 poses / 6 props per sheet)
            names = list(art.get(asset) or {}) + list(art.get("extra_" + asset) or {})
            if key in scene and names and (not isinstance(scene[key], str) or scene[key] not in names):
                fail(f"{path}.{key}", f"unknown asset; choose {', '.join(names)}")
        wpath = f"{path}.widget"
        w = obj(scene.get("widget"), wpath)
        kind = w.get("kind")
        if not isinstance(kind, str) or kind not in known:
            fail(f"{wpath}.kind", f"unknown widget; choose {', '.join(sorted(known))}")
            continue
        for key in ("heading", "them", "me", "agent", "stamp"):
            if key in w:
                text(w[key], f"{wpath}.{key}", False)
        if kind in ("before-after", "delegate-split"):
            for side in ("left", "right"):
                d = obj(w.get(side), f"{wpath}.{side}")
                text(d.get("title"), f"{wpath}.{side}.title")
                for n, value in enumerate(array(d.get("items"), f"{wpath}.{side}.items", 2, 4 if kind == "before-after" else 3)):
                    text(value, f"{wpath}.{side}.items[{n}]")
                if "total" in d:
                    text(d["total"], f"{wpath}.{side}.total")
        contracts = {"flow-3step": ("steps", 3, 3), "chat": ("messages", 2, 4), "stat": ("items", 1, 2),
                     "analogy": ("points", 2, 3), "checklist": ("items", 2, 4), "load-meter": ("items", 3, 6),
                     "fan-out": ("helpers", 2, 3), "day-timeline": ("blocks", 1, 4)}
        entries = []
        if kind in contracts:
            key, lo, hi = contracts[kind]
            entries = array(w.get(key), f"{wpath}.{key}", lo, hi)
        for n, value in enumerate(entries):
            epath = f"{wpath}.{contracts[kind][0]}[{n}]"
            if kind in ("checklist", "load-meter"):
                text(value, epath)
                continue
            d = obj(value, epath)
            for key in {"flow-3step": ("title", "text"), "chat": ("text",), "stat": ("label",), "analogy": ("text",), "fan-out": ("label",), "day-timeline": ("label",)}.get(kind, ()):
                text(d.get(key), f"{epath}.{key}")
            if kind == "chat" and d.get("from") not in ("them", "me"):
                fail(f"{epath}.from", "expected them or me")
            if kind == "flow-3step" and d.get("icon") not in ("inbox", "gear", "report", "chat", "doc", "check", "clock", "money", "cart", "phone"):
                fail(f"{epath}.icon", "unknown flow icon")
            if kind == "stat":
                decimals = d.get("decimals", 0)
                if type(decimals) is not int or not 0 <= decimals <= 6:
                    fail(f"{epath}.decimals", "expected integer 0..6")
                    decimals = 0
                values = [d.get("value")] + ([d["to"]] if "to" in d else [])
                if all(finite(v, f"{epath}.{'value' if k == 0 else 'to'}") for k, v in enumerate(values)):
                    if len(values) == 2 and values[0] > values[1]:
                        fail(epath, "stat range must be ordered value <= to")
                    display = str(d.get("prefix", "")) + "–".join(f"{v:,.{decimals}f}" for v in values) + str(d.get("suffix", ""))
                    maximum = theme.get("limits", {}).get("w.stat.display", 24)
                    if len(display) > maximum:
                        fail(epath, f"combined final number/prefix/suffix is {len(display)} chars > {maximum}")
                for key in ("prefix", "suffix"):
                    if key in d:
                        text(d[key], f"{epath}.{key}", False)
        if kind == "day-timeline":
            start, end = w.get("start", 8), w.get("end", 17)
            if finite(start, f"{wpath}.start", 0, 24) and finite(end, f"{wpath}.end", 0, 24):
                if start >= end:
                    fail(wpath, "timeline requires start < end")
                previous = start
                for n, d in enumerate(entries):
                    if not isinstance(d, dict):
                        continue
                    if finite(d.get("from"), f"{wpath}.blocks[{n}].from", start, end) and finite(d.get("to"), f"{wpath}.blocks[{n}].to", start, end):
                        if d["from"] >= d["to"] or d["from"] < previous:
                            fail(f"{wpath}.blocks[{n}]", "blocks must be positive, ordered and nonoverlapping inside start/end")
                        previous = d["to"]
        if kind == "analogy":
            for key in ("left", "right"):
                text(w.get(key), f"{wpath}.{key}")
        if kind in ("load-meter", "fan-out"):
            for key in (("meter",) if kind == "load-meter" else ("serial", "parallel")):
                data = obj(w.get(key), f"{wpath}.{key}")
                text(data.get("label"), f"{wpath}.{key}.label")
                if kind == "load-meter":
                    for field in ("from", "to"):
                        finite(data.get(field), f"{wpath}.{key}.{field}", 0, 100)
                else:
                    text(data.get("value"), f"{wpath}.{key}.value")
                    if "ratio" in data:
                        finite(data["ratio"], f"{wpath}.{key}.ratio", 0, 1)
    return errors
