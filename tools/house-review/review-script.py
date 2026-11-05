#!/usr/bin/env python3
"""Gate A (content review) cho kit Review nhà — agentvid-house-review-9x16.

  python3 review-script.py --project <project> [--strict]

Kiểm project.json TRƯỚC khi render, theo "Luật nội dung" của kit:
  1. mỗi số trên hình phải có nguồn + ngày truy cập trong `sources`
  2. giá phải ghi "giá tham khảo" + tháng, không viết như báo giá chào bán
  3. km/phút phải là số thật lấy từ map-spokes.json (OSRM), không bịa
  4. credit cảnh kết phải nêu nguồn
  5. ảnh AI phải có disclosure
  6. pháp lý: có claim sổ hồng/quy hoạch trên hình thì phải có khối `legal` kèm nguồn + ngày
  7. tiến độ bàn giao: có claim bàn giao/tiến độ thì phải có khối `progress` kèm mốc tháng + nguồn
  8. không claim tuyệt đối ("chắc chắn", "cam kết sinh lời", "100%"…)

Ghi <project>/review/content-review.{json,md}. Exit 1 khi có lỗi. Không tự stamp pass:
người duyệt vẫn stamp tay ở tab Review gates.
"""
import argparse
import json
import pathlib
import re
import sys
from datetime import datetime

URL_RE = re.compile(r"https?://[^\s\"'<>)]+|\b[\w-]+(?:\.[\w-]+)+(?:/[^\s\"'<>)]*)?", re.I)
DATE_RE = re.compile(r"(\d{1,2}/\d{1,2}/20\d{2}|20\d{2}-\d{2}-\d{2}|truy cập\s*\d{1,2}/\d{1,2}/20\d{2})", re.I)
MONTH_RE = re.compile(r"(\d{1,2}/20\d{2}|tháng\s*\d{1,2}\s*/\s*20\d{2}|tháng\s*\d{1,2})", re.I)
PRICE_RE = re.compile(r"giá\s+tham\s+khảo", re.I)
SOLD_RE = re.compile(r"(báo\s+giá\s+chào\s+bán|giá\s+chốt\s+cam\s+kết|chắc\s+chắn\s+sinh\s+lời|cam\s+kết\s+sinh\s+lời)", re.I)
ABSOLUTE_RE = re.compile(r"(tuyệt\s+đối|chắc\s+chắn|không\s+bao\s+giờ|cam\s+kết\s+sinh\s+lời|100\s*%|guaranteed)", re.I)
LEGAL_RE = re.compile(r"(sổ\s+hồng|sổ\s+đỏ|pháp\s+lý|quy\s+hoạch|giấy\s+chứng\s+nhận)", re.I)
PROGRESS_RE = re.compile(r"(bàn\s+giao|tiến\s+độ|nghiệm\s+thu|đã\s+xây|hoàn\s+thiện)", re.I)
CREDIT_RE = re.compile(r"(nguồn|số\s+liệu|credit)", re.I)


def walk_text(node):
    """Gom mọi chuỗi trong scenes (kể cả lồng trong list/dict)."""
    out = []

    def rec(x):
        if isinstance(x, str):
            out.append(x)
        elif isinstance(x, dict):
            for v in x.values():
                rec(v)
        elif isinstance(x, list):
            for v in x:
                rec(v)

    rec(node)
    return out


def load_json(p):
    try:
        return json.loads(pathlib.Path(p).read_text(encoding="utf8"))
    except Exception as e:  # noqa: BLE001
        return {"__error__": f"{p}: {e}"}


