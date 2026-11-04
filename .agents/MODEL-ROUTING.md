# MODEL-ROUTING — giao việc đúng model trong gói GOAT ($10/mo)

Cập nhật 2026-10-30 (sau khi mua GOAT). Nguồn: `cmd --list-models`, trang
`commandcode.ai/models` (cột Intelligence), giá trong `.agents/config/cc-routing.json`.
**Một nguồn sự thật duy nhất:** `.agents/config/cc-routing.json` → sửa file đó rồi chạy
`bash .agents/bin/cc-dsh-sync` (đẩy model vào DSH) — không sửa tay profile DSH.

## 1. Model nào mạnh cái gì (chỉ model có trong GOAT)

| Model | Điểm | Ctx | Giá in/out ($/1M) | Cache read | Mạnh nhất ở |
|---|---|---|---|---|---|
| `claude-sonnet-5-5` | **56.0** | 1M | 2.00 / 10.00 | 0.10 | tổng hợp tốt nhất: plan, debug khó, review cuối |
| `meta/muse-spark-1.3` | 48.1 | 1M | 1.25 / 4.25 | 0.15 | reasoning đa phương thức, agent dài hơi; reviewer #2 |
| `xai/grok-4.7` | 46.4 | 500K | 2.00 / 6.00 | 0.20 | phản biện độc lập, đọc tài liệu dài |
| `xiaomi/mimo-v2.6-pro` | 46.3 | 1M | 0.43 / 0.87 | **0.0036** | code/agentic đa phương thức, **rẻ nhất trong nhóm mạnh** |
| `stepfun/Step-5-Preview` | 43.7 | 1M | 1.00 / 2.70 | 0.05 | MoE 600B agentic coding |
| `claude-haiku-5-5` | 43.4 | 1M | **0.10 / 0.50** | 0.01 | viết tiếng Việt, task ngôn ngữ; closed rẻ nhất |
| `minimax/minimax-m3.1-flash` | 42.7 | 1M | 0.15 / 0.60 | 0.015 | code đa phương thức, chỉnh "độ nghĩ" |
| `z-ai/glm-5.3-flash` | 41.8 | 1M | 0.15 / 0.50 | 0.03 | code nhanh, rẻ |
| `inclusionai/ling-3.1-flash` | 41.1 | 262K | 0.30 / 0.90 | 0.06 | tool-use, suy luận ngắn |
| `google/gemini-3.8-flash` | 40.9 | 1M | 1.50 / 7.50 | 0.15 | **vision** (ảnh, screenshot, thumbnail), tiếng Việt |
| `deepseek/deepseek-v4.1-flash` | 39.5 | 1M | 0.15 / 0.60 | **0.003** | ctx 1M, cache rẻ nhất → **model nền của DSH**, tóm tắt/audit dài |
| `deepseek/deepseek-v4-pro` | 36.0 | 1M | 0.66 / 1.98 | 0.022 | suy luận dài, thay thế khi Flash hụt |
| `nvidia/nemotron-3.5-super-vl` | 26.5 | 262K | 0.20 / 0.50 | 0.04 | đọc tài liệu scan/OCR bằng ảnh |
| `moonshotai/Kimi-K3.1-Pro` | chưa chấm | 1M | 2.00 / 10.00 | 0.20 | coding agentic frontier, 1M |
| `z-ai/glm-5.3-flashx` | chưa chấm | 1M | 0.37 / 1.25 | 0.075 | sửa nhanh, throughput cao |
| `qwen/qwen3.8-omni-flash` | chưa chấm | 1M | 0.15 / 0.47 | 0.016 | omni-modal (ảnh/audio), rẻ |
| `reflection/beam:free` | thử nghiệm 31/10 | 1M | **0 / 0** | 0 | 0 credit — việc nhẹ, thử nghiệm, khi cần 0đ. **Probe 31/10: 2/2 task PASS** (format caption ≤60 ký tự + JSON; code `median()` có edge case), 11–12s/task, $0. Copy hơi lặp từ; chưa test task nhiều file. |

Điểm = thang Intelligence của Command Code (1 số, không tách "code vs viết"); phần "mạnh nhất ở"
lấy từ mô tả chính thức của model trong `cmd --list-models`.

## 2. Bảng giao việc (role → model)

`role` ghi trong meta task (`role=...`) hoặc gọi `--role`. Model đầu tiên là mặc định, sau là dự phòng.

