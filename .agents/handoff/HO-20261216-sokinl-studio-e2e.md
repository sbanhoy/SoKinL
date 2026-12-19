# Handoff: Sửa Studio (`sokinl-ai`) & Test E2E Video (16/12/2026)

- **Ngày tạo**: 2026-12-16 11:15 (+07)
- **Workspace**: `/Users/luongthanhvanlong/VScode/Content Creater`
- **Service đang chạy**: `com.sokinl.studio` trên `http://127.0.0.1:4317` (đã restart với bản code mới nhất)

---

## 1. Đã hoàn thành & kiểm chứng

1. **Sửa lỗi tương phản WCAG trên nền tối (`sokinl-ai/app/tools/kit-style-inject.mjs`)**:
   - Thêm `"cap-now"`, `"wordmark"` vào `ROLE_NAMES.ink` và `"accent2"`, `"cap-key"` vào `ROLE_NAMES.accent`.
   - Cập nhật `collectDeclaredVarAliases` để bắt cả biến hex lẫn `var(...)` (`/--([\w-]+)\s*:\s*(?:#[0-9a-fA-F]{3,8}\b|var\()/g`).
   - Thêm guard nền tối (`paperLum < 0.35`): ép `--navy: var(--ink)`, `--blue: var(--accent)`, và xử lý `.bs-badge-navy { color: var(--paper); }`, `.bs-idea-block { background: var(--surface-2); }`.
2. **Test suite `sokinl-ai`**:
   - `cd sokinl-ai && npm test` -> **100% PASS** (`test-safe-filename`, `test-quickstart-rollback`, `self-test-kits: 25/25`, `test-pipeline-upgrade: 42/42`, `test-project-location`).
3. **Test E2E #1 — `book-summary` (`work/studio/test-e2e-atomic-habits`)**:
   - `POST /api/quickstart` (`db0604e5`, done) + `auto-build` (`2addd4a5`, done trong `358.9s`).
   - Đầu ra trong `work/studio/test-e2e-atomic-habits/out/`:
     - `master-9x16.mp4` (`9,584,017 B` / `9.1 MB`, `1080x1920`, `30fps`, `40.4s`, `-14.2 LUFS`, `-2.4 dBTP`, `blackFrames: []`)
     - `master-9x16-social.mp4` (`5,774,940 B` / `5.6 MB`)
     - `poster.jpg`, `captions.srt` (35 cues), `qc-report.txt`.
   - Ghi chú nhỏ: Gate A (`review-motion-script.py`) có soft-warn `script.json needs a "source"`, nhưng không chặn render.
4. **Báo cáo chỉ huy**:
   - Đã ghi tại `.agents/inbox/claude/TU-GEM-2026-12-16-tong-hop-fix-studio-va-test-video.md`.

---

## 2. Lỗi mới phát hiện ở Test E2E #2 (`system-decode`)

- **Project**: `work/studio/test-e2e-dong-ho-co-tu`
- **Kit**: `system-decode` (35 kit đang ready trên `4317`)
- **Prompt test**: `"Giải mã cơ chế hoạt động của đồng hồ cơ tự động (Automatic Watch): từ bánh đà lên cót bằng chuyển động cổ tay đến dây tóc và bộ thoát giữ nhịp chính xác"`
- **Kết quả**:
  - `quickstart` (`430bb08f`): **DONE** (~25s).
  - `auto-build` (`25fbe1c8`): **FAILED sau `427.8s`** tại bước **`Duyệt nội dung trước khi dựng (AI)`** (chưa có thư mục `out/`).
- **Nguyên nhân quan sát được từ job log**:
  1. `Kiểm khuôn nháp` bỏ qua đúng thiết kế (`kit system-decode dùng schema riêng`).
  2. `Duyệt nội dung trước khi dựng (AI)` coi câu prompt 1 dòng của người dùng là *nguồn duy nhất*, nên mọi ý giải thích cơ chế do AI viết kịch bản tạo ra (*"Trạm năm"*, *"Chặng bốn là chỗ giữ nhịp chính xác"*, *"nhịp đi ra đều"*, *"vòng nhịp khép lại"*, *"Đầu ra: cót giữ lại..."*) đều bị gắn cờ `"thêm thắt (không có nguồn) — Câu người dùng không nêu..."`.
  3. Nhánh fallback **`cho LLM viết lại 1 lần`** thất bại và in chuỗi lỗi rỗng: `viết lại kịch bản lỗi: `, khiến job dừng an toàn trước khi render.

---

## 3. Việc cần làm tiếp ở task mới

1. **Tìm & sửa 2 lỗi trong `sokinl-ai/app/`** (grep theo `"Duyệt nội dung trước khi dựng"` / `"viết lại kịch bản lỗi"`):
   - Hiện rõ nguyên nhân/exception ở dòng `viết lại kịch bản lỗi:` thay vì nuốt mất thành chuỗi rỗng.
   - Điều chỉnh logic/prompt của bước `Duyệt nội dung trước khi dựng (AI)` để phân biệt giữa "bịa số liệu/sự kiện sai nguồn" với "diễn giải cấu trúc/cơ chế phổ thông" trên các kit giải thích (`system-decode`, `explainer`, v.v.) khi đầu vào chỉ là prompt ngắn.
2. **Test lại `system-decode`**:
   - Test 1 lượt với prompt có nguồn/chi tiết đầy đủ (kiểm chứng pipeline render của `system-decode` tới `.mp4`).
   - Sau khi sửa cổng duyệt nội dung, test lại với prompt ngắn 1 câu để xác nhận không còn kẹt.
3. **Dọn dẹp khi xong**:
   - Xóa hoặc lưu trữ các thư mục test `work/studio/test-e2e-atomic-habits` và `work/studio/test-e2e-dong-ho-co-tu` theo ý anh Long.

---

## 4. Lưu ý vận hành cho agent tiếp nhận

- Luôn prepend `export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"` trước khi chạy `node`/`npm`/`git`.
- Khi gọi `127.0.0.1:4317` hoặc `npm test`, bắt buộc đặt `RequiresNetworkAccess: true`.
- Để kích hoạt đúng luồng E2E (`quickstart` -> `auto-build`), gọi `POST /api/quickstart` (không dùng `POST /api/projects` vì endpoint đó chỉ tạo draft).
- Restart Studio sau khi sửa code bằng: `launchctl kickstart -k "gui/$(id -u)/com.sokinl.studio"`.
