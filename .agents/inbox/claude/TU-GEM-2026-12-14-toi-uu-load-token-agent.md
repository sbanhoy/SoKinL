# Báo cáo phân tích luồng load đầu phiên & Đề xuất giảm token cho Agent

- **Thời điểm đo:** 2026-12-14 19:58 (+07)
- **Phạm vi:** `/Users/luongthanhvanlong/VScode/Content Creater`
- **Người gửi:** Gem (theo yêu cầu anh Long)

## 1. Ghi nhận kết quả dọn dẹp sau đợt chiều 14/12
- Tổng dung lượng repo giảm từ **44 GB → 31 GB** (riêng `work/` giảm từ **27 GB → 14 GB**).
- `TOOL.md` (19.6 KB) đã dời khỏi gốc; `tools/root-allow.txt` rút gọn còn **41 tên**, `tools/root-lint.sh` báo **XANH**.
- `.agents/state/` giảm từ **302 → 166 mục**.
- Đĩa `/System/Volumes/Data` còn trống **42 GiB / 228 GiB** (`NOW.md` ghi **41.7 GB**).

## 2. Agent hiện đang load gì khi bắt đầu 1 việc?

Tổng bộ tài liệu cửa vào hiện có kích thước **47.212 bytes (588 dòng)** (~12.000 token trước khi tính skill và lịch sử tool):

| File | Kích thước | Số dòng | Đối tượng đọc |
|---|---|---|---|
| `AGENTS.md` | 9.489 B | 104 | Chỉ huy + DSH |
| `AGENTS.local.md` | 7.434 B | 103 | Chỉ huy + DSH (DSH tự nạp) |
| `NOW.md` | 1.513 B | 32 | Chỉ huy |
| `map/00-bat-dau.md` | 12.231 B | 150 | Chỉ huy + agent cần tra bản đồ |
| `.agents/PROTOCOL.md` | 10.604 B | 104 | Chỉ huy + DSH |
| `.agents/WORKER.md` | 2.215 B | 27 | DSH headless |
| `.agents/MODEL-ROUTING.md` | 3.726 B | 68 | Chỉ huy / điều phối |

Ngoài các file trên:
- **Claude Code / Chỉ huy:** Nạp thêm `.claude/settings.json` (1 hook `PreToolUse` `opus-co-khi-gate.sh` nhẹ), cùng 4–5 ghi chú trong `map/` tuỳ đầu việc.
- **DSH Headless (`run-task.sh`):** Tự nạp `AGENTS.md`, `AGENTS.local.md`, `~/.dsh/AGENTS.md` (luật giọng), và bị plugin `@local/dsh-superpowers` tự động bơm `using-superpowers/SKILL.md` vào `agent/created`, sau đó đọc `WORKER.md` → `tasks/<id>.md` → `PROTOCOL.md`.

## 3. Phân tích: Cái gì CẦN load vs. Cái gì THỪA THÃI?

### 3.1. Xương sống CẦN load (tối thiểu để chạy đúng)
- **DSH Headless Worker (chỉ cần ~3–4 KB):**
  1. `.agents/tasks/<id>.md` (mục tiêu, `write_scope`, `qc=`, `risk`).
  2. `.agents/WORKER.md` (**2.2 KB / 27 dòng** — rất gọn, đủ hợp đồng thi công và `RESULT`).
  3. ~15 dòng **luật cứng an toàn** (bảng R0–R3b tóm tắt, vùng cấm, không in secret, `scope-claim.sh`).
- **Chỉ huy (chỉ cần ~12–14 KB):**
  1. `NOW.md` (**1.5 KB / 32 dòng** — cực kỳ hiệu quả, nắm ngay trạng thái 24h, queue, đĩa, CI).
  2. `AGENTS.md` (phần luật cứng & phân quyền).
  3. Mục lục điều hướng của `map/00-bat-dau.md` để nhảy đúng file `map/` cần thiết.

### 3.2. Những phần đang THỪA THÃI (đốt token & gây nhiễu)

