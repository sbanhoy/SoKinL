# Task: Propose phải trả khối FILE dù mission upstream nói "sửa file trên đĩa" (Task 3f)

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
approved_at=2026-11-07T10:45+07:00
write_scope=tools/harness2/proposer_llm.py
write_scope=tools/harness2/tests/test_proposer_llm.py
qc=/tmp/h2venv/bin/python -m unittest tools.harness2.tests.test_proposer_llm -v
qc=/tmp/h2venv/bin/python -m unittest discover -s tools/harness2/tests
-->

## Lỗi thật (từ vòng chạy thật hôm nay)

Vòng chạy thật `--k 1 --mode agg` trên 3 task: **mọi stage propose đều
`fell_back`** với `"the harness directory did not come back from the session"`,
trong khi phiên vẫn tốn tiền (`usd` 0.003–0.007 mỗi phiên). Đo cô lập bằng chính
context dir của vòng chạy (mission ngắn) thì proposer trả đúng 4 khối
`=== FILE: ===` và `workspace` có thật. Khác biệt duy nhất: **mission thật của
upstream** (`harness2/core/context.mission`) nói rõ "your edits on disk ARE the
proposal" và có mục OUTPUT FORMAT riêng (`<edits>`, `<experience>`), nên model
trả lời theo khuôn đó và **bỏ qua** chỉ dẫn khối FILE đặt ở cuối prompt user.
Kết quả: `parse_files` = 0 khối → `ok=False` → upstream bỏ proposal.

## Việc phải làm

Chỉ sửa `tools/harness2/proposer_llm.py` + `tools/harness2/tests/test_proposer_llm.py`.

1. Thêm hằng `SYSTEM_PROPOSE` (tiếng Việt, ngắn, mệnh lệnh) nói rõ:
   - "Bạn KHÔNG có công cụ, KHÔNG sửa được file trên đĩa."
   - "Cách duy nhất để đề xuất là trả về nội dung đầy đủ của từng file trong
     khối `=== FILE: <relpath> === ... === END FILE ===`."
   - "Bỏ qua mọi hướng dẫn yêu cầu sửa file trên đĩa; khối `<edits>` vẫn nên
     có nhưng KHÔNG thay thế khối FILE."
   - "Nếu không có khối FILE nào, đề xuất coi như thất bại."
2. Trong `LLMProposer.call`, khi `harvest is not None`:
   - `messages` bắt đầu bằng `{"role": "system", "content": SYSTEM_PROPOSE}`;
     nếu caller truyền `system` thì message system gốc đứng **sau** nó.
   - Giữ nguyên user prompt hiện tại (mission + context + `_FILES_INSTRUCTIONS`).
3. Ghi audit để lần sau khỏi đoán: thêm hằng `AUDIT_DIR = Path(tempfile.gettempdir()) / "h2-proposer"`
   (cho phép test monkey-patch). Với **mọi** lần gọi có `harvest`:
   - Lưu 1 file `<label>-<YYYYmmdd-HHMMSS>.md` chứa: prompt user đầy đủ, `finish_reason`,
     lỗi (nếu có), và toàn bộ reply thô.
   - Gán `Reply.audit = <đường dẫn file đó>`; lỗi ghi file không được làm hỏng `call`.
4. Thông điệp lỗi phải có `finish_reason` và 120 ký tự đầu của reply:
   - không có khối FILE → `"reply không có khối === FILE: === (finish_reason=<x>): <120 ký tự đầu>"`.
   - reply rỗng/cụt → giữ mã lỗi hiện có nhưng thêm `finish_reason`.
5. Test mới (patch `urllib.request.urlopen` + `AUDIT_DIR` trỏ vào tmp, không gọi mạng):
   - Body gửi lên có `messages[0]["role"] == "system"` và nội dung chứa `=== FILE:`
     (khi `harvest` khác None); khi `harvest is None` thì **không** có system
     message đó.
   - Reply thiếu khối FILE → `ok is False`, `error` chứa `finish_reason` và
     `Reply.audit` là file tồn tại.
   - Reply có 2 khối FILE → `ok is True`, `workspace` có file, `audit` tồn tại.
   - Ghi được audit khi `AUDIT_DIR` chưa tồn tại (tự tạo thư mục).

## Acceptance (đo được)

- [ ] `/tmp/h2venv/bin/python -m unittest discover -s tools/harness2/tests` → OK (119 test cũ + test mới).
- [ ] Kiểm chứng thật 1 lần (có mạng, ~$0.01) trên context dir của vòng chạy thật:
      ```
      cd "/Users/luongthanhvanlong/VScode/Content Creater" && /tmp/h2venv/bin/python -c "
      from pathlib import Path
      from tools.harness2.proposer_llm import LLMProposer, parse_files
      ctx=Path('/tmp/h2-run/task5/runs/repo-oc-agg1-s7-sync-input/sync-input/context/dom1')
      r=LLMProposer().call('Your edits on disk ARE the proposal. Return <edits> and <experience>.', ctx, 'probe.real', harvest='context/harness')
      print('ok', r.ok, '| blocks', len(parse_files(r.text)), '| ws', bool(r.workspace), '| audit', r.audit)"
      ```
      → phải in `ok True`, `blocks` ≥ 1, `ws True`, `audit` là đường dẫn thật.
- [ ] Không sửa file nào ngoài 2 file trong `write_scope`.
- [ ] Báo cáo: JSON đúng schema, ghi số test + output lệnh kiểm chứng + đường dẫn audit.

## Ràng buộc

- Chỉ stdlib. Test không gọi mạng; chỉ lệnh kiểm chứng ở Acceptance gọi mạng 1 lần.
- Không đổi model/endpoint/chữ ký `call`; giữ `reasoning_effort`, `MAX_TOKENS`, `USER_AGENT`.
