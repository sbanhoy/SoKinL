# Task: Proposer phải xin được nội dung thật (reasoning ăn hết token) (Task 3e)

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
approved_at=2026-11-07T10:22+07:00
write_scope=tools/harness2/proposer_llm.py
write_scope=tools/harness2/tests/test_proposer_llm.py
qc=/tmp/h2venv/bin/python -m unittest tools.harness2.tests.test_proposer_llm -v
qc=/tmp/h2venv/bin/python -m unittest discover -s tools/harness2/tests
-->

## Lỗi thật (đo trực tiếp hôm nay)

`deepseek/deepseek-v4.1-flash` qua Command-Code **luôn suy luận** và tính
`reasoning_tokens` vào `completion_tokens`. Với prompt propose thật
(34 179 ký tự ≈ 11 673 token vào) và `max_tokens=2000`:

- `finish_reason=length`, `content` **rỗng**, `reasoning_tokens=2000`.
- `max_tokens=8000` → vẫn rỗng, `reasoning_tokens=8000`.

Đã thử và chạy đúng: thêm `"reasoning_effort": "low"` vào body +
`max_tokens=16000` → `content` 2 339 ký tự, **4 khối `=== FILE: ===`**,
`finish_reason=stop`, 16 giây. `reasoning_effort="none"` bị API trả 400 (đừng dùng).

## Việc phải làm

Chỉ sửa `tools/harness2/proposer_llm.py` + `tools/harness2/tests/test_proposer_llm.py`.

1. Đổi hằng `MAX_TOKENS = 2000` → `MAX_TOKENS = 16_000`; thêm hằng
   `REASONING_EFFORT = "low"`.
2. Trong `LLMProposer.call`, body gửi đi phải có đủ 4 khoá:
   `model`, `messages`, `max_tokens`, `reasoning_effort` (đúng chữ
   `REASONING_EFFORT`).
3. Xử lý `finish_reason` để lỗi rõ ràng thay vì im lặng:
   - Đọc `payload["choices"][0].get("finish_reason")`.
   - `content` rỗng **và** `finish_reason == "length"` → trả
     `Reply(ok=False, error="reply cụt: hết max_tokens (<n>) trước khi có nội dung", cost_usd=...)`.
   - `content` rỗng với lý do khác → giữ lỗi cũ `"reply rỗng"`.
4. Test mới (patch `urllib.request.urlopen`, không gọi mạng):
   - Body gửi lên có `reasoning_effort == "low"` và `max_tokens == 16_000`.
   - Khi response giả có `content=""`, `finish_reason="length"` → `Reply.ok is False`
     và `"max_tokens"` có trong `error`.
   - Khi response giả có `content` đầy đủ + `finish_reason="stop"` (nhánh
     `harvest` với 2 khối FILE) → `ok is True`, `workspace` có file.
5. Giữ nguyên `USER_AGENT`, `parse_*`, `cost_of`, chữ ký `call`.

## Acceptance (đo được)

- [ ] `/tmp/h2venv/bin/python -m unittest discover -s tools/harness2/tests` → OK (114 test cũ + test mới).
- [ ] Kiểm chứng thật 1 lần (có mạng, ~$0.01):
      ```
      cd "/Users/luongthanhvanlong/VScode/Content Creater" && /tmp/h2venv/bin/python -c "
      from pathlib import Path
      from tools.harness2.proposer_llm import LLMProposer, parse_files
      ctx=Path('/tmp/h2-run/smoke/runs/repo-oc-agg1-s7-kit-gate/kit-gate/context/agg1')
      r=LLMProposer().call('Tra ve file ban doi theo khoi === FILE: ===.', ctx, 'probe.a1', harvest='context/harness')
      print('ok', r.ok, '| err', r.error[:80], '| blocks', len(parse_files(r.text)), '| ws', bool(r.workspace))"
      ```
      → phải in `ok True`, `blocks` ≥ 1, `ws True`.
- [ ] Không sửa file nào ngoài 2 file trong `write_scope`.
- [ ] Báo cáo: JSON đúng schema, ghi số test và output lệnh kiểm chứng.

## Ràng buộc

- Chỉ stdlib. Test không gọi mạng; chỉ lệnh kiểm chứng ở Acceptance gọi mạng 1 lần.
- Không đổi model (`deepseek/deepseek-v4.1-flash`), không đổi endpoint.
