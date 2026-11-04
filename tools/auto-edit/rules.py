"""Luật cắt: phần cơ học, tất định, đo được từ transcript."""
from __future__ import annotations

import difflib
import unicodedata
from dataclasses import dataclass

from transcribe import Sentence, Word

VI_FILLERS = frozenset({"ừ", "ừm", "ờ", "ờm", "à", "ơ", "hử", "ư", "à ừ"})
PUNCT = ".,?!…;:\"'()[]-–—"


@dataclass
class Cut:
    start: float
    end: float
    reason: str
    text: str = ""


def normalize(text: str) -> str:
    lowered = text.lower().strip().strip(PUNCT)
    decomposed = unicodedata.normalize("NFD", lowered)
    stripped = "".join(ch for ch in decomposed if unicodedata.category(ch) != "Mn")
    return stripped.replace("đ", "d").strip(PUNCT)


def soft_normalize(text: str) -> str:
    """Giữ dấu tiếng Việt, chỉ bỏ hoa và dấu câu. Dùng để nhận diện từ đệm."""
    return text.lower().strip().strip(PUNCT).strip()


def find_silences(
    words: list[Word],
    min_gap: float = 0.60,
    head: float = 0.12,
    tail: float = 0.18,
    audio_silences: list[tuple[float, float]] | None = None,
) -> list[Cut]:
    """Khoảng trống giữa hai từ; nếu có `audio_silences` thì chỉ cắt khi audio thật sự lặng."""
    cuts: list[Cut] = []
    for previous, following in zip(words, words[1:]):
        gap = following.s - previous.e
        if gap < min_gap:
            continue
        start = round(previous.e + tail, 3)
        end = round(following.s - head, 3)
        if end - start < 0.10:
            continue
        if audio_silences is not None:
            covered = sum(
                max(0.0, min(end, span_end) - max(start, span_start))
                for span_start, span_end in audio_silences
            )
            if covered < 0.7 * (end - start):
                continue
        cuts.append(Cut(start=start, end=end, reason="silence"))
    return cuts


def find_fillers(words: list[Word], fillers: frozenset[str] = VI_FILLERS, isolated: float = 0.25) -> list[Cut]:
    cuts: list[Cut] = []
    for i, word in enumerate(words):
        if soft_normalize(word.w) not in SOFTER_FILLERS:
            continue
        gap_before = word.s - words[i - 1].e if i > 0 else isolated + 1
        gap_after = words[i + 1].s - word.e if i + 1 < len(words) else isolated + 1
        if gap_before >= isolated and gap_after >= isolated:
            cuts.append(Cut(start=round(word.s, 3), end=round(word.e, 3), reason="filler", text=word.w))
    return cuts


def find_repeats(sentences: list[Sentence], threshold: float = 0.72) -> list[Cut]:
    cuts: list[Cut] = []
    for previous, following in zip(sentences, sentences[1:]):
        if token_similarity(previous.text, following.text) >= threshold:
            cuts.append(Cut(start=previous.start, end=previous.end, reason="repeat", text=previous.text))
    return cuts


FALSE_START_TAILS = ("tức là", "nghĩa là", "thì", "à", "là")


def find_false_starts(sentences: list[Sentence], pause: float = 0.5) -> list[Cut]:
    cuts: list[Cut] = []
    for previous, following in zip(sentences, sentences[1:]):
        if following.start - previous.end < pause:
            continue
        if not soft_normalize(previous.text).endswith(FALSE_START_TAILS):
            continue
        head_before = normalize(previous.text).split()[:2]
        head_after = normalize(following.text).split()[:2]
        if head_before and head_before == head_after:
            cuts.append(Cut(start=previous.start, end=previous.end, reason="false_start", text=previous.text))
    return cuts


def find_stumbles(words: list[Word], max_gap: float = 0.08) -> list[Cut]:
    cuts: list[Cut] = []
    for first, second in zip(words, words[1:]):
        if second.s - first.e > max_gap:
            continue
        if soft_normalize(first.w) and soft_normalize(first.w) == soft_normalize(second.w):
            cuts.append(Cut(start=first.s, end=first.e, reason="stumble", text=first.w))
    return cuts


def token_similarity(a: str, b: str) -> float:
    left = normalize(a).split()
    right = normalize(b).split()
    if not left and not right:
        return 0.0
    return difflib.SequenceMatcher(None, left, right, autojunk=False).ratio()


SOFTER_FILLERS = frozenset(soft_normalize(f) for f in VI_FILLERS)
