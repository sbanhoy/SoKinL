#!/usr/bin/env python3
"""popout.py — tách chủ thể khỏi nền để dựng lớp 2.5D (chủ thể nổi trước khung thẻ).

V5 §2.3: khung hình chỉ có thẻ phẳng là "mùi template". Cách rẻ nhất để có chiều sâu là tách
chủ thể (người/sản phẩm) thành PNG có alpha, đặt lớp chữ lớn phía sau, rồi cho chủ thể phóng
vượt viền khung + viền sáng ring sweep.

Dùng:
  .venv-vfx/bin/python tools/vfx/popout.py <ảnh-vào> <thư-mục-ra> [--pad 0.04] [--json]

Ghi ra:
  <out>/<tên>.cutout.png      PNG RGBA (nền trong suốt)
  <out>/<tên>.cutout.json     { src, cutout, bbox:[x,y,w,h] (0..1), focal:[x,y], method }

Nếu máy không có Apple Vision (không phải macOS / thiếu pyobjc) thì báo rõ và trả exit 3 —
KHÔNG tự chế mask giả, vì mask sai còn tệ hơn không pop-out.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))


def load_mask(src: Path):
    """Mask người bằng Apple Vision (dùng lại matte.py).

    matte.person_mask trả (mask uint8 HxW, (w, h) gốc) — mask có thể ở độ phân giải thấp hơn ảnh,
    nên ở đây resize về đúng cỡ ảnh rồi mới chuẩn hoá 0..1.
    """
    from matte import person_mask  # noqa: WPS433 (import muộn: cần pyobjc)

    got = person_mask(str(src))
    if not got:
        return None
    mask, _size = got
    arr = np.asarray(mask, dtype=np.float32)
    if arr.ndim == 3:
        arr = arr[..., 0]
    img = Image.open(src)
    if arr.shape != (img.height, img.width):
        arr = np.asarray(Image.fromarray(arr.astype(np.uint8), mode="L").resize(img.size, Image.LANCZOS), dtype=np.float32)
    if arr.max() > 0:
        arr = arr * (255.0 / max(1.0, arr.max())) if arr.max() <= 1.0 else arr
    return np.clip(arr / 255.0, 0.0, 1.0)


def bbox_of(alpha: np.ndarray, thr: float = 0.35):
    ys, xs = np.where(alpha > thr)
    if len(xs) == 0:
        return None
    h, w = alpha.shape
    return [float(xs.min() / w), float(ys.min() / h), float((xs.max() - xs.min()) / w), float((ys.max() - ys.min()) / h)]


def main() -> int:
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if len(args) < 2:
        print(__doc__)
        return 2
    src = Path(args[0]).resolve()
    out_dir = Path(args[1]).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)
    if not src.exists():
        print(f"không thấy ảnh: {src}")
        return 2

    try:
        alpha = load_mask(src)
    except ImportError as e:
        print(f"thiếu Apple Vision/pyobjc ({e}) — chạy bằng .venv-vfx/bin/python trên macOS")
        return 3
    except Exception as e:  # noqa: BLE001 — mask lỗi thì báo, không đoán
        print(f"tách nền lỗi: {e}")
        return 3

    if alpha is None:
        print("model không trả mask nào (ảnh không có người?) — dùng ảnh sản phẩm với nền sạch")
        return 3

    img = Image.open(src).convert("RGB")
    if alpha.shape != (img.height, img.width):
        alpha = np.asarray(Image.fromarray((alpha * 255).astype(np.uint8)).resize(img.size, Image.BILINEAR), dtype=np.float32) / 255.0

    coverage = float((alpha > 0.35).mean())
    if coverage < 0.02:
        # mask rỗng = ảnh không có chủ thể tách được; viết file trong suốt toàn phần chỉ làm rối pipeline
        print(f"mask rỗng (chủ thể {coverage*100:.1f}% khung) — ảnh này không tách nền được, bỏ qua")
        return 3

    rgba = np.dstack([np.asarray(img, dtype=np.uint8), (np.clip(alpha, 0, 1) * 255).astype(np.uint8)])
    cut = out_dir / f"{src.stem}.cutout.png"
    Image.fromarray(rgba, mode="RGBA").save(cut)

    box = bbox_of(alpha) or [0, 0, 1, 1]
    info = {
        "src": str(src),
        "cutout": str(cut),
        "bbox": [round(v, 4) for v in box],
        # tâm chủ thể = tâm bbox; magnifier/pop-out neo vào đây
        "focal": [round((box[0] + box[2] / 2) * 100, 1), round((box[1] + box[3] / 2) * 100, 1)],
        "coverage": round(coverage, 4),
        "method": "apple-vision-person-segmentation",
    }
    (out_dir / f"{src.stem}.cutout.json").write_text(json.dumps(info, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    if "--json" in sys.argv:
        print(json.dumps(info, ensure_ascii=False))
    else:
        print(f"✓ {cut} (chủ thể {info['coverage']*100:.0f}% khung, tâm {info['focal'][0]}%/{info['focal'][1]}%)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
