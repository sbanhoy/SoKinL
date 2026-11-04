#!/usr/bin/env bash
# tools/giong-check.sh — soi câu trả lời theo luật giọng ở ~/.dsh/AGENTS.md
#
# Dùng:
#   bash tools/giong-check.sh cau-tra-loi.md     # soi file
#   cat x.md | bash tools/giong-check.sh -        # soi stdin
#   bash tools/giong-check.sh --rules             # in danh sách cấm
#   bash tools/giong-check.sh --soft file.md      # luôn exit 0 (chỉ báo cáo)
#
# Exit: 0 = không có lỗi (có thể còn cảnh báo) · 1 = có lỗi · 2 = sai cách dùng
set -euo pipefail

PYTHON="${PYTHON:-$(command -v python3 || command -v /opt/homebrew/bin/python3 || command -v /usr/bin/python3 || true)}"
if [ -z "$PYTHON" ]; then
    echo "giong-check: không tìm thấy python3" >&2
    exit 2
fi

# "-" nghĩa là stdin; phải hứng ra file tạm vì stdin đã dùng để nạp chương trình python.
tmp=""
GIONG_STDIN_PATH=""
args=()
for a in "$@"; do
    if [ "$a" = "-" ]; then
        if [ -z "$tmp" ]; then
            tmp="$(mktemp -t giong-check)"
            cat >"$tmp"
            GIONG_STDIN_PATH="$tmp"
        fi
        args+=("$tmp")
    else
        args+=("$a")
    fi
done

export GIONG_STDIN_PATH
set +e
"$PYTHON" - ${args[@]+"${args[@]}"} <<'PY'
import os
import re
import sys
from pathlib import Path

OPENERS = [
    "tuyệt vời", "chắc chắn rồi", "chắc chắn là", "câu hỏi hay", "dưới đây là",
    "để em giúp", "để mình giúp", "hay quá", "rất tốt", "được thôi",
]
CLOSERS = [
    "hy vọng", "hi vọng", "nếu cần thêm", "cứ nói nhé", "chúc anh", "chúc bạn",
    "mong là", "chúc thành công",
]
PATTERNS = [
    "không chỉ", "mà còn", "hãy cùng", "cùng khám phá", "rất vui được",
    "mình cùng", "chúng ta cùng",
]
FILLER = [
    "một cách toàn diện", "toàn diện", "mạnh mẽ", "liền mạch", "đáng chú ý là",
    "về cơ bản thì", "đáng nói là", "đáng mừng là", "một cách hiệu quả",
]
EMOJI = re.compile(
    "[\U0001F000-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u2764]"
)
BULLET = re.compile(r"^\s{0,3}(?:[-*+•]|\d+[.)])\s+\S")
HEADING = re.compile(r"^\s{0,3}#{1,6}\s+\S")
TABLE_ROW = re.compile(r"^\s*\|.*\|\s*$")
TABLE_SEP = re.compile(r"^\s*\|[\s:|-]+\|\s*$")
FENCE = re.compile(r"^\s*(```|~~~)")
SENT_END = re.compile(r"[.!?…]+(?=\s|$)")


def mask_code(text):
    """Thay nội dung trong code fence bằng dòng trống, giữ nguyên số dòng."""
    out, inside = [], False
    for line in text.splitlines():
        if FENCE.match(line):
            inside = not inside
            out.append("")
        else:
            out.append("" if inside else line)
    return out


