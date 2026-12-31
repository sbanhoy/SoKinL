"""Chép TOÀN BỘ lời thành chữ, mốc thời gian TỪNG CHỮ (tinyasr, tiếng Việt; anh Long bỏ whisper 30/12/2026).

Dùng (trên VPS, trong ~/mth-env): python3 chep_loi.py --wav <sach48.wav> --out <thư mục> [--prompt <file từ vựng>]
Ra:
  loi_tho.json  {"nguon", "model", "prompt", "words": [{"i", "w", "t0", "t1", "p"}]}  (giây trên nguồn, i = số thứ tự từ 0; p = 0.4 khi hai lượt nghe khác nhau, 1.0 khi trùng)
  loi_tho.txt   bản đọc: mỗi dòng một khúc, mỗi chữ kèm số [i] để chọn giữ/bỏ
Không sửa chữ ở bước này: chữ là chữ máy nghe được.
"""
import argparse
import json
import sys
from pathlib import Path


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--wav", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--prompt", help="file chữ: tên riêng, thuật ngữ (gợi ý cho máy nghe)")
    a = ap.parse_args()

    import faster_whisper  # tên gói giữ cho kit cũ; ruột phải là tinyasr
    if "tinyasr" not in faster_whisper.__version__:
        sys.exit("môi trường này còn whisper thật: chạy trên VPS, hoặc cài tools/nghe-tinyasr/cai.sh")
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    prompt = Path(a.prompt).read_text(encoding="utf-8").strip() if a.prompt else None

    # Đưa CẢ FILE một lần: tinyasr tự cắt ở chỗ nghỉ; chia khúc 20 s như hồi whisper thì sai nhiều hơn (30/12: 12,7 -> 14,1 %).
    segs, _ = faster_whisper.WhisperModel().transcribe(a.wav, language="vi", word_timestamps=True, initial_prompt=prompt)
    words, lines = [], []
    for s in segs:
        row = []
        for w in s.words:
            words.append({"i": len(words), "w": w.word.strip(), "t0": round(w.start, 3), "t1": round(w.end, 3), "p": w.probability})
            row.append("[%d]%s" % (len(words) - 1, w.word.strip()))
        lines.append("%7.2f  %s" % (s.start, " ".join(row)))
    if not words:
        sys.exit("không nghe ra chữ nào: kiểm lại file tiếng")
    json.dump({"nguon": a.wav, "model": "tinyasr", "prompt": prompt, "words": words},
              open(out / "loi_tho.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    (out / "loi_tho.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")
    nghi = [w for w in words if w["p"] < 0.5]
    print("%d chữ, %d khúc; %d chữ hai lượt nghe khác nhau, phải soát: %s" % (
        len(words), len(lines), len(nghi), " ".join("[%d]%s" % (w["i"], w["w"]) for w in nghi)))


if __name__ == "__main__":
    main()
