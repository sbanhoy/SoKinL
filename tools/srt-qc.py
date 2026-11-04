#!/usr/bin/env python3
"""srt-qc.py — QC phụ đề cho video dọc 9:16 (SoKinL AI / AgentVid).

Kiểm tra file SRT trước khi giao: dòng quá dài (học viên xem trên điện thoại sẽ không đọc kịp),
cue quá ngắn/quá dài, cue chồng nhau, thiếu dấu tiếng Việt, và độ phủ so với thời lượng video.

    python3 tools/srt-qc.py <captions.srt> [--video out/master-9x16.mp4] [--max-chars 42]
                            [--max-line 20] [--max-lines 2] [--json]

Mã thoát: 0 = PASS, 1 = có lỗi (FAIL), 0 kèm cảnh báo = PASS có WARN.
"""
import argparse
import json
import re
import subprocess
import sys
import unicodedata

TS = re.compile(r"(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})[,.](\d{3})")
VI = re.compile(r"[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]", re.I)


def parse_ts(groups):
    h, m, s, ms = (int(x) for x in groups)
    return h * 3600 + m * 60 + s + ms / 1000.0


def parse_srt(path):
    with open(path, encoding="utf-8-sig") as f:
        raw = f.read().replace("\r\n", "\n").replace("\r", "\n")
    cues, blocks = [], [b for b in re.split(r"\n\s*\n", raw) if b.strip()]
    for block in blocks:
        lines = [ln.strip() for ln in block.split("\n") if ln.strip()]
        idx = None
        for i, ln in enumerate(lines):
            hit = TS.search(ln)
            if hit:
                idx = i
                start = parse_ts(hit.groups()[:4])
                end = parse_ts(hit.groups()[4:])
                text_lines = lines[i + 1:]
                cues.append({"start": start, "end": end, "lines": text_lines})
                break
        if idx is None:
            cues.append({"start": None, "end": None, "lines": lines[1:] if len(lines) > 1 else lines})
    return cues


def video_duration(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=nw=1:nk=1", path],
        capture_output=True, text=True,
    )
    try:
        return float(out.stdout.strip())
    except ValueError:
        return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("srt")
    ap.add_argument("--video", help="file mp4 để so độ phủ phụ đề")
    ap.add_argument("--max-chars", type=int, default=42, help="ký tự tối đa mỗi cue (mặc định 42)")
    ap.add_argument("--max-line", type=int, default=26, help="ký tự/dòng khuyến nghị, vượt = WARN (mặc định 26)")
    ap.add_argument("--max-lines", type=int, default=2, help="số dòng tối đa mỗi cue (mặc định 2)")
    ap.add_argument("--min-dur", type=float, default=0.8, help="thời lượng tối thiểu mỗi cue (giây)")
    ap.add_argument("--max-dur", type=float, default=6.0, help="thời lượng tối đa mỗi cue (giây)")
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()

    try:
        cues = parse_srt(args.srt)
    except OSError as exc:
        print(f"KHÔNG ĐỌC ĐƯỢC: {exc}", file=sys.stderr)
        return 1

    errors, warns, stats = [], [], {}
    if not cues:
        errors.append("file rỗng hoặc không có cue nào")
    timed = [c for c in cues if c["start"] is not None]
    if len(timed) != len(cues):
        warns.append(f"{len(cues) - len(timed)} block không đọc được timestamp")

    prev_end = None
    overlapped = 0
    for n, cue in enumerate(timed, 1):
        text = " ".join(cue["lines"])
        if cue["end"] is None or cue["start"] is None:
            errors.append(f"cue #{n}: timestamp hỏng")
            continue
        dur = cue["end"] - cue["start"]
        if dur <= 0:
            errors.append(f"cue #{n}: thời lượng <= 0 ({dur:.2f}s)")
        elif dur < args.min_dur:
            warns.append(f"cue #{n}: quá ngắn {dur:.2f}s (< {args.min_dur}s)")
        elif dur > args.max_dur:
            warns.append(f"cue #{n}: quá dài {dur:.2f}s (> {args.max_dur}s)")
        if len(cue["lines"]) > args.max_lines:
            errors.append(f"cue #{n}: {len(cue['lines'])} dòng (> {args.max_lines})")
        for ln in cue["lines"]:
            if len(ln) > args.max_line:
                warns.append(f"cue #{n}: dòng {len(ln)} ký tự (khuyến nghị <= {args.max_line}): \"{ln[:48]}…\"")
        if len(text) > args.max_chars:
            errors.append(f"cue #{n}: cue {len(text)} ký tự (> {args.max_chars})")
        if not text.strip():
            errors.append(f"cue #{n}: chữ trống")
        if text and not VI.search(text) and re.search(r"[A-Za-z]", text):
            warns.append(f"cue #{n}: có thể thiếu dấu tiếng Việt: \"{text[:40]}\"")
        if text and text != unicodedata.normalize("NFC", text):
            warns.append(f"cue #{n}: Unicode chưa chuẩn hoá NFC")
        if prev_end is not None and cue["start"] < prev_end - 1e-6:
            overlapped += 1
        prev_end = cue["end"]

    if overlapped:
        errors.append(f"{overlapped} cue chồng thời gian lên cue trước")

    if timed:
        span = timed[-1]["end"] - timed[0]["start"]
        speaking = sum(c["end"] - c["start"] for c in timed)
        stats = {
            "cues": len(timed),
            "start": round(timed[0]["start"], 2),
            "end": round(timed[-1]["end"], 2),
            "coverage": round(100 * speaking / span, 1) if span > 0 else 0.0,
        }
        if timed[0]["start"] > 3:
            warns.append(f"cue đầu bắt đầu ở {timed[0]['start']:.1f}s (mở video không có phụ đề)")
        if stats["coverage"] < 55:
            warns.append(f"độ phủ chữ chỉ {stats['coverage']}% thời lượng có phụ đề")

    if args.video:
        vdur = video_duration(args.video)
        if vdur is None:
            warns.append(f"không đọc được thời lượng video: {args.video}")
        else:
            stats["video_duration"] = round(vdur, 2)
            if timed and timed[-1]["end"] > vdur + 0.5:
                errors.append(f"cue cuối ({timed[-1]['end']:.1f}s) vượt thời lượng video ({vdur:.1f}s)")
            elif timed and vdur - timed[-1]["end"] > 5:
                warns.append(f"phụ đề dừng sớm {vdur - timed[-1]['end']:.1f}s trước khi hết video")

    verdict = "FAIL" if errors else ("PASS (có WARN)" if warns else "PASS")
    if args.json:
        print(json.dumps({"srt": args.srt, "verdict": verdict, "stats": stats,
                          "errors": errors, "warnings": warns}, ensure_ascii=False, indent=2))
    else:
        print(f"SRT: {args.srt}")
        if stats:
            print("  " + " · ".join(f"{k}={v}" for k, v in stats.items()))
        for e in errors:
            print(f"  [LỖI] {e}")
        for w in warns:
            print(f"  [WARN] {w}")
        print(f"KẾT LUẬN: {verdict}  ({len(errors)} lỗi, {len(warns)} cảnh báo)")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
