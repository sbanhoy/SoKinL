#!/usr/bin/env python3
"""captions.py — Làm sạch lời nói vấp và chia phụ đề thành cụm ngắn (karaoke 3–4 chữ/cụm).

Vì sao có module này (bài học 2026-11-01):
  - Bản v2 in NGUYÊN cả câu vào khung caption (10–20 chữ/khung) -> chữ đặc, khó đọc trên 9:16.
  - Thời điểm từng chữ bị NỘI SUY ĐỀU (dur/chữ) chứ không lấy từ máy nghe -> karaoke chạy trước/sau tiếng.
  - Những đoạn "ê a" (giữ nguyên âm, nói vấp) máy nghe ra token rác -> hiện lên phụ đề vô nghĩa.

Cách xử lý:
  1. clean_words(): bỏ từ đệm, bỏ token rác (probability thấp), bỏ âm kéo dài vô nghĩa,
     gộp từ lặp liền kề. KHÔNG đụng vào audio — chỉ giấu khỏi phần hiển thị.
  2. chunk_words(): gom thành cụm <= max_words / max_chars / max_dur, ưu tiên ngắt ở dấu câu.
  3. remap_words_to_timeline(): đổi mốc thời gian gốc của footage sang timeline bản cắt theo EDL.
"""

from __future__ import annotations

import re
import unicodedata
from typing import Any, Iterable

# Từ đệm / tiếng lấp chỗ — giấu khỏi phụ đề, giữ nguyên trong audio.
FILLERS = {
    "ừ", "ừm", "ừa", "ờ", "ờm", "ơ", "ơi", "à", "á", "ạ", "dạ", "vâng", "um", "ưm",
    "hm", "hmm", "nha", "nhé", "nhỉ", "hả", "hử", "kiểu", "thôi", "đó", "đấy",
}

# Ký tự nguyên âm (đã tính dấu) — dùng để nhận diện âm kéo dài kiểu "ờờờ", "aaaa".
VOWELS = set("aàáảãạăằắẳẵặâầấẩẫậeèéẻẽẹêềếểễệiìíỉĩịoòóỏõọôồốổỗộơờớởỡợuùúủũụưừứửữựyỳýỷỹỵ")

# Âm đệm thuần nguyên âm, không mang nghĩa — chỉ nhóm này mới bị coi là "ê a".
VOWEL_FILLERS = {"à", "á", "ả", "ã", "ạ", "ừ", "ứ", "ử", "ữ", "ự", "ờ", "ớ", "ở", "ỡ", "ợ", "ơ", "ư", "ừa"}

_PUNCT_TAIL = re.compile(r"[.,!?…;:]+$")
_SENTENCE_END = ".,!?…;:"


def _norm(word: str) -> str:
    """Chuẩn hoá 1 token để so khớp: bỏ dấu câu, viết thường, NFC."""
    w = unicodedata.normalize("NFC", (word or "").strip())
    w = _PUNCT_TAIL.sub("", w)
    w = w.strip("\"'“”‘’()[]-–—")
    return w.lower()


def _is_filler(word: str) -> bool:
    n = _norm(word)
    if not n:
        return True
    if n in FILLERS:
        return True
    # Toàn nguyên âm, 1-2 ký tự, và thuộc nhóm âm đệm thật sự (à/ờ/ừ/ơ…) -> bỏ.
    # KHÔNG bỏ "ai", "em"… vì đó là từ có nghĩa.
    core = n.replace(" ", "")
    if core and all(ch in VOWELS for ch in core) and len(core) <= 2 and core in VOWEL_FILLERS:
        return True
    # Lặp ký tự kiểu "nhaaa", "ừừừ"
    if len(core) >= 3 and len(set(core)) == 1:
        return True
    return False


def _is_garbled(word: str, prob: float | None) -> bool:
    """Token máy nghe không chắc + ngắn -> thường là tiếng vấp/ê-a, giấu đi."""
    if prob is None:
        return False
    n = _norm(word)
    return prob < 0.35 and len(n) <= 4


def _is_dragged(word: str, dur: float, prob: float | None) -> bool:
    """Âm kéo dài: chữ rất ngắn nhưng chiếm > 1.0s và độ tin cậy thấp."""
    n = _norm(word)
    if dur < 1.0:
        return False
    if len(n) <= 3:
        return True
    return prob is not None and prob < 0.5 and dur > 1.4


