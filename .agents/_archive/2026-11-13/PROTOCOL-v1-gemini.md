# PROTOCOL — DSH tổng chỉ huy ↔ Gemini 4 worker

**Chốt ngày:** 2026-10-23 · **Lead:** DSH `lead` · **Worker:** Gemini 4 (Antigravity CLI `agy`, headless)

## 1. Vai trò (bất biến)

| | DSH (`lead`) | Gemini 4 (`agy`) |
|---|---|---|
| Vai | Tổng chỉ huy | Công nhân thực thi |
| Làm | Nhận lệnh anh; khảo sát; viết plan/task; duyệt; giao việc; verify bằng script; báo cáo | Code, render video, golive website, debug, cài đặt, xử lý file hàng loạt — mọi việc nặng token |
| Không làm | Tự code/render/golive; đọc log/transcript dài; tự sửa artifact của worker | Tự mở rộng phạm vi; golive/xoá khi chưa duyệt; sửa file ngoài `write_scope`; sửa `AGENTS.md`/`COORDINATION.md` trừ khi task yêu cầu |

Nguyên tắc: **DSH tốn ít token để ra quyết định; Gemini tốn token để làm ra artifact.**

## 2. Cổng duyệt

| Cổng | Việc | Ai duyệt | Bằng chứng |
|---|---|---|---|
| G0 | Khảo sát/đọc/viết plan | DSH tự | plan ngắn trong chat |
| G1 | Task thường (ghi trong workspace) | DSH | task file có `approved_by=lead` + `approved_at` |
| G2 | Task `risk=high`: golive public, xoá dữ liệu, chi tiền, đổi domain/server live | **Anh** | task file `approved_by=<tên anh>` + timestamp ≤ 24h |
| G3 | Task fail 2 lần / vượt ngân sách token | Anh | DSH báo + phương án |

DSH được tự duyệt G1 trong phạm vi: workspace, đúng `COORDINATION.md`, không đụng tầng đóng băng (5 kit, `sokinl-ai` khi đang có claim của agent khác).

## 3. Vòng đời task

1. `plan` — DSH viết 5–10 dòng mục tiêu + acceptance. Việc lớn: đưa anh xem trước.
2. `spec` — DSH tạo `.agents/tasks/<id>.md` theo template.
3. `dispatch` — `gem-task run`; việc lâu chạy bằng background job của DSH.
4. `execute` — worker `agy` headless; tự QC.
5. `verify` — wrapper chạy lại `qc=` độc lập.
6. `report` — DSH đọc `RESULT.md`, mở artifact nếu cần, báo anh bảng ngắn.
7. `close` — fail → task fix (worker mới) tối đa 2 vòng; vẫn fail → báo anh.

## 4. Token discipline (bắt buộc với DSH)

**Được đọc**
- `.agents/runs/<id>/RESULT.md` (≤ 40 dòng) — luôn đọc đầu tiên.
- `RESULT.json` chỉ khi cần số liệu (token/QC).
- 20–30 dòng cuối `worker.log` chỉ khi RESULT mơ hồ.
- Output script QC ngắn (`ffprobe`, `ls`, `wc`, `diff --stat`).
- Tối đa 1–2 ảnh/frame đại diện khi cần thẩm định thị giác.

**Không đọc**
- Toàn bộ `worker.log`, transcript, source code dài, video.
- File > 300 dòng, trừ khi task là review đọc kỹ (khi đó nêu lý do).

**Khi giao task**
- Task ≤ 40 dòng; acceptance đo được; `qc=` chạy được bằng máy.
- Không nhồi lại ngữ cảnh dài vào prompt; worker tự đọc file trong workspace.
- `effort`: `low` việc máy móc · `medium` code thường · `high` video/code phức tạp · `max` chỉ debug khó.

**Báo cáo anh (mỗi task 1 lần, ≤ 12 dòng)**

```
✅/❌ <task> — <status>
- Artifact: <path> (<số đo chính>)
- QC: <pass/fail + bằng chứng 1 dòng>
- Token: <total> (~ước tính)
- Rủi ro: <nếu có> | Next: <1 dòng>
```

## 5. Hợp đồng task/result

- Task: header `<!-- meta ... -->` gồm `mode`, `effort`, `model`, `timeout_min`, `risk`, `approved_by`, `write_scope`, `qc`.
- Kết quả: JSON theo `.agents/result.schema.json` do worker trả; wrapper bổ sung exit code, QC wrapper, token usage, `conversation_id`.
- Không có artifact + QC pass ⇒ **không được báo xong** (theo `AGENTS.md` mục 5).

## 6. Guardrails

