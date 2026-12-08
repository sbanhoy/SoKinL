---
loai: phong-ban
cap_nhat: 2026-12-08
nguon: E:\AI\Claude\CLAUDE.md; $WS/AGENTS.md §0, §0.1, §10; plan docs/superpowers/plans/2026-11-27-sokinl-tu-chay.md mục 3 (anh duyệt 26/11); $WS/.agents/CMDCODE-PROVIDER.md; .agents/MODEL-ROUTING.md
chu_so_huu: claude-team-pc
---
# DSH + DeepSeek V4.1 Flash (tầng 4, thợ)

## Là gì
- DSH có hai vai: **thợ** (ghi chú này, thẻ `$WS/.agents/roles/tho/CARD.md`) và **trực ca** bậc 1 ([[truc-ca]]). Thợ nhận task từ bên cầm gậy (chỉ huy hoặc trực ca); không quyết, không duyệt.
- DSH = DeepSeek Harness, app Electron `0.2.2-rc.1` trên Mac. Provider Command Code, model `deepseek/deepseek-v4.1-flash`.
- Có vision (nhìn ảnh) từ 14/11 (MODEL-ROUTING §2: model có vision, role `vision` thử 06/11). Chạy 24/7.
- Quy tắc model của DSH: `$WS/.agents/MODEL-ROUTING.md`. Bảng role §2 đổi 06/11: mọi role = deepseek-v4.1-flash; role `free` bị Command Code chặn 403 từ 09/11. Đối chiếu 26/11.
- File đó còn chữ cũ: tiêu đề ghi 30/10; bảng §1 còn `reflection/beam:free` (AGENTS.md §0.2 ghi đã chết); §2 còn đẩy ảnh/nhạc sang Google Flow `4318`/`gflow` (Flow 4318 đã chết, xem [[dich-vu]]); §4–5 giao task qua `.agents/bin/cc-task`, trong khi AGENTS.md §0.2 chốt cầu duy nhất là `run-task.sh`. Giao việc theo [[giao-viec-dsh]]. Đầu file có biển "lỗi thời một phần" từ 26/11.
- MODEL-ROUTING gọi `.agents/config/cc-routing.json` là nguồn sự thật cho tuyến model, sửa xong chạy `bash .agents/bin/cc-dsh-sync`. Thư mục `.agents/config/` chứa khoá: cấm đọc nội dung, chỉ ghi đường dẫn (xem [[bi-mat]]).
- Điểm Intelligence thấp hơn Sonnet, nên task phải nhỏ.

## Task hẹp
- 1–3 hàm, ≤200 dòng mỗi lần.
- `write_scope` chính xác, acceptance đo được, `qc=` chạy bằng máy.
- Hợp việc: nháp, code nhỏ, dựng, caption, chấm trend, đọc log.
- Không hợp: quyết định chiến lược, duyệt nội dung, việc R3.
- Task quá rộng thì bị ngắt giữa chừng. Giao lại 1 lần, hẹp hơn, cấm tái cấu trúc.
- Fail 2 lần: dừng; `run-task.sh` v2 sinh phiếu `fail2`, [[team-nen]] gỡ bằng task hẹp hơn. Không vòng 3.
- Được chạy 3–4 phiên song song nếu `write_scope` không giao nhau. Một render mỗi lúc.

## Cách gọi headless
CLI không nằm trên PATH:
`DSH="/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh"`

Gọi hỏi nhanh (prompt qua stdin, stdout = câu trả lời, stderr = reasoning):
`cd /tmp/dsh-test && perl -e 'alarm 120; exec @ARGV' "$DSH" headless --patch "$WS/.agents/config/dsh-headless-cc.yml" - < prompt.txt > out.txt 2> err.txt`

- File patch trên chứa khoá: cấm cat. Xem [[bi-mat]].
- macOS không có `timeout`, dùng `perl alarm`.
- Qua SSH cần `--permission-mode workspace-write --approval-policy never --add-dir <thư-mục>`.
- Sandbox `workspace-write` KHÔNG ghi/xoá được ngoài workspace (đã gặp 26/11, task `gemini-cache-2611` ra `blocked` vì không xoá được `~/Library/...`). Việc dọn `~/Library` hay đường dẫn ngoài `$WS`: đừng giao DSH; viết script cho anh chạy hoặc Claude chạy bằng đường dẫn literal (safety check chặn `rm` với biến).
- Từ PC: `.\tools\dsh-ask.ps1 -Prompt "..."` (ghi "chỉ ĐỌC" nếu chỉ hỏi). Việc dài: [[giao-viec-dsh]].

## Bẫy maxTokens
- Trần `maxTokens` của headless nâng từ 16384 lên 65536 ngày 25/11 (commit `b03181e`, theo ghi chú sự cố). Trước đó DSH chết giữa chừng khi ghi file dài.
- Kế hoạch v3 yêu cầu `max_tokens` ≥8000 khi gọi LLM.
- DSH chết thì wrapper tự ghi RESULT `failed` (`tools/night/fallback-result.mjs`).
- Chi tiết provider: `$WS/.agents/CMDCODE-PROVIDER.md`.

## Vision
- Đưa ảnh bằng ĐƯỜNG DẪN TUYỆT ĐỐI.
- Khai báo `input_modalities: [text, image]` trong patch. Đừng sửa nếu không cần.
- DSH soi ảnh sơ bộ. Chỉ huy duyệt cuối 1 ảnh lưới.
- Bộ kiểm vision: commit `d51d336` (5/5 ảnh), chưa xác minh.

## Luật cứng
- Không tự mở rộng `write_scope`, không lên live, không tự duyệt, không sửa bộ kiểm hay `gates/`.
- Gọi LLM trong mã đi qua `tools/llm/gateway.mjs` (sổ `.agents/state/llm-usage.jsonl`). Hai ngoại lệ không phải việc của thợ: `claude -p` chỉ qua `tools/brain/team-run.sh`, Fable chỉ qua `tools/llm/fable-gate.mjs`.
- Không gọi `gflow` ngoài cổng ngân sách `.agents/budget/gflow_gate.py`.
- Bình luận: chỉ viết nháp, `write_scope` rỗng.
- Cấm: cào API nội bộ TikTok, đụng [[vung-cam]].
- Luật đầy đủ cho worker: `$WS/.agents/WORKER.md`, `$WS/.agents/PROTOCOL.md`.
