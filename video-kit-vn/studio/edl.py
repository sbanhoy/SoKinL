#!/usr/bin/env python3
"""edl.py — Bộ tạo và xử lý EDL (Edit Decision List) cho Video Kit VN v2.

Chức năng:
  - Sinh EDL JSON: {duration, segments:[{i, src, start, dur, text, words:[{w,s,e}]}], lufs_target}
  - Chế độ --ai: Dùng model reflection/beam:free qua command-code để chọn/sắp xếp câu tối ưu (timeout 90s).
  - Chế độ --offline: Heuristic tự động (bỏ câu <4 từ, ưu tiên câu có số/động từ mạnh, giữ 60-75% thời lượng).
  - Đảm bảo luật: tổng duration <= 58s, mỗi segment >= 0.8s, không chồng lấn.
"""

from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
import re
import subprocess
import sys
from typing import Any

LUFS_TARGET_DEFAULT = -14.0
MAX_DURATION_DEFAULT = 58.0
MIN_SEGMENT_DURATION = 0.8

STRONG_VERBS = {
    "biến", "tạo", "xây", "tăng", "giảm", "kiếm", "tối ưu", "đột phá",
    "tiết kiệm", "bắt đầu", "dừng", "tránh", "sở hữu", "vận hành", "khám phá",
    "đổi", "sản xuất", "tự động", "dựng", "xuất", "chứng nhận", "xác thực"
}

KEYWORDS_PRIORITY = {
    "bí quyết", "quy luật", "cách", "giải pháp", "lý do", "sai lầm",
    "nguyên tắc", "kinh nghiệm", "chiến lược", "hướng dẫn", "chỉ với", "thay vì"
}


def clean_text(text: str) -> str:
    """Làm sạch khoảng trắng và ký tự thừa."""
    return re.sub(r"\s+", " ", text).strip()


def parse_srt(srt_path: Path) -> list[dict[str, Any]]:
    """Đọc file SRT thành danh sách subtitle segments."""
    if not srt_path.is_file():
        raise FileNotFoundError(f"Không tìm thấy file SRT: {srt_path}")

    content = srt_path.read_text(encoding="utf-8-sig")
    time_pat = re.compile(
        r"(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})[,.](\d{3})"
    )

    blocks = re.split(r"\n\s*\n", content.strip())
    subtitles = []

    for block in blocks:
        lines = [line.strip() for line in block.splitlines() if line.strip()]
        if len(lines) < 2:
            continue

        match = None
        text_lines = []
        for i, line in enumerate(lines):
            m = time_pat.search(line)
            if m:
                match = m
                text_lines = lines[i + 1:]
                break

        if not match or not text_lines:
            continue

        h1, m1, s1, ms1, h2, m2, s2, ms2 = map(int, match.groups())
        start_s = round(h1 * 3600 + m1 * 60 + s1 + ms1 / 1000.0, 3)
        end_s = round(h2 * 3600 + m2 * 60 + s2 + ms2 / 1000.0, 3)
        dur_s = max(0.0, round(end_s - start_s, 3))
        text = clean_text(" ".join(text_lines))

        if dur_s > 0 and text:
            subtitles.append({
                "start": start_s,
                "dur": dur_s,
                "end": end_s,
                "text": text
            })

    return subtitles


def parse_words_json(words_path: Path) -> list[dict[str, Any]]:
    """Đọc file words.json tạo bởi TTS."""
    if not words_path.is_file():
        return []
    try:
        data = json.loads(words_path.read_text(encoding="utf-8"))
        # Whisper word-timestamp xuất dạng {"words": [...], "segments": [...]}
        if isinstance(data, dict) and isinstance(data.get("words"), list):
            data = data["words"]
        if isinstance(data, list):
            res = []
            for w in data:
                text = w.get("text", w.get("w", ""))
                start = float(w.get("start", w.get("s", 0.0)))
                end = float(w.get("end", w.get("e", start + 0.2)))
                res.append({"w": text.strip(), "s": round(start, 3), "e": round(end, 3)})
            return res
    except Exception as e:
        print(f"[Cảnh báo edl] Lỗi đọc words.json: {e}", file=sys.stderr)
    return []