def clean_words(
    words: Iterable[dict[str, Any]],
    quality_filter: bool = True,
) -> list[dict[str, Any]]:
    """Bỏ từ đệm / token rác / âm kéo dài, gộp từ lặp liền kề. Giữ nguyên mốc thời gian.

    quality_filter=False khi chữ đã lấy từ bản bóc băng sửa tay: lúc đó KHÔNG được
    lọc theo độ tin cậy của máy nghe, nếu không sẽ mất chữ đúng (vd "3.8", tên riêng).
    """
    out: list[dict[str, Any]] = []
    for raw in words or []:
        w = str(raw.get("w", "")).strip()
        if not w:
            continue
        try:
            s = float(raw.get("s", 0.0))
            e = float(raw.get("e", s))
        except (TypeError, ValueError):
            continue
        if e <= s:
            e = s + 0.12
        prob = raw.get("p")
        prob = float(prob) if isinstance(prob, (int, float)) else None
        dur = e - s

        if _is_filler(w):
            continue
        if quality_filter and _is_garbled(w, prob):
            continue
        if quality_filter and _is_dragged(w, dur, prob):
            continue

        # Gộp từ lặp liền kề ("mà mà", "là là") — CHỈ khi thật sự liền kề và cùng đoạn cắt.
        # Nếu không, câu trước kết thúc bằng "bé" sẽ nuốt chữ "Bé" mở câu sau
        # (lỗi thật gặp ở câu "Bố bế bé. Bé có cá.").
        if (
            out
            and _norm(out[-1]["w"]) == _norm(w)
            and s - float(out[-1]["e"]) < 0.30
            and out[-1].get("seg") == raw.get("seg")
        ):
            out[-1]["e"] = max(out[-1]["e"], e)
            continue

        # Không cho thời gian lùi: từ sau phải bắt đầu >= từ trước kết thúc
        if out and s < float(out[-1]["e"]):
            s = float(out[-1]["e"])
            e = max(e, s + 0.12)
        # Chữ quá ngắn (whisper canh sát nhau) -> nới ra tối thiểu 0.08s để karaoke kịp sáng
        if e - s < 0.08:
            e = s + 0.08

        item = {"w": w, "s": round(s, 3), "e": round(e, 3)}
        if prob is not None:
            item["p"] = round(prob, 3)
        if raw.get("seg") is not None:  # giữ mốc đoạn để caption không vắt qua chỗ cắt
            item["seg"] = raw["seg"]
        out.append(item)
    return out


