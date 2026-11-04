> Đóng: 2026-11-04 13:10 +0700 — cả hai kit có bản v2-cauke, QC pass 9/9; nợ bố cục engine ghi ở TONG-HOP Lượt 16.

# Plan — Đóng nợ chất lượng F7 (big-canvas + explainer) theo hướng "câu kể"

> Mục tiêu: hai video giải thích đạt 3 tiêu chí anh Long đặt: **dễ hiểu, dễ nhìn, dễ nhớ**.
> Hướng đã chốt bằng demo: bỏ lối đọc nhãn rời, chuyển sang câu kể; chữ trên màn hình là nhãn ngắn;
> voice đọc câu; cuối video là một khung nhìn 2 giây là hiểu.
> Demo đã duyệt: `out/big-canvas/big-canvas.v2-demo.mp4` (78s, 04/11 12:31).

## Luật áp cho cả hai video

1. Mỗi cảnh một ý. Chữ trên màn hình ≤ 6 từ, là nhãn, không phải câu.
2. Đúng 3 con số neo, lặp lại ở cảnh chốt.
3. Cảnh cuối là một khung nhìn 2 giây là hiểu, không phải dòng "tóm tắt".
4. Voice đọc câu kể, không trùng chữ trên màn hình.
5. Không hậu kỳ để qua QC (cấm `zoompan`/`noise`).

## Việc

- [x] **1. Big-canvas — sửa bố cục 9:16** (4 lỗi đã đo bằng vision trên demo):
      recap bị note vàng che + 8 mục xếp dọc; node dồn góc trên trái ở cảnh 9s; chữ sát mép trái ở 47s;
      tay vẽ che chữ "Cửa" ở hook.
- [x] **2. Big-canvas — render v2 + check + qc-kit**: `hyperframes check` 0 error, qc-kit pass 9/9,
      không còn cảnh báo `text_occluded`.
- [x] **3. Explainer — viết lại kịch bản câu kể**, bỏ đoạn "Hiểu nôm na", chốt 3 con số neo
      (57 tin, 3 giờ, 20 phút), thêm voice + caption.
- [x] **4. Explainer — render v2 không grain**: `freezedetect` 0 sự kiện ở nguồn, qc-kit pass 9/9.
- [x] **5. Đóng nợ**: cập nhật `docs/F7-QUALITY-DEBT.json` sang `done`, ghi bảng so sánh cũ/mới,
      `theme-gate --strict` vẫn PASS.

## Verify

```
npx --yes hyperframes@0.8.75 check            # 0 error, 0 text_occluded
node tools/kit-gate/qc-kit.mjs <file> --kit <id>
ffmpeg -vf freezedetect=n=-60dB:d=2 -f null - # 0 sự kiện (bản giao)
node tools/kit-gate/theme-gate.mjs --strict
```

## Dừng khi

- Sửa bố cục 2 vòng vẫn còn `text_occluded` → ghi toạ độ, báo `blocked`.
- Render hỏng 2 lần liên tiếp → ghi log, báo, không đốt thêm.
