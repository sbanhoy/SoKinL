#!/usr/bin/env python3
"""check-humanize.py — máy kiểm G1 cho phim "TỪ VƯỢN ĐẾN NGƯỜI".

Chạy:
  python3 scripts/content/check-humanize.py --script data/script.json \
      --cliches ~/.claude/skills/ds-viet-writing/references/cliches-vi.txt [--json-out FILE]

In JSON ra stdout + dòng PASS/FAIL. Exit code 0 = PASS, 1 = FAIL.

Khoá theo CONTENT-SPEC.md §1 (ngân sách âm tiết/thời lượng), §3 (luật viết),
§4 (shot/anchor/special scenes), §6 (điều kiện PASS) và góp ý G1 của Lead
(mean 14–18, stdev ≥7, ≥20% câu ≥18 âm tiết, tổng 1550–1680).
"""
import argparse
import json
import os
import re
import statistics
import sys

BUDGET = {
    "intro": {"kind": "intro", "seconds": 15, "syllables": 43, "shots": 3},
    "title": {"kind": "title", "seconds": 28, "syllables": 0, "shots": 8},
    "ch1": {"kind": "chapter", "seconds": 68, "syllables": 203, "shots": 12},
    "ch2": {"kind": "chapter", "seconds": 70, "syllables": 209, "shots": 12},
    "ch3": {"kind": "chapter", "seconds": 74, "syllables": 222, "shots": 13},
    "ch4": {"kind": "chapter", "seconds": 78, "syllables": 234, "shots": 13},
    "ch5": {"kind": "chapter", "seconds": 78, "syllables": 234, "shots": 13},
    "ch6": {"kind": "chapter", "seconds": 73, "syllables": 219, "shots": 13},
    "ch7": {"kind": "chapter", "seconds": 68, "syllables": 203, "shots": 12},
    "outro": {"kind": "outro", "seconds": 16, "syllables": 47, "shots": 3},
    "credits": {"kind": "credits", "seconds": 32, "syllables": 0, "shots": 2},
}
TOTAL_SECONDS = 600
TOTAL_FPS = 30
SYL_MIN, SYL_MAX = 1555, 1615  # Lead chốt FINAL: 1.640 là trần timeline; 1555–1615 để title/credits không bị bóp
SEG_TOLERANCE = 0.08          # ±8% âm tiết mỗi segment
DUR_TOLERANCE = 1.0           # ±1 s tổng duration mỗi segment
SENT_MEAN_MIN, SENT_MEAN_MAX = 14.0, 18.0
SENT_STDEV_MIN = 7.0
LONG_SENT = 18
LONG_RATIO_MIN = 0.20
SHORT_SENT = 12
SHORT_RATIO_GUIDE = 0.40
MAX_SENT = 45
QUESTION_MAX = 1              # tối đa 1 câu hỏi/chương
DASH_PER_SYL = 1 / 100        # ≤ 1 gạch ngang dài / 100 âm tiết

BANNED = [
    "không chỉ", "mà còn", "hãy cùng", "chính là", "điều kỳ diệu", "phép màu",
    "bí ẩn", "hành trình kỳ thú", "vô cùng", "tuyệt vời", "đáng kinh ngạc",
    "không thể tin nổi", "mãi mãi", "trang sử", "dấu ấn", "cánh cửa", "mảnh ghép",
    "câu chuyện của chúng ta", "kể từ đó", "như chúng ta đã biết", "hơn bao giờ hết",
    "góp phần", "tạo nên", "mở ra", "minh chứng", "sự kết hợp hoàn hảo",
    "thay đổi cuộc chơi", "bức tranh toàn cảnh", "chìa khoá", "nguồn cảm hứng",
]
LATIN_NAMES = ["sahelanthropus", "orrorin", "ardipithecus", "australopithecus",
               "homo ", "habilis", "erectus", "neanderthalensis",
               "tchadensis", "ramidus"]  # chỉ tên Latin khoa học; Neanderthal/Denisovan là tên gọi thông dụng

DASHES = ["—", "–"]


def syllables(text):
    return len(text.split())


def sentences_of(text):
    return [s.strip() for s in re.split(r"(?<=[.!?])\s+", text.strip()) if s.strip()]