def score_sentence(text: str) -> float:
    """Chấm điểm trọng số câu dựa trên nội dung hữu ích cho video ngắn."""
    score = 1.0
    text_lower = text.lower()
    words = text.split()
    word_count = len(words)

    if word_count < 4:
        score -= 2.0
    elif 6 <= word_count <= 18:
        score += 1.5

    # Ưu tiên câu có số liệu (số, %, triệu, tỷ, x)
    if re.search(r"\d+([.,]\d+)?\s*(%|k|tr|triệu|tỷ|x)?", text_lower):
        score += 2.5

    # Ưu tiên động từ mạnh
    for verb in STRONG_VERBS:
        if verb in text_lower:
            score += 1.0
            break

    # Ưu tiên từ khoá giá trị
    for kw in KEYWORDS_PRIORITY:
        if kw in text_lower:
            score += 1.5
            break

    # Ưu tiên câu hỏi gây tò mò hoặc khẳng định dứt khoát
    if text.endswith("?") or text.endswith("!"):
        score += 1.0

    return score


def filter_sentences_ai(sentences: list[str], max_count: int | None = None) -> list[str]:
    """Dùng command-code -p -m reflection/beam:free để chọn câu tinh túy."""
    if not sentences:
        return []

    input_list = json.dumps(sentences, ensure_ascii=False)
    prompt = (
        "Bạn là biên kịch video ngắn 9:16 chuyên nghiệp. "
        "Hãy chọn lọc các câu đắt giá nhất từ danh sách sau để tạo kịch bản súc tích, hấp dẫn, giữ nhịp nhanh. "
        "Giữ lại khoảng 60% đến 75% nội dung (bỏ câu rườm rà, giữ câu có số liệu và động từ mạnh). "
        "YÊU CẦU DUY NHẤT: Trả về ĐÚNG MỘT JSON ARRAY chứa các câu đã chọn (string thuần, không giải thích, không markdown code fence).\n"
        f"Danh sách câu đầu vào: {input_list}"
    )

    try:
        cmd = ["command-code", "-p", "-m", "reflection/beam:free", prompt]
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=90, check=True)
        raw_out = proc.stdout.strip()

        # Làm sạch markdown fences nếu có
        cleaned = re.sub(r"^```(json)?", "", raw_out, flags=re.IGNORECASE).strip()
        cleaned = re.sub(r"```$", "", cleaned).strip()

        parsed = json.loads(cleaned)
        if isinstance(parsed, list) and len(parsed) > 0:
            result = [clean_text(str(s)) for s in parsed if clean_text(str(s))]
            if result:
                return result
    except Exception as e:
        print(f"[Cảnh báo AI] Gọi model AI không thành công ({e}), chuyển sang heuristic offline.", file=sys.stderr)

    return filter_sentences_heuristic(sentences)


def filter_sentences_heuristic(sentences: list[str]) -> list[str]:
    """Lọc câu bằng giải thuật heuristic offline theo quy tắc 60-75% thời lượng."""
    if not sentences:
        return []
    if len(sentences) <= 3:
        return sentences

    scored = []
    for idx, s in enumerate(sentences):
        sc = score_sentence(s)
        # Giữ câu đầu (hook) và câu cuối (CTA) với điểm cộng
        if idx == 0:
            sc += 2.0
        if idx == len(sentences) - 1:
            sc += 1.5
        scored.append((idx, s, sc))

    # Bỏ câu < 4 từ nếu không phải câu đầu hoặc câu cuối
    filtered = [
        item for item in scored
        if len(item[1].split()) >= 4 or item[0] == 0 or item[0] == len(sentences) - 1
    ]

    if not filtered:
        filtered = scored

    # Giữ khoảng 70% số câu có điểm cao nhất, nhưng bảo toàn thứ tự thời gian
    target_len = max(2, int(len(sentences) * 0.70))
    if len(filtered) > target_len:
        # Sắp theo điểm giảm dần để chọn top câu
        sorted_by_score = sorted(filtered, key=lambda x: x[2], reverse=True)
        chosen = sorted_by_score[:target_len]
        # Sắp lại theo vị trí thời gian ban đầu
        chosen.sort(key=lambda x: x[0])
        return [item[1] for item in chosen]

    return [item[1] for item in filtered]


