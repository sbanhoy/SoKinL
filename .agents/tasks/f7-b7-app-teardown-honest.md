# Task: F7-B7 — app-teardown: bỏ thông số bịa khỏi mẫu G3

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=normal
approved_by=lead
resource=render
depends_on=f7-b0b-app-teardown
subagents=no
approved_at=2026-11-03T18:05+07:00
write_scope=out/app-teardown/**
write_scope=kits/kit-samples-1103/app-teardown/**
qc=node tools/kit-gate/qc-kit.mjs out/app-teardown/app-teardown.v5-honest.mp4 --kit app-teardown
-->

## Vấn đề

Bản `out/app-teardown/app-teardown.v4-render.mp4` đang hiện HUD **"NPU 850 TOPS · 4nm FinFET · 1.2 TB/s · 24.990.000 ₫"**, lấy từ
`kits/kit-samples-1103/app-teardown/template/data/product.json` (dữ liệu ví dụ của engine). Đây là số bịa cho một sản phẩm không tồn tại.
Video mẫu G3 không được chứa số bịa như thật.

## Việc phải làm

1. Sửa `kits/kit-samples-1103/app-teardown/template/data/product.json`:
   - `category`: thêm rõ `MẪU DEMO · KHÔNG PHẢI SẢN PHẨM THẬT`.
   - Bỏ `price` (hoặc để `"—"`).
   - `specs[].value`: thay số bằng mô tả định tính, ví dụ "Tiến trình: quang khắc hiện đại", "Hiệu năng: tối ưu cho AI biên",
     "Băng thông: cao", "Tản nhiệt: buồng hơi kép". Không để lại bất kỳ số nào chưa có nguồn.
   - Thêm 1 dòng disclosure hiển thị trên hình (outro hoặc footer HUD): `SỐ LIỆU MINH HOẠ · MẪU DEMO`.
2. Render lại bằng `render-and-verify.mjs` (không `--skip-check`).
3. Xuất `out/app-teardown/app-teardown.v5-honest.mp4`; chuyển `v4-render.mp4` vào `out/app-teardown/archive/`.
4. `node tools/kit-gate/qc-kit.mjs out/app-teardown/app-teardown.v5-honest.mp4 --kit app-teardown` → PASS.

## Acceptance (đo được)

- [ ] `grep -E "[0-9]+ ?(TOPS|TB/s|nm|₫)"` trong `product.json` = 0 hit.
- [ ] Trong video có chữ `MẪU DEMO` (chứng minh bằng 1 snapshot ở `RESULT.md`).
- [ ] File giao 1080×1920, 30/1, 12–15s, `qc-kit` PASS 9/9.
- [ ] Chỉ còn 1 mp4 (bản v5) ở gốc `out/app-teardown/`; bản v4 nằm trong `archive/`.

## Dừng khi

- Sau 2 vòng vẫn còn số bịa hiện trên hình → dừng, ghi rõ cảnh nào, không báo xong.

## Luật chạy (bắt buộc, thêm 19:05)

- **Không được kết thúc task khi chưa có file giao + `qc-kit` PASS.** Không viết "hệ thống sẽ tự thông báo khi xong".
- Mọi lệnh dài (voice, align, render) chạy **foreground**. Nếu buộc phải chạy nền thì phải tự `sleep 30` rồi kiểm file,
  lặp lại trong cùng lượt, tới khi có artifact rồi mới kết luận.
- Trả kết quả cuối chỉ khi: (a) đã đạt Acceptance, hoặc (b) ghi `status: blocked` + lý do cụ thể + lệnh đã chạy.
