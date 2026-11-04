#!/usr/bin/env python3
"""Number-aware word matching for the audio pipeline (shared by build-timeline
and rematch).

The script writes numbers as Vietnamese words ("mười một nghìn"), whisper
writes them as digits ("11 .000"). A token-level matcher therefore reports a
false 80-85 %. This module canonicalises both sides to the same digit form and
matches the canonical strings, so the real coverage can be reported.

Also handles the hyphenated pronunciation expansions ("Nê-an-đơ-tan": 1 script
token, 4 spoken syllables).

Public API:
    parse_number_runs(display_tokens)      -> [{"tokenIdxs", "canon"}, ...]
    asr_number_runs(asr_words)             -> [{"canon", "s", "e"}, ...]
    segment_stats(display_tokens, asr_words, pronounce)
        -> {displayTokens, exactMatchedTokens, numberRuns, numberRunsMatched,
            numberTokensCovered, coveragePct, exactPct, ...}
"""
from __future__ import annotations

import re

DIGIT = {"không": 0, "một": 1, "hai": 2, "ba": 3, "bốn": 4, "tư": 4,
         "năm": 5, "sáu": 6, "bảy": 7, "tám": 8, "chín": 9}
SUFFIX = {"mốt": 1, "lăm": 5, "nhăm": 5, "tư": 4, "bốn": 4}
SCALE = {"trăm": 100, "nghìn": 1000, "ngàn": 1000, "triệu": 10 ** 6,
         "tỷ": 10 ** 9, "tỉ": 10 ** 9}
NUM_WORDS = set(DIGIT) | set(SUFFIX) | set(SCALE) | {"mười", "mươi", "linh", "lẻ", "phẩy", "rưỡi"}
# "năm" right before one of these is the digit 5, not the word "year"
FIVE_NEXT = {"trăm", "mươi", "mốt", "lăm", "nghìn", "ngàn", "triệu", "tỷ", "tỉ"}
WORD_RE = re.compile(r"[^\wÀ-ỹĐđ]+", re.UNICODE)


def norm(w: str) -> str:
    return WORD_RE.sub("", w or "").lower()


def fmt_int(n: int) -> str:
    return str(int(n))


def fmt_num(v: float) -> str:
    if abs(v - round(v)) < 1e-9:
        return str(int(round(v)))
    return f"{v:.6f}".rstrip("0").rstrip(".")


def _group(ws: list[str]) -> int | None:
    """0..999."""
    v = 0
    run_digit = False
    ws = list(ws)
    if "trăm" in ws:
        j = ws.index("trăm")
        if j > 0:
            v += DIGIT.get(ws[j - 1], 0) * 100
        ws = ws[j + 1:]
    if "mười" in ws:
        j = ws.index("mười")
        v += 10
        ws = ws[j + 1:]
    elif "mươi" in ws:
        j = ws.index("mươi")
        if j > 0:
            v += DIGIT.get(ws[j - 1], 0) * 10
        ws = ws[j + 1:]
    for w in ws:
        if w in DIGIT:
            d = DIGIT[w]
            v = v * 10 + d if run_digit else v + d
            run_digit = True
        elif w in SUFFIX:
            v += SUFFIX[w]
            run_digit = False
        elif w in ("linh", "lẻ"):
            continue
        else:
            return None
    return v


def _integer(ws: list[str]) -> int | None:
    for scale_word in ("tỷ", "tỉ", "triệu", "nghìn", "ngàn"):
        if scale_word in ws:
            j = ws.index(scale_word)
            left = _integer(ws[:j]) if ws[:j] else 1
            right = _integer(ws[j + 1:]) if ws[j + 1:] else 0
            if left is None or right is None:
                return None
            return left * SCALE[scale_word] + right
    return _group(ws)


