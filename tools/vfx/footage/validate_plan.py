#!/usr/bin/env python3
"""validate_plan.py <plan.json> <words-final.json> — kiem tra hop dong plan v1 (Footage F1).
Loai hieu ung doc tu catalog/*.json (moi nhom mot file: required, big, fullframe).
Exit 0 = dat, 1 = sai (moi loi mot dong "LOI: ..."). Chi thu vien chuan."""
import glob, json, os, re, sys, unicodedata

CAT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "catalog")
THEMES, REGIONS = {"claude", "deepseek", "sokinl"}, {"nam", "bac", "trung"}
MAX_OVERLAP, LINE_MAX = 0.6, 16
DIGIT, ID_RE = re.compile(r"[0-9]"), re.compile(r"^[A-Za-z0-9_-]+$")
SKIP_TEXT = {"sources", "url", "image", "logo", "highlight", "id", "type", "anchor"}
def norm(s):
    s = unicodedata.normalize("NFC", str(s)).lower().strip()
    return re.sub(r"[^\w]+", "", s, flags=re.UNICODE)
def text_blob(v):
    if isinstance(v, str): return v
    if isinstance(v, dict): return " ".join(text_blob(x) for k, x in v.items() if k not in SKIP_TEXT)
    return " ".join(text_blob(x) for x in v) if isinstance(v, list) else ""
def load_json(path, errors, label):
    if not os.path.isfile(path):
        errors.append("khong thay %s: %s" % (label, path)); return None
    try:
        return json.load(open(path, encoding="utf-8"))
    except Exception as e:  # noqa: BLE001
        errors.append("%s khong phai JSON hop le: %s (%s)" % (label, path, e)); return None
def load_catalog(errors):
    """Doc moi catalog/*.json; tra {type: spec}. Hong file nao bao loi file do."""
    cat = {}
    if not os.path.isdir(CAT_DIR):
        errors.append("khong thay thu muc catalog: %s" % CAT_DIR); return cat
    files = sorted(glob.glob(os.path.join(CAT_DIR, "*.json")))
    if not files: errors.append("catalog rong (khong co %s/*.json)" % CAT_DIR)
    for path in files:
        data = load_json(path, errors, "catalog")
        if not isinstance(data, dict): continue
        for typ, spec in data.items():
            if typ in cat: errors.append("catalog trung loai %r (%s)" % (typ, os.path.basename(path)))
            elif not isinstance(spec, dict): errors.append("catalog %s: mo ta loai phai la object" % typ)
            else: cat[typ] = spec
    for typ, spec in cat.items():
        ok = (isinstance(spec.get("required"), list) and bool(spec["required"]) and
              all(isinstance(x, str) and x for x in spec["required"]),
              isinstance(spec.get("big"), bool), isinstance(spec.get("fullframe"), bool),
              spec.get("nontech_id") is None or isinstance(spec.get("nontech_id"), int),
              bool(str(spec.get("desc") or "").strip()))
        for good, msg in zip(ok, ("required phai la mang chuoi khac rong", "big phai la true/false",
                                  "fullframe phai la true/false",
                                  "nontech_id phai la so nguyen hoac null", "thieu desc")):
            if not good: errors.append("catalog %s: %s" % (typ, msg))
    return cat
def check_anchor(ev, words, errors):
    a, eid = ev.get("anchor"), ev.get("id")
    if a is None:
        if ev.get("type") != "chu_roi":
            errors.append("%s: thieu anchor {word,t}" % eid)
        return
    if not isinstance(a, dict) or not a.get("word") or not isinstance(a.get("t"), (int, float)):
        errors.append("%s: anchor phai co word (chuoi) va t (so)" % eid); return
    key = norm(a["word"])
    hits = [w for w in words if norm(w.get("w", "")) == key]
    if not hits:
        errors.append("%s: anchor.word %r khong co trong loi" % (eid, a["word"])); return
    t = float(a["t"])
    if not any(abs(t - float(w.get("s", 0))) <= 0.75 or
               float(w.get("s", 0)) <= t <= float(w.get("e", 0)) + 0.35 for w in hits):
        errors.append("%s: anchor.t %.3f lech qua xa tu %r" % (eid, t, a["word"]))
