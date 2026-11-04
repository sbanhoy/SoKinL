#!/usr/bin/env python3
"""content_plan.py — Bước "đọc hiểu" trước khi dựng: lời nói -> ý -> nhịp -> bump.

Đây là mắt xích anh Long yêu cầu (2026-11-01):
    quay -> bóc băng -> ĐỌC HIỂU -> tách nội dung theo quy luật content Việt
    -> ghép footage + bum/animation

Đầu ra: plan.json gồm
  - hook: câu mở đầu (3 giây đầu phải bán được phần còn lại)
  - beats: các ý chính đã rút gọn, mỗi ý gắn mốc thời gian thật
  - bumps: danh sách bum thông tin nổi (đè lên footage) đúng nhịp ý
  - gaps: nội dung còn THIẾU -> đề xuất anh quay/gửi thêm (không tự bịa)
  - cta: câu chốt

Hai chế độ:
  - offline (mặc định): luật tiếng Việt + bảng từ khoá, không gọi mạng, không bịa số.
  - --ai: gọi command-code free để viết lại câu cho đắt; nếu lỗi thì tự lùi về offline.

Nguyên tắc bất di bất dịch: KHÔNG bịa số liệu, giải thưởng, cam kết. Chỉ dùng thứ có trong lời nói.
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path
from typing import Any

# ---------------------------------------------------------------- tách câu

SENT_SPLIT = re.compile(r"(?<=[.!?…])\s+|\n+")

# Từ khoá -> bump. Chỉ khớp trên nội dung ĐÃ CÓ trong lời nói.
BUMP_RULES: list[dict[str, Any]] = [
    {
        "match": r"\bmiễn phí\b|\b0đ\b|\bkhông mất tiền\b",
        "bump": {"type": "chip", "title": 'MIỄN PHÍ <span class="u">100%</span>', "anchor": "top", "dur": 2.4, "color": "#52D6A4"},
        "role": "value",
    },
    {
        "match": r"phi thương mại",
        "bump": {"type": "card", "icon": "✕", "title": "Không bán tool", "sub": "phi thương mại — miễn phí", "anchor": "mid", "dur": 2.8, "color": "#FFC21A"},
        "role": "value",
    },
    {
        "match": r"xác thực|chính thức|chứng nhận",
        "bump": {"type": "stamp", "title": "✓ ĐÃ XÁC THỰC", "sub": "CHỨNG NHẬN CHÍNH THỨC", "anchor": "mid", "dur": 1.8, "color": "#DC2626", "rotate": -5},
        "role": "proof",
    },
    {
        "match": r"studio\.kimminso\.com|editor\.kimminso\.com|\bkimminso\b",
        "bump": {"type": "card", "icon": "↗", "title": "studio.kimminso.com", "sub": "vào xài thoải mái", "anchor": "low", "dur": 3.0, "color": "#52D6A4"},
        "role": "cta",
    },
    {
        "match": r"gemini\s*3\.8|gemini flash",
        "bump": {"type": "card", "icon": "⚡", "title": "Gemini 3.8 Flash", "sub": "chạy free, có limit", "anchor": "mid", "dur": 2.6, "color": "#52D6A4"},
        "role": "proof",
    },
    {
        "match": r"mac\s*mini|vps|server",
        "bump": {"type": "card", "icon": "▣", "title": "Mac Mini làm server", "sub": "chạy 24/7 tại nhà", "anchor": "low", "dur": 2.6, "color": "#FFC21A"},
        "role": "proof",
    },
    {
        "match": r"1 câu|một câu",
        "bump": {"type": "kinetic", "title": "1 CÂU → 1 VIDEO", "anchor": "mid", "dur": 2.2, "color": "#FFE853"},
        "role": "hook",
    },
]

NUMBER_RE = re.compile(r"\b\d+([.,]\d+)?\s*(triệu|nghìn|k|đ|%|giây|phút)\b", re.IGNORECASE)
URL_RE = re.compile(r"\b([a-z0-9-]+\.)+[a-z]{2,}(/[\w\-./]*)?\b", re.IGNORECASE)

FILLER_PREFIX = re.compile(
    r"^(rồi|vâng|dạ|ừm|ờ|thì|vậy|nên|nhưng mà|mà|ok|oke|ừ)[,\s]+",
    re.IGNORECASE,
)

CTA_HINTS = re.compile(
    r"(comment|bình luận|link|vào|xài|dùng thử|theo dõi|đăng ký|sub|inbox|nhắn|"
    r"studio\.|\.com|\.vn|bio|cmt)",
    re.IGNORECASE,
)
PROOF_HINTS = re.compile(
    r"(\d+\s*(triệu|nghìn|k|%|video|người|giây|phút)|\bxác thực\b|chứng nhận|chính thức)",
    re.IGNORECASE,
)


def split_sentences(text: str) -> list[str]:
    return [s.strip() for s in SENT_SPLIT.split(text or "") if s and s.strip()]


def shorten(sentence: str, max_chars: int = 58) -> str:
    """Rút 1 câu nói dài thành dòng đọc nhanh, KHÔNG đổi nghĩa, không thêm dữ kiện."""
    s = FILLER_PREFIX.sub("", sentence.strip())
    s = re.sub(r"\s+", " ", s).rstrip(" .,")
    if len(s) <= max_chars:
        return s
    # Cắt ở dấu phẩy gần mốc max_chars nhất
    parts = re.split(r",\s*|\s+(?:nhưng|mà|và|thì)\s+", s)
    out = ""
    for p in parts:
        cand = (out + ", " + p).strip(", ") if out else p
        if len(cand) > max_chars and out:
            break
        out = cand
    return (out or s[:max_chars]).rstrip(" ,.")


def detect_bumps_for(text: str) -> list[dict[str, Any]]:
    found: list[dict[str, Any]] = []
    low = text.lower()
    for rule in BUMP_RULES:
        if re.search(rule["match"], low, re.IGNORECASE):
            found.append(dict(rule["bump"]))
    return found


def heuristic_plan(
    beats_raw: list[dict[str, Any]],
    duration: float,
    brand: dict[str, str] | None = None,
) -> dict[str, Any]:
    """Dựng plan bằng luật: hook = câu đầu, mỗi câu = 1 beat, bump theo từ khoá."""
    beats: list[dict[str, Any]] = []
    bumps: list[dict[str, Any]] = []
    used_anchors: dict[str, float] = {}

    for i, b in enumerate(beats_raw):
        text = str(b.get("text", "")).strip()
        if not text:
            continue
        if len(shorten(text)) < 4:
            continue  # câu cụt kiểu "cái", "đó" — không phải beat
        start = float(b.get("start", 0.0))
        end = float(b.get("end", start + 2.0))
        if i == 0:
            role = "hook"
        elif CTA_HINTS.search(text):
            role = "cta"
        elif PROOF_HINTS.search(text):
            role = "proof"
        else:
            role = "body"
        beats.append(
            {
                "i": i,
                "role": role,
                "start": round(start, 2),
                "end": round(end, 2),
                "line": shorten(text),
            }
        )
        for bump in detect_bumps_for(text):
            anchor = bump.get("anchor", "mid")
            last = used_anchors.get(anchor, -99.0)
            t = max(start, last + 0.6)
            if t - last < 1.2 and i > 0:
                continue  # tránh bắn bump liên tiếp cùng vùng
            bump = dict(bump)
            bump["start"] = round(t, 2)
            bump["id"] = f"b{len(bumps)}"
            bumps.append(bump)
            used_anchors[anchor] = t + float(bump.get("dur", 2.0))

    plan: dict[str, Any] = {
        "source": "offline",
        "beats": beats,
        "bumps": bumps,
        "gaps": [],
        "hook": {},
        "cta": "",
    }

    if beats:
        first = beats[0]
        plan["hook"] = {
            "badge": "GIỮ CHÂN 3 GIÂY",
            "line": first["line"],
            "highlight": "",
        }
        plan["hook_dur"] = round(min(2.4, max(1.6, first["end"] - first["start"])), 2)

    for b in reversed(beats):
        if URL_RE.search(b["line"]):
            plan["cta"] = b["line"]
            plan["cta_start"] = max(0.5, duration - 3.4)
            break

    plan["gaps"] = detect_gaps(plan, duration)
    return plan


def detect_gaps(plan: dict[str, Any], duration: float) -> list[str]:
    """Liệt kê nội dung còn thiếu — để ĐỀ XUẤT anh quay/gửi thêm, không tự bịa."""
    gaps: list[str] = []
    text_all = " ".join(b.get("line", "") for b in plan.get("beats", []))
    roles = {b.get("role") for b in plan.get("beats", [])}
    bump_types = {b.get("type") for b in plan.get("bumps", [])}

    if not roles & {"hook"}:
        gaps.append("Thiếu câu mở (3 giây đầu) đủ mạnh: chưa có câu nào tạo tò mò.")
    if not plan.get("cta"):
        gaps.append("Thiếu CTA rõ: chưa nói người xem bấm/làm gì tiếp theo.")
    if not bump_types & {"stat", "stamp"}:
        gaps.append("Thiếu bằng chứng: không có con số, chứng nhận hay kết quả cụ thể để làm bum.")
    if not NUMBER_RE.search(text_all):
        gaps.append("Thiếu số liệu cụ thể (thời gian tiết kiệm, số video, số người dùng…) — nên quay thêm 1 đoạn nói con số.")
    if duration > 75:
        gaps.append(f"Video dài {duration:.0f}s — nên cắt xuống ≤ 60s hoặc tách thành 2 video.")
    if not URL_RE.search(text_all):
        gaps.append("Chưa nói rõ nơi xem/sử dụng sản phẩm.")
    return gaps


def ai_plan(
    beats_raw: list[dict[str, Any]],
    duration: float,
    model: str = "reflection/beam:free",
) -> dict[str, Any] | None:
    """Gọi command-code free để viết lại câu cho đắt. Trả None nếu lỗi (tự lùi về offline)."""
    transcript = "\n".join(
        f"[{float(b.get('start', 0)):.1f}-{float(b.get('end', 0)):.1f}] {b.get('text', '')}"
        for b in beats_raw
    )
    prompt = f"""Bạn là biên tập video ngắn tiếng Việt. Dưới đây là bản bóc băng lời nói thật của một video
