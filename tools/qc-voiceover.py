#!/usr/bin/env python3
"""qc-voiceover.py — QC độc lập cho output của voice-gen.py (không tin lời model).

Tự đọc template trong meta.json để lấy số đoạn và khoảng câu/đoạn (v1 và v2 khác nhau).
Kiểm tra: số đoạn, số câu/đoạn, câu <= 25 từ, không tiêu đề, không gạch dài,
không cụm sáo rỗng, mật độ số liệu, độ dài từ, không bịa kết quả kiểm nghiệm
("lô này/vụ này ... đo được"), cụm cấm riêng của run (forbid), và luật thích nghi ngành:
chủ đề phi công nghệ thì cấm từ vựng máy tính.

exit 0 = PASS hết; exit 2 = có FAIL.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

BANNED = ["hãy cùng khám phá", "trong thế giới hiện đại", "không chỉ", "mà còn",
          "hãy cùng tìm hiểu", "đi sâu tìm hiểu", "tóm lại", "như chúng ta đã biết"]
HEADING = re.compile(r"^(#{1,6}\s|đoạn\s*\d|phần\s*\d|mở bài|thân bài|kết bài|hook|dàn ý|tiêu đề)", re.I)
FAKE_LAB = re.compile(r"(lô (hàng )?này|vụ này|mẫu này)[^.]{0,60}(đo được|cho kết quả|đạt|chỉ số)", re.I)
TECH_WORDS = ["kiến trúc", "tác vụ", "dữ liệu", "nghẽn cổ chai", "quạt tản nhiệt",
              "mô tơ", "dba", "watt điện", "hóa đơn tiền điện", "băng thông", "vi xử lý"]
DEFAULT_COUNTS = [(2, 2), (6, 8), (6, 8), (4, 6), (3, 4)]
TECH_DOMAINS = {"tech", "hardware", "technology", "công nghệ", "điện tử"}


def load_tpl(tpl_path: Path):
    if not tpl_path.exists():
        return {}
    try:
        return json.loads(tpl_path.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, OSError):
        return {}


def block_ranges(tpl: dict) -> list:
    out = []
    for step in tpl.get("generation_steps", []):
        req = list(step.values())[0].get("requirement", "")
        m = re.search(r"(\d+)\s*(?:đến\s*(\d+))?\s*câu", req)
        if m:
            lo = int(m.group(1))
            out.append((lo, int(m.group(2) or lo)))
    return out or DEFAULT_COUNTS


def sentences(text: str):
    return [p.strip() for p in re.split(r"(?<=[.!?])\s+", text.strip()) if p.strip()]


def repeated_across_blocks(blocks, inp, k=8):
    """Tìm cụm >= k từ bị lặp giữa 2 đoạn liền kề (luật CẤM LẶP DỮ KIỆN của v2)."""
    out = []
    for a, b in zip(blocks, blocks[1:]):
        wa = re.findall(r"\w+", a.lower())
        wb = re.findall(r"\w+", b.lower())
        sa = {tuple(wa[i:i + k]) for i in range(len(wa) - k + 1)}
        sb = {tuple(wb[i:i + k]) for i in range(len(wb) - k + 1)}
        skip = set()
        for key in ("topic", "subject_a", "subject_b"):
            skip |= set(re.findall(r"\w+", (inp.get(key) or "").lower()))
        kept = [g for g in sorted(sa & sb) if any(w not in skip for w in g)]
        out.append(" ".join(kept[0]) if kept else "")
    return out


def main() -> int:
    outdir = Path(sys.argv[1]).resolve()
    text = (outdir / "output.txt").read_text(encoding="utf-8").strip()
    inp = json.loads((outdir / "input.json").read_text(encoding="utf-8")) if (outdir / "input.json").exists() else {}
    meta = json.loads((outdir / "meta.json").read_text(encoding="utf-8")) if (outdir / "meta.json").exists() else {}
    tpl_path = (ROOT / meta["template"]) if meta.get("template") else ROOT / "x"
    tpl = load_tpl(tpl_path)
    ranges = block_ranges(tpl)
    need_no_repeat = any("CẤM LẶP" in r.upper() for r in tpl.get("strict_rules", []))
    extra_forbid = [w.lower() for w in inp.get("forbid", [])]

    blocks = [b.strip() for b in re.split(r"\n\s*\n", text) if b.strip()]
    rows, fails = [], 0

    def check(name, ok, detail=""):
        nonlocal fails
        rows.append(("PASS" if ok else "FAIL", name, detail))
        if not ok:
            fails += 1

    want = len(ranges)
    check(f"{want} đoạn", len(blocks) == want, f"{len(blocks)} đoạn")
    for i, (lo, hi) in enumerate(ranges):
        if i < len(blocks):
            n = len(sentences(blocks[i]))
            check(f"đoạn {i+1} số câu {lo}-{hi}", lo <= n <= hi, f"{n} câu")

    sents = sentences(text)
    longest = max((len(s.split()) for s in sents), default=0)
    over = [s for s in sents if len(s.split()) > 25]
    check("câu <= 25 từ", not over, f"max {longest} từ, {len(over)} câu vượt")

    check("không tiêu đề", not any(HEADING.match(l.strip()) for l in text.splitlines()),
          "có dòng dạng tiêu đề")
    check("không gạch dài —/–", not re.search(r"[—–]", text), "có em/en dash")

    low = text.lower()
    hit = [b for b in BANNED if b in low]
    check("không cụm sáo rỗng", not hit, ", ".join(hit))
    hit2 = [w for w in extra_forbid if w in low]
    check("không cụm bị cấm riêng", not hit2, ", ".join(hit2))

    domain = (inp.get("domain") or "").strip().lower()
    if domain and domain not in TECH_DOMAINS:
        tech_hit = [w for w in TECH_WORDS if w in low]
        check(f"đúng từ vựng ngành ({domain}), không dùng từ máy tính",
              not tech_hit, ", ".join(tech_hit))

    nums = re.findall(r"\d+(?:[.,]\d+)?", text)
    per_block = [len(re.findall(r"\d+(?:[.,]\d+)?", b)) for b in blocks]
    check("số liệu toàn bài >= 22 (2 số/luận điểm)", len(nums) >= 22, f"{len(nums)} số")
    check("mỗi đoạn >= 2 số", all(n >= 2 for n in per_block), f"theo đoạn {per_block}")

    words = len(text.split())
    check("độ dài 580-880 từ", 580 <= words <= 880, f"{words} từ")

    if need_no_repeat:
        dup = repeated_across_blocks(blocks, inp)
        hit_dup = [f"đoạn {i+1}-{i+2}: \"{d[:70]}\"" for i, d in enumerate(dup) if d]
        check("không lặp dữ kiện/cơ chế giữa 2 đoạn liền kề (luật v2)", not hit_dup, " | ".join(hit_dup))

    check("không bịa kết quả kiểm nghiệm hộp/lô", not FAKE_LAB.search(text),
          (FAKE_LAB.search(text).group(0)[:60] if FAKE_LAB.search(text) else ""))

    print(f"QC {outdir.name} ({meta.get('template_version', '?')}): {'PASS' if not fails else f'{fails} FAIL'}")
    for status, name, detail in rows:
        print(f"  [{status}] {name}" + (f" — {detail}" if detail else ""))
    return 0 if not fails else 2


if __name__ == "__main__":
    raise SystemExit(main())