def check_lines(ev, lo, hi, errors):
    lines, eid = ev.get("lines"), ev.get("id")
    if not isinstance(lines, list) or not (lo <= len(lines) <= hi):
        errors.append("%s: %s can %d-%d dong, dang co %s" % (
            eid, ev.get("type"), lo, hi, len(lines) if isinstance(lines, list) else "0"))
        return
    for i, line in enumerate(lines, 1):
        if not isinstance(line, str) or not line.strip(): errors.append("%s: dong %d rong" % (eid, i))
        elif len(line) > LINE_MAX:
            errors.append("%s: dong %d dai %d ky tu (> %d): %r" % (eid, i, len(line), LINE_MAX, line))
def check_sources(ev, errors, blob=""):
    """Co source hop le; blob co chu so ma thieu source thi bao loi."""
    srcs = ev.get("sources")
    if not isinstance(srcs, list) or not srcs:
        if DIGIT.search(blob):
            errors.append("%s: con so nhung thieu sources: %r" % (ev.get("id"), blob[:80]))
        return False
    for s in srcs:
        if isinstance(s, str): continue
        if not isinstance(s, dict) or not s.get("label") or not str(s.get("url", "")).startswith("http"):
            errors.append("%s: source phai co label va url http(s)" % ev.get("id")); return False
    return True
def check_event(ev, words, duration, assets_dir, errors, specs):
    eid, typ = ev.get("id") or "?", ev.get("type")
    if not ID_RE.match(str(eid)): errors.append("id khong hop le: %r" % eid)
    spec = specs.get(typ) if isinstance(typ, str) else None
    if spec is None:
        errors.append("%s: loai %r khong co trong catalog" % (eid, typ)); return
    for field in spec.get("required") or []:
        if ev.get(field) in (None, "", [], {}):
            errors.append("%s: thieu truong %r bat buoc cua loai %s" % (eid, field, typ))
    t0, t1 = ev.get("t0"), ev.get("t1")
    if not isinstance(t0, (int, float)) or not isinstance(t1, (int, float)):
        errors.append("%s: t0/t1 phai la so" % eid); return
    if t0 < 0: errors.append("%s: t0 am (%.3f)" % (eid, t0))
    if t0 >= t1: errors.append("%s: t0 >= t1 (%.3f >= %.3f)" % (eid, t0, t1))
    if t1 > duration + 0.05: errors.append("%s: t1 %.3f qua thoi luong %.3f" % (eid, t1, duration))
    check_anchor(ev, words, errors)
    if typ == "chu_sau_dau":
        check_lines(ev, 1, 2, errors)
    elif typ == "tuong_chu":
        check_lines(ev, 3, 6, errors)
        if ev.get("direction", "down") not in ("down", "up"):
            errors.append("%s: direction la %r" % (eid, ev.get("direction")))
    elif typ == "chu_roi":
        ws = ev.get("words")
        if not isinstance(ws, list) or not (1 <= len(ws) <= 3):
            errors.append("%s: chu_roi can 1-3 words" % eid)
        else:
            for w in ws:
                if not isinstance(w, dict) or not w.get("text") or not isinstance(w.get("t"), (int, float)):
                    errors.append("%s: word phai co text va t" % eid)
                elif not (t0 <= float(w["t"]) <= t1):
                    errors.append("%s: chu roi %r t=%.3f ngoai [%.3f, %.3f]" % (
                        eid, w["text"], w["t"], t0, t1))
    elif typ == "icon_dap":
        items = ev.get("items")
        if not isinstance(items, list) or not (1 <= len(items) <= 4):
            errors.append("%s: icon_dap can 1-4 items" % eid)
        else:
            for it in items:
                if not isinstance(it, dict) or not it.get("label"):
                    errors.append("%s: item thieu label" % eid)
    elif typ == "the_pip":
        if ev.get("theme") not in THEMES: errors.append("%s: theme la %r" % (eid, ev.get("theme")))
        card = ev.get("card")
        if not isinstance(card, dict) or not card.get("title") or not card.get("big"):
            errors.append("%s: card thieu title/big" % eid)
        else:
            img, hl = card.get("image"), card.get("highlight")
            if img:
                p = img if os.path.isabs(img) else os.path.join(assets_dir or ".", img)
                if not os.path.isfile(p):
                    errors.append("%s: card.image khong ton tai trong assets: %s" % (eid, img))
            if hl is not None and not (isinstance(hl, list) and len(hl) == 4 and
                    all(isinstance(v, (int, float)) and not isinstance(v, bool) for v in hl)
                    and hl[2] > hl[0] and hl[3] > hl[1]):
                errors.append("%s: card.highlight phai la [x0,y0,x1,y1] tang dan" % eid)
            elif img and DIGIT.search(" ".join(str(card.get(k, "")) for k in ("title", "big", "sub"))) and not hl:
                errors.append("%s: the co anh + so nhung thieu card.highlight" % eid)
            if card.get("footnote") and "*" not in " ".join(str(card.get(k, "")) for k in ("title", "big", "sub")):
                errors.append("%s: co footnote nhung title/big/sub thieu dau *" % eid)
    elif typ == "the_qr":
        if not str(ev.get("url", "")).startswith("https://"):
            errors.append("%s: the_qr thieu url https" % eid)
        if not ev.get("title"): errors.append("%s: the_qr thieu title" % eid)
    if spec.get("big"): check_sources(ev, errors, text_blob(ev))

