# Task: Harness2 adapter.score — verifier cắm vào judge upstream (Task 3b)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-11-07T09:40+07:00
write_scope=tools/harness2/adapter_code.py
write_scope=tools/harness2/tests/test_adapter_code.py
qc=/tmp/h2venv/bin/python -m unittest tools.harness2.tests.test_adapter_code -v
qc=/tmp/h2venv/bin/python -m unittest discover -s tools/harness2/tests
-->

## Mục tiêu

Thêm `CodeAdapter.score(run_dir, task_id)` để `harness2/core/judge.py` chấm được
điểm từng rollout: chạy `qc` của task trong bản sao rollout, so với mốc bản
"đã sửa" (`git_ref="HEAD"`), rồi trả dict đúng khoá mà judge đọc.

## Bối cảnh đã có (đọc trước khi code)

- `tools/harness2/adapter_code.py` — đã có `TaskSpec` (`task_id`, `goal`,
  `write_scope: tuple[str,...]`, `qc: tuple[str,...]`, `files`,
  `timeout_min`, `git_ref`), `_spec(task_id)`, `workspace_path(task_id,
  run_id, work_root=...)`, `prepare_workspace(task_id, repo_root=...,
  work_root=..., git_ref=..., run_id=...)`, hằng `DEFAULT_WORK_ROOT =
  Path("/tmp/h2-work")`, `RUNTIME_DIRS`, `QC_BUDGET`, `_TASK_LOCKS`.
  `CodeAdapter` có `self.root`, `self.work_root`, `self.repo_root`,
  `self.git_ref`, `self.dry`.
- `tools/harness2/verify_code.py` — `score(signals) -> float` (0..10, 1 chữ số
  thập phân) với 4 khoá `tests_pass: bool`, `no_regression: bool`,
  `time_ratio: float`, `lint_clean: bool`. **Dùng lại, không viết lại.**
- `/tmp/harness2/harness2/core/judge.py` dòng 88–104 — judge gọi
  `adapter.score(run_dir, task_id)` và đọc `got["n_passed"]`,
  `got["n_criteria"]`, `got.get("all_pass")`; `None`/dict rỗng = judge fail
  (không phải 0 điểm).
- `/tmp/harness2/harness2/core/spec.py` — `BenchmarkAdapter.score(self,
  run_dir: Path, task_id: str) -> dict | None`.

## Việc phải làm

Chỉ thêm vào `tools/harness2/adapter_code.py` (không đổi hành vi các hàm cũ),
và test vào `tools/harness2/tests/test_adapter_code.py`.

1. `CodeAdapter.score(self, run_dir: Path, task_id: str) -> dict | None`
   - `run_id = Path(run_dir).name`; `workspace = workspace_path(task_id,
     run_id, work_root=self.work_root)`. Thư mục không tồn tại → trả `None`.
   - Chạy từng lệnh trong `spec.qc` bằng `bash -c <cmd>` với `cwd=workspace`,
     env kế thừa, timeout `QC_BUDGET` mỗi lệnh, `start_new_session=True` +
     killpg khi timeout (giống `_run_cc_task`). Bắt cả `subprocess.TimeoutExpired`
     và `OSError` → coi lệnh đó fail, ghi `sec` thời gian thật.
   - Mốc so sánh `_baseline_checks(self, spec)`: dựng bản sao SẠCH ở
     `git_ref="HEAD"` (bản đã sửa) trong `self.root / "baseline-work" /
     <task_id> / "__baseline__"`, chạy đúng các lệnh `qc` đó, trả
     `list[{cmd, ok, sec}]`; cache JSON ở `self.root / "baseline" /
     f"{task_id}.json"` (khoá `checks`, `git_ref`, `created`). Cache có sẵn và
     `git_ref` khớp → đọc lại, không chạy lại. Dựng cache lỗi (vd. checkout
     không được) → **không** trả None: dùng mốc rỗng `[]` và ghi
     `"baseline_error"` vào dict kết quả.
   - Tín hiệu:
     - `tests_pass` = mọi lệnh qc của probe có `ok=True` (probe qc rỗng → `True`).
     - `no_regression` = số lệnh pass của probe ≥ số lệnh pass của baseline;
       baseline rỗng (không có mốc) → `True`.
     - `time_ratio` = tổng `sec` của probe / tổng `sec` của baseline; baseline
       ≤ 0 → `1.0` nếu probe ≤ 0, ngược lại `float("inf")` là **không hợp lệ**
       với `verify_code.score` (nó chỉ nhận số hữu hạn không âm), nên dùng
       hằng số `BASELINE_FALLBACK_RATIO = 2.0` (mất điểm thời gian) và ghi
       `"time_ratio_fallback": True` trong kết quả.
     - `lint_clean` = **không file nào ngoài `write_scope` bị đổi** trong
       workspace rollout. Đo bằng: dựng bản sao sạch ở `spec.git_ref` (bản lỗi)
       vào `self.root / "lint-work" / <task_id> / <run_id>-lint`, so từng file
       bằng SHA-256 (bỏ qua `RUNTIME_DIRS`, `.git`, `__pycache__`, `.agents/runs`;
       file chỉ có ở một bên cũng tính là đổi). Đường dẫn đổi khớp tiền tố
       `write_scope` (so khớp chuỗi tiền tố sau khi chuẩn hoá `/`) → `True`.
       Dựng bản sao so sánh lỗi → `lint_clean=False` và ghi `"lint_error"`.
   - Điểm: `raw = verify_code.score(signals)`; trả
     `{"n_passed": int(round(raw)), "n_criteria": 10, "all_pass": raw >= 10.0,
     "score": raw, "signals": signals, "checks": <probe checks>,
     "baseline_checks": <baseline checks>, "changed_paths": [...]}`.
     Không bao giờ raise ra ngoài: bọc phần dựng workspace trong
     `try/except (OSError, ValueError, PrepareError)` → trả `None` khi không
     chấm được (judge coi là fail, không phải 0 điểm).
