# Inbox học "cắt lớp 3D" (slot 25 · app-teardown)

Anh Long gửi link video TikTok / repo → ghi vào đây, DSH biến thành task học cho worker
(`.agents/tasks/kit25-3d-cutaway.md`). Không tự cài repo lạ khi chưa đọc license.

## Hàng chờ (anh điền)
| # | Loại | Link | Muốn học điều gì | Ngày |
|---|---|---|---|---|
| 1 |  |  |  |  |

## Tiêu chí nhận (để không học lan man)
- Repo phải có 3D thật (three.js / CSS 3D / R3F), **license rõ** (MIT/Apache OK; GPL thì không nhúng vào kit thương mại).
- Học được 1 trong 3 thứ, theo thứ tự ưu tiên:
  1. Tách lớp (explode/cutaway) từ **1 ảnh phẳng** packshot — không cần model 3D.
  2. Camera quét quanh vật thể giả 3D (parallax layer, khớp phối cảnh).
  3. HUD đo thông số neo đúng layer khi layer di chuyển.
- Không nhận: video "AI làm 3D" không có mã nguồn; repo chỉ có shader đẹp mà không có pipeline ảnh→layer.

## Nguồn DSH tự tìm trước (chờ duyệt để tải)
- CSS 3D `transform-style: preserve-3d` + `translateZ` — đủ cho explode 3–5 lớp từ ảnh đã tách nền.
- three.js `ExtrudeGeometry` / displacement map — chỉ dùng nếu thật cần khối, vì nặng và khó QC pixel.
- Kỹ thuật "layered parallax cutaway" (tách ảnh theo mask alpha bằng `cutout-packshot.mjs` đã có) — rẻ nhất, cùng engine.
