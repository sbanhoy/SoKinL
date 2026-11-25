# Đề xuất sửa `AGENTS.md` cho khớp PROTOCOL v2

Trạng thái: **chờ anh Long duyệt**. Task `c13-process-v2` KHÔNG sửa `AGENTS.md` (hiến pháp cần anh duyệt).
Dạng: đoạn cũ → đoạn mới. Chỉ 3 chỗ: §0, §0.2 mục 6, §10.

## 1. §0 — Vai trò hiện hành

**Cũ (nguyên văn):**
> - **DSH = tổng chỉ huy.** Năm việc: nhận lệnh anh → khảo sát/viết plan → viết task spec + duyệt → giao worker → verify bằng script + báo cáo anh.

**Mới:**
> - **Ba tầng người việc:** anh Long (mục tiêu + duyệt R3) → Claude trên PC (spec, bộ kiểm, duyệt R1–R2, nghiệm thu, quyết lên live) → DSH headless trên Mac (thi công theo task, ghi RESULT). Script làm mọi thứ máy làm được.
> - **DSH giữ phần thi công + bằng chứng:** đọc task, chỉ ghi trong `write_scope`, chạy `qc=`, ghi `RESULT.md` + `RESULT.json`; không tự duyệt, không lên live, không sửa bộ kiểm.

## 2. §0.2 mục 6 — Cầu worker

**Cũ (nguyên văn):**
> 6. **Cầu worker:** Gemini (`gem-task`) và command-code free (`reflection/beam:free`); cầu nào đang sống xem `AGENTS.local.md` §17. Gemma 4/Ollama đã gỡ, qoder đã xoá (§10).

**Mới:**
> 6. **Cầu worker:** `command-code` (`deepseek/deepseek-v4.1-flash`; 0đ `reflection/beam:free` cho việc nhẹ) và DSH headless do Claude gọi (`dsh headless --patch .agents/config/dsh-headless-cc.yml`). Gemini `agy`/`gem-task` đã chết 09/11, không dùng lại. Cầu nào đang sống xem `AGENTS.local.md` §17. Gemma 4/Ollama đã gỡ, qoder đã xoá (§10).

## 3. §10 — Cầu giao việc DSH → worker

**Cũ (nguyên văn):**
> - **Giao việc:** tạo `.agents/tasks/<id>.md` từ `.agents/task-template.md` rồi chạy wrapper của cầu đó; việc lâu chạy background job, kết quả đọc ở `.agents/runs/<run>/RESULT.md`.
> - **Wrapper tự lo:** khoá 1 worker/lúc, tự chạy lại `qc=` độc lập, ghi token vào `.agents/state/token-usage.csv`, `.agents/STOP` dừng khẩn cấp, timeout cứng.

**Mới:**
> - **Giao việc:** tạo `.agents/tasks/<id>.md` từ `.agents/task-template.md` rồi gọi `dsh headless` (ban ngày, Claude gọi trực tiếp) hoặc xếp vào `.agents/queue/` cho `tools/night/night-run.sh` (ca đêm). Việc lâu chạy background job; kết quả đọc ở `.agents/runs/<run>/RESULT.md`.
> - **Kiểm độc lập:** `tools/night/verify-task.sh <id>` chạy lại mọi `qc=` (không tin lời worker) và ghi `QC.json`; `tools/night/result-check.mjs` kiểm `RESULT.json` đúng hợp đồng. Run không có `RESULT.json` hợp lệ bị đánh `failed`.
> - **Hàng đợi + sổ chạy:** task `risk=high` bị chặn ở `.agents/queue/.blocked/` chờ anh duyệt; mỗi run ghi 1 dòng `.agents/state/run-ledger.csv`. Sáng có `node tools/night/brief.mjs`.
> - **Timeout + dừng khẩn:** trần `timeout_min` mỗi task bằng `perl alarm`; `.agents/STOP` dừng cả hàng đợi ngay.

## Ghi chú

- §10 cũ còn nhắc `token-usage.csv` do `gem-task` ghi; từ 09/11 file này ngừng có dòng mới. Đo chi phí chuyển sang `run-ledger.csv` + hoá đơn Command Code (PROTOCOL v2 §7).
- Ba mục khác của `AGENTS.md` (§13, §14, §15) vẫn đúng, không đề xuất sửa đêm nay.
