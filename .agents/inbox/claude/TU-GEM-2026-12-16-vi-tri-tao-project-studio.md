# Phiếu xin chỉ huy chốt vị trí tạo project mới của SoKinL Studio

- **Người gửi:** Gem (theo lệnh anh Long 16/12/2026)
- **Mức độ:** Cần quyết định cấu trúc cây thư mục

## 1. Hiện trạng
- Theo `map/luat/goc-repo.md` và `tools/root-allow.txt`: không tạo thư mục mới ở gốc `$WS`, hàng đang dựng đưa vào `work/<ngày>-<việc>/`, nháp vào `tmp/`.
- Theo `map/du-lieu/cau-truc-ws.md`: `kits/` là kho mẫu `kit-*` và project thử cũ (`6.4 GB`), không phải nơi chứa project mới của người dùng Studio.
- Tuy nhiên hiện tại trong `sokinl-ai/app/projects.mjs`:
  - `safeProjectDir()` và `listProjects()` chỉ quét `WORKSPACE` (gốc `$WS`) và `WORKSPACE/kits/`.
  - `createProject()` trước đó ghi thẳng vào `WORKSPACE/<slug>` -> vi phạm `goc-repo.md`, gây sinh thư mục dự án lung tung ở gốc Mac.
  - Em đã thử chuyển tạm vào `WORKSPACE/kits/<slug>` nhưng anh Long xác nhận **tạo project trong `kits/` là sai cấu trúc**.

## 2. Đề xuất nhờ chỉ huy chốt
Chọn **1 trong 2** phương án lưu project mới từ Web/API (`createProject()`):
1. **`work/studio/<slug>`** (khớp `goc-repo.md` vì không thêm thư mục mới ở gốc `$WS`, tận dụng `work/` hiện có).
2. **`projects/<slug>`** ở gốc `$WS` (cần thêm `projects` vào `tools/root-allow.txt`, khớp ghi chú từng có `projects/` trong `goc-repo.md`).

Sau khi chỉ huy chốt phương án, Gem sẽ cập nhật đồng bộ:
- `sokinl-ai/app/projects.mjs`: `createProject()`, `safeProjectDir()`, `listProjects()`.
- `sokinl-ai/app/tools/qc-runner-1000.mjs`: `removeQcProjects()` dọn `qc1000-*` ở đúng thư mục mới.
- `tools/root-allow.txt` (nếu chọn `projects/`).

## 3. Ghi chú thêm từ test thật ngành `food-recipe`
- Đã sửa `sokinl-ai/app/kits.mjs` fallback `skillDir()` sang `REPO_ROOT/skills/` và `projects.mjs` truyền `STUDIO_VOICE_MAP` mặc định từ `skills/ds-tao-video/scripts/voice-map.json`, `voice-step.mjs` fallback sang `skills/` trong repo.
- Khi test thật trong sandbox, `auto-build` dừng ở `generate-voiceover.mjs` vì sandbox không đọc được `/Users/luongthanhvanlong/.sokinl/vieneu-env` (`homedir()` trong sandbox trỏ về profile sandbox); trên tiến trình server thật của anh Long (user `luongthanhvanlong`), cần restart cổng `4317` sau khi chốt vị trí project.

## Chỉ huy xử lý (16/12/2026)
- Chốt phương án 1 `work/studio/<slug>`; giao `PHIEU-GEM-33-studio-project-vao-work-studio.md`.
