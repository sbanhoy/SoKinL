#!/usr/bin/env python3
"""ASR bước PREP: whisper medium (tiếng Việt, mốc từng từ) + glossary + fixes.

Sinh <job>/f1/prep/words-raw.json  {"words": [{"w", "s", "e"}]}  mốc trên footage gốc.
Không import từ thư mục work/; chỉ dùng thư viện chuẩn + ffmpeg/whisper CLI.
"""
import json
import os
import re
import subprocess
import sys
from pathlib import Path

import prep_edits
from prep_fixes import apply_fixes  # noqa: E402,F401

HERE = Path(__file__).resolve().parent
PUNCT = ",.!?;:\"'()[]…-–—"
WHISPER = os.environ.get("WHISPER_BIN", "/opt/homebrew/bin/whisper")
MODEL = os.environ.get("WHISPER_MODEL", "medium")


def _norm(tok):
    return tok.strip().lower().strip(PUNCT)


def load_glossary(path):
    try:
        d = json.load(open(path, encoding="utf-8"))
    except (OSError, ValueError):
        return []
    terms = d.get("terms", d if isinstance(d, list) else [])
    out = []
    for t in terms:
        can = t.get("canonical") or t.get("to")
        var = t.get("variants") or t.get("from") or []
        if isinstance(var, str):
            var = [var]
        if not can:
            continue
        out.append(([str(v) for v in var], str(can)))
    return out


def _replace_seq(words, bad, good, changes, where):
    """Thay chuỗi từ `bad` (so khớp đã chuẩn hoá) bằng `good`, chia đều thời gian."""
    n = len(bad)
    if n == 0:
        return words
    out = []
    i = 0
    while i < len(words):
        hit = None
        if i + n <= len(words) and [_norm(w["w"]) for w in words[i:i + n]] == bad:
            hit = i
        if hit is None:
            out.append(words[i])
            i += 1
            continue
        seg = words[hit:hit + n]
        s, e = seg[0]["s"], seg[-1]["e"]
        toks = good.split()
        step = (e - s) / max(1, len(toks))
        tail = re.sub(r"[\wÀ-ỹ]+", "", seg[-1]["w"])[-1:]
        for k, tok in enumerate(toks):
            txt = tok + (tail if k == len(toks) - 1 else "")
            out.append({"w": txt, "s": round(s + k * step, 3), "e": round(s + (k + 1) * step, 3)})
        changes.append("%s %.2fs %s -> %s" % (where, s, " ".join(x["w"] for x in seg), good))
        i += n
    return out


def apply_glossary(words, glossary):
    changes = []
    for variants, canonical in glossary:
        can_norm = canonical.split()
        for v in variants:
            bad = [x for x in (_norm(t) for t in v.split()) if x]
            if not bad or bad == can_norm:
                continue
            words = _replace_seq(words, bad, canonical, changes, "glossary")
    return words, changes


def extract_audio(src, dst):
    dst.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(src), "-vn", "-ac", "1",
                    "-ar", "16000", "-c:a", "pcm_s16le", str(dst)], check=True,
                   stdin=subprocess.DEVNULL)


def transcribe(wav, outdir):
    outdir.mkdir(parents=True, exist_ok=True)
    cmd = [WHISPER, str(wav), "--model", MODEL, "--language", "vi",
           "--word_timestamps", "True", "--output_format", "json",
           "--output_dir", str(outdir), "--verbose", "False"]
    print("+", " ".join(cmd), flush=True)
    subprocess.run(cmd, check=True)
    hits = sorted(outdir.glob("*.json"))
    if not hits:
        raise SystemExit("whisper không tạo json trong %s" % outdir)
    return hits[0]


def flatten(doc):
    words = []
    for seg in doc.get("segments", []):
        for w in seg.get("words", []) or []:
            txt = str(w.get("word", "")).strip()
            if not txt:
                continue
            s, e = w.get("start"), w.get("end")
            if s is None or e is None or e < s:
                continue
            words.append({"w": txt, "s": round(float(s), 3), "e": round(float(e), 3)})
    words.sort(key=lambda x: (x["s"], x["e"]))
    return words


def run(job, prep):
    raw = prep / "words-raw.json"
    job_prep = prep
    job_prep.mkdir(parents=True, exist_ok=True)
    src = job / "input"
    cands = sorted([p for p in src.glob("raw.*")
                    if p.suffix.lower() in (".mp4", ".mov", ".mkv", ".m4v")])
    if not cands:
        raise SystemExit("không thấy input/raw.mp4|mov|mkv trong %s" % src)
    wav = prep / "audio16k.wav"
    if not wav.exists() or wav.stat().st_mtime < cands[0].stat().st_mtime:
        extract_audio(cands[0], wav)
    cached = sorted((prep / "asr-whisper").glob("*.json"),
                    key=lambda p: p.stat().st_mtime) if (prep / "asr-whisper").exists() else []
    if cached and not os.environ.get("FORCE_ASR") and cached[-1].stat().st_mtime >= wav.stat().st_mtime - 1:
        j = cached[-1]
        print("asr: dùng lại %s (xoá file hoặc FORCE_ASR=1 để chạy lại whisper)" % j.name, flush=True)
    else:
        j = transcribe(wav, prep / "asr-whisper")
    doc = json.load(open(j, encoding="utf-8"))
    words = flatten(doc)
    glossary = load_glossary(HERE / "glossary.json")
    words, gchanges = apply_glossary(words, glossary)
    fixes = []
    fp = src / "fixes.json"
    if fp.exists():
        fixes = json.load(open(fp, encoding="utf-8"))
    edits = prep_edits.load(src)
    words, fchanges = apply_fixes(words, fixes, edits)
    words, dropped = prep_edits.drop_words(words, edits)
    echanges = (["edit bỏ %d từ trong %d khoảng (%.2fs)"
                 % (dropped, len(edits), sum(b - a for a, b in edits))] if dropped else [])
    json.dump({"words": words}, open(raw, "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)
    print("asr: %d từ, %d sửa glossary, %d fixes, %d edits"
          % (len(words), len(gchanges), len(fchanges), len(edits)))
    for c in (gchanges + fchanges + echanges)[:20]:
        print("  ", c)
    return {"words": len(words), "glossary_fixes": len(gchanges), "fixes": len(fchanges),
            "edits": len(edits)}
