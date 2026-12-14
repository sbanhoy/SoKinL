# Task: Harness2 proposer gọi V4.1 Flash (Task 3a)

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
write_scope=tools/harness2/proposer_llm.py
write_scope=tools/harness2/tests/test_proposer_llm.py
qc=/tmp/h2venv/bin/python -m unittest tools.harness2.tests.test_proposer_llm -v
qc=/tmp/h2venv/bin/python -m unittest discover -s tools/harness2/tests
-->

## Mục tiêu

Tạo `tools/harness2/proposer_llm.py` để Harness² có proposer thật: gọi
Command-Code API (model `deepseek/deepseek-v4.1-flash`) và parse đúng 2 khuôn
đầu ra của upstream (` ```choice ``` ` và `<edits>`). Test chỉ chạy parser thuần,
**không gọi mạng**.

## Bối cảnh đã có (đọc trước khi code)

- `/tmp/harness2/harness2/core/proposer.py` — dataclass `Proposer` (field `spec:
  ChannelSpec`, `audit_dir`, `attempts=2`, `_calls: list[Reply]`), dataclass
  `Reply(label, text, ok, cost_usd, wall_s, attempts, cached, channel, error,
  audit, workspace)`. Đây là thứ phải cắm vào, **không sửa** `/tmp/harness2`.
- `/tmp/harness2/harness2/core/spec.py` — `ChannelSpec(kind, model, effort,
  steps, timeout)`, `CHANNELS = ("claude_cli", "opencode")`; `kind` phải là một
  trong hai giá trị đó (dùng `"opencode"`).
- `/tmp/harness2/harness2/core/selection.py` dòng 33–35 — regex gốc upstream:
  `_CHOICE = r"```choice\s*\n?\s*([A-Za-z0-9_-]+)\s*\n?\s*```"`,
  `_EDITS = r"<edits>(.*?)</edits>"` (re.S).
- `/tmp/harness2/harness2/core/prompts.py` dòng 1146–1156 — khuôn `<edits>`:
  mỗi component một cụm 5 dòng `component:` / `candidates:` / `change:` /
  `observed:` / `verdict:`.
- Code mẫu gọi API đã chạy được: `tools/vision-ask.py` (urllib, chuẩn OpenAI).
- Giá model cho phần tính tiền: `.agents/config/cc-routing.json` →
  `models.<model_id>.price` = `[in, out, cacheRead]` USD/1M token, có
  `peak_price` tuỳ chọn.

## Việc phải làm

1. Tạo `tools/harness2/proposer_llm.py`, Python 3.12, chỉ stdlib
   (`json`, `os`, `re`, `time`, `urllib`, `pathlib`).
2. Hàm thuần `parse_choice(text: str) -> str | None`
   - Tìm khối ```choice ... ```, trả token đã strip (`[A-Za-z0-9_-]+`).
   - Không có khối, khối rỗng, hay text rác → `None`. Không raise.
3. Hàm thuần `parse_edits(text: str) -> list[tuple[str, str]]`
   - Lấy nội dung trong `<edits>...</edits>`; đi từng dòng; gặp `component: X`
     thì nhớ X, gặp `change: Y` cùng cụm thì ghép `(X, Y)` rồi reset.
   - Dòng thiếu `change:` → bỏ cụm đó (không bịa chuỗi rỗng thành cặp).
   - Không có khối hoặc không ghép được cụm nào → `[]`. Không raise.
4. Hàm thuần `cost_of(routing: dict, model_id: str, usage: dict, *, peak: bool)
   -> float` (làm tròn 4 chữ số): đọc `routing["models"][model_id]`, chọn
   `peak_price` khi `peak=True` và có, ngược lại `price`; tính
   `(in*price[0] + out*price[1] + cacheRead*price[2]) / 1e6` với khoá usage
   `inputTokens` / `outputTokens` / `cacheReadTokens` (thiếu thì 0). Model
   không có trong routing → `0.0`.