def check(path_label, text):
    lines = mask_code(text)
    errors, warns = [], []
    low = [l.lower() for l in lines]

    # câu mở: dòng nội dung đầu tiên, bỏ heading/bảng/bullet/footer
    first = None
    for i, l in enumerate(lines):
        s = l.strip()
        if not s or HEADING.match(l) or TABLE_ROW.match(l) or BULLET.match(l):
            continue
        if s == "---":
            continue
        first = (i + 1, s)
        break
    if first:
        n, s = first
        sl = s.lower()
        for p in OPENERS:
            if sl.startswith(p) or sl.startswith("- " + p):
                errors.append((n, "MỞ BÀI", f'khuôn AI "{p}"'))
                break

    # câu kết: 3 dòng nội dung cuối, bỏ footer context và dấu ---
    tail = []
    for i in range(len(lines) - 1, -1, -1):
        s = lines[i].strip()
        if not s or s == "---" or TABLE_ROW.match(lines[i]):
            continue
        if re.match(r"^đang\s+[\d.]+k\s*/", s, re.I):
            continue
        tail.append((i + 1, s))
        if len(tail) == 3:
            break
    for n, s in tail:
        sl = s.lower()
        for p in CLOSERS:
            if p in sl:
                errors.append((n, "KẾT BÀI", f'khuôn AI "{p}"'))
                break

    # cụm cấm + từ đệm + em-dash + emoji
    for i, l in enumerate(lines):
        sl = l.lower()
        for p in PATTERNS:
            if p in sl:
                errors.append((i + 1, "CẤU TRÚC", f'cụm cấm "{p}"'))
        hit = []
        for p in sorted(FILLER, key=len, reverse=True):
            if p in sl and not any(p in h for h in hit):
                hit.append(p)
                warns.append((i + 1, "TỪ ĐỆM", f'"{p}"'))
        if "—" in l or "–" in l:
            errors.append((i + 1, "DẤU CÂU", "em-dash, dùng dấu phẩy hoặc xuống dòng"))
        if EMOJI.search(l):
            errors.append((i + 1, "EMOJI", "chỉ dùng khi anh dùng trước"))

    # định dạng: bullet < 3 mục
    i = 0
    while i < len(lines):
        if BULLET.match(lines[i]):
            j, n_items = i, 0
            while j < len(lines) and (BULLET.match(lines[j]) or (lines[j].startswith("  ") and lines[j].strip())):
                if BULLET.match(lines[j]):
                    n_items += 1
                j += 1
            if 1 <= n_items < 3:
                warns.append((i + 1, "FORMAT", f"danh sách {n_items} mục, ngưỡng ≥3 (dùng câu văn)"))
            i = j
        else:
            i += 1

    # định dạng: bảng < 2 dòng dữ liệu
    i = 0
    while i < len(lines):
        if TABLE_ROW.match(lines[i]):
            j = i
            while j < len(lines) and TABLE_ROW.match(lines[j]):
                j += 1
            rows = j - i
            if rows < 4:  # header + sep + 2 dữ liệu
                warns.append((i + 1, "FORMAT", f"bảng {max(rows - 2, 0)} dòng dữ liệu, ngưỡng ≥2"))
            i = j
        else:
            i += 1

    # định dạng: heading khi < 3 phần
    headings = [i + 1 for i, l in enumerate(lines) if HEADING.match(l)]
    if headings and len(headings) < 3:
        warns.append((headings[0], "FORMAT", f"{len(headings)} heading, ngưỡng ≥3 phần cho câu trả lời ngắn"))

    # định dạng: đoạn văn > 5 câu
    para, start = [], 0
    def flush(para, start):
        if not para:
            return
        body = " ".join(para)
        n = len(SENT_END.findall(body)) + (0 if SENT_END.search(body) else 1)
        if n > 5:
            warns.append((start, "FORMAT", f"đoạn {n} câu, ngưỡng 3–5"))
    for i, l in enumerate(lines):
        s = l.strip()
        is_block = (not s) or HEADING.match(l) or BULLET.match(l) or TABLE_ROW.match(l) or s == "---"
        if is_block:
            flush(para, start)
            para = []
        else:
            if not para:
                start = i + 1
            para.append(s)
    flush(para, start)

    errors.sort(key=lambda x: x[0])
    warns.sort(key=lambda x: x[0])
    total = len(errors) + len(warns)
    head = f"giong-check · {path_label} · {len(errors)} lỗi, {len(warns)} cảnh báo"
    print(head)
    if total == 0:
        print("  sạch: không có khuôn AI, không lạm dụng format")
    for n, kind, msg in errors:
        print(f"  L{n:<4} [CẤM] {kind}: {msg}")
    for n, kind, msg in warns:
        print(f"  L{n:<4} [SOFT] {kind}: {msg}")
    if errors:
        print("  → sửa các dòng [CẤM] rồi gửi. [SOFT] là gợi ý, không bắt buộc.")
    return len(errors)


def main(argv):
    args = [a for a in argv if not a.startswith("--")]
    flags = {a for a in argv if a.startswith("--")}

    if "--rules" in flags:
        print("MỞ BÀI : " + ", ".join(OPENERS))
        print("KẾT BÀI: " + ", ".join(CLOSERS))
        print("CỤM CẤM: " + ", ".join(PATTERNS))
        print("TỪ ĐỆM : " + ", ".join(FILLER))
        print("FORMAT : bullet ≥3 mục · bảng ≥2 dòng dữ liệu · heading ≥3 phần · đoạn 3–5 câu")
        return 0

    if not args:
        print(__doc__ or "dùng: giong-check.sh <file> | - | --rules", file=sys.stderr)
        return 2

    if len(args) == 1 and args[0] == "-":
        errs = check("stdin", sys.stdin.read())
    else:
        errs = 0
        for a in args:
            p = Path(a)
            if not p.is_file():
                print(f"giong-check: không thấy file {a}", file=sys.stderr)
                return 2
            label = "stdin" if str(p) == os.environ.get("GIONG_STDIN_PATH") else str(p)
            errs += check(label, p.read_text(encoding="utf-8", errors="replace"))

    if "--soft" in flags:
        return 0
    return 1 if errs else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
PY
status=$?
set -e

if [ -n "$tmp" ]; then
    rm -f "$tmp"
fi
exit "$status"