def check(project_dir):
    errors, warnings = [], []
    d = load_json(project_dir / "project.json")
    if "__error__" in d:
        return [d["__error__"]], []

    scenes = d.get("scenes") or {}
    text_all = "\n".join(walk_text(scenes))

    # 1) sources: mỗi mục phải có URL + ngày truy cập
    sources = d.get("sources") or []
    if not isinstance(sources, list) or not sources:
        errors.append("`sources` rỗng — mỗi số trên hình phải có nguồn (URL + ngày truy cập).")
    else:
        for i, s in enumerate(sources, 1):
            st = s if isinstance(s, str) else json.dumps(s, ensure_ascii=False)
            if not URL_RE.search(st):
                errors.append(f"sources[{i}] không có URL: {st[:90]}…")
            if not DATE_RE.search(st):
                errors.append(f"sources[{i}] thiếu ngày truy cập: {st[:90]}…")

    # 2) giá: "giá tham khảo" + tháng, không viết như báo giá chào bán
    price = scenes.get("price") or {}
    price_text = "\n".join(walk_text(price))
    if price_text:
        if not PRICE_RE.search(price_text):
            errors.append('Cảnh price thiếu chữ "giá tham khảo" — luật kit: luôn ghi giá tham khảo.')
        if not MONTH_RE.search(price_text):
            errors.append("Cảnh price thiếu mốc tháng (vd 11/2026) — giá phải gắn thời điểm.")
        if SOLD_RE.search(price_text):
            errors.append("Cảnh price viết như báo giá chào bán/cam kết — kit cấm.")

    # 3) map spokes: km/phút phải là số thật
    spokes_file = d.get("mapSpokes")
    if spokes_file:
        ms = load_json(project_dir / spokes_file)
        if "__error__" in ms:
            errors.append(ms["__error__"])
        else:
            origin = ms.get("origin") or {}
            if not origin.get("coord"):
                errors.append(f"{spokes_file}: thiếu origin.coord (toạ độ gốc).")
            spokes = ms.get("spokes") or []
            if not spokes:
                errors.append(f"{spokes_file}: không có spoke nào.")
            for i, sp in enumerate(spokes, 1):
                label = sp.get("label") or f"spoke {i}"
                km, minutes = sp.get("km"), sp.get("minutes", sp.get("phut"))
                if not isinstance(km, (int, float)) or km <= 0:
                    errors.append(f"{spokes_file}: {label} thiếu km hợp lệ (OSRM) — không bê số chim bay.")
                if not isinstance(minutes, (int, float)) or minutes <= 0:
                    errors.append(f"{spokes_file}: {label} thiếu số phút hợp lệ (OSRM).")
            if not ms.get("source"):
                warnings.append(f"{spokes_file}: thiếu dòng source của OSRM (nên ghi ngày truy cập).")

    # 4) credit cảnh kết
    credit = str((scenes.get("outro") or {}).get("credit") or "")
    if not credit.strip():
        errors.append("Cảnh outro.credit rỗng — phải nêu nguồn số liệu.")
    else:
        if not CREDIT_RE.search(credit):
            warnings.append("outro.credit không nói rõ đây là nguồn số liệu.")
        if not (URL_RE.search(credit) or DATE_RE.search(credit)):
            warnings.append("outro.credit thiếu URL/ngày truy cập — khó kiểm chứng.")

    # 5) ảnh: nếu dùng ảnh thì credit phải nêu nguồn ảnh (luật kit: chỉ ảnh có quyền)
    photos = d.get("photos") or []
    if photos and not re.search(r"ảnh", credit, re.I):
        errors.append("Có dùng ảnh nhưng outro.credit không nêu nguồn ảnh (luật kit: chỉ dùng ảnh có quyền).")

    # 5b) ảnh AI phải có disclosure
    ai_img = bool(re.search(r"\b(imgAi|aiImage|imageAi)\b", json.dumps(d, ensure_ascii=False)))
    if ai_img and not re.search(r"\bAI\b|trí tuệ nhân tạo", text_all + credit, re.I):
        errors.append("Có ảnh AI nhưng không có dòng disclosure AI trên hình/credit.")

    # 6) pháp lý
    if LEGAL_RE.search(text_all):
        legal = d.get("legal") or {}
        if not isinstance(legal, dict) or not legal:
            errors.append('Có claim pháp lý trên hình nhưng thiếu khối `legal` {status, source, at}.')
        else:
            if not str(legal.get("status") or "").strip():
                errors.append("`legal.status` rỗng — phải ghi rõ sổ hồng/sổ đỏ/đang chờ/1/500.")
            src = str(legal.get("source") or "")
            if not URL_RE.search(src):
                errors.append("`legal.source` thiếu URL nguồn (chủ đầu tư hoặc sàn công bố).")
            if not (legal.get("at") or DATE_RE.search(src)):
                errors.append("`legal.at` thiếu ngày/tháng hiệu lực của thông tin pháp lý.")

    # 7) tiến độ bàn giao
    if PROGRESS_RE.search(text_all):
        progress = d.get("progress") or {}
        if not isinstance(progress, dict) or not progress:
            errors.append('Có claim tiến độ/bàn giao trên hình nhưng thiếu khối `progress` {at, source} (hoặc handedOver/total).')
        else:
            if not (progress.get("at") or DATE_RE.search(str(progress.get("source") or ""))):
                errors.append("`progress.at` thiếu mốc tháng của tiến độ.")
            src = str(progress.get("source") or "")
            if not URL_RE.search(src):
                errors.append("`progress.source` thiếu URL nguồn tiến độ.")
            ho, total = progress.get("handedOver"), progress.get("total")
            if isinstance(ho, (int, float)) and isinstance(total, (int, float)) and total > 0 and ho > total:
                errors.append(f"`progress.handedOver` ({ho}) lớn hơn `total` ({total}).")

    # 8) claim tuyệt đối
    for m in ABSOLUTE_RE.finditer(text_all):
        warnings.append(f"claim tuyệt đối/khó kiểm chứng: “{m.group(0)}” — cần bỏ hoặc dẫn nguồn.")

    # phụ: tỷ suất thuê phải kèm công thức
    note = str(price.get("note") or "")
    if re.search(r"tỷ\s*suất", note, re.I) and not re.search(r"[=÷×/]|chia|nhân", note, re.I):
        warnings.append("price.note nói tỷ suất thuê nhưng không ghi công thức (thuê×12 ÷ giá bán).")

    return errors, warnings


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", required=True)
    ap.add_argument("--strict", action="store_true", help="coi warning là lỗi")
    args = ap.parse_args()
    project_dir = pathlib.Path(args.project).resolve()
    errors, warnings = check(project_dir)
    ok = not errors and not (args.strict and warnings)

    out = project_dir / "review"
    out.mkdir(exist_ok=True)
    report = {
        "gate": "A",
        "kit": "agentvid-house-review-9x16",
        "ok": ok,
        "checkedAt": datetime.now().isoformat(timespec="seconds"),
        "errors": errors,
        "warnings": warnings,
    }
    (out / "content-review.json").write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding="utf8")
    md = [f"# Gate A — nội dung ({'PASS' if ok else 'FAIL'})", f"Kiểm lúc: {report['checkedAt']}", ""]
    md += [f"- ✖ {e}" for e in errors] or ["- (không có lỗi)"]
    md += [f"- ⚠ {w}" for w in warnings]
    md += ["", "## Checklist người duyệt", "",
           "1. Mỗi số trên hình đã có nguồn + ngày trong `sources` chưa?",
           "2. Giá có ghi 'giá tham khảo' + tháng, không đọc như báo giá chào bán?",
           "3. Km/phút có khớp `map-spokes.json` (OSRM) không?",
           "4. Pháp lý & tiến độ bàn giao có nguồn chủ đầu tư/sàn công bố chưa?",
           "5. Credit cảnh kết có nêu đủ nguồn?"]
    (out / "content-review.md").write_text("\n".join(md) + "\n", encoding="utf8")

    for e in errors:
        print(f"✖ {e}")
    for w in warnings:
        print(f"⚠ {w}")
    print(f"Gate A: {'PASS' if ok else 'FAIL'} — {len(errors)} lỗi, {len(warnings)} cảnh báo · {out/'content-review.md'}")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
