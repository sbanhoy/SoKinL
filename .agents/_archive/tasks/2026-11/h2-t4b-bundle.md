# Task: Bản sao probe phải có executor cc-task (Task 4b)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=35
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-11-07T09:58+07:00
write_scope=tools/harness2/adapter_code.py
write_scope=tools/harness2/tests/test_adapter_code.py
qc=/tmp/h2venv/bin/python -m unittest tools.harness2.tests.test_adapter_code -v
qc=/tmp/h2venv/bin/python -m unittest discover -s tools/harness2/tests
-->

## Vì sao có task này

`_run_cc_task` (dòng ~336) chạy `<workspace>/.agents/bin/cc-task`, nhưng
`prepare_workspace` chỉ copy các file trong "File gốc" của task + tạo rỗng
`RUNTIME_DIRS`. Vì vậy **mọi rollout thật đều chết** với
`FileNotFoundError: không thấy executor /tmp/h2-work/<task>/<run>/.agents/bin/cc-task`.
Test hiện tại không bắt được vì `execute` được test bằng `dry=True` hoặc patch
`_run_cc_task`. Không sửa thì Task 5 (một vòng thật) không chạy được.

`cc-task` tự tính `ROOT = dirname($0)/../..`, nên nếu bản sao có
`.agents/bin/cc-task` thì nó coi bản sao là repo gốc và ghi mọi thứ
(`.agents/runs`, `.agents/state/cc-usage.csv`) **trong bản sao**, không rò ra repo thật.

## Việc phải làm

Chỉ sửa `tools/harness2/adapter_code.py` + test cùng thư mục.

1. Thêm hằng module `EXECUTOR_BUNDLE: tuple[tuple[str, bool], ...]` = các cặp
   `(đường dẫn tương đối, bắt buộc)`:
   - `(".agents/bin/cc-task", True)`
   - `(".agents/config/cc-routing.json", True)`
   - `(".agents/config.env", False)`
2. Trong `prepare_workspace`, sau khi ghi các file task, copy từ `repo` (repo
   gốc của adapter) sang `staging` đúng các file trong `EXECUTOR_BUNDLE`:
   - File bắt buộc thiếu → `raise PrepareError(f"bản sao thiếu {rel} (executor bundle)")`
     **trước khi** `os.replace` (không để lại bản sao nửa vời).
   - File tuỳ chọn thiếu → bỏ qua.
   - Giữ mode: `cc-task` phải còn bit thực thi (`0o755`).
   - Không copy file nào khác của `.agents/bin` (giữ bản sao nhỏ).
3. `prepare_workspace` vẫn idempotent: gọi 2 lần không nhân đôi, nội dung file
   bundle khớp `repo`.
4. Test mới trong `tools/harness2/tests/test_adapter_code.py` (giữ test cũ):
   - Dựng repo giả trong `tempfile.TemporaryDirectory()`: có `.agents/bin/cc-task`
     (nội dung tuỳ ý, mode 0755), `.agents/config/cc-routing.json`, 1 file task
     trong "File gốc"; gọi `prepare_workspace(<task>, repo_root=repo_fake,
     work_root=tmp)` → bản sao có `.agents/bin/cc-task` (và `os.access(..., os.X_OK)`),
     có `cc-routing.json`, không có file lạ trong `.agents/bin`.
   - Repo giả thiếu `.agents/bin/cc-task` → `PrepareError` có chữ `cc-task`.
   - Thiếu `.agents/config.env` (tuỳ chọn) → vẫn dựng được bản sao.
   - Gọi 2 lần cùng task/run_id → cùng kết quả, không lỗi.
   - Test phải patch `DEFAULT_REPO_ROOT`/truyền `repo_root` để **không** đọc
     `.agents/bin/cc-task` thật của workspace, và không chạy `cc-task`.
5. Cập nhật docstring `prepare_workspace` nói rõ bản sao có executor bundle.

## Acceptance (đo được)

- [ ] `/tmp/h2venv/bin/python -m unittest discover -s tools/harness2/tests` → OK (94 test cũ + test mới).
- [ ] Bản sao tạo ra từ repo thật có `.agents/bin/cc-task` chạy được:
      `/tmp/h2venv/bin/python -c "from pathlib import Path; from tools.harness2.adapter_code import prepare_workspace; d=prepare_workspace('kit-gate', work_root=Path('/tmp/h2-verify'), run_id='bundle-check'); print((d/'.agents/bin/cc-task').is_file())"`
      → in `True`.
- [ ] Không sửa file nào ngoài 2 file trong `write_scope`; không đụng `/tmp/harness2`.
- [ ] Báo cáo: JSON đúng schema, ghi số test và lệnh đã chạy.

## Ràng buộc

- Chỉ stdlib. Không chạy `cc-task` hay `git` thật trong test.
- Không đổi hành vi khác của `prepare_workspace` (bản lỗi khôi phục bằng
  `git show <git_ref>:<file>` vẫn y nguyên).
