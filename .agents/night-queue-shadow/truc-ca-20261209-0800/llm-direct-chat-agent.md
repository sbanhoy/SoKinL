# Task: Đưa `chat-agent.mjs` qua cầu LLM để đóng CI đỏ `llm-direct` (stage c)

<!-- meta
mode=accept-edits
depth=spec 1 trang
timeout_min=40
risk=R1
approved_by=truc-ca
resource=normal
subagents=no
approved_at=2026-12-09T01:05+07:00
map_note=map/cong-cu/cau-llm.md
muc_tieu_cha=M-NEN
write_scope=tools/dsh-connect/worker/**
write_scope=.agents/runs/llm-direct-chat-agent-0912/**
qc=node tools/studio-ci/checks/check-llm-direct.mjs --stage c
qc=node --check tools/dsh-connect/worker/chat-agent.mjs
qc=node tools/studio-ci/checks/check-gateway.mjs
-->

## Mục tiêu
CI đỏ từ 25/11 (`llm-direct` stage c, 1 lỗi) vì `tools/dsh-connect/worker/chat-agent.mjs` gọi thẳng `api.commandcode.ai/provider/v1/chat/completions`. Đưa mọi lượt gọi của file này qua `tools/llm/gateway.mjs` (hoặc chứng minh là ngoại lệ hợp lệ có duyệt), để `check-llm-direct.mjs --stage c` PASS mà không sửa bộ kiểm.

## Input
- `tools/dsh-connect/worker/chat-agent.mjs` (410 dòng; `streamModel()` dòng ~109 gọi thẳng, dòng 49 dựng `apiBase` từ `DSC_API_BASE`)
- `tools/llm/gateway.mjs` (chỉ export `chat()` + `MODEL`; KHÔNG có chế độ stream)
- `tools/studio-ci/checks/check-llm-direct.mjs` — đọc để hiểu cổng, **cấm sửa**
- `map/cong-cu/` mục cầu LLM (nếu có) để biết luật "mọi lời gọi qua gateway"

## Việc phải làm
1. Chạy `node tools/studio-ci/checks/check-llm-direct.mjs --stage c` lấy danh sách file bị buộc (hiện có 2: `chat-agent.mjs`, `tools/night/checks/check-p10-p11b.sh` — file thứ hai chỉ chứa chuỗi trong `grep`, xác nhận có phải false positive không, ghi rõ).
2. `chat-agent.mjs`: thay `streamModel()` gọi thẳng bằng `chat()` của gateway. Giữ hành vi người dùng thấy: chữ hiện dần. Nếu gateway không stream được thì dùng `chat()` một phát rồi đẩy cả câu trả lời một lần — chấp nhận mất hiệu ứng gõ chữ, ghi vào `Lệch spec`; KHÔNG tự thêm stream vào gateway trong task này (gateway là file dùng chung, ngoài `write_scope`).
3. Bỏ hằng `DSC_API_BASE`/`config.apiBase` nếu không còn dùng; giữ nguyên xử lý tool-calls và trần token. Không đổi cờ CLI, không đổi tên hàm public mà file khác import (`grep -rn "chat-agent" tools/`).
4. Chạy lại cổng và ghi log vào `.agents/runs/llm-direct-chat-agent-0912/`.

## Acceptance (đo được)
- [ ] `node tools/studio-ci/checks/check-llm-direct.mjs --stage c` → rc=0, dòng `FAIL` không còn
- [ ] `node --check tools/dsh-connect/worker/chat-agent.mjs` rc=0
- [ ] `node tools/studio-ci/checks/check-gateway.mjs` rc=0 (không làm đỏ cổng gateway)
- [ ] `grep -rn "chat/completions" tools/dsh-connect/worker/` → 0 dòng
- [ ] Không sửa `tools/studio-ci/**`, không sửa `check-llm-direct.mjs`, không thêm file vào `DEBT`
- [ ] Báo cáo: RESULT.json đúng schema

## Ràng buộc
- Trần gọi LLM: task này không cần gọi thật, chỉ sửa code + chạy cổng. Cần gọi thử thì ≤ 2 lượt, ~4k token.
- Không restart `com.sokinl.dsh-connect` (nếu có) trong task này; chỉ báo cần restart.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- không

## Báo cáo cần có
- Nguyên nhân đỏ; đã sửa gì ở dòng nào; output 3 cổng; mất hay giữ hiệu ứng stream; lệch spec; việc tiếp theo (nếu cần thêm `stream` vào gateway thì thành task riêng).
