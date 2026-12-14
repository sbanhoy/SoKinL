# Task: P18 (R0) — khảo sát: DSH headless ghi số token ở đâu

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=20
risk=normal
approved_by=anh Long ("Giao đợt 2" — sửa lỗi DSH đợt 2, 24/11/2026)
approved_at=2026-11-24T19:00+07:00
resource=light
subagents=no
write_scope=.agents/reports/p18-token-source.md
write_scope=.agents/runs/p18-token-source/**
qc=test -f .agents/reports/p18-token-source.md
qc=test "$(wc -l < .agents/reports/p18-token-source.md)" -le 60
qc=grep -q '^## Kết luận' .agents/reports/p18-token-source.md
qc=grep -q '^## Đề xuất' .agents/reports/p18-token-source.md
qc=! grep -Eiq '(sk-[A-Za-z0-9]{12,}|bearer [A-Za-z0-9._-]{12,}|authorization:)' .agents/reports/p18-token-source.md
-->

## Bối cảnh
Sổ `.agents/state/token-usage.csv` chết từ 09/11; `.agents/runs/*/out.txt` chỉ có câu trả lời cuối, không có số token (lỗi P18). Muốn wrapper `run-task.sh` ghi token + chi phí mỗi run thì phải biết DSH headless (`/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh headless`) lưu số đó ở đâu. Việc này CHỈ ĐỌC và viết báo cáo.

## LUẬT BẢO MẬT (bắt buộc)
- KHÔNG `cat`/in nội dung file cấu hình hay file có khoá: `.agents/config/*.yml`, `.env*`, `~/.dsh/**/*.yml`, `auth*`, `*token*`, `*credential*`. Với các file đó chỉ được in TÊN khoá (`grep -o '^[a-zA-Z_]*:'`) hoặc đếm.
- KHÔNG mở `err.txt`/`prompt.txt` của các run.
- Trong báo cáo chỉ ghi đường dẫn, tên khoá JSON và con số; không chép chuỗi nào trông như khoá/token.

## Việc phải làm
1. Tìm nơi DSH lưu phiên headless và số liệu dùng: gợi ý `~/.dsh/` (vd `storages/`, `sessions/`, log), `dsh headless --help`, `dsh --help` (chỉ đọc help, không chạy phiên mới). Lần theo phiên ứng với một run gần đây, ví dụ run `p13-ledger-sync` chạy 24/11 18:34:40–18:37:20.
2. Xác định: file nào, định dạng gì (JSONL/JSON/SQLite), tên khoá chứa token vào/ra/cache và chi phí (nếu có), cách nối một run trong `.agents/runs/<id>` với phiên DSH (theo thời gian, session id, cwd…).
3. Thử đọc số token của run `p13-ledger-sync` và ghi con số vào báo cáo làm bằng chứng.
4. Viết `.agents/reports/p18-token-source.md` (≤ 60 dòng) với đúng các mục: `## Nguồn tìm thấy`, `## Cách nối run với phiên`, `## Bằng chứng (run p13-ledger-sync)`, `## Kết luận`, `## Đề xuất` (cách wrapper lấy số sau mỗi run, 3–6 dòng, kèm lệnh mẫu không lộ khoá). Không tìm thấy thì nói thẳng ở `## Kết luận` và liệt kê đã tìm ở đâu.

## Cấm
Chỉ ghi trong `write_scope`. Không chạy phiên DSH mới, không sửa cấu hình, không restart, không commit.

## Acceptance (đo được)
- [ ] 5 `qc=` đều PASS
- [ ] Báo cáo có số token thật của run p13-ledger-sync, hoặc nói rõ vì sao không lấy được
- [ ] RESULT.md có mục `Lệch spec`; RESULT.md + RESULT.json ở `.agents/runs/p18-token-source/`
