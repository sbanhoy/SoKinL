# Task: Runner tính tiền cả proposer vào trần (Task 4c)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=25
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-11-07T10:00+07:00
write_scope=tools/harness2/run.py
write_scope=tools/harness2/tests/test_run_dry.py
qc=/tmp/h2venv/bin/python -m unittest tools.harness2.tests.test_run_dry -v
qc=/tmp/h2venv/bin/python -m unittest discover -s tools/harness2/tests
-->

## Vì sao có task này

`run.py` hiện chỉ cộng `adapter.cost_usd` (tiền rollout) vào trần `--max-usd`,
nên tiền 6 phiên proposer (propose/select/experience) không được đếm. Vòng thật
sẽ vượt trần mà vẫn chạy tiếp. Test hiện có khoá `cost_usd == 0` ở `--dry` nên
không được phá.

## Bối cảnh đã có (đọc trước khi code)

- `tools/harness2/run.py` — `main(argv)`; nhánh `--dry` in JSON kế hoạch;
  nhánh thật dựng `CodeAdapter`, `LLMProposer`, gọi `run_domain` từng task, kiểm
  `adapter.cost_usd >= max_usd` trước mỗi task, in JSON tổng kết.
- `tools/harness2/proposer_llm.py` — `LLMProposer` kế thừa `Proposer` upstream,
  có `self._calls: list[Reply]`, mỗi `Reply` có `cost_usd: float`.

## Việc phải làm

Chỉ sửa `tools/harness2/run.py` + `tools/harness2/tests/test_run_dry.py`.

1. Thêm hàm thuần `proposer_cost(prop) -> float`: cộng `cost_usd` của mọi phần tử
   trong `getattr(prop, "_calls", [])`, bỏ qua phần tử thiếu khoá/không phải số,
   làm tròn 4 chữ số. Không raise.
2. Trong vòng chạy thật:
   - `total = adapter.cost_usd + proposer_cost(prop)`; dùng `total` cho mọi lần
     kiểm trần (trước mỗi task) thay vì chỉ `adapter.cost_usd`.
   - JSON tổng kết thêm 2 khoá: `rollout_cost_usd` = `round(adapter.cost_usd, 4)`
     và `proposer_cost_usd` = `round(proposer_cost(prop), 4)`; `cost_usd` =
     `round(rollout_cost_usd + proposer_cost_usd, 4)`.
   - Mỗi phần tử trong `tasks` thêm `cost_usd_after` = tổng (rollout+proposer) tại
     thời điểm sau task đó.
3. `--dry` giữ nguyên: `cost_usd: 0.0`, có thêm `rollout_cost_usd: 0.0`,
   `proposer_cost_usd: 0.0` (không đổi `execution_count`).
4. Test mới (giữ test cũ):
   - `proposer_cost` với object giả có `_calls = [Reply(cost 0.1), Reply(cost 0.25)]`
     → `0.35`; object không có `_calls` → `0.0`; phần tử `cost_usd` không phải số
     → bỏ qua.
   - `main(["--dry"])` vẫn `cost_usd == 0`, và có đủ 3 khoá cost.
   - Test không gọi mạng, không gọi `cc-task`.

## Acceptance (đo được)

- [ ] `/tmp/h2venv/bin/python -m tools.harness2.run --dry` → exit 0, JSON có
      `cost_usd`, `rollout_cost_usd`, `proposer_cost_usd` đều `0.0`.
- [ ] `/tmp/h2venv/bin/python -m unittest tools.harness2.tests.test_run_dry -v` → OK.
- [ ] `/tmp/h2venv/bin/python -m unittest discover -s tools/harness2/tests` → OK.
- [ ] Không sửa file nào ngoài 2 file trong `write_scope`.
- [ ] Báo cáo: JSON đúng schema, ghi số test và lệnh đã chạy.

## Ràng buộc

- Chỉ stdlib. Không gọi mạng/`cc-task` trong test.
- Không đổi chữ ký `main`; không phá `--dry`.
