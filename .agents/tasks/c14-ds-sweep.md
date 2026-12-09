# Task: Gỡ model đã chết (reflection/beam:free) khỏi 4 công cụ, chỉ dùng DeepSeek 4.1 Flash

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=20
risk=normal
approved_by=anh Long (lệnh trực tiếp 13/11/2026: "chỉ dùng đúng DS 4.1 flash")
approved_at=2026-11-14T00:00+07:00
resource=light
subagents=no
write_scope=tools/itops/ask.sh
write_scope=tools/youtube/user-loop/rubric-score.mjs
write_scope=tools/youtube/user-loop/rubric-score.test.mjs
write_scope=tools/voice-gen.py
write_scope=sokinl-ai/app/tools/simple-draft.mjs
write_scope=.agents/runs/c14-ds-sweep/**
qc=node --check tools/youtube/user-loop/rubric-score.mjs && node --check sokinl-ai/app/tools/simple-draft.mjs && python3 -m py_compile tools/voice-gen.py && bash -n tools/itops/ask.sh
qc=node tools/studio-ci/checks/check-ds-sweep.mjs
qc=node --test tools/youtube/user-loop/rubric-score.test.mjs sokinl-ai/app/tools/simple-draft-comic.test.mjs
qc=bash tools/itops/ask.sh "Tra loi dung mot tu: OK" | grep -qi ok
-->

## Bối cảnh (Claude đã đo)
`reflection/beam:free` và `poolside/laguna-s-2.1-free` đã ngừng: Command Code trả HTTP 403 "The free Beam 1.0 tier has ended". Bốn file dưới đây vẫn dùng chúng làm model mặc định hoặc dự phòng, nên đường đó hỏng âm thầm. Luật mới của anh Long: qua Command Code chỉ dùng `deepseek/deepseek-v4.1-flash`. Model này có phần suy nghĩ tính vào `max_tokens`; đặt dưới khoảng 6000 thì hay trả `content` rỗng (đã đo ở `tools/review-llm.mjs`: 1200 → rỗng; 8000 → trả lời).

## Việc phải làm (sửa đúng các chỗ này, không tái cấu trúc)
1. `tools/itops/ask.sh`: bỏ `FALLBACK_MODEL` beam:free và nhánh dùng nó. Lỗi thì thử lại 1 lần với cùng model DeepSeek. Bỏ hẳn cho đổi model qua `IT_MODEL`.
2. `tools/youtube/user-loop/rubric-score.mjs`: `FALLBACK_MODELS` → rỗng (hoặc chỉ thử lại cùng DeepSeek, tối đa 2 lần gọi); `VISION_CAPABLE` chỉ còn `deepseek/deepseek-v4.1-flash`; bỏ cho đổi model qua `RUBRIC_MODEL`. Sửa test `rubric-score.test.mjs` nếu test đang khẳng định có beam:free.
3. `tools/voice-gen.py`: `CC_MODEL_DEFAULT` → `deepseek/deepseek-v4.1-flash`; sửa chữ trợ giúp của `--model` cho đúng; nếu `call_llm` có đặt `max_tokens` thì sàn 6000.
4. `sokinl-ai/app/tools/simple-draft.mjs`: CHỈ sửa dòng `COMMAND_CODE_MODEL` (mặc định → `deepseek/deepseek-v4.1-flash`, bỏ đọc `process.env.COMMAND_CODE_MODEL`) và các chỗ khác trong file còn chữ `beam:free`/`laguna`. Không đụng các đường gọi khác của file (proxy, cloud-llm).
5. Sửa chú thích đầu file cho đúng thực tế ở những file đã sửa.

## Cấm
- Không sửa `tools/studio-ci/checks/**`, không sửa file ngoài `write_scope`, không restart dịch vụ nào.
- Không in/ghi khoá; không `cat` file `.env`/`.yml`. Tổng số lần gọi LLM thật ≤ 6.

## Acceptance
- [ ] 4 lệnh `qc=` pass. RESULT.md ghi từng chỗ đổi (trước → sau) và kết quả từng qc.
