# .agents — bàn làm việc của công ty một người

Bốn tầng: **anh Long** (mục tiêu, duyệt R3) → **Claude** (spec + duyệt + nghiệm thu) → **DSH headless** (thi công) → **script** (máy làm). Luật đầy đủ: `PROTOCOL.md`.

## Thư mục nào để làm gì

| Đường dẫn | Để làm gì |
|---|---|
| `.agents/tasks/` | Spec việc, một file một việc, meta có `write_scope`, `qc=`, `risk`, `timeout_min` |
| `.agents/night-queue/` | Hàng đợi ca đêm: `NN-<id>.md`, chuyển qua `.running/.done/.failed/.blocked` |
| `.agents/runs/<id>/` | Kết quả một lần chạy: `RESULT.md`, `RESULT.json`, `QC.json`, `out.txt`, `err.txt` |
| `.agents/reports/` | Báo cáo sáng, kiểm kê, sự cố, đề xuất |
| `.agents/proposals/` | Việc chờ anh duyệt (không tự thi hành) |
| `.agents/state/` | Sổ chạy `run-ledger.csv`, handoff, trạng thái SRE; `.agents/STOP` = dừng khẩn cấp |
| `.agents/config/` | Profile `dsh-headless-cc.yml`, routing model (không in bí mật) |
| `.agents/_archive/` | Tài liệu chết, kèm `INDEX.md` nói vì sao chết |
| `tools/night/` | Hàng đợi ca đêm, kiểm độc lập, báo cáo sáng |

## Sáu lệnh hay dùng

```bash
# 1. Chạy một task bằng DSH headless (ban ngày, Claude gọi)
dsh headless --patch .agents/config/dsh-headless-cc.yml - < .agents/runs/<id>/prompt.txt

# 2. Chạy lại độc lập mọi qc= của task, ghi QC.json, exit != 0 nếu đỏ
bash tools/night/verify-task.sh <id>

# 3. Kiểm RESULT.json có đúng hợp đồng không
node tools/night/result-check.mjs .agents/runs/<id>/RESULT.json

# 4. Ca đêm: xem kế hoạch trước, rồi chạy thật
bash tools/night/night-run.sh --dry-run --queue .agents/night-queue
bash tools/night/night-run.sh --queue .agents/night-queue --max-tasks 8 --max-minutes 360

# 5. Báo cáo sáng (không gọi LLM, không gửi Telegram)
node tools/night/brief.mjs --date 2026-11-13

# 6. Khoá phạm vi trước khi ghi + handoff cuối phiên
bash tools/scope-claim.sh claim <thư-mục> "<việc>"
bash tools/chat-handoff.sh new "<tiêu đề>"
```

## Luật tối thiểu

- Chỉ ghi trong `write_scope`; không sửa bộ kiểm; không lên live; R3 (đăng bài, chi tiền, xoá dữ liệu, bảo mật) chỉ anh Long duyệt.
- "Xong" = artifact + mọi `qc=` xanh ở lần chạy lại độc lập + `RESULT.json` hợp lệ. Thiếu một thứ là chưa xong.
- Fail 2 vòng thì dừng, ghi `status=failed`, không vòng 3, không nới cổng.