def main(argv):
    if len(argv) != 3: sys.stderr.write("usage: validate_plan.py <plan.json> <words-final.json>\n"); return 2
    errors = []
    plan = load_json(argv[1], errors, "plan")
    wj = load_json(argv[2], errors, "words-final.json")
    specs = load_catalog(errors)
    if errors: print("\n".join("LOI: " + e for e in errors)); return 1
    words, duration = [], 0.0
    if isinstance(wj, dict):
        words, duration = wj.get("words") or [], float(wj.get("duration") or 0)
    elif isinstance(wj, list):
        words = wj
    if not isinstance(words, list) or not words: print("LOI: words-final.json khong co mang words"); return 1
    if duration <= 0: duration = max(float(w.get("e", 0)) for w in words if isinstance(w, dict))
    if not isinstance(plan, dict): print("LOI: plan phai la object JSON"); return 1
    if plan.get("version") != 1: errors.append("version phai la 1, dang la %r" % plan.get("version"))
    for key in ("job", "topic", "assets", "words"):
        if not plan.get(key): errors.append("thieu truong %s" % key)
    if plan.get("region") not in REGIONS: errors.append("region la %r (nam|bac|trung)" % plan.get("region"))
    caps = plan.get("captions")
    if not isinstance(caps, dict) or caps.get("style") not in ("karaoke", "plain", "none"):
        errors.append("captions.style phai la karaoke|plain|none")
    events = plan.get("events")
    if not isinstance(events, list) or not events:
        errors.append("events phai la mang khac rong"); events = []
    assets_dir, seen = plan.get("assets") or "", set()
    for ev in events:
        if not isinstance(ev, dict): errors.append("event phai la object"); continue
        if ev.get("id") in seen: errors.append("id trung: %r" % ev.get("id"))
        seen.add(ev.get("id"))
        check_event(ev, words, duration, assets_dir, errors, specs)
    big = [e for e in events if isinstance(e, dict) and (specs.get(e.get("type")) or {}).get("big")
           and isinstance(e.get("t0"), (int, float)) and isinstance(e.get("t1"), (int, float))]
    big.sort(key=lambda e: float(e["t0"]))
    for i, a in enumerate(big):
        for b in big[i + 1:]:
            if float(b["t0"]) >= float(a["t1"]): break
            ov = min(float(a["t1"]), float(b["t1"])) - float(b["t0"])
            if ov > MAX_OVERLAP:
                errors.append("%s/%s: hieu ung lon chong nhau %.3f s (> %.1f)" % (
                    a.get("id"), b.get("id"), ov, MAX_OVERLAP))
    if errors:
        print("\n".join("LOI: " + e for e in errors)); print("validate_plan: %d LOI" % len(errors)); return 1
    print("validate_plan: OK %d su kien, thoi luong %.2fs" % (len(events), duration)); return 0

if __name__ == "__main__": sys.exit(main(sys.argv))
