# Task: P23 — bỏ FOSTA, công cụ chọn đề YouTube gọi LLM qua gateway

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=30
risk=normal
approved_by=anh Long (P16 "Còn dùng, sửa cho ổn"; P23 "Bỏ FOSTA, chuyển về gateway"; P25 "Giữ, sửa hiển thị thật" — 24/11/2026)
approved_at=2026-11-24T22:25+07:00
resource=light
subagents=no
write_scope=tools/youtube/user-loop/subject.mjs
write_scope=tools/youtube/user-loop/brain.mjs
write_scope=tools/youtube/user-loop/run-user-shift.mjs
write_scope=tools/youtube/user-loop/*.test.mjs
write_scope=.agents/runs/p23-bo-fosta/**
qc=bash tools/night/checks/check-p23-p25.sh p23
-->

## Bối cảnh
Luật workspace: mọi lời gọi LLM đi qua `tools/llm/gateway.mjs` (Command Code, model `deepseek/deepseek-v4.1-flash`, có ghi sổ chi phí). Đọc `tools/llm/README.md` trước. Hai file còn đi đường riêng sang FOSTA (`codex.fosta.app`, `cx/gpt-6.1-sol`): `subject.mjs` (gọi vision mô tả sản phẩm) và `brain.mjs` (`brainEnv()` ép Studio dùng FOSTA khi ca user-loop chạy). Anh Long quyết bỏ FOSTA.

## Việc
1. `subject.mjs`: thay lời gọi FOSTA bằng `chat()` của gateway (`import { chat } from "../../llm/gateway.mjs"`), `caller: "yt-subject"`. Nếu cần ảnh thì gửi theo dạng `content: [{type:"text",...},{type:"image_url",image_url:{url:"data:..."}}]`; gateway trả `ok=false` thì xử lý như lỗi cũ (không ném lỗi khác kiểu). Bỏ import `FOSTA_BASE_URL/FOSTA_MODEL`, bỏ yêu cầu `FOSTA_KEY`.
2. `brain.mjs`: `brainEnv()` trả `{}` (Studio dùng não mặc định đi qua gateway). Giữ export cũ để không vỡ import (có thể để hằng FOSTA_* nhưng không dùng tới, ghi chú "đã bỏ 24/11/2026"). Không đọc `.agents/state/fosta.env` nữa. KHÔNG xoá file fosta.env.
3. `run-user-shift.mjs`: nhãn `brain: ... ? "fosta" : "default"` đổi thành `"gateway"` cố định.
4. Sửa test liên quan trong `tools/youtube/user-loop/*.test.mjs` cho khớp hành vi mới (test giả lập `chat`, không gọi mạng). Toàn bộ `node --test tools/youtube/user-loop/` phải xanh và số test không giảm.
5. Không chạy ca thật, không gọi mạng trong test, không mở Chrome.

## Kết thúc
Chạy đủ `qc=`; fail thì sửa tối đa 2 vòng. KHÔNG đọc/sửa `tools/night/checks/**`. Không in khoá/token. RESULT.md có mục `Lệch spec`. RESULT.json ĐÚNG MẪU: {"status":"done|failed|blocked","files":[...],"qc":[{"cmd":"...","status":"PASS|FAIL"}],"lech_spec":[]}.