def build_edl_from_cues(
    cues: list[dict[str, Any]],
    all_words: list[dict[str, Any]],
    src_label: str = "vo",
    max_duration: float = MAX_DURATION_DEFAULT,
    lufs_target: float = LUFS_TARGET_DEFAULT,
) -> dict[str, Any]:
    """Gộp cues nhỏ, gán từ, đảm bảo mỗi segment >= 0.8s và tổng <= 58s."""
    if not cues:
        return {
            "duration": 0.0,
            "lufs_target": lufs_target,
            "segments": []
        }

    # 1. Gộp các cue quá ngắn (< 0.8s) vào cue kế tiếp hoặc trước đó
    merged_cues: list[dict[str, Any]] = []
    for cue in cues:
        if not merged_cues:
            merged_cues.append(dict(cue))
            continue

        prev = merged_cues[-1]
        if prev["dur"] < MIN_SEGMENT_DURATION:
            # Gộp vào prev
            prev["dur"] = round(prev["dur"] + cue["dur"], 3)
            prev["end"] = cue["end"]
            prev["text"] = f"{prev['text']} {cue['text']}".strip()
        else:
            merged_cues.append(dict(cue))

    # Nếu cue cuối cùng còn < 0.8s và có >=2 cue, gộp ngược vào cue trước
    if len(merged_cues) >= 2 and merged_cues[-1]["dur"] < MIN_SEGMENT_DURATION:
        last = merged_cues.pop()
        merged_cues[-1]["dur"] = round(merged_cues[-1]["dur"] + last["dur"], 3)
        merged_cues[-1]["end"] = last["end"]
        merged_cues[-1]["text"] = f"{merged_cues[-1]['text']} {last['text']}".strip()

    # 2. Xây dựng danh sách segments tuần tự không chồng lấn
    segments: list[dict[str, Any]] = []
    curr_time = 0.0

    for idx, cue in enumerate(merged_cues):
        seg_dur = max(MIN_SEGMENT_DURATION, cue["dur"])
        if curr_time + seg_dur > max_duration:
            # Nếu vượt quá max_duration (58s), dừng hoặc cắt ngắn
            remain = round(max_duration - curr_time, 3)
            if remain >= MIN_SEGMENT_DURATION:
                seg_dur = remain
            else:
                break

        seg_start = round(curr_time, 3)
        seg_end = round(seg_start + seg_dur, 3)

        # Gán danh sách từ tương ứng
        cue_raw_start = cue["start"]
        cue_raw_end = cue["end"]
        matching_words = []

        if all_words:
            for w in all_words:
                w_mid = (w["s"] + w["e"]) / 2.0
                if cue_raw_start - 0.1 <= w_mid <= cue_raw_end + 0.1:
                    # Chuyển đổi timestamp về timeline tương đối của segment
                    rel_s = max(0.0, w["s"] - cue_raw_start)
                    rel_e = min(seg_dur, w["e"] - cue_raw_start)
                    matching_words.append({
                        "w": w["w"],
                        "s": round(seg_start + rel_s, 3),
                        "e": round(seg_start + rel_e, 3)
                    })

        # Nếu không có words.json chi tiết, nội suy vị trí từng từ
        if not matching_words:
            words_in_text = cue["text"].split()
            if words_in_text:
                w_dur = seg_dur / len(words_in_text)
                for w_idx, w_str in enumerate(words_in_text):
                    ws = round(seg_start + w_idx * w_dur, 3)
                    we = round(ws + w_dur, 3)
                    matching_words.append({"w": w_str, "s": ws, "e": we})

        segments.append({
            "i": idx,
            "src": src_label,
            "start": seg_start,
            "dur": seg_dur,
            "src_start": round(cue_raw_start, 3),
            "src_end": round(cue_raw_end, 3),
            "text": cue["text"],
            "words": matching_words
        })

        curr_time = seg_end

    total_duration = round(curr_time, 3)
    return {
        "duration": total_duration,
        "lufs_target": lufs_target,
        "segments": segments
    }


