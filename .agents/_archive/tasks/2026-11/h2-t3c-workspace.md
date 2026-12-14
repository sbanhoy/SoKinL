# Task: Proposer ghi được harness tree — `Reply.workspace` (Task 3c)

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
approved_at=2026-11-07T09:50+07:00
write_scope=tools/harness2/proposer_llm.py
write_scope=tools/harness2/tests/test_proposer_llm.py
qc=/tmp/h2venv/bin/python -m unittest tools.harness2.tests.test_proposer_llm -v
qc=/tmp/h2venv/bin/python -m unittest discover -s tools/harness2/tests
-->

## Vì sao có task này

Upstream `harness2/core/recursion.py` (dòng 189–245) sau khi gọi proposer sẽ kiểm
`reply.workspace`; nếu `None` thì in lỗi "the harness directory did not come back
from the session" và **bỏ toàn bộ đề xuất** (mọi stage `fell_back`) — vòng chạy
thật vô nghĩa. Proposer hiện tại (Task 3a) chỉ trả text nên `workspace` luôn
`None`. Task này bù đúng lỗ đó: model trả nội dung file, adapter ghi ra đĩa và
trả `workspace`.

## Bối cảnh đã có (đọc trước khi code)

- `tools/harness2/proposer_llm.py` — `LLMProposer(Proposer)` đã có `call(...)`,
  `parse_choice`, `parse_edits`, `cost_of`, `_user_prompt(mission, context_dir)`.
  **Sửa file này, giữ nguyên các hàm/hành vi đang có.**
- `/tmp/harness2/harness2/core/recursion.py` dòng 189–245 — gọi
  `prop.call(mission, tree.root, f"{label}.a{attempt}", harvest="context/harness", max_attempts=...)`;
  sau đó `harness_tree.read_tree(surface, reply.workspace, rejected=...)` đọc
  **mọi file trên editable surface** trong thư mục đó; file thiếu → coi như mất.
- `/tmp/harness2/harness2/core/context.py` — `tree.root` là thư mục evidence,
  harness hiện tại nằm ở `<tree.root>/harness/` (4 file always-on:
  `systemprompt.md`, `guardrails.md`, `tool_descriptions/tool_guidance.md`,
  `LongTermMEMORY.md`, cộng file tuỳ chọn).
- `/tmp/harness2/harness2/core/proposer.py` — `Reply` có field `workspace: Path | None`.

## Việc phải làm

1. Thêm hàm thuần `parse_files(text: str) -> dict[str, str]`:
   - Đọc các khối dạng (đúng 3 dòng mốc, không phân biệt hoa/thường):
     ```
     === FILE: <relpath> ===
     <toàn bộ nội dung file, giữ nguyên xuống dòng>
     === END FILE ===
     ```
   - Trả `{relpath: content}`; khối thiếu `=== END FILE ===` thì bỏ; relpath
     rỗng thì bỏ; text rác → `{}`. Không raise.
2. Thêm hàm `materialise(harness_dir: Path, files: Mapping[str,str], dest: Path) -> Path`:
   - Copy toàn bộ file trong `harness_dir` sang `dest` (giữ cây thư mục, bỏ
     `__pycache__`), rồi ghi đè/thêm từng file trong `files`.
   - **Chặn path traversal**: relpath tuyệt đối, chứa `..`, hoặc rỗng → bỏ qua
     (không ghi ra ngoài `dest`).
   - Trả `dest`.
3. Sửa `LLMProposer.call`:
   - Khi `harvest` khác `None` (nhánh propose): prompt user thêm chỉ dẫn định
     dạng `=== FILE: <relpath> === ... === END FILE ===` + danh sách file hiện
     có của `context_dir/harness` (hoặc `context_dir` nếu không có thư mục con
     `harness`) kèm nội dung từng file (trần 60 000 ký tự, dùng chung hằng
     `CONTEXT_MAX_CHARS`).
   - Sau khi có `content`: `blocks = parse_files(content)`.
     - `blocks` rỗng → trả `Reply(ok=False, error="reply không có khối === FILE: ===")`
       (kèm `cost_usd` đã tính) — để upstream retry rồi fallback sạch.
     - Có blocks → `workspace = materialise(harness_dir, blocks, Path(tempfile.mkdtemp(prefix="h2propose-")))`,
       gán `Reply.workspace = workspace`.
   - Khi `harvest is None` (select/experience): giữ nguyên hành vi cũ, `workspace=None`.
   - Lỗi ghi đĩa (`OSError`) → `Reply(ok=False, error="ghi workspace lỗi: ...")`,
     không raise.
4. Test mới trong `tools/harness2/tests/test_proposer_llm.py` (giữ test cũ):
   - `parse_files`: 2 khối, nội dung nhiều dòng + có ``` bên trong nội dung vẫn
     giữ đúng; thiếu `=== END FILE ===` → bỏ khối đó; `[]`/`{}` khi rác.
   - `materialise`: `harness_dir` có 2 file, `files` sửa 1 + thêm 1 → `dest` có
     3 file, nội dung đúng; relpath `../x` và `/etc/passwd` bị bỏ (không tạo
     file ngoài `dest`).
   - `call` có `harvest`: patch `urllib.request.urlopen` trả JSON OpenAI giả có
     nội dung 2 khối FILE → `reply.ok is True`, `reply.workspace` là thư mục
     tồn tại, file sửa có nội dung mới, file không nhắc tới vẫn còn; không gọi
     mạng thật. Patch `_api_key` (hoặc env `CMD_API_KEY`) để không đọc key thật.
   - `call` có `harvest` mà reply không có khối FILE → `ok is False`,
     `"FILE" in error`, `workspace is None`.

## Acceptance (đo được)

- [ ] `parse_files`, `materialise` tồn tại, đúng chữ ký như trên.
- [ ] `LLMProposer.call(..., harvest="context/harness")` trả `Reply.workspace` là thư mục có file.
- [ ] `/tmp/h2venv/bin/python -m unittest tools.harness2.tests.test_proposer_llm -v` → OK.
- [ ] `/tmp/h2venv/bin/python -m unittest discover -s tools/harness2/tests` → OK.
- [ ] Không sửa file nào ngoài 2 file trong `write_scope`; không đụng `/tmp/harness2`.
- [ ] Báo cáo: JSON đúng schema, ghi số test và lệnh đã chạy.

## Ràng buộc

- Chỉ stdlib. Không gọi mạng trong test (patch `urlopen`).
- Không đổi chữ ký `call` hiện có; không phá `parse_choice`/`parse_edits`/`cost_of`.
- Workspace tạo bằng `tempfile.mkdtemp` (sống ngoài vòng gọi; upstream đọc ngay sau đó).
- Style khớp file sẵn có (type hint, docstring ngắn).