def chunk_words(
    words: list[dict[str, Any]],
    max_words: int = 4,
    max_chars: int = 26,
    max_dur: float = 1.9,
    min_dur: float = 0.7,
) -> list[dict[str, Any]]:
    """Gom từ thành cụm ngắn để hiện mỗi lúc 1 cụm (karaoke 3–4 chữ)."""
    if not words:
        return []

    chunks: list[list[dict[str, Any]]] = []
    cur: list[dict[str, Any]] = []

    def cur_chars() -> int:
        return sum(len(str(x["w"])) for x in cur) + max(0, len(cur) - 1)

    for idx, w in enumerate(words):
        nxt = words[idx + 1] if idx + 1 < len(words) else None
        # Chữ thuộc đoạn cắt khác -> luôn ngắt cụm (caption không được vắt qua chỗ cắt)
        if cur and w.get("seg") is not None and w.get("seg") != cur[-1].get("seg"):
            chunks.append(cur)
            cur = []
        # Chữ viết hoa = mở câu mới (hoặc tên riêng đầu câu) -> ngắt cụm cho sạch
        token = str(w.get("w", ""))
        if cur and len(cur) >= 2 and token[:1].isupper():
            chunks.append(cur)
            cur = []
        cur.append(w)

        text_len = cur_chars()
        dur = cur[-1]["e"] - cur[0]["s"]
        tail = str(w["w"])[-1:]

        hard_break = tail in _SENTENCE_END
        soft_break = tail == "," and len(cur) >= 2
        gap_break = bool(nxt) and (float(nxt["s"]) - float(w["e"])) > 0.45

        if (
            len(cur) >= max_words
            or text_len >= max_chars
            or dur >= max_dur
            or hard_break
            or soft_break
            or gap_break
        ):
            chunks.append(cur)
            cur = []

    if cur:
        chunks.append(cur)

    # Mảnh vụn 1 chữ (do bỏ từ đệm để lại) -> gộp vào cụm kề nếu sát giờ, không thì bỏ hẳn.
    # Mục tiêu: "chỉ hiển thị nội dung chính", không để chữ rác đứng một mình vài giây.
    cleaned_chunks: list[list[dict[str, Any]]] = []
    for gi, group in enumerate(chunks):
        lonely = len(group) == 1 and len(str(group[0]["w"])) <= 4
        if not lonely:
            cleaned_chunks.append(group)
            continue
        nxt = chunks[gi + 1] if gi + 1 < len(chunks) else None
        prv = cleaned_chunks[-1] if cleaned_chunks else None
        same_seg_nxt = group[0].get("seg") == nxt[0].get("seg") if nxt else False
        same_seg_prv = group[0].get("seg") == prv[-1].get("seg") if prv else False
        if nxt and same_seg_nxt and float(nxt[0]["s"]) - float(group[0]["e"]) <= 0.5:
            nxt[0:0] = group
        elif prv and same_seg_prv and float(group[0]["s"]) - float(prv[-1]["e"]) <= 0.5:
            prv.extend(group)
        else:
            # Không gộp được (khác đoạn cắt) -> vẫn hiện, không bỏ chữ
            cleaned_chunks.append(group)
    chunks = cleaned_chunks

    # Cụm cuối/đầu quá ngắn (1 chữ lẻ) thì gộp vào cụm kề để khỏi nhấp nháy
    if len(chunks) >= 2 and len(chunks[-1]) == 1:
        if len(chunks[-2]) < max_words + 1:
            chunks[-2].extend(chunks.pop())
    if len(chunks) >= 2 and len(chunks[0]) == 1:
        first = chunks.pop(0)  # pop TRƯỚC khi tham chiếu chunks[0] (bẫy thứ tự đánh giá)
        if len(chunks[0]) < max_words + 1:
            chunks[0][0:0] = first
        else:
            chunks.insert(0, first)

    captions: list[dict[str, Any]] = []
    for ci, group in enumerate(chunks):
        s = float(group[0]["s"])
        e = float(group[-1]["e"])
        if ci + 1 < len(chunks):
            nxt_s = float(chunks[ci + 1][0]["s"])
            # Không để cụm này đè lên cụm sau
            e = min(e, max(nxt_s - 0.02, s + 0.05))
        else:
            e = max(e, s + 0.05)
        if e - s < min_dur:
            limit = float(chunks[ci + 1][0]["s"]) - 0.02 if ci + 1 < len(chunks) else s + min_dur
            e = max(s + 0.05, min(s + min_dur, max(limit, s + 0.05)))

        words_rel = [
            {"w": str(x["w"]), "s": round(float(x["s"]) - s, 3), "e": round(float(x["e"]) - s, 3)}
            for x in group
        ]
        captions.append(
            {
                "s": round(s, 3),
                "e": round(e, 3),
                "text": " ".join(str(x["w"]) for x in group),
                "words": words_rel,
            }
        )
    return captions


def remap_words_to_timeline(
    words: list[dict[str, Any]],
    edl_data: dict[str, Any],
) -> list[dict[str, Any]]:
    """Đổi mốc thời gian từ footage GỐC sang timeline của bản CẮT (theo EDL).

    Mỗi segment trong EDL lấy footage gốc từ src_start -> src_end và nằm ở `start` trên timeline.
    Từ nào rơi ngoài đoạn được cắt sẽ bị bỏ (vì footage đó không lên hình).
    """
    segments = edl_data.get("segments", []) or []
    if not segments:
        return list(words)

    mapped: list[dict[str, Any]] = []
    for seg in segments:
        seg_start = float(seg.get("start", 0.0))
        src_start = seg.get("src_start")
        src_end = seg.get("src_end")
        if src_start is None or src_end is None:
            # Không có mốc nguồn (chế độ TTS) -> từ đã nằm trên timeline
            for w in words:
                if seg_start <= float(w["s"]) < seg_start + float(seg.get("dur", 0.0)):
                    mapped.append(dict(w))
            continue

        src_start = float(src_start)
        src_end = float(src_end)
        for w in words:
            ws, we = float(w["s"]), float(w["e"])
            if we <= src_start or ws >= src_end:
                continue
            clip_s = max(ws, src_start)
            clip_e = min(we, src_end)
            if clip_e - clip_s <= 0.005:
                continue
            item = dict(w)
            item["seg"] = seg.get("i")
            item["s"] = round(seg_start + (clip_s - src_start), 3)
            item["e"] = round(seg_start + (clip_e - src_start), 3)
            mapped.append(item)

    mapped.sort(key=lambda x: float(x["s"]))
    # Chặn chồng lấn sau khi ghép
    for i in range(len(mapped) - 1):
        if float(mapped[i]["e"]) > float(mapped[i + 1]["s"]):
            mapped[i]["e"] = round(float(mapped[i + 1]["s"]), 3)
    return [m for m in mapped if float(m["e"]) > float(m["s"])]


