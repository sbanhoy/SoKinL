# Nợ chất lượng F7 — 2 kit anh Long đã xem và chấp nhận skip (04/11/2026)

> Anh Long xem `out/explainer/explainer.v1-sample.mp4` và `out/big-canvas/big-canvas.v1-sample.mp4` lúc 11:29 04/11/2026.
> Nhận xét nguyên văn: **"chất lượng không bằng cái cũ"**. Anh chấp nhận **skip** 2 bản này làm bằng chứng G3,
> với điều kiện phải **lưu log + ghi chú sẽ sửa lại sau**. File này là ghi chú đó.
> Trạng thái kỹ thuật vẫn là `qc-kit` pass 9/9 (đo được), nhưng **chất lượng cảm nhận chưa đạt** — không được coi là bản cuối.

## 1. Bản đã giao (đang là bằng chứng G3)

| Kit | File | Dài | LUFS | Size | Render bằng |
|---|---|---|---|---|---|
| big-canvas | `out/big-canvas/big-canvas.v1-sample.mp4` | 50,0s | −14,1 | 11,5 MB | hyperframes 0.8.75, 1.500 khung, 3m27s |
| explainer | `out/explainer/explainer.v1-sample.mp4` | 88,6s | −14,1 | 8,9 MB | hyperframes 0.8.75 + ffmpeg hậu kỳ (push-in + grain) |

Log gốc giữ ở `docs/verify/2026-11-04-f7-quality-debt/` (bc-vo, bc-align, bc-music2, bc-build3, bc-render, 3 file ffprobe).

## 2. Vì sao chất lượng thấp — phần đo được

**big-canvas**
- Không có voiceover kịch bản gốc của kit: voice sinh bằng VieNeu một take rồi cắt theo cảnh, nên nhịp đọc đều, ít nhấn.
- Nhạc là bed synth sinh tự động (`compose-synth-music`, 90 BPM, 19 bars), mỏng, không có drop thật.
- Bố cục do engine tự xếp theo `storyboard.json`; nội dung là "Cửa hàng online" (10 cảnh: hook + 8 nhánh + recap), không phải 4 nhánh như task spec gợi ý.
- `hyperframes check` còn **1 cảnh báo `text_occluded "Kênh bán"`** ở 13,89–19,44s: chữ bị ảnh pen-art che. Đã thử hạ `#pen` z-index và nâng z-index chữ, **không hết**; chưa sửa gốc.

**explainer**
- Bản giao đi qua hậu kỳ ffmpeg do em thêm để qua `noFrozenFrames`: `zoompan` push-in 6% + `noise=alls=2`. Đây là **hack kỹ thuật**, không phải thiết kế — nó làm hình mềm và có hạt.
- Kit này vốn **music-only, không voice, không caption**; bản 88,6s chạy 7 cảnh chủ đề "AI trả lời inbox" lấy nguyên từ template.
- QC lần đầu fail `loudness` (−16,5) + 9 sự kiện đứng hình; đã xử bằng loudnorm + grain thay vì sửa nhịp cảnh.

## 3. Việc phải làm khi sửa lại

| Kit | Sửa gì | Cách kiểm |
|---|---|---|
| big-canvas | Sửa `text_occluded` ở gốc (bố cục cảnh s02-web, không dùng z-index chữa cháy) · viết lại voiceover có nhấn nhá theo cảnh · nhạc có drop đúng cảnh climax thay vì bed đều | `npx hyperframes check` phải 0 error, 0 cảnh báo `text_occluded`; nghe lại 3 mốc |
| explainer | Bỏ grain, thay bằng nhịp cảnh thật (cắt ngắn cảnh tĩnh ≥2s hoặc thêm chuyển động nội dung) · cân nhắc bản có voice (dùng engine `explainer-english-learning-voice` nếu muốn) | `qc-kit` pass **không** cần grain; `hyperframes check` 0 error |
| cả 2 | Đặt tên bản mới `<id>.v2-<nhãn>.mp4`, archive bản này; **không** ghi đè để còn so sánh | `node tools/kit-gate/theme-gate.mjs --strict` vẫn PASS |

## 4. Cách theo dõi nợ này

- Task spec đã tạo: `.agents/tasks/f7-redo-big-canvas.md`, `.agents/tasks/f7-redo-explainer.md` (chưa chạy, `model=` để trống).
- Tracker in thêm mục "Nợ chất lượng": `node tools/f7-progress.mjs` đọc file `docs/F7-QUALITY-DEBT.json`.
- Khi sửa xong: đổi `status` trong `docs/F7-QUALITY-DEBT.json` sang `done` + ngày, và ghi bản mới vào bảng §11.2 của `docs/TONG-HOP-DANH-GIA-2026-11-03.md`.