| role | Model | Dùng cho |
|---|---|---|
| `plan` | sonnet-5-5 → muse-spark-1.3 → deepseek-v4-pro | bóc spec, kiến trúc, quyết định khó, plan nhiều ràng buộc |
| `code` | **mimo-v2.6-pro** → Kimi-K3.1-Pro → sonnet-5-5 | viết/sửa code, build, refactor lớn, chạy test |
| `code_hard` | **Kimi-K3.1-Pro** → sonnet-5-5 → Step-5-Preview | code khó/nhiều bước mà mimo fail: agentic coding 1M của Moonshot |
| `code_fast` | glm-5.3-flashx → haiku-5-5 → minimax-m3.1-flash | sửa nhỏ, đổi CSS/text, script 1 phát |
| `debug` | sonnet-5-5 → muse-spark-1.3 → mimo-v2.6-pro | lỗi khó, log dài, treo render |
| `content` | **haiku-5-5** → gemini-3.8-flash → sonnet-5-5 | viết nháp tiếng Việt: hook, caption, script, mô tả |
| `content_final` | sonnet-5-5 → muse-spark-1.3 | bản cuối đăng công khai, duyệt giọng brand |
| `review` | sonnet-5-5 → muse-spark-1.3 → grok-4.7 | QC độc lập (phải khác model tác giả) |
| `summarize` | deepseek-v4.1-flash → ling-3.1-flash | tóm tắt file/log dài, audit, phân loại |
| `vision` | gemini-3.8-flash → qwen3.8-omni-flash → nemotron-3.5-super-vl | đọc ảnh, screenshot lỗi UI, OCR, soi thumbnail |
| `free` | beam:free | việc nhẹ, thử nghiệm, khi cần tuyệt đối 0 credit |

**Luật chống đốt tiền:**
1. Model closed (`claude-*`, `gpt-*`) có allowance riêng **rất nhỏ** trên GOAT → chỉ dùng khi task
   đã fail 2 lần với model open, hoặc cho review cuối. Không để làm worker mặc định.
2. Việc nặng/nhiều token (đọc repo, log, video manifest) → model **cache-read rẻ**: `deepseek-v4.1-flash`
   (0.003) hoặc `mimo-v2.6-pro` (0.0036). Chênh 5–10× so với sonnet/gemini.
3. Giờ **peak** (T2–T6, 08–11h và 13–17h VN) DeepSeek bị ×2 → việc lớn nên đẩy ra ngoài khung này.
4. Harness `cmd` có ~100k token system prompt/lần chạy → 1 run tối thiểu ≈ $0.02–0.04; đừng giao
   việc vụn 1 dòng, gộp 3–7 việc/task.
5. **Kimi K3.1 Pro** mạnh agentic coding nhưng đắt: input $2.00, cache read $0.20 (≈13× mimo, 66×
   deepseek-v4.1-flash). Để riêng role `code_hard`. **Đo thật 30/10 (cùng 20 turn):**
   Kimi **$4,37** (1,86M in + 1,75M cacheRead) vs mimo **$0,39** (0,85M + 0,80M) → **đắt 11×**.
   Kết luận: Kimi chỉ dùng khi mimo fail 2 lần mà task đáng tiền; và ưu tiên task **1–3 turn**
   (cacheRead $0.20/M nhân theo số turn là thứ đốt tiền, không phải giá input).

## 3. Ngân sách GOAT $10 (up to $100 credit)

- Cap: **5h ≤ $20**, **tuần ≤ $50**, **tháng ≤ $100**. Đo tiền thật: `bash .agents/bin/cc-task cost`.
- Mốc cảnh báo: ngày > $5 hoặc tuần > $30 → cắt model đắt, đổi sang `code_fast`/`summarize`.
- Top-up khi hết: credit mua thêm không hết hạn, giá at-cost (không markup).

## 4. DSH dùng Command Code làm mặc định

- Default hiện tại: **`commandcode / deepseek/deepseek-v4.1-flash`** (cả profile desktop + web).
- Đổi default: `bash .agents/bin/cmdcode on <model-id>`; trả về DeepSeek cũ: `.agents/bin/cmdcode off`.
- Sau khi đổi profile: **mở lại DSH** (hoặc chat mới) để model picker nạp lại.
- Agent `cmd` CLI (đã cài 1.88.2, đăng nhập `longkin939fex`) dùng cho worker: `.agents/bin/cc-task`.

## 5. Lệnh thường dùng

```bash
.agents/bin/cc-task models                      # bảng model + điểm + giá + role
.agents/bin/cc-task status                      # run gần nhất + tiền hôm nay
.agents/bin/cc-task cost                        # tiền theo ngày
.agents/bin/cc-task run .agents/tasks/<id>.md   # giao task (route theo role=/model=)
.agents/bin/cc-task run <task> --role code_fast # ép role
bash .agents/bin/cc-dsh-sync                    # đẩy model mới vào DSH + set default
```

Kết quả 1 run: `.agents/runs/<task>__<ts>/RESULT.md` (≤ 40 dòng) + `meta.json` (token, cost, qc).
DSH **chỉ đọc RESULT.md + `cc-task status`**, không đọc log CLI.
