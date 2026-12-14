# Task: Quy trình v2 — đặt PROTOCOL mới, lưu trữ tài liệu chết, hàng đợi ca đêm, báo cáo sáng, sổ chạy

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=normal
approved_by=anh Long (qua Claude, lệnh 13/11/2026: "nâng cấp quy trình DSH lên chuẩn quốc tế, ưu tiên tự động hoá")
approved_at=2026-11-13T07:00+07:00
resource=normal
depends_on=
subagents=no
write_scope=.agents/PROTOCOL.md
write_scope=.agents/README.md
write_scope=.agents/WORKER.md
write_scope=.agents/_archive/2026-11-13/**
write_scope=.agents/proposals/**
write_scope=.agents/queue/README.md
write_scope=.agents/state/run-ledger.csv
write_scope=.agents/reports/incidents.md
write_scope=AGENTS.local.md
write_scope=tools/night/**
write_scope=tmp/ci/**
write_scope=.agents/runs/c13-process-v2/**
qc=test -s .agents/PROTOCOL.md && grep -q "PROTOCOL v2" .agents/PROTOCOL.md
qc=test -s .agents/_archive/2026-11-13/INDEX.md
qc=bash -n tools/night/night-run.sh && bash -n tools/night/verify-task.sh
qc=node --check tools/night/brief.mjs && node --check tools/night/result-check.mjs
qc=node --test tools/night/result-check.test.mjs
qc=bash tools/night/night-run.sh --dry-run --queue tools/night/fixtures/queue
qc=node tools/night/brief.mjs --date 2026-11-13 --out tmp/ci/brief-test.md && test -s tmp/ci/brief-test.md
qc=grep -q "PROTOCOL v2" AGENTS.local.md
qc=git diff --quiet refs/claude/pre-night-20261113 -- AGENTS.md
-->

## Mục tiêu
Đưa mô hình làm việc mới vào thực tế: **anh Long → Claude (quản lý, PC) → DSH headless (thi công, Mac) → script**. Bản quy trình mới do Claude viết sẵn; task này đặt nó vào đúng chỗ, dọn tài liệu đã chết (theo `.agents/reports/claude-2026-11-13/process-audit.md` mục 1) và dựng 3 công cụ tự động hoá còn thiếu: hàng đợi ca đêm, kiểm độc lập, báo cáo sáng. Thiết kế đã duyệt: thi công thẳng, không brainstorming.

## Input
- `.agents/inbox/claude/PROTOCOL-v2.md` (bản Claude viết — nội dung giữ NGUYÊN VĂN, chỉ được sửa lỗi đường dẫn nếu sai thực tế và ghi lại trong RESULT)
- `.agents/reports/claude-2026-11-13/process-audit.md` + `.json`
- `~/claude-bridge/run-task.sh`, `~/claude-bridge/verify-task.sh`, `~/claude-bridge/wait-task.sh` (cầu Claude đang dùng đêm nay — đọc để kế thừa cách gọi `dsh headless`, KHÔNG sửa các file đó)
- `.agents/task-template.md`, `.agents/result.schema.json`, `tools/itops/daily-brief.mjs` (có sẵn, chưa ai gọi)

## Việc phải làm
1. **Đặt PROTOCOL v2**: `git mv .agents/PROTOCOL.md .agents/_archive/2026-11-13/PROTOCOL-v1-gemini.md` rồi chép `.agents/inbox/claude/PROTOCOL-v2.md` thành `.agents/PROTOCOL.md`.
2. **Lưu trữ tài liệu chết** (dùng `git mv` nếu file được git theo dõi, `mv` nếu không; KHÔNG xoá): `.agents/HANDOFF-PROTOCOL.md`, `.agents/WORKERS-ALLOCATION.md`, `.agents/LANES.md`, `.agents/GEMINI-PROVIDER.md`, bản cũ của `.agents/README.md` và `.agents/WORKER.md` → `.agents/_archive/2026-11-13/`. Viết `.agents/_archive/2026-11-13/INDEX.md`: mỗi file 1 dòng (tên cũ · vì sao chết · thay bằng gì). Trước khi chuyển: `grep -rn` tên từng file trong `tools/`, `.agents/bin/`, `AGENTS.md`, `AGENTS.local.md`; chỗ nào script còn ĐỌC file đó lúc chạy thì KHÔNG chuyển file ấy, ghi lý do vào INDEX.
3. **Viết lại ngắn**: `.agents/README.md` (≤ 50 dòng: sơ đồ 4 tầng, thư mục nào để làm gì, 6 lệnh hay dùng) và `.agents/WORKER.md` (≤ 40 dòng: hợp đồng cho DSH headless khi nhận task — đọc task, chỉ ghi trong `write_scope`, chạy `qc=`, ghi `RESULT.md` + `RESULT.json`, không sửa bộ kiểm, fail 2 vòng thì dừng, không việc R3).
4. **Con trỏ trong `AGENTS.local.md`**: thêm mục cuối "### 19. Mô hình 3 tầng + PROTOCOL v2 (2026-11-13, lệnh anh Long)" ≤ 12 dòng: ai là ai, đọc `.agents/PROTOCOL.md`, bậc rủi ro R0–R3, cầu worker Gemini/PROTOCOL v1 đã lưu trữ, headless thì người giao việc là Claude. KHÔNG sửa `AGENTS.md` (cần anh duyệt): thay vào đó viết `.agents/proposals/AGENTS-md-v2.md` — bản đề xuất sửa `AGENTS.md` §0, §0.2 mục 6, §10 cho khớp mô hình mới, dạng "đoạn cũ → đoạn mới", ≤ 60 dòng, để anh duyệt sau.
5. **`tools/night/verify-task.sh <task.md|id>`**: chạy lại độc lập mọi dòng `qc=` trong meta của task (mỗi lệnh có trần 15 phút bằng `perl alarm`), in PASS/FAIL từng lệnh, ghi `.agents/runs/<id>/QC.json`, exit ≠ 0 nếu có FAIL.
6. **`tools/night/result-check.mjs <RESULT.json>`** + test `result-check.test.mjs` (`node:test`): hợp lệ khi `status` ∈ `done|failed|blocked`, có `files` (mảng), có `qc` (mảng các `{cmd,status}`); in lý do khi sai; exit 0/1.
7. **`tools/night/night-run.sh [--queue .agents/queue] [--max-tasks 8] [--max-minutes 360] [--dry-run]`**: lấy các `*.md` trong hàng đợi theo thứ tự tên; với mỗi task: nếu có `.agents/STOP` thì dừng; đọc `timeout_min` và `risk` từ meta (`risk=high` → KHÔNG chạy, chuyển `.agents/queue/.blocked/`, ghi "cần anh duyệt"); chuyển task sang `.agents/queue/.running/`; gọi `dsh headless` đúng cách cầu Claude đang gọi (đường dẫn tuyệt đối tới CLI, `--patch .agents/config/dsh-headless-cc.yml`, prompt qua stdin, trần thời gian bằng `perl alarm`, stdout/stderr tách file trong `.agents/runs/<id>/`); xong thì chạy `verify-task.sh` + `result-check.mjs`; ghi 1 dòng vào `.agents/state/run-ledger.csv` (`id,started,finished,sec,exit,result_status,qc_pass,qc_total,note`); chuyển task sang `.done/` hoặc `.failed/`; lỗi thì ghi lý do và chạy task kế (không thử lại trong cùng đêm). Hết hàng đợi hoặc chạm trần → gọi `brief.mjs`. `--dry-run`: chỉ in kế hoạch (task nào, trần bao lâu, bậc rủi ro), không gọi LLM, không chuyển file. Kèm `tools/night/fixtures/queue/` gồm 2 task mẫu (1 thường, 1 `risk=high`) để `--dry-run` chứng minh được nhánh chặn R3.
8. **`tools/night/brief.mjs [--date YYYY-MM-DD] [--out <file>]`** → mặc định `.agents/reports/brief-<ngày>.md` (≤ 60 dòng), các mục: (1) việc chạy trong 24h từ `run-ledger.csv` (xong/lỗi/bị chặn, thời gian); (2) QC đỏ; (3) sức khoẻ: `GET http://127.0.0.1:4317/api/health` + `/api/queue`, tỉ lệ job dựng thành công 24h và 7 ngày từ `.studio/jobs/*.json`; (4) đĩa trống (`df`), cảnh báo < 10 GB; (5) LaunchAgent `com.sokinl.*` có exit ≠ 0 lần chạy gần nhất; (6) kết quả CI gần nhất (`tmp/ci/ci-report.json` nếu có); (7) "Chờ anh duyệt": task trong `.agents/queue/.blocked/` + file trong `.agents/proposals/`. Không gửi Telegram, không gọi LLM.
9. **Ghi sổ đêm nay**: khởi tạo `.agents/state/run-ledger.csv` (có dòng tiêu đề) và nạp các run `c13-*` đã có trong `.agents/runs/` (đọc `started`, `finished`, `exit`, `RESULT.json`/`QC.json` nếu có).
10. **`.agents/queue/README.md`** (≤ 25 dòng: cách xếp task ca đêm, quy ước tên `NN-<id>.md`, các thư mục `.running/.done/.failed/.blocked`) và `tools/night/README.md` (≤ 40 dòng) kèm file MẪU `tools/night/com.sokinl.night-run.plist.example` (chạy 23:30 hằng ngày) — CHỈ là file mẫu, KHÔNG cài vào `~/Library/LaunchAgents`, KHÔNG `launchctl load` (thêm LaunchAgent là việc anh duyệt).
11. **`.agents/reports/incidents.md`**: tạo file với khuôn 5 dòng/sự cố và ghi sự cố đầu tiên: "2026-11-13 · S2 · token Command Code bị in ra trong kết quả lệnh của phiên Claude trên PC do lệnh che bí mật không bắt được giá trị xuống dòng · ảnh hưởng: token nằm trong transcript cục bộ · khắc phục: cần anh xoay token; quy tắc mới: không `cat` file cấu hình có khoá · chặn tái diễn: cổng `secrets` trong CI + PROTOCOL v2 §9". KHÔNG ghi giá trị token.

## Acceptance
- [ ] 9 lệnh `qc=` pass. Dòng cuối kiểm `AGENTS.md` KHÔNG bị sửa.
- [ ] RESULT liệt kê: file đã lưu trữ (và file KHÔNG lưu trữ kèm lý do), output của `night-run.sh --dry-run`, 10 dòng đầu của `tmp/ci/brief-test.md`.

## Ràng buộc
- Bash chạy được trên macOS (không `timeout`, không GNU-only). Không thêm thư viện, không `npx`.
- Không sửa `AGENTS.md`, `COORDINATION.md`, `tools/youtube/**`, `sokinl-ai/**`, plist, không cài LaunchAgent, không gửi Telegram, không chạy `night-run.sh` thật (chỉ `--dry-run`).
- Không in giá trị bí mật ở bất kỳ đâu. Thời gian tối đa 45 phút.
