# Task: P07 lớp 1 — fallback-result.mjs tự ghi RESULT khi DSH chết giữa chừng

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=25
risk=normal
approved_by=anh Long ("OK, tiến hành đi em. Giao việc đơn giản cho DSH" — sửa 25 lỗi DSH, 24/11/2026)
approved_at=2026-11-24T18:30+07:00
resource=light
subagents=no
write_scope=tools/night/fallback-result.mjs
write_scope=.agents/runs/p07-fallback-result/**
qc=bash tools/night/checks/check-fallback-result.sh
qc=node --check tools/night/fallback-result.mjs
-->

## Bối cảnh
DSH headless hay chết giữa chừng (maxTokens, timeout) mà không để lại RESULT, nên quản lý không biết run đó ra sao (lỗi P07). Tool này sẽ được quản lý gắn vào cuối wrapper `run-task.sh` (việc gắn KHÔNG thuộc task này).

## LUẬT LÀM VIỆC
- KHÔNG sửa `tools/night/checks/check-fallback-result.sh` — chỉ chạy, đọc dòng `FAIL`.
- Node thuần ESM, không cài package. Viết gọn (< 150 dòng). Được `import { checkResult } from "./result-check.mjs"` (file đó export hàm `checkResult(doc) → {ok, errors}`); không sửa result-check.mjs.
- **Bảo mật:** tool được đọc `out.txt`/`err.txt` CHỈ để dò mẫu, tối đa 256 KB cuối mỗi file, và TUYỆT ĐỐI không chép chữ nào của hai file đó vào RESULT.json/RESULT.md hay stdout. Bản thân worker cũng không mở err.txt/out.txt của run thật nào.

## Việc phải làm
Viết `tools/night/fallback-result.mjs`, CLI: `node tools/night/fallback-result.mjs <runDir>`.
1. Không có tham số → in cách dùng, exit 2.
2. `<runDir>/exit` không tồn tại (run còn chạy) → in 1 dòng, không ghi gì, exit 3.
3. `RESULT.json` có và hợp lệ theo `checkResult` → không đụng gì, exit 0.
4. `RESULT.json` có nhưng parse lỗi hoặc không hợp lệ → đổi tên thành `RESULT.invalid.json` (rename, không xoá), reason = `invalid_result`.
5. Không có RESULT.json → phân loại reason theo thứ tự:
   - exit = 142 (perl alarm, SIGALRM) → `timeout`
   - out.txt hoặc err.txt có `"stopReason":"max_tokens"` hoặc `stop_reason":"max_tokens"` (cho phép khoảng trắng quanh dấu `:`) → `max_tokens`
   - exit ≠ 0 → `crash`
   - exit = 0 → `no_result`
6. Ghi `RESULT.json` (JSON 2 dấu cách) với ít nhất: `status:"failed"`, `source:"wrapper-fallback"`, `reason`, `exit` (số hoặc null), `files: []`, `qc: []`, `at` (ISO time). Phải qua `checkResult`.
7. Nếu chưa có `RESULT.md` thì ghi bản ngắn (≤ 8 dòng): `status=failed`, `source=wrapper-fallback`, `reason=…`, `exit=…`, 1 dòng gợi ý theo reason (timeout → tăng timeout hoặc chia nhỏ; max_tokens → chia nhỏ task; crash/no_result → xem err.txt bằng tay). Đã có RESULT.md (worker viết) thì KHÔNG ghi đè.
8. In 1 dòng: `fallback: <runDir> reason=<reason>`; exit 0.

## Cấm
Chỉ ghi trong `write_scope`. Không sửa `~/claude-bridge/**`, không sửa result-check.mjs hay bộ kiểm, không chạy tool lên thư mục run thật, không commit.

## Acceptance (đo được)
- [ ] `bash tools/night/checks/check-fallback-result.sh` → `KẾT LUẬN: PASS 9/9`
- [ ] `node --check` sạch
- [ ] RESULT.md + RESULT.json ở `.agents/runs/p07-fallback-result/`