def load_cliches(path):
    if not path or not os.path.exists(path):
        return None
    out = []
    with open(path, encoding="utf-8") as fh:
        for line in fh:
            line = line.strip().lower()
            if line and not line.startswith("#"):
                out.append(line)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--script", default=os.path.join(os.path.dirname(__file__), "..", "..", "data", "script.json"))
    ap.add_argument("--cliches", default=os.path.expanduser("~/.claude/skills/ds-viet-writing/references/cliches-vi.txt"))
    ap.add_argument("--json-out", default="")
    args = ap.parse_args()

    errors, warnings = [], []
    result = {"script": args.script, "checks": {}, "segments": {}}

    if not os.path.exists(args.script):
        print(json.dumps({"PASS": False, "error": f"missing script: {args.script}"}, ensure_ascii=False, indent=1))
        return 1
    data = json.load(open(args.script, encoding="utf-8"))
    chapters = data.get("chapters", [])

    # ---------- segment checks ----------
    segs, total_syl, total_dur, total_shots = [], 0, 0.0, 0
    all_narration, all_sentences = [], []
    questions_total = 0
    for ch in chapters:
        cid = ch.get("id")
        budget = BUDGET.get(cid)
        narration = ch.get("narration", "") or ""
        syl = syllables(narration)
        shots = ch.get("shots", [])
        dur = sum(float(s.get("durationSec", 0)) for s in shots)
        seg_sentences = sentences_of(narration)
        all_narration.append(narration)
        all_sentences.extend(seg_sentences)
        q = sum(1 for s in seg_sentences if s.endswith("?") or "?" in s)
        questions_total += q
        segerr = []
        if budget is None:
            segerr.append("segment không có trong bảng ngân sách")
        else:
            if budget["kind"] != ch.get("kind"):
                segerr.append(f"kind {ch.get('kind')} != {budget['kind']}")
            tol = budget["syllables"] * SEG_TOLERANCE
            if budget["syllables"] == 0:
                if syl != 0:
                    segerr.append(f"segment không lời nhưng có {syl} âm tiết")
            elif abs(syl - budget["syllables"]) > tol + 0.5:
                segerr.append(f"âm tiết {syl} lệch ngân sách {budget['syllables']} ±8% ({tol:.0f})")
            if abs(dur - budget["seconds"]) > DUR_TOLERANCE:
                segerr.append(f"duration {dur:g}s lệch ngân sách {budget['seconds']}s ±1")
            if len(shots) != budget["shots"]:
                segerr.append(f"shots {len(shots)} != {budget['shots']}")
            if ch.get("kind") == "chapter" and ch.get("number") not in range(1, 8):
                segerr.append("chapter thiếu number 1..7")
        if len(shots) < 2:
            segerr.append("segment phải có ≥2 shots")
        if ch.get("kind") in ("title", "credits") and narration.strip():
            segerr.append("title/credits phải có narration rỗng")
        if q > QUESTION_MAX:
            segerr.append(f"{q} câu hỏi > {QUESTION_MAX}")
        for s in seg_sentences:
            if syllables(s) > MAX_SENT:
                segerr.append(f"câu {syllables(s)} âm tiết > {MAX_SENT}: {s[:40]}…")
        dash_n = sum(narration.count(d) for d in DASHES)
        if dash_n > max(1, syl * DASH_PER_SYL) + 1:
            segerr.append(f"{dash_n} gạch ngang dài > 1/100 âm tiết")
        if re.search(r"\d", narration):
            segerr.append("narration còn chữ số (phải viết bằng chữ)")
        low = narration.lower()
        for name in LATIN_NAMES:
            if name in low:
                segerr.append(f"narration có tên Latin/khoa học: {name}")
        if segerr:
            errors.extend(f"{cid}: {e}" for e in segerr)
        result["segments"][cid] = {
            "syllables": syl,
            "targetSyllables": budget["syllables"] if budget else None,
            "durationSec": round(dur, 2),
            "targetSeconds": budget["seconds"] if budget else None,
            "shots": len(shots),
            "sentences": len(seg_sentences),
            "questions": q,
            "status": "FAIL" if segerr else "PASS",
            "errors": segerr,
        }
        total_syl += syl
        total_dur += dur
        total_shots += len(shots)

    # ---------- total ----------
    if not (SYL_MIN <= total_syl <= SYL_MAX):
        errors.append(f"tổng âm tiết {total_syl} ngoài khoảng {SYL_MIN}–{SYL_MAX}")
    if abs(total_dur - TOTAL_SECONDS) > 0.01:
        errors.append(f"tổng duration {total_dur:g}s != {TOTAL_SECONDS}s")
    if len(chapters) != 11:
        errors.append(f"{len(chapters)} segments != 11")

    # ---------- sentence stats ----------
    lens = [syllables(s) for s in all_sentences]
    mean = round(statistics.mean(lens), 2) if lens else 0.0
    stdev = round(statistics.stdev(lens), 2) if len(lens) > 1 else 0.0
    long_ratio = round(sum(1 for x in lens if x >= LONG_SENT) / len(lens), 3) if lens else 0
    short_ratio = round(sum(1 for x in lens if x <= SHORT_SENT) / len(lens), 3) if lens else 0
    if not (SENT_MEAN_MIN <= mean <= SENT_MEAN_MAX):
        errors.append(f"câu trung bình {mean} ngoài {SENT_MEAN_MIN}–{SENT_MEAN_MAX} âm tiết")
    if stdev < SENT_STDEV_MIN:
        errors.append(f"stdev độ dài câu {stdev} < {SENT_STDEV_MIN}")
    if long_ratio < LONG_RATIO_MIN:
        errors.append(f"chỉ {long_ratio:.0%} câu ≥{LONG_SENT} âm tiết < {LONG_RATIO_MIN:.0%}")
    if short_ratio < 0.25 or short_ratio > 0.55:
        warnings.append(f"tỉ lệ câu ngắn (≤{SHORT_SENT}) = {short_ratio:.0%}, guide ~{SHORT_RATIO_GUIDE:.0%}")
    result["checks"]["sentenceStats"] = {
        "count": len(lens), "mean": mean, "stdev": stdev, "max": max(lens) if lens else 0,
        "longRatio": long_ratio, "shortRatio": short_ratio,
        "targets": {"mean": [SENT_MEAN_MIN, SENT_MEAN_MAX], "stdevMin": SENT_STDEV_MIN,
                    "longRatioMin": LONG_RATIO_MIN, "shortRatioGuide": SHORT_RATIO_GUIDE},
    }

    # ---------- banned / cliché ----------
    low_all = " ".join(all_narration).lower()
    banned_hits = [{"phrase": p, "count": low_all.count(p)} for p in BANNED if p in low_all]
    if banned_hits:
        errors.append(f"{len(banned_hits)} banned phrase: {[h['phrase'] for h in banned_hits]}")
    cliches = load_cliches(args.cliches)
    cliche_hits = []
    if cliches is None:
        warnings.append(f"không đọc được file cliché: {args.cliches}")
    else:
        for c in cliches:
            if c in low_all:
                cliche_hits.append(c)
        if cliche_hits:
            errors.append(f"{len(cliche_hits)} cliché: {cliche_hits[:6]}")
    result["checks"]["banned"] = {"hits": banned_hits, "count": len(banned_hits), "listSize": len(BANNED)}
    result["checks"]["cliches"] = {"path": args.cliches, "hits": cliche_hits,
                                   "count": len(cliche_hits), "listSize": len(cliches or [])}

    # ---------- dashes / questions totals ----------
    dash_total = sum(n.count(d) for n in all_narration for d in DASHES)
    result["checks"]["questionsPerSegment"] = {c["id"]: result["segments"][c["id"]]["questions"] for c in chapters}
    result["checks"]["dashes"] = {"count": dash_total,
                                  "allowedForSyllables": round(total_syl * DASH_PER_SYL, 2)}
    if dash_total > total_syl * DASH_PER_SYL + 1:
        errors.append(f"{dash_total} gạch ngang dài vượt 1/100 âm tiết")

    # ---------- anchors ----------
    anchor_report, anchor_errs = {}, []
    for ch in chapters:
        cid = ch.get("id")
        narration = ch.get("narration", "") or ""
        shots = ch.get("shots", [])
        if not narration.strip():
            continue
        seen = set()
        for sh in shots:
            sid = sh.get("id")
            a = sh.get("anchor", "")
            n = len(a.split()) if a else 0
            if not a:
                anchor_errs.append(f"{cid}/{sid}: thiếu anchor")
                continue
            if not (4 <= n <= 8):
                anchor_errs.append(f"{cid}/{sid}: anchor {n} từ (cần 4–8)")
            if a not in narration:
                anchor_errs.append(f"{cid}/{sid}: anchor không có nguyên văn trong narration")
            if a in seen:
                anchor_errs.append(f"{cid}/{sid}: anchor trùng trong segment")
            seen.add(a)
            anchor_report[sid] = a
    if anchor_errs:
        errors.extend(anchor_errs[:12])
    result["checks"]["anchors"] = {"total": len(anchor_report), "errors": anchor_errs,
                                   "list": anchor_report}

    # ---------- shot kinds / sceneData ----------
    kind_count = {}
    scene_errs = []
    empty_iq = []
    for ch in chapters:
        for sh in ch.get("shots", []):
            k = sh.get("kind")
            kind_count[k] = kind_count.get(k, 0) + 1
            sid = sh.get("id")
            if k in ("kenburns", "map", "compare") and not (sh.get("imageQuery") or "").strip():
                empty_iq.append(sid)
            if k == "timeline":
                sd = sh.get("sceneData") or {}
                mk = sd.get("markers") or []
                if not (5 <= len(mk) <= 7):
                    scene_errs.append(f"{sid}: timeline cần 5–7 markers (có {len(mk)})")
                for m in mk:
                    for key in ("label", "year"):
                        if not (m.get(key) or "").strip():
                            scene_errs.append(f"{sid}: marker thiếu {key}")
            if k == "map":
                sd = sh.get("sceneData") or {}
                rt = sd.get("routes") or []
                if not (3 <= len(rt) <= 4):
                    scene_errs.append(f"{sid}: map cần 3–4 routes (có {len(rt)})")
                for r in rt:
                    for key in ("from", "to", "year"):
                        if not (r.get(key) or "").strip():
                            scene_errs.append(f"{sid}: route thiếu {key}")
            if k == "compare":
                sd = sh.get("sceneData") or {}
                for side in ("left", "right"):
                    o = sd.get(side) or {}
                    for key in ("imageQuery", "label", "sub"):
                        if not (o.get(key) or "").strip():
                            scene_errs.append(f"{sid}: compare.{side} thiếu {key}")
            if k == "card":
                for key in ("cardTitle", "cardSub"):
                    v = sh.get(key) or ""
                    if not v.strip():
                        scene_errs.append(f"{sid}: card thiếu {key}")
                    elif len(v) > 40:
                        scene_errs.append(f"{sid}: {key} {len(v)} ký tự > 40")
    if empty_iq:
        errors.append(f"{len(empty_iq)} shot thiếu imageQuery: {empty_iq[:6]}")
    if scene_errs:
        errors.extend(scene_errs[:12])
    want = {"timeline": 4, "map": 2, "compare": 3}
    for k, need in want.items():
        if kind_count.get(k, 0) != need:
            errors.append(f"số shot {k} = {kind_count.get(k,0)}, cần {need}")
    if kind_count.get("card", 0) < 2:
        errors.append("phải có ≥2 card shot")
    result["checks"]["shotKinds"] = kind_count

    result["checks"]["totals"] = {
        "segments": len(chapters), "shots": total_shots,
        "syllables": total_syl, "syllablesRange": [SYL_MIN, SYL_MAX],
        "durationSec": round(total_dur, 2), "targetSeconds": TOTAL_SECONDS,
        "frames": TOTAL_SECONDS * TOTAL_FPS,
    }
    result["checks"]["warnings"] = warnings
    result["checks"]["errors"] = errors
    result["PASS"] = len(errors) == 0
    out = json.dumps(result, ensure_ascii=False, indent=2)
    print(out)
    if args.json_out:
        open(args.json_out, "w", encoding="utf-8").write(out)
    print("\n==== PASS ====" if result["PASS"] else f"\n==== FAIL ({len(errors)} lỗi) ====")
    return 0 if result["PASS"] else 1


if __name__ == "__main__":
    sys.exit(main())
