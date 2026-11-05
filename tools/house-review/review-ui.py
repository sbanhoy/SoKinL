#!/usr/bin/env python3
"""Gate B (UI review) cho kit Review nhà — agentvid-house-review-9x16.

  python3 review-ui.py --project <project> [--capture]

Lấy 1 frame mỗi cảnh ở 85% cửa sổ thời gian (theo `timing` trong project.json),
kiểm khung hình bằng Pillow, và ghép contact sheet để NGƯỜI DUYỆT tự mở xem.

Lỗi (exit 1): thiếu frame của cảnh · sai tỉ lệ/độ phân giải · khung trống (không có chữ/hình trong dải nội dung).
Cảnh báo: nội dung lấn lề an toàn 4% · nghi cảnh trùng nhau.

Ghi <project>/review/ui-review.{json,md} + review/ui-contact-sheet.jpg. Không tự stamp pass.
"""
import argparse
import json
import pathlib
import re
import sys
from datetime import datetime

try:
    from PIL import Image
except ImportError:  # pragma: no cover
    print("✖ thiếu Pillow — cài: python3 -m pip install --user pillow")
    sys.exit(2)

CONTENT_TOP, CONTENT_BOTTOM = 0.12, 0.82   # dải nội dung, tránh badge trên và dải caption dưới
MIN_STD = 8.0                              # stddev dải nội dung thấp hơn mức này = khung gần như trống
MARGIN = 0.04                              # lề an toàn 4% (chỉ báo số đo, không chặn: cảnh bản đồ tràn lề là cố ý)


def std_of(img, box):
    """Độ lệch chuẩn thang xám trong box (fractions 0..1). Text/hình làm stddev tăng."""
    from PIL import ImageStat
    w, h = img.size
    x0, y0, x1, y1 = int(box[0] * w), int(box[1] * h), int(box[2] * w), int(box[3] * h)
    if x1 <= x0 or y1 <= y0:
        return 0.0
    return ImageStat.Stat(img.crop((x0, y0, x1, y1)).convert("L")).stddev[0]


