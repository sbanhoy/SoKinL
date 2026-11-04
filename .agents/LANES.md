# LANES — bản đồ làn ghi (1 làn = 1 chủ tại 1 thời điểm)

Cập nhật: 2026-10-30 · Chủ bus: `lead` (DSH). Luật: `.agents/HANDOFF-PROTOCOL.md`.

| Làn | Đường dẫn | Chủ mặc định | Ai được ghi | Ghi chú |
|---|---|---|---|---|
| `bus` | `.agents/**` | DSH | chỉ DSH | handoff/ledger/locks/state — agent khác chỉ đọc |
| `studio` | `sokinl-ai/**` | **Gemini Argon** (UI/HTML) · DSH (backend/env) | theo baton | port live 4317/4318 — không restart khi chưa báo anh |
| `kit-layer` | `~/.claude/skills/**`, `agentvid-kits-2026-10/**` | DSH | đóng băng, chỉ đọc | cấm cài lại/sửa khi đang render |
| `video` | `<project-9x16>/**` | ai tạo project | chủ project | mỗi project 1 chủ; render lock toàn máy |
| `tools` | `tools/**` | DSH | DSH (review chéo bởi agent khác) | script/QC/verify |
| `docs` | `*.md` tài liệu dùng chung | DSH | baton | thêm mới thì ai cũng được, sửa file người khác phải xin |
| `env` | môi trường máy (brew, npm -g, command-code, ports) | DSH | chỉ DSH | agent GUI không cài |

## Trạng thái baton hiện tại

| Làn | Đang giữ | Từ | Handoff |
|---|---|---|---|
| `studio` | Gemini (app chat mới, đã gắn `Content Creater`) | 2026-10-30 11:46 | `HO-20261030-1146-studio-attach-images` (ô chọn ảnh + files[] quickstart) · DSH song song: server 4317 + `tools/e2e-file-picker-1030.mjs` |

> Cập nhật bảng trên mỗi lần `tools/handoff.sh new|done`.
