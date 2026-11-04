# Flow-native Tool v3 — paste-ready kit

Bản nâng cấp của 4 Flow Tool cũ trong project `631f27e5-e7db-45d6-9970-588e719b5794`:
"Dựng cảnh sản phẩm" (v1), "Dựng phim từ ảnh" (v1), "Dựng phim từ ảnh V2", "Ý tưởng thành phim".

## Vì sao là v3 (fix gaps của v1/v2)

| v1/v2 | v3 |
|---|---|
| engine kẹt 5 phút khi "Viết kịch bản" | planner deterministic, trả < 50 ms, không gọi AI ngoài |
| 3 card / 15s cố định | runtime 15/20/30/45/60, segment map theo nhịp phim/quảng cáo |
| chỉ tạo 1 clip (v2) | queue hero-first rồi batch; 4/6/8s (10s với omni-flash) |
| chưa có credit guard | budget mặc định 0 = chỉ prompt; estimate trước mỗi lần chạy |
| ref không xuyên cảnh | refs có role + Agent brief card + prompt nhắc ref từng shot |
| thiếu audio policy | ambience/practical only; nhạc/VO để post |
| thiếu gate | storyboard gate → hero gate → QC gate, ghi verdict |

## File trong folder này

- `tool-brief.md` — spec đầy đủ (inputs/outputs/guardrails/UI/checklist) để dán vào Flow Tool builder hoặc đưa cho agent trong Flow.
- `schema.json` — data shape cho tool (inputs/outputs/gates).
- `agent-instructions.toml` — **Agent-Mode brief** cài thẳng vào project Flow (credits-free):
  ```bash
  gflow instructions apply flow-native-tool-v3/agent-instructions.toml --project <FLOW_PROJECT_ID>
  ```
- `paste-prompt.md` — một prompt tự nhiên mô tả tool để Flow tạo/nâng cấp app trong UI.

## Cách nâng cấp trong Google Flow (sau khi đăng nhập)

1. `gflow auth login --browser chrome` (đăng nhập tài khoản có Flow/Veo credits).
2. Mở project Flow `631f27e5-e7db-45d6-9970-588e719b5794` → mục **Công cụ/Tools**.
3. Tạo tool mới tên **Flow Film Director v3** (hoặc mở tool cũ để sửa), dán `paste-prompt.md` / `tool-brief.md`.
4. Dán `agent-instructions.toml` vào phần Agent brief của project (hoặc chạy lệnh `gflow instructions apply` ở trên).
5. Test với refs thật (product/character), budget 0: kiểm tra segment map + storyboard + prompt pack ra đủ.
6. Duyệt storyboard → bật budget nhỏ → chạy hero clip → duyệt → batch.
7. Ghi credit đã dùng + kết quả vào tool; lặp lại cho tới khi ổn định.
