# .agents/night-queue — hàng đợi ca đêm (tách khỏi daemon cũ)

Hàng đợi riêng của `tools/night/night-run.sh` (PROTOCOL v2 §6). Tách khỏi `.agents/queue/` vì thư mục đó thuộc daemon cũ `com.sokinl.agy-worker` (cầu Gemini đã chết 09/11/2026) vẫn canh và tự chuyển file sang `.done`.

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `.agents/night-queue/NN-<id>.md` | Task chờ chạy, xếp theo tên có số thứ tự |
| `.agents/night-queue/.running/` | Task đang chạy |
| `.agents/night-queue/.done/` | Task xong, QC xanh |
| `.agents/night-queue/.failed/` | Task lỗi hoặc QC đỏ |
| `.agents/night-queue/.blocked/` | Task `risk=high`, chờ anh Long duyệt |

## Đặt việc

1. Task viết theo `.agents/task-template.md`, có `approved_by`, `write_scope`, `qc=`, `timeout_min`, `risk`.
2. Chép vào `.agents/night-queue/` với tên `NN-<id>.md` (ví dụ `01-c13-core-fix-a.md`).
3. Xem trước: `bash tools/night/night-run.sh --dry-run`; chạy thật: `bash tools/night/night-run.sh`.
4. Sáng đọc `node tools/night/brief.mjs` và `.agents/runs/<id>/RESULT.md`.

## Luật

- Mỗi task chạy đúng một lần; `risk=high` không tự chạy, chỉ chuyển `.blocked/`.
- Trước mỗi task, nếu có phiên `dsh headless` khác thì chờ tối đa 10 phút rồi vẫn chạy.
- Dừng khẩn cấp: `touch .agents/STOP`.
- Không làm việc R3 (đăng bài, chi tiền, xoá dữ liệu, bảo mật/domain/plist), không gọi `gflow`, không gửi Telegram.
