# Nhiệm vụ: sửa lỗi freeze cho 3 kit đã có mẫu

Ba kit `kids-story`, `book-summary`, `food-recipe` đã có video mẫu nhưng **QC tạch `noFrozenFrames`**: có cảnh đứng hình > 2 giây (ffmpeg freezedetect n=−60dB d=2).

## Việc phải làm (mỗi kit)

1. Mở project tại `out/<id>/sample-project/` (đây là bản dựng thật, sửa trực tiếp trong đó).
2. Tìm mọi cảnh tĩnh. Thêm chuyển động liên tục rất nhẹ để không còn khung hình nào trùng khít:
   - ảnh/khối: zoom 1.00 → 1.04–1.08 trong suốt cảnh, hoặc translate 6–12px, hoặc parallax 2 lớp;
   - nền: drift chậm hoặc grain chuyển động (không dùng grain tĩnh).
   Không đổi nội dung, chữ, thứ tự cảnh, thời lượng từng cảnh.
3. Render lại theo đúng pipeline của project (xem `scripts/render-and-verify.mjs`, giữ nguyên tham số cũ; nếu thiếu RAM thì dùng `--low-memory`).
4. Copy bản mới ra `out/<id>/master-9x16.mp4` và sinh lại `out/<id>/qc.json`:
   `node tools/kit-gate/qc-kit.mjs out/<id>/master-9x16.mp4 --kit <id> --out out/<id>/qc.json`
   Phải **PASS** (đặc biệt `noFrozenFrames`).
5. Ghi `out/<id>/hieu-chuan.md`: vòng 1 (nhịp/độ dài) và vòng 2 (chữ không tràn) đã đạt từ trước; ghi thêm vòng sửa freeze: số đo freeze trước (bao nhiêu sự kiện, ở giây nào), đã thêm gì, số đo sau (0 sự kiện).

## Luật cứng

- Không đổi lời thoại, không đổi số liệu, không đổi brand.
- Không sửa file ngoài 3 thư mục `out/kids-story/`, `out/book-summary/`, `out/food-recipe/`.
- Render fail 3 lần thì dừng và ghi lỗi đo được vào `out/<id>/hieu-chuan.md`.

## Báo xong

Ghi `.agents/runs/fix-freeze/RESULT.md` ≤ 20 dòng: mỗi kit một dòng gồm `qc verdict`, `freezeEvents`, `duration`, `file`.
