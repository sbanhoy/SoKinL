# Task: xoá cache app Gemini (R3, anh Long duyệt 26/11)

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=10
risk=R3
approved_by=anh
approved_at=2026-11-26T19:20+07:00
resource=normal
depends_on=
subagents=no
constitution=
write_scope=~/Library/Caches/com.google.GeminiMacOS/**
write_scope=.agents/runs/gemini-cache-2611/**
qc=bash tools/night/checks/check-gemini-cache-2611.sh
-->

## Ngoại lệ luật "không xoá file" (đọc kỹ)
Luật 1 của wrapper và lệnh 13/11 cấm xoá file. Anh Long ra lệnh trực tiếp trong chat 26/11/2026 19:2x: "Không xoá cache app ngoại trừ gemini (giao DSH làm)". Task này được xoá **đúng một thư mục** `~/Library/Caches/com.google.GeminiMacOS/`. Mọi đường dẫn khác vẫn cấm xoá như cũ.

## Mục tiêu
Giải phóng ~200 MB. Hiện trạng (19:20): `Updates/` 170 MB, `Logs/` 22 MB, `Gemini/` 8,7 MB, `Cache.db*` 2,5 MB, `WebKit/` 0,2 MB. App Gemini đang chạy nền (GeminiAppLauncher giữ mở 1 file trong `Logs/`).

## Việc phải làm
1. Ghi danh sách trước khi xoá: `du -sk` từng mục con → `.agents/runs/gemini-cache-2611/truoc.txt`.
2. Xoá nội dung bên trong `~/Library/Caches/com.google.GeminiMacOS/`, **bỏ qua file đang mở** (kiểm bằng `lsof`). Giữ lại chính thư mục gốc.
3. KHÔNG tắt, kill hay khởi động lại app Gemini. KHÔNG đụng cache Brave, Zalo, CamScanner hay bất kỳ app nào khác.
4. Ghi `.agents/runs/gemini-cache-2611/da-xoa.txt`: mỗi dòng `<MB> <đường dẫn>` cho mục đã xoá, `BỎ <đường dẫn> (đang mở)` cho mục bỏ qua; dòng cuối ghi tổng MB đã xoá.

## Acceptance
- [ ] `qc=` PASS: thư mục Gemini cache ≤ 40 MB; 4 cache Brave/Zalo/CamScanner còn nguyên; `da-xoa.txt` có tổng MB.
- [ ] RESULT.md có mục **Lệch spec**.
