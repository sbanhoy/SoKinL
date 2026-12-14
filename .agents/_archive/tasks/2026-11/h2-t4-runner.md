# Task: Harness2 runner một lệnh (Task 4)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=40
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-11-07T09:40+07:00
write_scope=tools/harness2/run.py
write_scope=tools/harness2/tests/test_run_dry.py
qc=/tmp/h2venv/bin/python -m unittest tools.harness2.tests.test_run_dry -v
qc=/tmp/h2venv/bin/python -m unittest discover -s tools/harness2/tests
-->

## Mục tiêu

Tạo `tools/harness2/run.py` để chạy một vòng Harness² bằng một lệnh, in JSON tổng
kết ra stdout, có trần chi phí và chế độ `--dry` không gọi model.

## Bối cảnh đã có (đọc trước khi code)

- `tools/harness2/adapter_code.py` — `CodeAdapter(root: Path, *, dry: bool =
  False, repo_root=..., work_root=..., git_ref=...)`, `adapter.tasks(split="all")
  -> list[str]` (3 task: `sync-input`, `evolve-record`, `kit-gate`),
  `adapter.domain_of(task_id) -> str` (luôn `"repo"`), thuộc tính
  `adapter.cost_usd: float` (cộng dồn tiền các rollout đã chạy).
- `tools/harness2/proposer_llm.py` — `LLMProposer()` (Task 3a), `call(...) ->
  Reply`, thuộc tính upstream `_calls`.
- `/tmp/harness2/harness2/core/schedule.py` dòng 737 — `run_domain(domain,
  task_ids, k, *, adapter, prop, runs_root, library_root, modes=("agg","seq"),
  seed=None, tag="", selector_prop=None, pool_policy="finals") -> dict`
  (dict có `domain`, `n_tasks`, `done`, `failed`, `tasks: [{task, status, ...}]`).
- `/tmp/harness2/harness2/core/proposer.py` — dataclass `Reply(label, text, ok,
  cost_usd, wall_s, attempts, cached, channel, error, ...)`.

## Việc phải làm

1. Tạo `tools/harness2/run.py` (Python 3.12, stdlib) với `argparse`:
   - `--k` (int, mặc định 2, phải ≥ 1)
   - `--mode` (`agg` | `seq` | `both`, mặc định `both`; `both` → `("agg","seq")`)
   - `--dry` (cờ, không gọi model, không ghi gì ra đĩa)
   - `--max-usd` (float, mặc định 2.0, phải > 0)
   - `--tasks` (danh sách id cách nhau dấu phẩy, mặc định cả 3)
   - `--seed` (int, mặc định 7), `--out` (thư mục gốc, mặc định
     `/tmp/h2-run/<YYYYmmdd-HHMMSS>`)
2. `--dry`: **không** dựng `run_domain`, không dựng proposer, không ghi file.
   In đúng một object JSON ra stdout với các khoá: `dry: true`, `k`, `mode`,
   `max_usd`, `tasks` (danh sách id), `execution_count` = `k * len(tasks)`,
   `cost_usd: 0.0`. Exit 0.
3. Chạy thật (không `--dry`):
   - Dựng `adapter = CodeAdapter(out_root / "adapter")` và `prop = LLMProposer()`.
   - Duyệt từng task theo thứ tự `adapter.tasks()`: gọi `run_domain("repo",
     [task], k, adapter=adapter, prop=prop, runs_root=out_root / "runs",
     library_root=out_root / "library", modes=modes, seed=seed,
     tag=tag)`.
     **Trước mỗi task** kiểm `adapter.cost_usd >= max_usd` → dừng vòng, đặt
     `aborted=True`, không chạy task còn lại.
   - Bọc mỗi lần gọi trong `try/except Exception` → ghi task đó vào `tasks`
     với `status="exception"`, `error="<Loại>: <thông điệp>"`, chạy tiếp task
     sau (không chết cả vòng).
   - In ra stdout **một** JSON (indent 2) với: `dry: false`, `k`, `mode`,
     `max_usd`, `tasks` (mỗi phần tử `{task, status, cost_usd_after,
     done, failed}`), `execution_count` = số rollout đã yêu cầu
     (`k * số task đã chạy`), `cost_usd` = `round(adapter.cost_usd, 4)`,
     `aborted`, `out`.
   - Exit 0 khi chạy xong (kể cả có task status lỗi); exit 1 chỉ khi
     `argparse` từ chối tham số hoặc không dựng được adapter/proposer.
   - Hàm `main(argv: list[str] | None = None) -> int` để test gọi trực tiếp;
     `if __name__ == "__main__": raise SystemExit(main())`.
4. Tạo `tools/harness2/tests/test_run_dry.py` (unittest, **không gọi mạng,
   không gọi cc-task**):
   - `main(["--dry"])` trả 0, stdout là JSON parse được, có đủ 3 khoá
     `tasks`, `execution_count`, `cost_usd`, `cost_usd == 0`, `dry is True`,
     `execution_count == 2 * 3`.
   - `main(["--dry", "--k", "3", "--tasks", "kit-gate"])` → `tasks == ["kit-gate"]`,
     `execution_count == 3`.
   - `main(["--k", "0"])` → SystemExit hoặc trả mã ≠ 0 (argparse từ chối `k < 1`).
   - `main(["--max-usd", "-1"])` → bị từ chối.
   - Test bắt stdout bằng `contextlib.redirect_stdout(io.StringIO())`.
   - Test không được tạo file/thư mục nào (dùng `tempfile.TemporaryDirectory()`
     và `--out` trỏ vào đó, kiểm thư mục vẫn rỗng).

## Acceptance (đo được)

- [ ] `tools/harness2/run.py` + `tools/harness2/tests/test_run_dry.py` tồn tại.
- [ ] `cd "/Users/luongthanhvanlong/VScode/Content Creater" && /tmp/h2venv/bin/python -m tools.harness2.run --dry` → exit 0, JSON có `cost_usd: 0.0`.
- [ ] `/tmp/h2venv/bin/python -m unittest tools.harness2.tests.test_run_dry -v` → OK.
- [ ] `/tmp/h2venv/bin/python -m unittest discover -s tools/harness2/tests` → OK.
- [ ] Không sửa file nào ngoài 2 file trong `write_scope`; không đụng `/tmp/harness2`.
- [ ] Báo cáo: JSON đúng schema, ghi số test và lệnh đã chạy.

## Ràng buộc

- Chỉ stdlib + `harness2` đã cài trong `/tmp/h2venv`. Không pip install.
- Không gọi mạng/`cc-task` trong test; `--dry` tuyệt đối không gọi model.
- Không hard-code 3 task id trong code (lấy từ `adapter.tasks()`), chỉ dùng
  danh sách mặc định cho `--tasks` help.
- Style khớp `adapter_code.py` sẵn có (type hint, docstring ngắn).