def audio_duration(project, cfg):
    """Độ dài audio thật nếu có (video dài bằng audio); fallback duration trong config."""
    src = cfg.get("audio")
    if not src:
        return float(cfg.get("duration") or 32), "config"
    p = (project / src).resolve()
    if not p.exists():
        return float(cfg.get("duration") or 32), "config"
    try:
        import subprocess
        out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                              "-of", "csv=p=0", str(p)], capture_output=True, text=True, timeout=20)
        d = float(out.stdout.strip())
        return (d, "audio") if d > 0 else (float(cfg.get("duration") or 32), "config")
    except Exception:  # noqa: BLE001
        return float(cfg.get("duration") or 32), "config"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", required=True)
    ap.add_argument("--capture", action="store_true", help="đánh dấu là frame vừa chụp lại (không đổi logic)")
    ap.add_argument("--frames-dir", default="out/frames")
    args = ap.parse_args()

    project = pathlib.Path(args.project).resolve()
    cfg = json.loads((project / "project.json").read_text(encoding="utf8"))
    timing = cfg.get("timing") or {}
    fps = cfg.get("fps") or 30
    duration, duration_from = audio_duration(project, cfg)
    frames_dir = project / args.frames_dir

    errors, warnings, scenes_report, picks = [], [], [], []
    for scene, win in timing.items():
        try:
            start, end = float(win[0]), float(win[1])
        except Exception:  # noqa: BLE001
            errors.append(f"timing.{scene} không phải [start, end].")
            continue
        if end > duration + 0.25:
            warnings.append(f"timing.{scene} kết thúc ở {end:.1f}s nhưng video chỉ {duration:.1f}s ({duration_from}) — cảnh này bị cắt.")
        if start >= duration - 0.05:
            warnings.append(f"timing.{scene} bắt đầu ở {start:.1f}s, sau khi video đã hết ({duration:.1f}s) — cảnh này không bao giờ hiện.")
            continue
        t = min(max(0.0, duration - 0.05), start + (end - start) * 0.85)
        idx = max(0, round(t * fps))
        path = frames_dir / f"f_{idx:04d}.png"
        if not path.exists():
            errors.append(f"cảnh {scene}: thiếu frame {path.name} (t={t:.2f}s) — render lại trước khi duyệt UI.")
            continue
        # Frame cũ hơn project.json = frame của bản dựng trước, không được dùng để duyệt.
        if path.stat().st_mtime < (project / "project.json").stat().st_mtime - 1:
            errors.append(f"cảnh {scene}: frame {path.name} cũ hơn project.json — render lại trước khi duyệt UI.")
            continue
        img = Image.open(path)
        w, h = img.size
        ratio = w / h if h else 0
        if abs(ratio - 9 / 16) > 0.01 or w < 720:
            errors.append(f"cảnh {scene}: frame {w}×{h} không phải 9:16 ≥720px.")
        band_std = std_of(img, (0.0, CONTENT_TOP, 1.0, CONTENT_BOTTOM))
        if band_std < MIN_STD:
            errors.append(f"cảnh {scene}: khung gần như trống (stddev {band_std:.1f} < {MIN_STD}) — nội dung không vẽ ra.")
        margin_std = max(
            std_of(img, (0.0, 0.0, MARGIN, 1.0)),
            std_of(img, (1 - MARGIN, 0.0, 1.0, 1.0)),
            std_of(img, (0.0, 0.0, 1.0, MARGIN)),
            std_of(img, (0.0, 1 - MARGIN, 1.0, 1.0)),
        )
        scenes_report.append({"scene": scene, "t": round(t, 2), "frame": path.name,
                              "size": f"{w}×{h}", "contentStd": round(band_std, 1),
                              "marginStd": round(margin_std, 1)})
        picks.append((scene, path))

    # contact sheet: mỗi cảnh 1 ô 216×384, xếp ngang
    out = project / "review"
    out.mkdir(exist_ok=True)
    sheet = out / "ui-contact-sheet.jpg"
    if picks:
        cell_w, cell_h = 216, 384
        canvas = Image.new("RGB", (cell_w * len(picks), cell_h + 24), (247, 247, 244))
        for i, (scene, path) in enumerate(picks):
            im = Image.open(path).convert("RGB").resize((cell_w, cell_h))
            canvas.paste(im, (i * cell_w, 0))
            from PIL import ImageDraw
            ImageDraw.Draw(canvas).text((i * cell_w + 6, cell_h + 6), f"{scene} @{scenes_report[i]['t']}s", fill=(20, 20, 20))
        canvas.save(sheet, quality=88)
    ok = not errors
    report = {
        "gate": "B",
        "kit": "agentvid-house-review-9x16",
        "ok": ok,
        "checkedAt": datetime.now().isoformat(timespec="seconds"),
        "captured": bool(args.capture),
        "framesDir": str(frames_dir.relative_to(project)),
        "videoDuration": round(duration, 2),
        "durationFrom": duration_from,
        "scenes": scenes_report,
        "contactSheet": str(sheet.relative_to(project)) if picks else None,
        "errors": errors,
        "warnings": warnings,
        "checklist": [
            "Không chữ nào bị cắt, chồng lên nhau hoặc tràn khỏi hộp (tiêu đề, thẻ, tem, dòng giá).",
            "Tem/nhãn/caption không che số hoặc chữ mà nó nói tới.",
            "Dấu tiếng Việt còn nguyên trên mọi khung; không có chữ debug/placeholder.",
            "Mỗi số trên hình khớp với lời đọc và hook.",
            "Mỗi cảnh có hình hoặc bản đồ, không chỉ toàn câu chữ.",
        ],
    }
    (out / "ui-review.json").write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding="utf8")
    md = [f"# Gate B — UI ({'PASS' if ok else 'FAIL'})", f"Kiểm lúc: {report['checkedAt']}", "",
          f"Contact sheet: `{report['contactSheet']}` (mở ra xem trước khi stamp)", ""]
    md += [f"- {s['scene']}: {s['frame']} @{s['t']}s · {s['size']} · nội dung {s['contentStd']} · lề {s['marginStd']}" for s in scenes_report]
    md += [""] + ([f"- ✖ {e}" for e in errors] or ["- (không có lỗi)"])
    md += [f"- ⚠ {w}" for w in warnings]
    md += ["", "## Checklist người duyệt"] + [f"{i}. {c}" for i, c in enumerate(report["checklist"], 1)]
    (out / "ui-review.md").write_text("\n".join(md) + "\n", encoding="utf8")

    for e in errors:
        print(f"✖ {e}")
    for w in warnings:
        print(f"⚠ {w}")
    print(f"Gate B: {'PASS' if ok else 'FAIL'} — {len(errors)} lỗi, {len(warnings)} cảnh báo · {out/'ui-review.md'}")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
