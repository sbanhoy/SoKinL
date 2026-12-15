# Task: Sửa 403 User-Agent + race thư mục `__base__` (Task 3d)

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
approved_at=2026-11-07T10:12+07:00
write_scope=tools/harness2/proposer_llm.py
write_scope=tools/harness2/tests/test_proposer_llm.py
write_scope=tools/harness2/adapter_code.py
write_scope=tools/harness2/tests/test_adapter_code.py
qc=/tmp/h2venv/bin/python -m unittest discover -s tools/harness2/tests -v
-->

## Hai lỗi thật, đã khoanh vùng bằng vòng chạy thật

**Lỗi 1 — mọi phiên proposer trả HTTP 403.** Đo trực tiếp:
`urllib.request.urlopen` tới `https://api.commandcode.ai/provider/v1/chat/completions`
không có header `User-Agent` bị Cloudflare chặn (`HTTPError 403 error code: 1010`).
Có `User-Agent: command-code/1.3 (dsh)` thì gọi được và `usage` trả đủ
(`prompt_tokens`, `completion_tokens`, `prompt_tokens_details.cached_tokens`).
Hệ quả: 3 stage propose đều `fell_back`, `usd = 0.0`, không có `EXPERIENCE.md`.

**Lỗi 2 — race thư mục `__base__`.** `CodeAdapter.task_files()` gọi
`prepare_workspace(...)` mỗi lần, mà hàm đó `rmtree` rồi `os.replace` thư mục
`/tmp/h2-work/<task>/__base__`. Các stage bằng chứng chạy song song nên một
stage đang `rglob` thì stage khác thay thư mục → `FileNotFoundError: ...
/tmp/h2-work/kit-gate/__base__/tools/kit-gate/qc-motion-energy.mjs`, stage
`inv1` chết ngay từ bước dựng evidence.

## Việc phải làm

### A. `tools/harness2/proposer_llm.py`

1. Thêm hằng `USER_AGENT = "command-code/1.3 (dsh)"` và `ACCEPT = "application/json"`.
2. Trong `LLMProposer.call`, header của `urllib.request.Request` phải có
   `"User-Agent": USER_AGENT` và `"Accept": ACCEPT` (giữ `Authorization`,
   `Content-Type` như cũ).
3. Test mới (không gọi mạng): patch `urllib.request.urlopen` để **bắt** đối
   tượng `Request` được truyền vào, trả JSON OpenAI giả; khẳng định
   `request.get_header("User-agent") == USER_AGENT` (dùng
   `req.get_header("User-agent")` hoặc `req.headers.get("User-agent")` tuỳ
   trường hợp, chấp nhận cả hai cách viết hoa) và `Authorization` vẫn có.

### B. `tools/harness2/adapter_code.py`

1. `CodeAdapter.task_files()` không được dựng lại bản sao nếu bản sao `__base__`
   đã đúng: trước khi gọi `prepare_workspace`, nếu
   `workspace_path(task_id, None, work_root=self.work_root)` đã là thư mục và có
   marker `<base>/.h2-base.json` với `{"git_ref": <ref>, "task": <task_id>,
   "files": [<danh sách file đã copy>]}` khớp `_spec(task_id).files` +
   `git_ref` → **trả luôn** thư mục đó, không chạm đĩa.
2. `prepare_workspace` khi dựng xong phải ghi marker `.h2-base.json` đó vào
   `staging` trước `os.replace` (nội dung: `git_ref`, `task`, `files`).
   Marker **không** được tính là file của task khi `_changed_paths`/test so sánh:
   thêm `.h2-base.json` vào danh sách bỏ qua (`COMPARE_SKIP` hoặc tương đương).
3. Bọc phần dựng `__base__` trong `_TASK_LOCKS[task_id]` (giữ như cũ) và đảm bảo
   2 thread gọi `task_files()` song song chỉ dựng một lần: thread sau thấy marker
   là trả ngay.
4. Test mới (không chạy `git` thật, dùng repo giả trong tmp như test hiện có):
   - Gọi `task_files()` 2 lần → cùng đường dẫn, và lần 2 **không** ghi lại đĩa
     (kiểm bằng `mtime`/`inode` của marker hoặc bằng cách sửa marker rồi gọi lại
     và thấy nội dung sửa còn nguyên — chứng minh không dựng lại).
   - Đổi `git_ref` trong marker → `task_files()` dựng lại (marker mới).
   - Gọi song song 4 thread `task_files()` → không exception, mọi kết quả cùng
     một đường dẫn, thư mục tồn tại sau đó.

## Acceptance (đo được)

- [ ] `/tmp/h2venv/bin/python -m unittest discover -s tools/harness2/tests -v` → OK (105 test cũ + test mới).
- [ ] Chạy thật 1 lệnh kiểm chứng proposer (có mạng, ~$0.001):
      `cd "/Users/luongthanhvanlong/VScode/Content Creater" && /tmp/h2venv/bin/python -c "from tools.harness2.proposer_llm import LLMProposer; r=LLMProposer().call('Chỉ trả lời: OK', None, 'probe'); print(r.ok, r.error[:80], r.cost_usd"` → in `True` (không còn 403) và `cost_usd` ≥ 0.
- [ ] Không sửa file nào ngoài 4 file trong `write_scope`.
- [ ] Báo cáo: JSON đúng schema, ghi số test, kết quả lệnh kiểm chứng trên.

## Ràng buộc

- Chỉ stdlib. Test không gọi mạng; **chỉ** lệnh kiểm chứng ở Acceptance được gọi mạng 1 lần.
- Không đổi chữ ký public (`parse_choice`, `parse_edits`, `cost_of`, `call`,
  `prepare_workspace`, `task_files`).
- Không xoá `TASK_LOCKS`, không bỏ killpg/timeout đã có.
