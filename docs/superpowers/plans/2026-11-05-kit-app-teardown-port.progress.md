# Progress — P2 port app-teardown

- 2026-11-05 22:14 — Bắt đầu: cả 2 cầu worker chết (Gemini chưa đăng nhập Antigravity, beam:free hết hạn mức reset 07:00) → làm native, đúng như P1.
- 22:15 — Khung kit copy từ `kits/kit-kinetic-type`; packshot `device-core.png` 1200×1200 alpha từ template gốc.
- 22:16 — Nhạc CC0 tự sinh: 96 BPM, 6 bar = 15,00s, key Dm, drop bar 2 và 4; loudnorm −14 LUFS / TP −2,5 dBFS.
- 22:17 — 5 cảnh + 3 style viết xong (390 dòng JS, 300 dòng CSS). Lỗi tự phát hiện ở frame đầu:
  `.at-macro-shot` thiếu `margin-left:-450px` nên ảnh lệch nửa khung phải; spec dài "Buồng hơi kép" tràn mép.
- 22:20 — `hyperframes check` fail 19 lỗi: vignette phủ lên chữ (hạ z-index xuống dưới stage), nhãn lớp 3D chồng nhau
  (đánh dấu `data-layout-allow-overlap` + `allow-occlusion`), lưới tràn canvas (`data-layout-allow-overflow`). → 0 lỗi.
- 22:25 — Render #1: 15,0s, 1080×1920, −14 LUFS, không khung đen. Soi vision: cảnh exploded quá tối, khó phân biệt lớp.
- 22:27 — Tăng sáng mặt lớp (`color-mix(surface 82%, accent 18%)` + viền accent 48%), archive bản #1 vào `renders/history/`.
- 22:29 — Render #2 PASS toàn bộ check; ảnh full-res xác nhận 5 lớp đọc được, HUD rõ, outro đủ.
- 22:31 — Studio: 40 kit, `POST /api/projects` 201 cho `lab-steel` / `studio-warm` / `neon-teardown`,
  `index.html` của từng project nhận đúng `data-style`. Đã xoá 3 project test.
- Cổng: theme-gate 40/40 PASS · power-gate PASS · impeccable PASS (2 finding thẩm mỹ, 0 lỗi a11y).

## Còn lại (không chặn)
- `renders/master-9x16.mp4` hiện là bản giao; bản #1 nằm trong `renders/history/` để so.
- Chưa làm: ảnh poster (make-cover) và `out/` package như kit khác — chỉ cần khi giao khách.