5. Class `LLMProposer(Proposer)`:
   - `__init__` nhận `spec: ChannelSpec | None = None`; nếu `None` thì dùng
     `ChannelSpec(kind="opencode", model="deepseek/deepseek-v4.1-flash")`.
     Gọi `super().__init__(spec=spec)`; giữ `audit_dir`/`attempts` của upstream.
   - Hằng số module: `ENDPOINT = "https://api.commandcode.ai/provider/v1/chat/completions"`,
     `MODEL = "deepseek/deepseek-v4.1-flash"`, `MAX_TOKENS = 2000`,
     `TIMEOUT_S = 120`.
   - `call(self, mission, context_dir, label, *, system="", timeout=None,
     max_attempts=None, harvest=None, **kw) -> Reply`.
     Trả `Reply` với `label=label`, `ok`, `text`, `cost_usd`, `wall_s`,
     `attempts=1`, `channel="commandcode"`, `error` khi lỗi.
     **Không raise** khi lỗi mạng/HTTP/JSON: trả `Reply(ok=False,
     error="<loại lỗi>: <thông điệp>")`. Ghi mỗi Reply vào `self._calls`.
   - Đọc key theo thứ tự: env `CMD_API_KEY`, rồi file
     `.agents/state/cmdcode.env` (dòng `CMD_API_KEY=...`). Không có key →
     `Reply(ok=False, error="thiếu CMD_API_KEY")`, không gọi mạng.
   - Dựng prompt: `system` (nếu có) làm message `system`; message `user` gồm
     `mission`; nếu `context_dir` là thư mục tồn tại thì nối thêm danh sách
     file tương đối (tối đa 100 dòng) và nội dung các file `.md`/`.txt`/`.json`
     cộng dồn tối đa 60 000 ký tự, mỗi file có header `--- <relpath> ---`.
   - Body: `{"model": MODEL, "messages": [...], "max_tokens": MAX_TOKENS}`,
     header `Authorization: Bearer <key>`, `Content-Type: application/json`.
     Timeout `timeout or TIMEOUT_S`. Đọc `choices[0].message.content`; rỗng →
     `ok=False, error="reply rỗng"`.
   - `cost_usd` = `cost_of(routing, MODEL, usage, peak=_peak_now())` với
     `routing` đọc từ `.agents/config/cc-routing.json` (thiếu file/JSON hỏng →
     `{}`), `usage` map từ `usage.prompt_tokens` → `inputTokens`,
     `usage.completion_tokens` → `outputTokens`,
     `usage.prompt_tokens_details.cached_tokens` / `usage.cached_tokens` →
     `cacheReadTokens`. `_peak_now()` = thứ 2..6 và giờ trong [8,11) hoặc
     [13,17) theo giờ máy.
   - `harvest` bỏ qua (nhận tham số, không dùng) — ghi rõ trong docstring.
6. Tạo `tools/harness2/tests/test_proposer_llm.py` (unittest, chỉ parser +
   cost + hành vi không gọi mạng):
   - `parse_choice`: có khối (fence thường, có xuống dòng thừa), không có khối,
     khối rỗng → `None`.
   - `parse_edits`: 1 component đủ 5 dòng; 2 component → 2 cặp đúng thứ tự;
     text rác → `[]`; cụm thiếu `change:` → không sinh cặp.
   - `cost_of`: tính đúng với routing giả (giá 1,2,3 USD/1M, usage
     1000000/1000000/1000000 → 6.0), model lạ → 0.0, `peak=True` dùng
     `peak_price`, thiếu usage → 0.0.
   - `LLMProposer()` khởi tạo được, `spec.model == "deepseek/deepseek-v4.1-flash"`.
   - `call` khi **không có key** (xoá env `CMD_API_KEY`, trỏ file env sang
     đường dẫn không tồn tại bằng monkey-patch hằng `CMD_ENV_FILE`) → trả
     `Reply.ok is False`, `"CMD_API_KEY" in error`, và không có request mạng
     nào được gửi (patch `urllib.request.urlopen` để raise nếu bị gọi).
   - Test không được gọi mạng thật, không được đọc file ngoài repo.

## Acceptance (đo được)

- [ ] `tools/harness2/proposer_llm.py` + `tools/harness2/tests/test_proposer_llm.py` tồn tại.
- [ ] `/tmp/h2venv/bin/python -m unittest tools.harness2.tests.test_proposer_llm -v` → OK, mọi test pass.
- [ ] `/tmp/h2venv/bin/python -m unittest discover -s tools/harness2/tests` → OK (48 test cũ vẫn pass, cộng test mới).
- [ ] Không sửa file nào ngoài 2 file trong `write_scope`; không đụng `/tmp/harness2`.
- [ ] Báo cáo: JSON đúng schema, ghi rõ số test và lệnh đã chạy.

## Ràng buộc

- Chỉ stdlib; không pip install gì. Python chạy test là `/tmp/h2venv/bin/python` (3.12).
- Không gọi mạng trong test. Không in key ra log/báo cáo.
- Không dùng pytest. Không thêm dependency.
- Code style: type hint đầy đủ, docstring ngắn bằng tiếng Việt không dấu hoặc tiếng Anh, khớp style sẵn có trong `tools/harness2/adapter_code.py`.