quay bằng điện thoại, tổng {duration:.0f} giây.

NGUYÊN TẮC:
- Không bịa số liệu, giải thưởng, cam kết. Chỉ dùng dữ kiện có trong lời nói.
- Mỗi dòng ≤ 12 chữ, viết như nói với MỘT người, bỏ từ đệm.
- Câu đầu phải khiến người xem muốn nghe câu tiếp.

TRẢ VỀ DUY NHẤT JSON đúng schema:
{{"hook":{{"badge":"3-4 chữ","line":"câu mở"}},
  "beats":[{{"start":0.0,"end":10.5,"role":"hook|body|proof|cta","line":"câu"}}],
  "cta":"câu chốt",
  "gaps":["thiếu gì"]}}

BẢN BÓC BĂNG:
{transcript}
"""
    try:
        res = subprocess.run(
            ["command-code", "-p", "-m", model, prompt],
            capture_output=True, text=True, timeout=180,
        )
        if res.returncode != 0:
            return None
        raw = res.stdout.strip()
        m = re.search(r"\{[\s\S]*\}", raw)
        if not m:
            return None
        data = json.loads(m.group(0))
        if not isinstance(data, dict) or "beats" not in data:
            return None
        return data
    except Exception:
        return None


def merge_ai(plan_offline: dict[str, Any], plan_ai: dict[str, Any], duration: float) -> dict[str, Any]:
    """AI chỉ được viết lại CÂU CHỮ, không được đổi mốc thời gian thật."""
    beats = list(plan_offline.get("beats", []))
    ai_beats = plan_ai.get("beats") or []
    for i, b in enumerate(beats):
        if i < len(ai_beats) and str(ai_beats[i].get("line", "")).strip():
            b["line"] = str(ai_beats[i]["line"]).strip()[:90]

    plan = dict(plan_offline)
    plan["source"] = "ai"
    if isinstance(plan_ai.get("hook"), dict) and plan_ai["hook"].get("line"):
        plan["hook"] = {
            "badge": str(plan_ai["hook"].get("badge") or "GIỮ CHÂN 3 GIÂY")[:24],
            "line": str(plan_ai["hook"]["line"])[:90],
            "highlight": "",
        }
    if plan_ai.get("cta"):
        plan["cta"] = str(plan_ai["cta"])[:90]
    # Bump vẫn dò theo lời nói mới (giữ đúng nhịp footage)
    bumps: list[dict[str, Any]] = []
    for i, b in enumerate(beats):
        for bump in detect_bumps_for(b["line"]):
            bump = dict(bump)
            bump["start"] = round(float(b["start"]), 2)
            bump["id"] = f"b{len(bumps)}"
            bumps.append(bump)
    plan["bumps"] = bumps
    plan["gaps"] = detect_gaps(plan, duration)
    return plan


def remap_plan_to_timeline(plan: dict[str, Any], edl_data: dict[str, Any]) -> dict[str, Any]:
    """Đổi mốc thời gian beat/bump từ footage GỐC sang timeline bản cắt.

    Plan được lập trên SRT gốc (thời gian footage). Bản dựng lại là các đoạn được cắt
    ghép, nên phải ánh xạ qua EDL, nếu không bump sẽ rơi ra ngoài video.
    """
    segments = edl_data.get("segments", []) or []
    if not segments:
        return plan

    def map_t(t: float) -> float | None:
        for seg in segments:
            src_start = seg.get("src_start")
            src_end = seg.get("src_end")
            if src_start is None or src_end is None:
                continue
            if float(src_start) <= t < float(src_end):
                return float(seg["start"]) + (t - float(src_start))
        return None

    beats_out: list[dict[str, Any]] = []
    for b in plan.get("beats", []):
        s = map_t(float(b.get("start", 0.0)))
        e = map_t(float(b.get("end", 0.0)))
        if s is None:
            continue
        if e is None or e <= s:
            e = s + 1.5
        nb = dict(b)
        nb["start"] = round(s, 2)
        nb["end"] = round(e, 2)
        beats_out.append(nb)

    plan = dict(plan)
    plan["beats"] = beats_out

    bumps_out: list[dict[str, Any]] = []
    for bump in plan.get("bumps", []):
        s = map_t(float(bump.get("start", 0.0)))
        if s is None:
            continue
        nb = dict(bump)
        nb["start"] = round(s, 2)
        bumps_out.append(nb)
    plan["bumps"] = bumps_out
    return plan


def transcribe_segments_from_srt(srt_path: Path) -> list[dict[str, Any]]:
    """Đọc SRT thành [{start,end,text}] — dùng khi có bản bóc băng sửa tay."""
    txt = srt_path.read_text(encoding="utf-8", errors="ignore")
    blocks = re.split(r"\n\s*\n", txt.strip())
    out: list[dict[str, Any]] = []
    for blk in blocks:
        lines = [l.strip() for l in blk.splitlines() if l.strip()]
        if len(lines) < 2:
            continue
        tline = next((l for l in lines if "-->" in l), None)
        if not tline:
            continue
        try:
            a, b = tline.split("-->")
            start = _srt_ts(a.strip())
            end = _srt_ts(b.strip())
        except Exception:
            continue
        idx = lines.index(tline)
        text = " ".join(lines[idx + 1:]).strip()
        if text:
            out.append({"start": start, "end": end, "text": text})
    return out


def _srt_ts(s: str) -> float:
    s = s.replace(",", ".")
    h, m, rest = s.split(":")
    return int(h) * 3600 + int(m) * 60 + float(rest)


def build_plan(
    beats_raw: list[dict[str, Any]],
    duration: float,
    use_ai: bool = False,
    ai_model: str = "reflection/beam:free",
) -> dict[str, Any]:
    plan = heuristic_plan(beats_raw, duration)
    if not use_ai:
        return plan
    ai = ai_plan(beats_raw, duration, ai_model)
    if not ai:
        print("  ⚠ AI không trả JSON hợp lệ — dùng bản offline.", file=sys.stderr)
        return plan
    return merge_ai(plan, ai, duration)


def write_plan(plan: dict[str, Any], out_path: Path) -> Path:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(plan, ensure_ascii=False, indent=2), encoding="utf-8")
    return out_path


def print_gaps(plan: dict[str, Any]) -> None:
    gaps = plan.get("gaps") or []
    if not gaps:
        return
    print("\n  ⚠ NỘI DUNG CÒN THIẾU — cần anh bổ sung footage/tài liệu:")
    for g in gaps:
        print(f"      • {g}")


def main() -> int:
    ap = argparse.ArgumentParser(description="content_plan.py — đọc hiểu bản bóc băng và lập plan dựng video")
    ap.add_argument("--srt", type=Path, required=True, help="SRT bản bóc băng (đã sửa tay càng tốt)")
    ap.add_argument("--out", type=Path, default=Path("plan.json"), help="File plan JSON đầu ra")
    ap.add_argument("--duration", type=float, help="Tổng thời lượng bản dựng (mặc định: lấy từ SRT)")
    ap.add_argument("--ai", action="store_true", help="Dùng command-code free viết lại câu")
    ap.add_argument("--model", default="reflection/beam:free", help="Model AI (mặc định: reflection/beam:free)")
    args = ap.parse_args()

    beats = transcribe_segments_from_srt(args.srt)
    if not beats:
        print(f"[LỖI] Không đọc được câu nào từ {args.srt}", file=sys.stderr)
        return 1
    duration = args.duration or float(beats[-1]["end"])
    plan = build_plan(beats, duration, use_ai=args.ai, ai_model=args.model)
    write_plan(plan, args.out)

    print(f"✓ Plan: {args.out} ({len(plan['beats'])} beat, {len(plan['bumps'])} bump, nguồn={plan['source']})")
    for b in plan["beats"]:
        print(f"   [{b['start']:6.2f}-{b['end']:6.2f}] {b['role']:5s} | {b['line']}")
    if plan.get("cta"):
        print(f"   CTA: {plan['cta']}")
    print_gaps(plan)
    return 0


if __name__ == "__main__":
    sys.exit(main())