def align_srt_to_words(
    srt_cues: list[dict[str, Any]],
    whisper_words: list[dict[str, Any]],
) -> list[dict[str, Any]]:
    """Ghép CHỮ ĐÚNG (bản bóc tăng sửa tay) với MỐC THỜI GIAN THẬT (whisper).

    Vì sao: whisper nghe đúng thời điểm nhưng hay sai chữ. Bản SRT sửa tay đúng chữ
    nhưng thời gian thô. Lấy chữ từ SRT, lấy nhịp từ whisper.

    Sửa 2026-11-01 (footage-bum): ghép THEO TỪNG CUE, không ghép toàn chuỗi.
    Ghép toàn chuỗi bằng difflib sẽ khớp nhầm khi 2 cue có câu giống nhau (bé đọc lại
    cùng một từ) — chữ của cue này nhảy sang cue kia, có cue mất sạch caption.
    """
    import difflib

    if not srt_cues or not whisper_words:
        return list(whisper_words)

    def _norm_key(w: str) -> str:
        return _norm(w)

    def _align_block(
        prior: list[dict[str, Any]], ww: list[dict[str, Any]]
    ) -> list[dict[str, Any]]:
        """Ghép 1 cue: trả về token mang chữ SRT + thời gian whisper (nếu khớp)."""
        # Số chữ hai bên bằng nhau -> map theo vị trí. An toàn hơn difflib khi whisper
        # nghe đúng số chữ nhưng sai chữ ("bế" vs "bé"): difflib có thể biến 1 chữ thành
        # "delete" 0 giây rồi bị remap loại bỏ -> mất chữ khỏi màn hình.
        if len(prior) == len(ww) and ww:
            return [
                {"w": prior[k]["w"], "s": float(ww[k]["s"]), "e": float(ww[k]["e"])}
                for k in range(len(prior))
            ]

        a = [_norm_key(x["w"]) for x in prior]
        b = [_norm_key(x["w"]) for x in ww]
        sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
        res: list[dict[str, Any]] = []
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            if tag == "equal":
                for k in range(i2 - i1):
                    src_w = ww[j1 + k]
                    item = {"w": prior[i1 + k]["w"], "s": float(src_w["s"]), "e": float(src_w["e"])}
                    if "p" in src_w:
                        item["p"] = float(src_w["p"])
                    res.append(item)
            elif tag == "replace":
                if j2 > j1:
                    t0 = float(ww[j1]["s"])
                    t1 = float(ww[j2 - 1]["e"])
                else:
                    t0 = float(prior[i1]["s"])
                    t1 = float(prior[i2 - 1]["e"])
                p_s = float(prior[i1]["s"])
                p_e = float(prior[i2 - 1]["e"])
                t0 = max(t0, p_s - 0.25)
                t1 = min(t1, p_e + 0.25)
                if t1 - t0 < 0.12:
                    t0, t1 = p_s, max(p_e, p_s + 0.12)
                n = max(1, i2 - i1)
                step = max(0.06, (t1 - t0) / n)
                for k in range(n):
                    res.append({"w": prior[i1 + k]["w"], "s": round(t0 + k * step, 3),
                                "e": round(min(t1, t0 + (k + 1) * step), 3)})
            elif tag == "delete":
                # SRT có chữ mà whisper bỏ sót -> vẫn hiện, chia đều khoảng trống
                n = max(1, i2 - i1)
                if j1 > 0:
                    t0 = float(ww[j1 - 1]["e"])
                elif j1 < len(ww):
                    t0 = max(0.0, float(ww[j1]["s"]) - 0.25 * n)
                else:
                    t0 = float(prior[i1]["s"])
                t1 = float(ww[j1]["s"]) if j1 < len(ww) else t0 + 0.25 * n
                if t1 - t0 < 0.12 * n:
                    t1 = t0 + 0.25 * n
                step = (t1 - t0) / n
                for k in range(n):
                    res.append({"w": prior[i1 + k]["w"], "s": round(t0 + k * step, 3),
                                "e": round(t0 + (k + 1) * step, 3)})
            elif tag == "insert":
                # Whisper có chữ mà SRT không có -> bỏ, không hiện
                continue
        return res

    out: list[dict[str, Any]] = []
    used = [False] * len(whisper_words)

    for cue in srt_cues:
        toks = str(cue.get("text", "")).split()
        if not toks:
            continue
        cs, ce = float(cue["start"]), float(cue["end"])
        step = (ce - cs) / max(1, len(toks))
        prior = [{"w": t, "s": cs + i * step, "e": cs + (i + 1) * step} for i, t in enumerate(toks)]

        idxs: list[int] = []
        for j, w in enumerate(whisper_words):
            if used[j]:
                continue
            mid = (float(w["s"]) + float(w["e"])) / 2.0
            if cs - 0.20 <= mid <= ce + 0.20:
                idxs.append(j)
        for j in idxs:
            used[j] = True

        if idxs:
            block = _align_block(prior, [whisper_words[j] for j in idxs])
            # Không để 2 chữ cùng mốc giờ (remap sẽ coi là 0 giây và xoá):
            # mỗi chữ tối thiểu 0.09s, đẩy chữ sau lên nếu cần.
            block.sort(key=lambda x: float(x["s"]))
            for k in range(len(block) - 1):
                if float(block[k]["e"]) > float(block[k + 1]["s"]):
                    block[k]["e"] = round(float(block[k + 1]["s"]), 3)
                if float(block[k]["e"]) - float(block[k]["s"]) < 0.09:
                    ns = round(float(block[k]["s"]) + 0.09, 3)
                    block[k]["e"] = ns
                    if k + 1 < len(block) and float(block[k + 1]["s"]) < ns:
                        block[k + 1]["s"] = ns
                        if float(block[k + 1]["e"]) < ns + 0.09:
                            block[k + 1]["e"] = round(ns + 0.09, 3)
            out.extend(block)
        else:
            # Whisper không nghe ra cue này -> dùng thời gian chia đều theo SRT
            out.extend(dict(x) for x in prior)

    out.sort(key=lambda x: float(x["s"]))
    return out


