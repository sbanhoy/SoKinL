> **ĐÓNG 04/12/2026** (P3.4, anh Long duyệt dọn plan): 0 mục xong, không đổi từ 11/2026, không gắn mốc trong map/kenh/lo-trinh.md. Có thể mở lại bằng cách chuyển ra khỏi `_dong/`.

# 3 việc cụm 6 hiệu ứng — kế hoạch thi công

> Đóng: 2026-11-03 — chốt sổ lịch sử, không còn theo dõi. Ô checkbox giữ nguyên làm dấu vết thi công, không tick lại.

> **For agentic workers:** dùng superpowers:executing-plans. Bước nào cũng có lệnh kiểm.

**Goal:** Gate overlay hết báo sai, kit footage-bum có bước `plan` hiệu ứng, `words.json` tự chọn cửa sổ hiệu ứng.

**Architecture:** Ba lát cắt độc lập. Gate + `demo.html` sửa tại chỗ. Kit gọi `tools/vfx/segments.py` bằng subprocess (không import) để `tools/vfx` vẫn dùng được một mình. `auto_effects.py` là module mới, xuất đúng JSON mà `segments.py` ăn.

**Tech Stack:** Python 3 (`.venv-vfx`), Playwright + Chrome, ffmpeg/ffprobe, Pillow, numpy.

**Spec:** `docs/superpowers/specs/2026-11-03-fix-e4-plan-step-auto-effects-design.md`

## Global Constraints

- 1080×1920, 30fps, clip hiệu ứng 5.00s/150 frame.
- Ngưỡng tương phản chữ: ≥ 3.0:1.
- Đặt tên bản render: `<id>.vN-<nhãn>.mp4`; bản cũ vào `out/vfx-anim/history/` trước khi ghi đè (AGENTS.local §8).
- Không sửa `compose.py` / `overlay.py` / `bumps.py` trong đợt này.
- Tối đa 2 hiệu ứng/clip, mỗi cái 3–5s.
- Không thêm kit, không đổi schema `plan.json` cũ (chỉ thêm khoá).

## Review Focus

- Toạ độ phần tử đổi khi `demo.html` sửa mà clip chưa render lại → gate phải nói `LỆCH KHUNG`, không chấm điểm.
- `words.json` có thể thiếu `words`, chỉ có `segments`, hoặc rỗng → mọi script phải thoát có thông báo, không traceback.
- Video không có số liệu → `auto_effects` phải trả rỗng, không bịa hiệu ứng.
- Hiệu ứng chồng nhau hoặc sát đầu/cuối → `segments.py` phải gộp, tổng thời lượng không đổi.
- Lệnh ffmpeg thiếu file → báo đường dẫn thiếu, không nuốt lỗi.

---

### Task 1: Gate biết mình đang chấm sai chỗ

**Files:** Modify `tools/vfx/check_overlay.py`, `tools/vfx/demo.html`

**Interfaces:**
- Produces: `check_overlay.py` in thêm dòng `LỆCH KHUNG <sel>` khi patch phẳng; exit 1.
- Produces: `--dump <dir>` ghi `<sel>.png` vùng đang chấm.

- [ ] **Step 1:** Thêm hằng `FLAT = 0.12`; trong vòng lặp box, nếu `patch.std() < FLAT` → in `LỆCH KHUNG  <sel>`, đặt `ok=False`, `continue` (thay nhánh `std<0.05` hiện tại).
- [ ] **Step 2:** Thêm `--dump`; khi bật, lưu patch thành PNG trong thư mục đó.
- [ ] **Step 3:** `demo.html` e4: caption đặt trong `.bigscrim`-like scrim mờ (radial rgba(0,0,0,.55)) để `.cap b` ≥ 3.0:1.
- [ ] **Step 4:** Render lại 6 clip, chép bản cũ vào `out/vfx-anim/history/` trước.
- [ ] **Step 5:** Chạy gate cho e1..e6, không còn `LỆCH KHUNG`, `.cap` ≥ 3.0.

### Task 2: Bước `plan` trong run.py

**Files:** Modify `video-kit-vn/studio/run.py`

**Interfaces:**
- Consumes: `tools/vfx/segments.py --words --effects --total --out`.
- Produces: `plan.segments.json` trong thư mục `--out`; `plan.json["effects"]`.

- [ ] **Step 1:** Thêm `--effects` (path hoặc `auto`) và `--long-form`.
- [ ] **Step 2:** Hàm `plan_effects(words_path, effects_spec, total, out_dir) -> list|None`: gọi subprocess `python tools/vfx/segments.py`, trả `segments`; `auto` thì gọi `auto_effects.py` trước.
- [ ] **Step 3:** Chèn sau bước [1/6] transcribe, trước [2/6] EDL: in `[1.5/6] Lập kế hoạch hiệu ứng`, ghi `plan.segments.json`.
- [ ] **Step 4:** `--long-form` gọi `pipeline.py` thay cho compose; mặc định không đổi.
- [ ] **Step 5:** Chạy thử trên `footage-in` với `--effects` rỗng và với 1 hiệu ứng; kiểm `plan.segments.json` tổng khớp `words` ±0.15s.

### Task 3: `auto_effects.py`

**Files:** Create `tools/vfx/auto_effects.py`

**Interfaces:**
- Produces: `detect(words: list[dict]) -> list[dict]` trả `[{"kind","at","dur","why"}]`; CLI `--words --max 2 --dry-run --out`.

- [ ] **Step 1:** Viết test tay bằng dữ liệu thật `footage-in/words.json`: kỳ vọng ≥1 cửa sổ, mọi cửa sổ đều có `why` chứa token số.
- [ ] **Step 2:** Viết `detect`: regex số (`\d+([.,]\d+)?\s*(k|K|triệu|tỷ|%)?`), gom cụm ±1.2s, xếp hạng theo độ lớn, cắt tối đa `--max`.
- [ ] **Step 3:** Chọn `kind`: ≥2 số trong 3s → `over-the-shoulder`; 1 số lớn → `glass-graph`; có "xếp hạng|chọn|top" → `tier-list`; còn lại bỏ.
- [ ] **Step 4:** CLI in bảng `at | dur | kind | why`; `--out` ghi JSON cho `segments.py`.
- [ ] **Step 5:** Chạy `--dry-run` trên `footage-in/words.json` và trên 1 words.json không có số (kiểm trả rỗng).