def generate_edl(
    srt_path: Path | None = None,
    words_path: Path | None = None,
    script_path: Path | None = None,
    src_video: Path | None = None,
    audio_path: Path | None = None,
    offline: bool = False,
    ai: bool = False,
    max_duration: float = MAX_DURATION_DEFAULT,
    lufs_target: float = LUFS_TARGET_DEFAULT,
) -> dict[str, Any]:
    """Hàm chính tạo EDL từ nhiều loại dữ liệu đầu vào."""
    all_words: list[dict[str, Any]] = []
    if words_path and words_path.is_file():
        all_words = parse_words_json(words_path)

    # Trường hợp 1: Có sẵn file SRT
    if srt_path and srt_path.is_file():
        cues = parse_srt(srt_path)
        src_label = str(src_video.name) if src_video else (str(audio_path.name) if audio_path else "vo")
        return build_edl_from_cues(cues, all_words, src_label, max_duration, lufs_target)

    # Trường hợp 2: Có script text thô
    if script_path and script_path.is_file():
        raw_text = script_path.read_text(encoding="utf-8")
        sentences = [clean_text(s) for s in re.split(r"[.\n;!?]+", raw_text) if clean_text(s)]

        if ai and not offline:
            selected = filter_sentences_ai(sentences)
        else:
            selected = filter_sentences_heuristic(sentences)

        # Ước lượng thời lượng đọc trung bình (3.5 từ/giây ở tốc độ đọc bình thường)
        cues = []
        for s in selected:
            w_count = len(s.split())
            estimated_dur = max(MIN_SEGMENT_DURATION, round(w_count / 3.4 + 0.3, 3))
            cues.append({
                "start": 0.0,
                "dur": estimated_dur,
                "end": estimated_dur,
                "text": s
            })

        return build_edl_from_cues(cues, all_words, "vo", max_duration, lufs_target)

    # Trường hợp 3: Fallback mẫu tối thiểu
    cues = [{
        "start": 0.0,
        "dur": 3.0,
        "end": 3.0,
        "text": "Video Kit VN v2 Studio"
    }]
    return build_edl_from_cues(cues, all_words, "vo", max_duration, lufs_target)


def main() -> int:
    parser = argparse.ArgumentParser(
        description="edl.py — Công cụ sinh và tối ưu EDL (Edit Decision List) cho Video Kit VN v2"
    )
    parser.add_argument("--srt", type=Path, help="Đường dẫn file SRT đầu vào")
    parser.add_argument("--words", type=Path, help="Đường dẫn file words.json từ TTS")
    parser.add_argument("--script", type=Path, help="Đường dẫn file kịch bản text")
    parser.add_argument("--src", type=Path, help="Đường dẫn video footage hoặc audio")
    parser.add_argument("--audio", type=Path, help="Đường dẫn audio VO")
    parser.add_argument("--out", type=Path, default=Path("edl.json"), help="Đường dẫn file edl.json xuất ra")
    parser.add_argument("--offline", action="store_true", help="Chế độ offline không gọi mạng (heuristic)")
    parser.add_argument("--ai", action="store_true", help="Chế độ AI lọc câu qua model command-code")
    parser.add_argument("--max-dur", type=float, default=MAX_DURATION_DEFAULT, help="Thời lượng tối đa (mặc định 58s)")
    parser.add_argument("--lufs", type=float, default=LUFS_TARGET_DEFAULT, help="Mục tiêu âm lượng LUFS (mặc định -14)")

    args = parser.parse_args()

    edl_data = generate_edl(
        srt_path=args.srt,
        words_path=args.words,
        script_path=args.script,
        src_video=args.src,
        audio_path=args.audio,
        offline=args.offline,
        ai=args.ai,
        max_duration=args.max_dur,
        lufs_target=args.lufs
    )

    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(edl_data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Đã tạo EDL thành công: {args.out} (Thời lượng: {edl_data['duration']}s, {len(edl_data['segments'])} segments)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
