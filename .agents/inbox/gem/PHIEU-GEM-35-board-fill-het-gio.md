# PHIEU-GEM-35: board-fill hết giờ 180 s, nuốt lỗi → Studio báo «LLM không trả lời»

- Bậc R1, mốc cha `M-NEN`. Anh Long duyệt 16/12/2026 («Chốt» cách sửa chỉ huy đề xuất: nâng mức chờ + ghi rõ lỗi, giao Gem).
- Bằng chứng (chỉ huy đo 16/12, nghiệm thu trình duyệt cổng 4317): project `work/studio/giai-thich-ben-trong-chiec-dong` (kit `system-decode`) fail sau 567 s, `điền bảng hình kit system-decode: LLM không trả lời`.
  `.agents/state/llm-usage.jsonl`, caller `board-fill` hôm nay: 9 lượt `error: timeout` đúng 180000 ms; lượt thành công thật 92210 ms và 172984 ms (reasoning 5–11k token). E2E của GEM trước đó qua nhờ lượt 3 xong ở giây 173.
- Tự soi lại trước khi sửa: `grep '"board-fill"' .agents/state/llm-usage.jsonl | tail -12`.

## Ghi được
`sokinl-ai/app/tools/board-fill.mjs`, file test mới `sokinl-ai/app/tools/board-fill.test.mjs`, `work/2026-12-16-gem/`, `.agents/inbox/claude/TU-GEM-2026-12-16-35.md`. Cấm ghi chỗ khác (không sửa `tools/llm/gateway.mjs`, `simple-draft.mjs`, `server.mjs`). Các file `sokinl-ai/**` đang dở chưa commit của việc khác: không đụng, không revert, không commit.
Trước khi ghi: `bash tools/scope-claim.sh claim sokinl-ai/app/tools PHIEU-GEM-35`; `BỊ GIỮ` thì dừng, báo.

## Việc
1. `board-fill.mjs` (khối `generate` mặc định, ~dòng 770): `timeoutMs` 180000 → **300000**. Giữ `maxTokens`, giữ tối đa 3 lượt.
2. Không nuốt lỗi: vòng `while (calls < 3)` đang `catch { raw = null }`. Ghi lại lý do từng lượt (exception message, hoặc «rỗng/không parse được JSON» khi `parseAnswer` ra null). Khi `!sawAnswer` thì Error giữ câu cũ và nối lý do, vd `điền bảng hình kit system-decode: LLM không trả lời (lượt 1: timeout; lượt 2: ...)`. Lý do lấy được từ `callGemmaChat` chỉ là null → tự gọi `chat` của gateway trong `generate` mặc định để có `res.error` (đọc `simple-draft.mjs` `callGemmaChat` để làm y cách gọi, cùng caller `board-fill`).
3. Test `board-fill.test.mjs` (node:test, `generate` giả, `kitDir` mẫu thật `kits/kit-system-decode`, `dir` = thư mục tạm): (a) generate ném lỗi «timeout» 3 lần → Error chứa `LLM không trả lời` **và** `timeout`; (b) generate trả rác 3 lần → Error chứa lý do parse. Không gọi mạng thật.

## Điều kiện đạt (chỉ huy tự chạy lại)
- `cd sokinl-ai && node --check app/tools/board-fill.mjs && node --test app/tools/board-fill.test.mjs` xanh; `npm test` exit 0.
- `grep -n "300000" sokinl-ai/app/tools/board-fill.mjs` có đúng dòng generate mặc định.
- `git diff --stat sokinl-ai/app/tools/board-fill.mjs` nhỏ, chỉ phần trên.
- **Không** restart 4317, không chạy E2E thật, không commit. Chỉ huy restart (nhờ anh) + nghiệm thu trình duyệt.
- Báo cáo `work/2026-12-16-gem/BAO-CAO-GEM-35.md` + 1 dòng `.agents/inbox/claude/TU-GEM-2026-12-16-35.md`, ≤ 20 dòng: `file:dòng`, output lệnh dán nguyên.
- Xong: `bash tools/scope-claim.sh release sokinl-ai/app/tools`.