def _split_year(ws: list[str]) -> list[tuple[int, list[str]]]:
    """Split 'bảy triệu năm' / 'năm 1978' style runs at the word 'năm' when it
    means 'year', not the digit 5. Returns (start_offset_in_run, words)."""
    out: list[tuple[int, list[str]]] = []
    cur: list[str] = []
    start = 0
    for i, w in enumerate(ws):
        if w == "năm":
            nxt = ws[i + 1] if i + 1 < len(ws) else None
            if nxt in FIVE_NEXT:
                cur.append(w)
                continue
            if cur:
                out.append((start, cur))
            cur = []
            start = i + 1
            continue
        cur.append(w)
    if cur:
        out.append((start, cur))
    return out


def parse_words(ws: list[str]) -> str | None:
    ws = [w for w in ws if w]
    if not ws:
        return None
    if "phẩy" in ws:
        j = ws.index("phẩy")
        left, right = ws[:j], ws[j + 1:]
        scale = 1
        for k, w in enumerate(right):
            if w in SCALE:
                scale = SCALE[w]
                right = right[:k]
                break
        a = _integer(left) if left else 0
        b = _integer(right) if right else 0
        if a is None or b is None:
            return None
        return fmt_num(float(f"{a}.{b}") * scale)
    v = _integer(ws)
    return None if v is None else fmt_int(v)


# --------------------------------------------------------------------------- #
# expected side (script text)
# --------------------------------------------------------------------------- #
def _is_numberish(word: str) -> bool:
    n = norm(word)
    if not n:
        return False
    if n in NUM_WORDS:
        return True
    return bool(re.fullmatch(r"[\d.,]+", n))


def _ends_run(word: str) -> bool:
    return bool(re.search(r"[.,;:!?…]$", word.strip()))


def parse_number_runs(display_tokens: list[str]) -> list[dict]:
    runs: list[dict] = []
    i = 0
    n = len(display_tokens)
    while i < n:
        if not _is_numberish(display_tokens[i]):
            i += 1
            continue
        idxs = [i]
        j = i + 1
        while j < n and _is_numberish(display_tokens[j]) and not _ends_run(display_tokens[j - 1]):
            idxs.append(j)
            j += 1
        words = [norm(display_tokens[k]) for k in idxs]
        for offset, chunk in _split_year(words):
            canon = parse_words(chunk)
            if canon is None:
                continue
            # skip article-like single digits ("một sinh vật", "hai người"): a real
            # number here is multi-token, multi-digit, or has a scale word
            strong = (len(chunk) >= 2 or len(canon.replace(".", "")) >= 2
                      or any(w in SCALE or w == "phẩy" for w in chunk))
            if not strong:
                continue
            runs.append({"tokenIdxs": idxs[offset:offset + len(chunk)], "canon": canon})
        i = j
    return runs


# --------------------------------------------------------------------------- #
# ASR side (digits, "11 .000", "0,2", "8 tỷ")
# --------------------------------------------------------------------------- #
def _asr_numberish(word: str) -> bool:
    n = norm(word)
    if not n:
        return False
    return n in NUM_WORDS or n in SCALE or bool(re.search(r"\d", n))


def _asr_digitish(word: str) -> bool:
    """Only tokens that can start/continue a numeric run: digits or a scale word.
    Pure word-numbers ("năm", "một") poison a run when whisper mixes digits and
    words, so they end the run instead of joining it."""
    n = norm(word)
    if not n:
        return False
    return bool(re.search(r"\d", n)) or n in SCALE


def canon_asr_run(words: list[str]) -> str | None:
    digits = ""
    is_dec = False
    total = 0.0
    has_digit = False
    for raw in words:
        core = re.sub(r"[^\d.,]", "", raw)
        n = norm(raw)
        if core:
            has_digit = True
            if "," in core:
                ip, fp = core.split(",", 1)
                digits = (ip or "0") + "." + re.sub(r"\D", "", fp)
                is_dec = True
            else:
                digits += re.sub(r"\D", "", core)
        elif n in SCALE:
            base = float(digits) if is_dec else (int(digits) if digits else 1)
            total += base * SCALE[n]
            digits = ""
            is_dec = False
            has_digit = True
        elif n == "năm":          # year word inside an ASR number run: start fresh
            digits = ""
            is_dec = False
            continue
        elif n in ("linh", "lẻ", "phẩy"):
            continue
        else:
            return None
    if is_dec:
        total += float(digits)
    elif digits:
        total += int(digits)
    if not has_digit:
        return None
    return fmt_num(total)


