# tools/night — hàng đợi ca đêm, kiểm độc lập, báo cáo sáng

Ba việc: chạy task đã xếp hàng lúc đêm, kiểm lại kết quả bằng máy, sáng in một báo cáo ngắn. Luật nền: `.agents/PROTOCOL.md` §6.

## Lệnh

```bash
# 1. Xem kế hoạch trước (không gọi LLM, không chuyển file)
bash tools/night/night-run.sh --dry-run --queue .agents/night-queue

# 2. Chạy thật: tối đa 8 task, 360 phút, dừng nếu có .agents/STOP
bash tools/night/night-run.sh --queue .agents/night-queue --max-tasks 8 --max-minutes 360

# 3. Chạy lại độc lập mọi qc= của một task, ghi .agents/runs/<id>/QC.json
bash tools/night/verify-task.sh <id|đường/dẫn/task.md>

# 4. Kiểm RESULT.json đúng hợp đồng (status, files[], qc[{cmd,status}])
node tools/night/result-check.mjs .agents/runs/<id>/RESULT.json

# 5. Báo cáo sáng, mặc định .agents/reports/brief-<ngày>.md
node tools/night/brief.mjs --date 2026-11-13
```

## Hành vi của `night-run.sh`

- Lấy `*.md` trong hàng đợi theo thứ tự tên, mỗi task chạy đúng một lần.
- Trước mỗi task: nếu còn phiên `dsh headless` khác đang chạy (pgrep hoặc pid sống trong `.agents/runs/*/pid`), chờ tối đa 10 phút rồi vẫn chạy; `--dry-run` in rõ tình trạng này.
- `risk=high` hoặc `risk=R3` → không chạy, chuyển `.blocked/<tên>.md` + file lý do, chờ anh Long duyệt.
- Chuyển task sang `.running/`, gọi `dsh headless --patch .agents/config/dsh-headless-cc.yml`, prompt qua stdin, stdout/stderr vào `.agents/runs/<id>/`, trần `timeout_min` bằng `perl alarm`.
- Xong: `verify-task.sh` + `result-check.mjs`; ghi 1 dòng `.agents/state/run-ledger.csv`; chuyển `.done/` hoặc `.failed/`; lỗi thì chạy task kế, không thử lại trong đêm.
- Hết hàng đợi hoặc chạm trần thì gọi `brief.mjs`.
- Không làm việc R3, không gọi `gflow`, không gửi Telegram, không restart dịch vụ.

## Chạy tay một task ban ngày

Ba lệnh, không cần hàng đợi và không cần LaunchAgent:

```bash
# 1. Đặt task đã có approved_by vào hàng đợi (tên có số thứ tự)
cp .agents/tasks/<id>.md .agents/night-queue/01-<id>.md

# 2. Chạy hàng đợi (chỉ task đó), trần thời gian như task khai
bash tools/night/night-run.sh --max-tasks 1 --max-minutes 60

# 3. Kiểm độc lập: chạy lại mọi qc= + kiểm RESULT.json
bash tools/night/verify-task.sh <id> && node tools/night/result-check.mjs .agents/runs/<id>/RESULT.json
```

## Dừng khẩn cấp

```bash
touch .agents/STOP   # night-run.sh dừng ngay trước task kế (kể cả đang chờ phiên khác)
```

Gỡ chặn: `rm .agents/STOP`. Không dùng `kill` cả cây tiến trình trừ khi một task đã treo quá `timeout_min`.

## Fixtures

`tools/night/fixtures/queue/` có 3 task mẫu: `01-demo-thuong.md` (risk=normal), `02-demo-high.md` (risk=high) và `03-demo-r3.md` (risk=R3). Dùng để chứng minh `--dry-run` in đúng cả nhánh chạy và nhánh chặn R3.

## LaunchAgent — CHỈ file mẫu

`com.sokinl.night-run.plist.example` là mẫu chạy 23:30 hằng ngày. **Không** chép vào `~/Library/LaunchAgents`, **không** `launchctl load`: thêm LaunchAgent là việc anh Long duyệt (§PROTOCOL v2 R3).
