#!/usr/bin/env python3
"""script-gate.py — chấm kịch bản THEO KHUNG (khung = chuẩn, không phải cảm tính).

Dùng:
  python3 tools/kit-gate/script-gate.py <storyboard.json> [--script script.json]
         [--framework content-kit/script-framework.spec.json]
Exit 0 = PASS toàn bộ · 1 = FAIL (in rõ dòng nào, ký tự thật).
"""
import json, re, sys, argparse

EMOJI = re.compile("[\U0001F300-\U0001FAFF\u2600-\u27BF]")

def load(p):
    with open(p, encoding="utf-8") as f: return json.load(f)

def lines_of(v):
    if v is None: return []
    if isinstance(v, list): return [str(x) for x in v]
    return [s for s in str(v).split("\n") if s.strip()]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("storyboard")
    ap.add_argument("--script")
    ap.add_argument("--framework", default="content-kit/script-framework.spec.json")
    a = ap.parse_args()
    fw = load(a.framework); sb = load(a.storyboard)
    lim = fw["limits"]; rules = fw.get("rules", {})
    fails, warns = [], []

    def bad(msg): fails.append(msg)
    def chk_len(label, text, maxlen):
        n = len(text)
        if n > maxlen: bad(f"{label}: {n} ký tự > {maxlen} — {text!r}")
        return n

    scenes = sb.get("scenes") or []
    order = fw["sceneOrder"]
    types = [s.get("type") for s in scenes]
    if types != order:
        bad(f"thứ tự cảnh sai: {types} != {order}")

    for s in scenes:
        t = s.get("type"); i = s.get("id", "?")
        if t == "hook-word":
            chk_len(f"{i}.word", str(s.get("word","")), lim[t]["word"])
            chk_len(f"{i}.sub", str(s.get("sub","")), lim[t]["sub"])
            if rules.get("uppercaseFields") and "word" in rules["uppercaseFields"]:
                w = str(s.get("word",""))
                if w and w != w.upper(): bad(f"{i}.word không VIẾT HOA: {w!r}")
        elif t == "quote-assemble":
            ls = lines_of(s.get("lines"))
            if len(ls) > lim[t]["linesMax"]: bad(f"{i}.lines: {len(ls)} dòng > {lim[t]['linesMax']}")
            for j, l in enumerate(ls, 1): chk_len(f"{i}.lines[{j}]", l, lim[t]["lineEach"])
            em = s.get("emphasis") or []
            if len(em) > lim[t]["emphasisMax"]: bad(f"{i}.emphasis: {len(em)} > {lim[t]['emphasisMax']}")
            for w in em:
                if not any(w in l for l in ls): bad(f"{i}.emphasis {w!r} không có trong lines")
        elif t == "number-slam":
            chk_len(f"{i}.value", str(s.get("value","")), lim[t]["value"])
            chk_len(f"{i}.label", str(s.get("label","")), lim[t]["label"])
            if s.get("kicker") is not None:
                k = str(s["kicker"]); chk_len(f"{i}.kicker", k, lim[t]["kicker"])
                if rules.get("uppercaseFields") and "kicker" in rules["uppercaseFields"] and k != k.upper():
                    bad(f"{i}.kicker không VIẾT HOA: {k!r}")
        elif t == "payoff":
            ls = lines_of(s.get("text"))
            if len(ls) > lim[t]["linesMax"]: bad(f"{i}.text: {len(ls)} dòng > {lim[t]['linesMax']}")
            for j, l in enumerate(ls, 1): chk_len(f"{i}.text[{j}]", l, lim[t]["lineEach"])
        elif t == "outro":
            tx = str(s.get("text") or " ".join(lines_of(s.get("lines"))))
            chk_len(f"{i}.text", tx, lim[t]["text"])
            if rules.get("outroMustBeQuestion") and not tx.rstrip().endswith("?"):
                bad(f"{i}.text không phải câu hỏi: {tx!r}")

    # quét toàn bộ chuỗi hiển thị
    def walk(o, out):
        if isinstance(o, dict):
            for k, v in o.items():
                if k in {"id","type","at","handle","tone","duration","fps","captions","keywords"}: continue
                walk(v, out)
        elif isinstance(o, list):
            for v in o: walk(v, out)
        elif isinstance(o, str): out.append(o)
        return out
    strings = walk(scenes, [])
    for s in strings:
        if rules.get("forbidEmoji") and EMOJI.search(s): bad(f"có emoji: {s!r}")
        if rules.get("forbidHashtag") and "#" in s: bad(f"có hashtag: {s!r}")
        for ph in rules.get("forbiddenPhrases", []):
            if ph in s.lower(): bad(f"cụm bị cấm {ph!r} trong: {s!r}")

    dur = sb.get("duration")
    if dur is not None and abs(float(dur) - float(fw["duration"])) > 0.01:
        warns.append(f"duration={dur} khác khung {fw['duration']}s")

    if rules.get("requireSourceForNumber") and "number-slam" in types:
        src = ""
        if a.script:
            src = str(load(a.script).get("source", ""))
        if not src.strip(): bad("có cảnh số liệu nhưng thiếu `source` trong script.json")
        elif not re.search(r"\d{4}|https?://|nguồn|minh hoạ", src, re.I):
            warns.append(f"source chưa nêu năm/nguồn rõ: {src!r}")

    for w in warns: print(f"WARN {w}")
    if fails:
        for f in fails: print(f"FAIL {f}")
        print(f"\n{len(fails)} lỗi · KHÔNG được render/đăng")
        return 1
    print(f"PASS — khớp khung {a.framework} ({len(scenes)} cảnh)")
    return 0

if __name__ == "__main__":
    sys.exit(main())