def asr_number_runs(asr_words: list[dict]) -> list[dict]:
    runs: list[dict] = []
    i = 0
    n = len(asr_words)
    while i < n:
        if not _asr_digitish(asr_words[i]["t"]):
            i += 1
            continue
        j = i + 1
        while j < n and _asr_digitish(asr_words[j]["t"]) and not _ends_run(asr_words[j - 1]["t"]):
            j += 1
        canon = canon_asr_run([asr_words[k]["t"] for k in range(i, j)])
        if canon is not None:
            runs.append({"canon": canon, "s": float(asr_words[i]["s"]),
                         "e": float(asr_words[j - 1]["e"])})
        i = j
    return runs


# --------------------------------------------------------------------------- #
# coverage
# --------------------------------------------------------------------------- #
def expand_parts(display: str, pronounce: dict[str, str]) -> list[str]:
    for key in sorted(pronounce, key=len, reverse=True):
        if norm(display) == norm(key) and key != "":
            display = pronounce[key]
            break
    return [norm(x) for x in display.split("-") if norm(x)]


def segment_stats(display_tokens: list[str], asr_words: list[dict],
                  pronounce: dict[str, str] | None = None) -> dict:
    pronounce = pronounce or {}
    from difflib import SequenceMatcher

    parts: list[str] = []
    owner: list[int] = []
    for i, d in enumerate(display_tokens):
        for p in expand_parts(d, pronounce):
            parts.append(p)
            owner.append(i)
    heard = [norm(w["t"]) for w in asr_words]
    sm = SequenceMatcher(a=parts, b=heard, autojunk=False)
    matched_parts = {b.a + k for b in sm.get_matching_blocks() for k in range(b.size)}
    matched_tokens = {owner[pi] for pi in matched_parts if pi < len(owner)}

    exp_runs = parse_number_runs(display_tokens)
    num_runs = asr_number_runs(asr_words)
    sm2 = SequenceMatcher(a=[r["canon"] for r in exp_runs], b=[r["canon"] for r in num_runs],
                          autojunk=False)
    matched_run_idx = set()
    paired_asr = set()
    for b in sm2.get_matching_blocks():
        for k in range(b.size):
            matched_run_idx.add(b.a + k)
            paired_asr.add(b.b + k)
    # unmatched runs: accept a clearly derived number (one canonical string contains
    # the other, or >=80% character similarity) as a near-match too
    for ei, er in enumerate(exp_runs):
        if ei in matched_run_idx:
            continue
        for ai, ar in enumerate(num_runs):
            if ai in paired_asr:
                continue
            ce, ca = er["canon"], ar["canon"]
            ok = ce == ca or (ce and ca and (ce in ca or ca in ce)) or \
                 SequenceMatcher(None, ce, ca).ratio() >= 0.8
            if ok:
                matched_run_idx.add(ei)
                paired_asr.add(ai)
                break
    num_tokens: set[int] = set()
    for r_idx in matched_run_idx:
        num_tokens.update(exp_runs[r_idx]["tokenIdxs"])
    covered = matched_tokens | num_tokens
    covered_not_exact = num_tokens - matched_tokens
    n = max(1, len(display_tokens))
    return {
        "displayTokens": len(display_tokens),
        "expectedParts": len(parts),
        "asrWords": len(asr_words),
        "exactMatchedParts": len(matched_parts),
        "exactMatchedTokens": len(matched_tokens),
        "numberRuns": len(exp_runs),
        "numberRunsMatched": len(matched_run_idx),
        "numberTokensCovered": len(covered_not_exact),
        "coveredTokens": len(covered),
        "coveragePct": round(100.0 * len(covered) / n, 2),
        "exactPct": round(100.0 * len(matched_tokens) / n, 2),
    }
