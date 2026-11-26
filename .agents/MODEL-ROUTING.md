# MODEL-ROUTING — giao việc đúng model trong gói GOAT ($10/mo)

> **Lỗi thời một phần (đối chiếu 26/11/2026).** Mâu thuẫn thì `AGENTS.md` §0.1–0.2 thắng: DSH chỉ dùng một model `deepseek/deepseek-v4.1-flash`; `reflection/beam:free` và Google Flow `4318`/`gflow` đã chết; cầu giao việc duy nhất là `~/claude-bridge/run-task.sh` + `verify-task.sh` (đường `cc-task` ở §4–5 không còn dùng). Tóm tắt hiện hành: `map/phong-ban/dsh-tho.md`.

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

## 2. Bảng giao việc (role → model) — đổi 2026-11-06 theo lệnh anh Long

Từ 06/11/2026: **toàn bộ role trỏ `deepseek/deepseek-v4.1-flash`** (0.15/0.60, cache 0.003, ctx 1M,
**có vision**). Lý do: một model cho mọi việc, cache rẻ nhất, bớt chia tuyến. Đánh đổi đã biết:
điểm Intelligence 39.5 thấp hơn sonnet 56 / mimo 46, nên task code khó có thể hụt so với trước.

| role | Model | Dùng cho |
|---|---|---|
| `plan` | deepseek-v4.1-flash | bóc spec, kiến trúc, plan |
| `code` | deepseek-v4.1-flash | viết/sửa code, build |
| `code_hard` | deepseek-v4.1-flash | code khó (trước là Kimi K3.1 Pro) |
| `code_fast` | deepseek-v4.1-flash | sửa nhỏ, script 1 phát |
| `debug` | deepseek-v4.1-flash | lỗi khó, log dài |
| `content` | deepseek-v4.1-flash | nháp tiếng Việt |
| `content_final` | deepseek-v4.1-flash | bản cuối |
| `review` | deepseek-v4.1-flash | QC độc lập |
| `summarize` | deepseek-v4.1-flash | tóm tắt file/log dài |
| `vision` | deepseek-v4.1-flash | đọc ảnh, screenshot, OCR, thumbnail, Gate B frame review (đã test 06/11) |
| `sre_diagnose` | deepseek-v4.1-flash | chẩn đoán log lỗi L1/L2, tự sửa `script.json`/`storyboard.json` khi bấm 🚑 Tự cứu trên Studio |
| `free` | deepseek-v4.1-flash | bị Command Code chặn 403 từ 09/11; không còn đường 0đ |

**Vision & Cloud Offload (cập nhật 06/11):**
- Model `deepseek/deepseek-v4.1-flash` nhận `input: ["text","image"]`, có đủ Thinking + Vision + 1M context và cache-read siêu rẻ ($0.003/1M).
- Toàn bộ tác vụ AI (viết nháp kịch bản `simple-draft.mjs`, chấm ảnh `media-vision.mjs`, duyệt Gate A/B `review-llm.mjs` & `reviewer.mjs`, chẩn đoán hệ thống `tools/itops/ask.sh`, `sre-daemon.mjs`, và cứu hộ `auto-rescue.mjs`) đều đẩy lên Cloud `deepseek/deepseek-v4.1-flash` trước để **giải phóng RAM/GPU cho Mac mini**.
- Hình ảnh 2K, B-roll Veo và kho nhạc nền 6 mood (`assets/music-cache/`) đẩy sang **Google Flow Cloud (`4318` / `gflow`)**.
- Phần cứng Mac mini chỉ gánh 3 việc bắt buộc chạy local: chụp frame DOM/GSAP (Puppeteer), TTS tiếng Việt (VieNeu) và ghép FFmpeg.

**Luật chống đốt tiền vẫn giữ:** việc nặng/nhiều token dùng model cache-read rẻ (giờ là chính nó),
peak T2–T6 08–11h/13–17h VN DeepSeek ×2 → việc lớn đẩy ra ngoài khung.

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
