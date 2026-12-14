# Task: mwg-ime-A — Enter gửi sớm khi đang gõ bằng bộ gõ (CÓ tài liệu tham khảo)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=25
risk=low
approved_by=anh Long (chat 14/11/2026: "Làm bước 2")
approved_at=2026-11-14T22:20+07:00
resource=light
subagents=no
write_scope=work/2026-11-14-mwg-ab/A/studio-next.js
write_scope=work/2026-11-14-mwg-ab/A/RESULT.md
write_scope=.agents/runs/mwg-ime-A/**
qc=node tools/studio-ci/checks/check-ime-enter.mjs --file work/2026-11-14-mwg-ab/A/studio-next.js --orig work/2026-11-14-mwg-ab/orig/studio-next.js --out work/2026-11-14-mwg-ab/A/qc.json
-->

## Bối cảnh
Trang studio-next: người dùng gõ tiếng Việt có dấu bằng bộ gõ (IME) trên iPhone, Android, macOS. Khi chữ đang ghép (gạch chân), phím Enter dùng để xác nhận chữ. Hiện 4 chỗ bắt Enter gửi ngay lúc đó → gửi thiếu/sai chữ cuối.

## Việc
Sửa file `work/2026-11-14-mwg-ab/A/studio-next.js` (bản chép, KHÔNG phải trang đang chạy) tại 4 chỗ:
- `sayIn.addEventListener("keydown", …)` (~dòng 2396)
- `wsIn.addEventListener("keydown", …)` (~dòng 2816)
- `popInp.addEventListener("keydown", …)` (~dòng 4162)
- `commentInput.addEventListener("keydown", …)` (~dòng 5394)

Yêu cầu:
1. Đang gõ dở bằng bộ gõ mà bấm Enter → KHÔNG gửi, đúng trên Chrome, Firefox và **cả Safari (Mac + iPhone)**.
2. Enter bình thường vẫn gửi như cũ; giữ nguyên hành vi Shift+Enter, Ctrl/Cmd+Enter, Escape.
3. Giữ dạng `X.addEventListener("keydown", <hàm>)` ở 4 chỗ (bộ kiểm tìm theo mẫu này). Được thêm 1 hàm phụ dùng chung; nếu cần listener `compositionstart`/`compositionend` thì gắn trên chính ô đó.
4. Sửa tại chỗ bằng lệnh sửa nhỏ từng đoạn. **KHÔNG ghi lại cả file** (6091 dòng — ghi cả file sẽ bị cắt, phiên chết). Không tái cấu trúc, không đụng chỗ khác.
5. **Đọc trước** tài liệu `work/2026-11-14-mwg-ab/A/guide-ime-safe-enter-submit.md` (hướng dẫn của nhóm Chrome) và làm theo.

## Kiểm
Chạy lệnh `qc=`. Chỉ đọc các dòng `FAIL`/`TÓM TẮT`. KHÔNG đọc mã nguồn bộ kiểm, KHÔNG sửa bộ kiểm. Tối đa 3 vòng sửa–kiểm.

## RESULT
Ghi `work/2026-11-14-mwg-ab/A/RESULT.md` ≤ 30 dòng: cách sửa (1–2 câu), đoạn diff 4 chỗ, dòng TÓM TẮT của qc, số vòng sửa–kiểm.
Chỉ làm trong thư mục `A/`. Không đăng, không release.
