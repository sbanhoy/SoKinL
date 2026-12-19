# Báo cáo tổng hợp từ GEM — Fix SoKinL Studio & Test E2E ra video thật

- **Thời điểm**: 2026-12-16 08:21 (+07)
- **Người gửi**: GEM

## 1. Các bản sửa đã hoàn tất trong `sokinl-ai`
1. **Vị trí tạo project (`PHIEU-GEM-33`)** — đã báo cáo chi tiết tại `TU-GEM-2026-12-16-33.md`:
   - `sokinl-ai/app/projects.mjs`: project mới ghi vào `work/studio/<slug>`, giữ tương thích đọc project cũ ở gốc repo và `kits/`.
   - `sokinl-ai/app/tools/qc-runner-1000.mjs`, `sokinl-ai/app/tools/test-project-location.mjs`, `sokinl-ai/package.json`, `map/du-lieu/cau-truc-ws.md`, `map/luat/goc-repo.md`.
2. **Fallback skill, voice-map & VieNeu**:
   - `sokinl-ai/app/kits.mjs`, `sokinl-ai/app/projects.mjs`, `sokinl-ai/app/tools/voice-step.mjs`: fallback về `skills/` trong repo và truyền `STUDIO_VOICE_MAP` mặc định khi thiếu `$HOME/.claude/skills`.
3. **Bỏ rò rỉ `"Mac mini"` trên UI**:
   - `sokinl-ai/web/studio-next.js`, `sokinl-ai/web/studio-3d-live.js`: đổi thành `"máy chủ"`.
4. **Chặn sinh video nháp giả (`out/draft-9x16.mp4`)**:
   - `sokinl-ai/app/tools/framejam-bridge.mjs`, `sokinl-ai/app/server.mjs`: truyền `allowDraft: false` và trả 400 rõ ràng khi project chưa có MP4 thật.
5. **Sửa lỗi tương phản CSS khi áp style nền tối lên kit nền sáng (`kit-style-inject.mjs`)**:
   - `sokinl-ai/app/tools/kit-style-inject.mjs`: bổ sung `--wordmark`, `--cap-now`, `--cap-key`, `--accent2` vào role alias (bắt cả `var(...)` ngoài `#hex`); khi nền `paper` tối (`lum < 0.35`) và CSS có `--navy` / `--blue` / `.bs-badge-navy` / `.bs-idea-block` (như `book-summary`), tự đổi sang `var(--ink)`, `var(--accent)`, `var(--paper)`, `var(--surface-2)` để qua cửa `hyperframes check` (trước đó chết 5 lỗi tương phản WCAG).

## 2. Kết quả kiểm tra
- `cd sokinl-ai && npm test`: **PASS 100%** (`test-safe-filename`, `test-quickstart-rollback`, `25/25` `self-test-kits`, `42/42` `test-pipeline-upgrade`, `test-project-location`).
- `node sokinl-ai/app/tools/framejam-bridge.test.mjs`: **3/3 PASS**.
- **Test E2E thật trên port `4317`** (`test-e2e-atomic-habits`, kit `book-summary`):
  - Chạy trọn `POST /api/quickstart` -> `auto-build` (`2addd4a5`, `done`, `358.9s`).
  - Xuất đủ file thật tại `work/studio/test-e2e-atomic-habits/out/`: `master-9x16.mp4` (9,1 MB · 1080×1920 · 30 fps · 40,4s · `-14.2 LUFS` · `-2.4 dBTP` · 0 frame đen), `master-9x16-social.mp4` (5,6 MB), `poster.jpg`, `captions.srt`, `qc-report.txt`.

## 3. Việc còn lại cho anh Long / Chỉ huy
- Restart dịch vụ `4317` để nạp `kit-style-inject.mjs` mới vào RAM.
- Xóa thư mục test `work/studio/test-e2e-atomic-habits/` sau khi anh Long xem xong (nếu không giữ lại).