2. Tách hàm module-level `_sha256(path: Path) -> str` và
   `_changed_paths(workspace: Path, pristine: Path, *, skip: tuple[str, ...])
   -> list[str]` để test được mà không cần chạy cc-task.
3. Test mới trong `tools/harness2/tests/test_adapter_code.py` (dùng
   `unittest`, `tempfile`, KHÔNG gọi mạng, KHÔNG gọi `cc-task`):
   - `_changed_paths`: 2 cây giống nhau → `[]`; sửa 1 file → đúng đường dẫn;
     thêm file mới → có trong kết quả; file trong thư mục `skip` bị bỏ qua.
   - `score` với workspace không tồn tại → `None`.
   - `score` với task giả lập hoàn toàn trong tmp: tạo workspace có sẵn, patch
     (monkey-patch) hàm chạy qc + `_baseline_checks` để trả kết quả định sẵn,
     rồi kiểm dict: `n_criteria == 10`, `all_pass` đúng khi mọi thứ pass,
     `n_passed` = 10 khi 4 tín hiệu đều đạt, `= 5` khi chỉ `tests_pass` đạt
     (các tín hiệu khác fail) — ghim đúng thang trọng số 5/3/1/1.
   - Test cũ trong file này phải giữ nguyên và vẫn pass.

## Acceptance (đo được)

- [ ] `CodeAdapter.score` tồn tại, đúng chữ ký `(self, run_dir, task_id) -> dict | None`.
- [ ] `/tmp/h2venv/bin/python -m unittest tools.harness2.tests.test_adapter_code -v` → OK.
- [ ] `/tmp/h2venv/bin/python -m unittest discover -s tools/harness2/tests` → OK (48 test cũ + test mới).
- [ ] Test mới ghim thang 5/3/1/1 (5.0 khi chỉ `tests_pass`, 10.0 khi cả bốn).
- [ ] Không sửa file nào ngoài 2 file trong `write_scope`; không đụng `/tmp/harness2`.
- [ ] Báo cáo: JSON đúng schema, ghi số test và lệnh đã chạy.

## Ràng buộc

- Chỉ stdlib + `harness2` đã cài trong `/tmp/h2venv`. Không pip install.
- Không gọi mạng, không gọi `cc-task`, không chạy `git` trên repo thật trong test
  (dùng thư mục tmp; nếu cần repo thì tạo git repo rỗng trong tmp).
- Không làm chậm bộ test: mỗi test < 5 giây, tổng bộ < 30 giây.
- Style khớp `adapter_code.py` sẵn có (type hint, docstring ngắn).
