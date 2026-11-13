#!/usr/bin/env python3
"""voice-gen.py — runner cho template voiceover chuyên sâu.

Template chuẩn: `.agents/prompts/universal-deep-mechanism-voiceover.v2.json` (universal, few-shot theo domain).
(v1 tech cũ đã archive ở `.agents/backup/prompts-v1-2026-10-29/`, không dùng nữa.)

Điền {{TOPIC}}/{{SUBJECT_A}}/{{SUBJECT_B}}/{{CONSTRAINT}} từ input JSON, ghép prompt
(rules + N block parse từ generation_steps + few-shot chọn theo domain + facts),
gọi **command-code headless** với model duy nhất `deepseek/deepseek-v4.1-flash` (luật anh Long
13/11/2026; model free cũ đã bị khoá 403, thay Ollama/Gemma4 đã gỡ ngày 2026-10-31),
bỏ câu model chép lại, lưu raw/output/prompt, rồi QC độc lập.

Ví dụ:
  bash tools/voice-gen.sh --input writings/x/input.json --out writings/x --per-block
  bash tools/voice-gen.sh --template .agents/prompts/universal-deep-mechanism-voiceover.v2.json \
      --input writings/x/input-v2.json --out writings/x/v2 --per-block --examples auto
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CC_BIN = shutil.which("command-code") or "/opt/homebrew/bin/command-code"
CC_MODEL_DEFAULT = "deepseek/deepseek-v4.1-flash"


def load_template(path_arg: str) -> dict:
    p = Path(path_arg)
    if not p.is_absolute():
        p = ROOT / p
    if not p.exists():
        raise SystemExit(f"Không thấy template: {p}")
    return json.loads(p.read_text(encoding="utf-8"))


def steps_of(tpl: dict) -> list:
    return [list(s.values())[0] for s in tpl["generation_steps"]]


def step_range(req: str) -> tuple:
    m = re.search(r"(\d+)\s*(?:đến\s*(\d+))?\s*câu", req)
    if not m:
        return (3, 5)
    lo = int(m.group(1))
    return (lo, int(m.group(2) or lo))


def strip_count(req: str) -> str:
    return re.sub(r"^\d+\s*(đến\s*\d+\s*)?câu\.\s*", "", req).strip()


def examples_of(tpl: dict) -> list:
    if "few_shot_examples" in tpl:
        return tpl["few_shot_examples"]
    ex = tpl.get("few_shot_example")
    return [ex] if ex else []


def pick_examples(tpl: dict, data: dict, mode: str) -> list:
    exs = examples_of(tpl)
    if mode == "none" or not exs:
        return []
    if mode == "all" or len(exs) == 1:
        return exs
    dom = (data.get("domain") or "").lower()
    if dom:
        same = [e for e in exs if dom in (e.get("domain") or "").lower()]
        if same:
            return same
    return exs[:1]


def block_label(i: int, n: int) -> str:
    if i == 1:
        return "Đoạn 1 (mở)"
    if i == n:
        return f"Đoạn {i} (chốt)"
    return f"Đoạn {i}"


def build_prompt(tpl: dict, data: dict, only_block: int = 0, prev_tail: str = "", ex_mode: str = "auto") -> str:
    steps = steps_of(tpl)
    ranges = [step_range(s["requirement"]) for s in steps]
    exs = pick_examples(tpl, data, ex_mode)
    facts = data.get("facts", [])
    wt = data.get("word_targets") or []
    n = len(steps)
    counts = [f"đúng {lo} câu" if lo == hi else f"{lo} đến {hi} câu" for lo, hi in ranges]

    out = ["BẠN LÀ BIÊN KỊCH LỜI THOẠI TIKTOK TIẾNG VIỆT.",
           tpl["system_instruction"], "", "LUẬT BẮT BUỘC (vi phạm 1 luật là sai bài):"]
    for i, r in enumerate(tpl["strict_rules"], 1):
        out.append(f"{i}. {r}")
    out.append("")
    out.append(f"CẤU TRÚC BẮT BUỘC: đúng {n} đoạn, đúng thứ tự, mỗi đoạn cách nhau 1 dòng trống,")
    out.append("TUYỆT ĐỐI không ghi tiêu đề đoạn, không đánh số đoạn, không ghi chú:")
    for i in range(1, n + 1):
        budget = ""
        if wt:
            a, b = wt[i - 1]
            budget = f" Dài {a} đến {b} từ."
        out.append(f"- {block_label(i, n)}: {counts[i-1]}.{budget} {strip_count(steps[i-1]['requirement'])}")
    out.append("Mỗi đoạn bắt buộc có ít nhất 2 con số cụ thể. Đoạn 1 bắt buộc nêu mức giá trong ràng buộc.")
    out.append("Không được viết đoạn nào ngắn hơn số câu đã quy định ở trên.")
    out.append("")
    if data.get("adapter"):
        out.append("ÁNH XẠ SANG CHỦ ĐỀ NÀY (bắt buộc, không được bỏ):")
        for k, v in data["adapter"].items():
            out.append(f"- {k}: {v}")
        out.append("")
    if facts:
        out.append("DỮ KIỆN THẬT ĐƯỢC DÙNG (chỉ dùng đúng những số này, không tự chế số mới):")
        for f in facts:
            out.append(f"- {f}")
        out.append("")
    for e in exs:
        dom = f" ({e['domain']})" if e.get("domain") else ""
        out.append(f"VÍ DỤ MẪU VỀ ĐỘ SÂU VÀ NHỊP CÂU{dom} — chỉ học văn phong, KHÔNG chép nội dung, KHÔNG dùng lại số của ví dụ:")
        out.append(e["ideal_output"])
        out.append("")
    out.append("INPUT CẦN VIẾT:")
    out.append(f"- topic: {data['topic']}")
    out.append(f"- subject_a: {data['subject_a']}")
    out.append(f"- subject_b: {data['subject_b']}")
    out.append(f"- price_or_constraint: {data['price_or_constraint']}")
    out.append("")
    if only_block:
        a, b = wt[only_block - 1] if wt else (ranges[only_block - 1][0] * 18, ranges[only_block - 1][1] * 24)
        out.append(f"NHIỆM VỤ DUY NHẤT: viết {block_label(only_block, n)}, {counts[only_block-1]}, dài {a} đến {b} từ.")
        out.append(f"Nội dung đoạn này: {strip_count(steps[only_block-1]['requirement'])}")
        out.append("Bắt buộc có ít nhất 2 con số cụ thể trong đoạn này.")
        out.append("Mỗi câu dài 20 đến 24 từ, tuyệt đối không câu nào quá 24 từ. Dùng ít nhất 5 con số lấy từ danh sách dữ kiện.")
        out.append(f"Viết đúng {ranges[only_block-1][1]} câu, không thiếu câu, không thêm câu.")
        if prev_tail:
            out.append(f"ĐOẠN TRƯỚC (chỉ để nối ý, tuyệt đối không lặp lại): {prev_tail}")
        out.append(f"CHỈ xuất nội dung đoạn {only_block}, không ghi chữ 'đoạn', không viết đoạn khác.")
    else:
        out.append("ĐỘ DÀI: 650 đến 800 từ, không được ngắn hơn 650 từ. Giọng nói tự nhiên, xưng 'bạn', câu ngắn dưới 25 từ.")
        out.append(f"XUẤT RA DUY NHẤT phần lời thoại {n} đoạn, không thêm bất kỳ chữ nào khác.")
    return "\n".join(out)


def call_llm(model: str, prompt: str, num_ctx: int = 0, temperature: float = 0.7, host: str = "") -> str:
    """Gọi command-code headless với `deepseek/deepseek-v4.1-flash` (model duy nhất được dùng).

    Prompt đi qua stdin để không vướng giới hạn độ dài argv; chạy --safe-mode,
    --no-session, không tool — chỉ lấy text trả về.
    """
    cmd = [CC_BIN, "-p", "-m", model, "--no-session", "--safe-mode"]
    env = dict(os.environ, CMD_NO_TELEMETRY="1")
    p = subprocess.run(cmd, input=prompt, capture_output=True, text=True, timeout=1800, env=env)
    if p.returncode != 0:
        raise RuntimeError((p.stderr or p.stdout or "command-code lỗi").strip()[-500:])
    return p.stdout


def strip_noise(text: str) -> str:
    """Bỏ khối thinking, escape code TUI, tiêu đề markdown, nhãn đoạn, lời rào trước."""
    text = re.sub(r"\x1b\[[0-9;?]*[A-Za-z]", "", text)
    text = text.replace("\x08", "").replace("\r", "")
    m = re.search(r"^\.{2,}\s*done thinking.*$", text, re.M | re.I)
    if m:
        text = text[m.end():]
    lines = []
    for ln in text.splitlines():
        s = ln.strip()
        if not s:
            lines.append("")
            continue
        low = s.lower()
        if re.match(r"^(#{1,6}\s|đoạn\s*\d|phần\s*\d|mở bài|thân bài|kết bài|hook|dàn ý|tiêu đề)\b", low):
            continue
        if s.startswith("**") and s.endswith("**") and len(s) < 80:
            continue
        if re.match(r"^(dưới đây|sau đây|chắc chắn rồi|đây là)", low):
            continue
        lines.append(s)
    text = "\n".join(lines)
    return re.sub(r"\n{3,}", "\n\n", text).strip()


def drop_echo(clean: str, prev_text: str) -> str:
    """Bỏ các câu đầu bị model chép lại từ 'đoạn trước' đưa vào prompt nối ý."""
    if not prev_text:
        return clean
    sents = re.split(r"(?<=[.!?])\s+", clean.strip())
    prev_low = prev_text.lower()
    while sents and sents[0].strip().rstrip(".!?").lower() in prev_low:
        sents.pop(0)
    return " ".join(s.strip() for s in sents if s.strip()).strip()


def join_blocks(outdir: Path, total: int = 5) -> str:
    bdir = outdir / "blocks"
    parts, joined = [], ""
    for i in range(1, total + 1):
        raw = (bdir / f"doan-{i}.txt").read_text(encoding="utf-8").strip()
        clean = drop_echo(" ".join(l.strip() for l in raw.splitlines() if l.strip()), joined)
        parts.append(clean)
        joined += " " + clean
    return "\n\n".join(parts)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--input", required=True, help="JSON input (topic/subject_a/subject_b/price_or_constraint + facts/domain/word_targets)")
    ap.add_argument("--template", default=".agents/prompts/universal-deep-mechanism-voiceover.v2.json")
    ap.add_argument("--out", required=True, help="thư mục lưu kết quả")
    ap.add_argument("--model", default=CC_MODEL_DEFAULT, help="model command-code; mặc định và khuyến nghị deepseek/deepseek-v4.1-flash")
    ap.add_argument("--num-ctx", type=int, default=16384)
    ap.add_argument("--temperature", type=float, default=0.7)
    ap.add_argument("--host", default="", help="(bỏ — ollama đã gỡ, giữ để tương thích lệnh cũ)")
    ap.add_argument("--examples", default="auto", choices=["auto", "all", "none"], help="chọn few-shot theo domain / lấy hết / bỏ")
    ap.add_argument("--prompt-only", action="store_true")
    ap.add_argument("--qc-only", action="store_true")
    ap.add_argument("--per-block", action="store_true", help="sinh từng đoạn riêng (model yếu bám số câu/từ tốt hơn)")
    ap.add_argument("--blocks", default="", help="sinh lại các đoạn này rồi ghép, vd 1,3,5")
    ap.add_argument("--rejoin", action="store_true", help="ghép lại blocks/doan-*.txt có sẵn")
    args = ap.parse_args()

    data = json.loads(Path(args.input).read_text(encoding="utf-8"))
    tpl = load_template(args.template)
    n_block = len(tpl["generation_steps"])
    prompt = build_prompt(tpl, data, ex_mode=args.examples)

    outdir = Path(args.out)
    if not outdir.is_absolute():
        outdir = ROOT / outdir
    outdir.mkdir(parents=True, exist_ok=True)
    (outdir / "prompt.txt").write_text(prompt, encoding="utf-8")
    (outdir / "input.json").write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    (outdir / "meta.json").write_text(json.dumps({
        "model": args.model, "template": args.template, "template_name": tpl.get("template_name"),
        "template_version": tpl.get("version"), "examples": args.examples,
        "created_at": datetime.now().astimezone().isoformat(timespec="seconds"),
        "prompt_words": len(prompt.split()),
    }, ensure_ascii=False, indent=2), encoding="utf-8")

    if args.prompt_only:
        print(f"prompt: {outdir/'prompt.txt'} ({len(prompt.split())} từ, {n_block} đoạn)")
        return 0

    if args.rejoin:
        text = join_blocks(outdir, n_block)
        (outdir / "output.txt").write_text(text, encoding="utf-8")
        print(f"rejoin: {len(text.split())} từ")

    if args.blocks and not args.qc_only:
        want = [int(x) for x in args.blocks.split(",") if x.strip()]
        bdir = outdir / "blocks"
        bdir.mkdir(exist_ok=True)
        for i in want:
            bp = build_prompt(tpl, data, only_block=i, prev_tail="", ex_mode=args.examples)
            (bdir / f"prompt-{i}.txt").write_text(bp, encoding="utf-8")
            raw = strip_noise(call_llm(args.model, bp, args.num_ctx, args.temperature, args.host))
            clean = " ".join(l.strip() for l in raw.splitlines() if l.strip())
            (bdir / f"doan-{i}.txt").write_text(clean, encoding="utf-8")
            print(f"sinh lại đoạn {i}: {len(clean.split())} từ")
        text = join_blocks(outdir, n_block)
        (outdir / "output.txt").write_text(text, encoding="utf-8")
        print(f"rejoin sau khi sinh lại {want}: {len(text.split())} từ")

    if not args.qc_only and not args.rejoin and not args.blocks and args.per_block:
        t0 = datetime.now()
        parts, tails = [], ""
        bdir = outdir / "blocks"
        bdir.mkdir(exist_ok=True)
        for i in range(1, n_block + 1):
            bp = build_prompt(tpl, data, only_block=i, prev_tail=tails, ex_mode=args.examples)
            (bdir / f"prompt-{i}.txt").write_text(bp, encoding="utf-8")
            raw = strip_noise(call_llm(args.model, bp, args.num_ctx, args.temperature, args.host))
            clean = " ".join(l.strip() for l in raw.splitlines() if l.strip())
            clean = drop_echo(clean, " ".join(parts))
            (bdir / f"doan-{i}.txt").write_text(clean, encoding="utf-8")
            parts.append(clean)
            tails = " ".join(re.split(r"(?<=[.!?])\s+", clean)[-2:])
            print(f"đoạn {i}: {len(clean.split())} từ")
        secs = (datetime.now() - t0).total_seconds()
        clean = "\n\n".join(parts)
        (outdir / "output.txt").write_text(clean, encoding="utf-8")
        (outdir / "run.log").write_text(
            f"model={args.model} mode=per-block seconds={secs:.1f} words={len(clean.split())}\n", encoding="utf-8")
        print(f"{args.model} xong (per-block): {len(clean.split())} từ, {secs:.1f}s -> {outdir/'output.txt'}")
    elif not args.qc_only and not args.rejoin and not args.blocks:
        t0 = datetime.now()
        try:
            raw = call_llm(args.model, prompt, args.num_ctx, args.temperature, args.host)
        except Exception as e:  # noqa: BLE001
            print(f"LỖI gọi command-code: {e}", file=sys.stderr)
            return 3
        secs = (datetime.now() - t0).total_seconds()
        (outdir / "raw.txt").write_text(raw, encoding="utf-8")
        clean = strip_noise(raw)
        (outdir / "output.txt").write_text(clean, encoding="utf-8")
        (outdir / "run.log").write_text(
            f"model={args.model} seconds={secs:.1f} words={len(clean.split())}\n", encoding="utf-8")
        print(f"{args.model} xong: {len(clean.split())} từ, {secs:.1f}s -> {outdir/'output.txt'}")

    qc = subprocess.run([sys.executable, str(ROOT / "tools" / "qc-voiceover.py"), str(outdir)],
                        capture_output=True, text=True)
    print(qc.stdout)
    if qc.stderr.strip():
        print(qc.stderr[-500:], file=sys.stderr)
    return qc.returncode


if __name__ == "__main__":
    raise SystemExit(main())
