# Task: viết lại thân `.agents/MODEL-ROUTING.md` cho khớp hiện hành

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=30
risk=R1
approved_by=anh
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-11-26T09:25+07:00
write_scope=.agents/MODEL-ROUTING.md
qc=bash tools/night/checks/check-p08-docs.sh
qc=bash -c '! grep -nE "cc-task|beam:free|4318|gflow|qoder|Gemini|gem-task|Ollama" .agents/MODEL-ROUTING.md | grep -vE "chết|đã gỡ|đã xoá|không dùng"'
qc=bash -c 'f=.agents/MODEL-ROUTING.md; for k in deepseek-v4.1-flash run-task.sh verify-task.sh tools/llm/gateway.mjs cc-routing.json "AGENTS.md"; do grep -qF -- "$k" "$f" || { echo "thiếu $k"; exit 1; }; done'
qc=bash -c 'test "$(wc -l < .agents/MODEL-ROUTING.md)" -le 90'
qc=bash -c 'test -z "$(git status --porcelain -- .agents/PROTOCOL.md AGENTS.md map/)"'
-->

## Mục tiêu
Thân `.agents/MODEL-ROUTING.md` hiện còn mô tả gói GOAT nhiều model và đường `cc-task` cũ (đã gắn biển "lỗi thời một phần" ngày 26/11). Viết lại toàn bộ để file mô tả đúng cách giao việc **hiện hành**, ngắn (≤ 90 dòng), không còn chỉ dẫn tới đường đã chết.

## Input (đọc, không sửa)
- `AGENTS.md` §0.1, §0.2, §10 — luật gốc, thắng khi mâu thuẫn.
- `.agents/PROTOCOL.md` (bậc R0-R3, cầu giao việc), `.agents/WORKER.md`.
- `map/phong-ban/dsh-tho.md` — tóm tắt hiện hành về DSH thợ.
- `.agents/config/cc-routing.json` — nguồn số liệu model/giá (chỉ lấy số có trong file này).
- `tools/llm/gateway.mjs` — đầu đọc để mô tả sổ chi phí `.agents/state/llm-usage.jsonl`.
- `.agents/MODEL-ROUTING.md` bản hiện tại.

## Việc phải làm
1. Đọc các Input. Lập danh sách điều còn đúng / đã chết trong bản hiện tại.
2. Viết lại file, giữ cấu trúc gọn:
   - Biển đầu file: ngày đối chiếu 26/11/2026, `AGENTS.md` §0.1–0.2 thắng khi mâu thuẫn.
   - Một model duy nhất `deepseek/deepseek-v4.1-flash` qua Command Code; mã gọi LLM đi qua `tools/llm/gateway.mjs` (sổ `.agents/state/llm-usage.jsonl`); DSH headless dùng `.agents/config/dsh-headless-cc.yml`.
   - Bảng vai trò (role → model). **Phải giữ một dòng bắt đầu đúng bằng** `` | `free` | `` và chứa `deepseek-v4.1-flash` (bộ kiểm p08 soi dòng này).
   - Cầu giao việc duy nhất: `~/claude-bridge/run-task.sh <id>` + `verify-task.sh <id>`; việc chỉ gồm lệnh máy thì chạy script detached, không qua LLM.
   - Mục "Đã chết / không dùng": `cc-task`, `reflection/beam:free`, Gemini `gem-task`, Gemma/Ollama, Google Flow `4318`/`gflow`, qoder — mỗi tên kèm chữ "đã chết" hoặc "đã gỡ" trên cùng dòng.
   - Nguồn sự thật cấu hình: `.agents/config/cc-routing.json` (+ `bash .agents/bin/cc-dsh-sync` nếu file đó còn tồn tại; nếu không tồn tại thì bỏ, ghi vào Lệch spec).
3. Không bịa giá, điểm, model. Số nào không có trong `cc-routing.json` thì bỏ.
4. Chạy lại mọi `qc=` ở meta, sửa tới khi xanh.

## Acceptance (đo được)
- [ ] Mọi `qc=` pass (p08 PASS; không còn tên đường chết ngoài ngữ cảnh "đã chết"; đủ 6 từ khoá; ≤ 90 dòng; không đụng PROTOCOL/AGENTS/map).
- [ ] Chỉ ghi `.agents/MODEL-ROUTING.md`.
- [ ] Báo cáo: RESULT.json đúng schema, RESULT.md có mục **Lệch spec**.

## Ràng buộc
- Không sửa `AGENTS.md`, `PROTOCOL.md`, `map/`, bộ kiểm trong `tools/night/checks/`.
- Tiếng Việt đúng dấu, câu ngắn.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
