# Vòng góp ý — DSH tự vào xem, tự lên kế hoạch, anh duyệt thì làm

Từ 2026-10-31. Người dùng nhận bản free; đổi lại họ góp ý. Vòng này là chỗ DSH **không được quên**.

## Đường đi của một góp ý

```
người dùng  →  studio feedback "..."   ─┬→  ~/.studio/feedback/inbox.jsonl   (nguồn DSH đọc)
                                        └→  Telegram channel (anh nhìn thấy ngay)
                                                    ↓
DSH: tools/feedback-digest.sh  →  phân loại  →  kế hoạch  →  báo anh  →  anh duyệt  →  làm  →  báo lại kênh
```

## Việc của DSH (mỗi lần vào xem)

1. `bash tools/feedback-digest.sh` — chỉ in mục **chưa xử lý** (cursor `.agents/state/feedback-seen`).
2. Phân loại từng mục: `bug` · `thiếu tính năng` · `chất lượng video` · `khó cài` · `khen` · `không rõ`.
3. Gom các mục cùng gốc thành **1 phiếu việc**, không mỗi góp ý một task.
4. Báo anh: góp ý gì · bao nhiêu người · đề xuất sửa gì · tốn bao lâu. **Không tự làm trước khi anh duyệt.**
5. Anh duyệt → giao worker/script → verify → trả lời trên kênh (người góp ý thấy mình được hồi đáp).
6. `bash tools/feedback-digest.sh --mark` — đánh dấu đã xử lý.

## Luật

- Góp ý **không** phải mệnh lệnh: cùng một ý từ 1 người thì ghi nhận, từ ≥3 người thì đáng sửa ngay.
- Không hứa hẹn thay anh. Câu trả lời trên kênh chỉ nêu việc **đã làm được**.
- Góp ý có dữ liệu riêng tư (số điện thoại, tên khách) → xoá khỏi bản ghi trước khi báo cáo.
- Hộp góp ý trống là chuyện tốt, không phải lý do để bịa việc.

## Nhịp

- Mỗi phiên làm việc mới: chạy digest 1 lần ở đầu phiên.
- Nhịp định kỳ (**mỗi sáng 8:00**), 2 việc:
  1. `bash tools/feedback-digest.sh` — có góp ý mới thì báo anh.
  2. `node studio-cli/bin/studio.mjs tts update --check --json` — VieNeu có bản mới thì báo anh. **Không tự nâng cấp**; nâng cấp bằng `studio tts update --smoke` sau khi anh đồng ý.
- Cuối tuần: 1 bản tổng hợp — cái gì đã sửa, cái gì chờ duyệt, cái gì bỏ.

## Lệnh

```bash
bash tools/feedback-digest.sh          # xem mục mới
bash tools/feedback-digest.sh --all    # xem 30 mục gần nhất
bash tools/feedback-digest.sh --mark   # xem + đánh dấu đã xử lý
```