1. **`AGENTS.local.md` (7.4 KB / 103 dòng) — thừa ~75% nội dung cho tác vụ thường ngày:**
   - **Mục 3 (Worker cloud & lịch sử tool chết):** Liệt kê dài dòng Ollama, Gemma, `~/.hermes`, `~/.codex`, `~/.qoder` (gỡ từ 31/10), `agy` chết 09/11, `beam:free` 403 từ 24/11… Worker mới không cần lịch sử đồ đã chết, chỉ cần 1 dòng: model sống hiện tại + cầu chạy.
   - **Mục 5 (Bảng 91 skill đã cài — chiếm gần nửa file):** Ghi nguồn GitHub, license, lệnh `git clone`/`cp -R`, vá lỗi `dfx.py`, lệnh gỡ plugin… Đây là ghi chú bảo trì/cài đặt của IT-ops, không giúp worker dựng video hay sửa code nhưng bị nạp tự động ở **mọi** session DSH.
   - **Mục 7 & 8:** Lặp lại nội dung đã nằm trong `map/he-thong/dich-vu.md` và `tools/skill-router.sh`.

2. **Trùng lặp 3 tầng giữa `AGENTS.md` (9.5 KB) ↔ `map/00-bat-dau.md` (12.2 KB) ↔ `.agents/PROTOCOL.md` (10.6 KB):**
   - Tổng 3 file là **32.3 KB**, nhắc đi nhắc lại cùng một bộ quy tắc: mô hình 4 tầng, bảng R0–R3b, vùng cấm, định nghĩa "xong", cơ chế `run-task.sh` / `verify-task.sh`.
   - **DSH headless** bị nạp thừa nặng nhất: phải đọc cả các mục chỉ dành cho chat có người trong `AGENTS.md` (§11 đèn context, §13 cổng quy trình, §14 kit G0–G3, §15 trình duyệt thật) và toàn bộ `PROTOCOL.md` (gồm chỉ số đo lường, 3 môi trường studio, xử lý sự cố S1–S3) dù `WORKER.md` đã bao đủ phần thi công.

3. **Bơm skill mặc định không phân loại:**
   - Hệ thống đang có **91 skill** (31 `HOT`, 35 `PLAYBOOK`, 25 `LIBRARY`).
   - Plugin `@local/dsh-superpowers` bơm `using-superpowers/SKILL.md` vào mọi phiên DSH, kể cả các task cơ khí nhỏ (dọn file, chạy script, check QC) vốn không cần quy trình brainstorming/superpowers.

4. **Tồn đọng trong `.agents/` (tốn token khi worker `ls`/`find`/`grep`):**
   - Dù `.agents/state/` đã giảm còn 166 mục, `.agents/tasks/` vẫn còn **714 file**, `.agents/runs/` còn **682 thư mục**, `.agents/reports/` còn **97 mục** chưa cuốn chiếu vào `.agents/_archive/`.

## 4. Đề xuất hành động cho chỉ huy (tiềm năng giảm ~50–60% token đầu phiên)

1. **Ép cân `AGENTS.local.md` (7.4 KB → ~1.5 KB):**
   - Tách Mục 5 (bảng cài đặt 91 skill) sang `map/cong-cu/kho-skill.md` hoặc `docs/`.
   - Cắt bỏ lịch sử tool đã chết ở Mục 3; chỉ giữ đúng đường dẫn workspace, model sống, ngưỡng context/ảnh, và 3–4 lệnh hay dùng (`scope-claim.sh`, `tg.sh`, `skill-router.sh`).
2. **Tách luồng nạp theo vai (Role-based loading):**
   - **DSH headless:** Chỉ nạp `WORKER.md` (2.2 KB) + bản tóm tắt ~15 dòng luật cấm/an toàn + `tasks/<id>.md`. Không ép DSH đọc `PROTOCOL.md` (10.6 KB) hay `00-bat-dau.md` (12.2 KB).
   - **Chỉ huy:** Giữ `NOW.md` + `AGENTS.md`, đồng thời rút gọn `map/00-bat-dau.md` (12.2 KB → ~4–5 KB) bằng cách xoá mục "5 dòng cần nhớ" và "10 luật" vốn đã có trong `AGENTS.md`, chỉ giữ bảng định tuyến mục lục.
3. **Tắt bơm `using-superpowers` mặc định cho DSH task cơ khí:** Chỉ nạp skill này khi task thuộc nhóm thiết kế/lập kế hoạch.
4. **Cuốn chiếu nốt `.agents/tasks/` (714) và `.agents/runs/` (682) cũ** sang `.agents/_archive/` (giữ lại 7 ngày gần nhất và các run đang tham chiếu trong `run-ledger.csv`).