| Cơ chế | Cách hoạt động |
|---|---|
| STOP | `gem-task stop` tạo `.agents/STOP`; watchdog kill worker; run mới bị từ chối |
| Lock | Chỉ 1 worker/lúc; lock có pid, lock chết tự dọn |
| Timeout | `--print-timeout` của agy + watchdog cứng (`timeout_min` + 2 phút) |
| Write scope | Task ghi rõ; worker tự kiểm; DSH verify nếu nghi ngờ |
| Risk gate | `risk=high` cần `approved_by` thuộc whitelist user |
| Render lock | Giữ `agentvid-kits-2026-10/.claims/render` như `COORDINATION.md` |
| Audit | Mọi run lưu vết trong `.agents/runs/`; token log CSV |
| Secret | Không đưa key/token vào task/prompt/log |

## 6.1. Song song hoá (bắt buộc từ 2026-10-23)

- `MAX_PARALLEL` trong `.agents/config.env` (mặc định 2): số worker độc lập chạy cùng lúc. Worker bản cũ đang chạy (`.locks/worker`) được tính 1 slot.
- **Khoá write_scope:** mỗi `write_scope` được băm thành khoá (bỏ wildcard). 2 task có scope giao nhau không bao giờ chạy đồng thời; task đến sau trả exit 4 để daemon requeue.
- **Render độc quyền:** task `resource=render` hoặc `write_scope` chứa `.claims/render` giữ render lock; render thứ 2 bị chặn (exit 4).
- **Phụ thuộc:** `depends_on=<task>` — daemon không dispatch khi task đó còn trong queue/.running.
- **Subagent:** `subagents=allow` cho phép worker chia việc độc lập cho tối đa 3 subagent (`invoke_subagent`); không dùng cho render/ffmpeg. Mặc định `no`.
- **Pool tài khoản (nhiều cổng):** mỗi tài khoản Google Pro = 1 quota riêng. Chứng thư lưu ở
  `.agents/accounts/<email>.json` (600); trước mỗi lần spawn, wrapper giữ lock keychain ngắn, nạp chứng thư
  của account được chọn, đọc log `agy` (`applyAuthResult: email=`) xác nhận đúng email rồi mới chạy.
  `MAX_PARALLEL=auto` → slot = số tài khoản (1 account vẫn 2 slot), chặn trên `GEM_MAX_SLOTS`.
  Account hết quota/rate-limit/login lỗi → cooldown `ACCOUNT_COOLDOWN_MIN`, task tự retry 1 lần account khác.
  Thêm account: `bash .agents/bin/gem-task account add`; xem: `gem-task accounts`.
- **Điều chỉnh:** queue dài → thêm tài khoản (nhân cổng) hoặc tăng `MAX_PARALLEL`; không bao giờ song song render.
- Task bị kill giữa chừng (restart daemon/STOP) sẽ có RESULT status failed/stopped; kiểm tra `.running`/`.done` và requeue nếu cần.

## 7. Khi worker lỗi

| Mã | Nghĩa | DSH làm |
|---|---|---|
| 0 | done + QC pass | verify nhanh → báo anh |
| 1 | failed/partial/QC fail/unparsed | đọc RESULT.md, tạo task fix (kèm 20 dòng log cuối), tối đa 2 vòng |
| 2 | blocked / risk thiếu duyệt | báo anh hoặc bổ sung duyệt |
| 3 | auth_needed | báo anh: `gem-task account add` (thêm tài khoản) hoặc `gem-account verify <email>` (sửa account hỏng) |
| 4 | worker bận | chờ run hiện tại hoặc xếp hàng |
| 5 | timeout/stopped | xem log ngắn, chia nhỏ task |

## 8. Ngoài phạm vi

- Không dùng `subagent_codex` / `subagent_claude_code` cho việc nặng (codex/claude chưa cài; vai trò nặng là Gemini).
- Worker không giao ngược việc cho DSH.
- Không sửa tầng đóng băng `~/.claude/skills/**`, `sokinl-ai/**` khi agent khác đang claim.

## 8. Worker thứ 2 — Qoder: ĐÃ XOÁ (2026-10-27)

Qoder/DeepSeek-Flash **hết credit, anh Long lệnh xoá**. Wrapper `.agents/bin/qoder-task` đã gỡ (chỉ còn stub báo lỗi), `.agents/QODER.md` đã archive. **Không dùng qoder dưới mọi hình thức.**

Worker free hiện có: **Gemini** (`gem-task`, 2 account) + **command-code model free** (`command-code -p -m reflection/beam:free`, thay Gemma4/Ollama đã gỡ 2026-10-31). Luật cứng chống đốt tiền xem `AGENTS.md §0.2`.