def build_captions(
    edl_data: dict[str, Any],
    source_words: list[dict[str, Any]],
    max_words: int = 4,
    max_chars: int = 26,
    srt_cues: list[dict[str, Any]] | None = None,
) -> list[dict[str, Any]]:
    """Pipeline đầy đủ: (ghép chữ SRT với nhịp whisper) -> remap timeline -> lọc -> chia cụm."""
    words = source_words
    aligned = bool(srt_cues)
    if aligned:
        words = align_srt_to_words(srt_cues, source_words)
    mapped = remap_words_to_timeline(words, edl_data)
    cleaned = clean_words(mapped, quality_filter=not aligned)
    return chunk_words(cleaned, max_words=max_words, max_chars=max_chars)


def chunk_stats(captions: list[dict[str, Any]], duration: float) -> dict[str, Any]:
    """Số liệu để QC: trung bình chữ/khung, số khung, mật độ."""
    n_chunks = len(captions)
    total_words = sum(len(c.get("words", [])) for c in captions)
    return {
        "chunks": n_chunks,
        "words": total_words,
        "avg_words_per_chunk": round(total_words / n_chunks, 2) if n_chunks else 0,
        "chunks_per_minute": round(n_chunks / (duration / 60.0), 1) if duration > 0 else 0,
    }


if __name__ == "__main__":
    import json
    import sys
    from pathlib import Path

    if len(sys.argv) < 3:
        print("Dùng: python3 captions.py <words.json> <edl.json> [max_words]")
        raise SystemExit(1)
    words = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    edl = json.loads(Path(sys.argv[2]).read_text(encoding="utf-8"))
    mw = int(sys.argv[3]) if len(sys.argv) > 3 else 4
    caps = build_captions(edl, words.get("words", words), max_words=mw)
    print(json.dumps(caps, ensure_ascii=False, indent=1)[:2000])
    print(json.dumps(chunk_stats(caps, float(edl.get("duration", 0))), ensure_ascii=False))
