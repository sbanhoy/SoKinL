# Task: Runner phải chạy CẢ domain trong một lượt (library không bị xoá) (Task 4d)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=30
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-11-07T11:45+07:00
write_scope=tools/harness2/run.py
write_scope=tools/harness2/tests/test_run_dry.py
qc=/tmp/h2venv/bin/python -m unittest tools.harness2.tests.test_run_dry -v
qc=/tmp/h2venv/bin/python -m unittest discover -s tools/harness2/tests
-->

## Lỗi thật (từ vòng chạy thật thứ 2 hôm nay)

`run.py` đang gọi `run_domain("repo", [<một task>], ...)` cho từng task để tiện
kiểm trần tiền. Nhưng `harness2/core/schedule.py` `run_domain` mở đầu mỗi task
bằng `lib.retain(task_ids[: i - 1])`; khi `task_ids` chỉ có 1 phần tử thì
`retain([])` **xoá sạch library** trước mỗi task. Hệ quả: `sync-input` distil
được lesson đầy đủ (`cue/lesson/evidence/confidence` trong `summary.json`) nhưng
`library/agg/repo/` chỉ còn `INDEX.md` rỗng, **không có `EXPERIENCE.md`** nào.
Đã kiểm bằng tay: `Library.add(...)` với đúng tree + experience đó ghi ra
`harnesses/sync-input/EXPERIENCE.md` bình thường → lỗi nằm ở cách runner gọi.

## Việc phải làm

Chỉ sửa `tools/harness2/run.py` + `tools/harness2/tests/test_run_dry.py`.

1. Gọi `run_domain` **một lần cho cả danh sách task** đã chọn (giữ thứ tự
   `adapter.tasks()`), không chia nhỏ theo task nữa.
2. Giữ trần tiền bằng một lớp chặn trong lúc chạy:
   - Thêm class `CostGuard` bọc adapter: `__getattr__` chuyển mọi thuộc tính
     sang adapter thật; `execute(*a, **kw)` kiểm tra tổng tiền
     (`adapter.cost_usd + proposer_cost(prop)`) **trước** khi chạy; vượt
     `max_usd` thì `raise SystemExit("h2-abort: vượt trần ...")`.
     `run_domain` chỉ bắt `Exception` nên `SystemExit` sẽ thoát ra ngoài.
   - `main` bắt `SystemExit` đó → đặt `aborted = True`, vẫn in JSON tổng kết
     (giữ những task đã chạy trong `tasks`, lấy từ kết quả `run_domain` nếu có,
     không thì `[]`).
3. JSON tổng kết giữ nguyên các khoá hiện có (`dry`, `k`, `mode`, `max_usd`,
   `tasks`, `execution_count`, `cost_usd`, `rollout_cost_usd`,
   `proposer_cost_usd`, `aborted`, `out`); `tasks` lấy từ `result["tasks"]` của
   upstream, thêm `cost_usd_after` như cũ.
4. `--dry` giữ nguyên hành vi (không dựng adapter, `execution_count = k * len(tasks)`).
5. Test mới (không gọi mạng/`cc-task`):
   - `CostGuard`: khi tổng tiền dưới trần → `execute` gọi adapter thật;
     khi vượt trần → `SystemExit` với `"h2-abort"` trong message.
   - `main` với `run_domain` được patch (monkey-patch `tools.harness2.run.run_domain`)
     trả `{"tasks": [...]}`, adapter/`LLMProposer` patch rỗng → JSON có
     `aborted is False`, `tasks` đúng số phần tử, và `run_domain` được gọi
     **đúng 1 lần** với danh sách ≥ 2 task (đây là test ghim lỗi này).
   - Patch `run_domain` để `raise SystemExit("h2-abort: ...")` → `main` trả 0,
     JSON `aborted is True`.

## Acceptance (đo được)

- [ ] `/tmp/h2venv/bin/python -m unittest discover -s tools/harness2/tests` → OK (127 test cũ + test mới).
- [ ] `/tmp/h2venv/bin/python -m tools.harness2.run --dry` → exit 0, JSON như cũ.
- [ ] Test ghim "run_domain chỉ được gọi 1 lần cho cả danh sách" tồn tại và pass.
- [ ] Không sửa file nào ngoài 2 file trong `write_scope`.
- [ ] Báo cáo: JSON đúng schema, ghi số test và lệnh đã chạy.

## Ràng buộc

- Chỉ stdlib. Không gọi mạng/`cc-task` trong test.
- Không đổi giao diện CLI hiện có (tham số giữ nguyên tên/nghĩa).
- Không đụng `/tmp/harness2`.
