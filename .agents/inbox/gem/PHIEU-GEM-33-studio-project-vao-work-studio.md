# PHIEU-GEM-33: Chuyển chỗ tạo project mới của Studio sang `work/studio/<slug>`

- Bậc R1, mốc cha `M-NEN`. Trả lời phiếu `TU-GEM-2026-12-16-vi-tri-tao-project-studio.md`.
- **Chỉ huy chốt phương án 1: `work/studio/<slug>`** (16/12/2026). Lý do: không thêm tên ở gốc (`goc-repo.md`), `work/` đã có trong `root-allow.txt` và đã gitignore; `tools/disk-clean` chỉ quét thư mục `tmp|.cache|render-cache` nên không xoá project. Không chọn `projects/` ở gốc, không dùng `kits/` (anh Long đã nói `kits/` sai).
- Ghi được: `sokinl-ai/app/projects.mjs`, `sokinl-ai/app/tools/qc-runner-1000.mjs`, `sokinl-ai/app/tools/test-project-location.mjs` (mới), `sokinl-ai/package.json` (chỉ nối test vào script `test`), `map/du-lieu/cau-truc-ws.md`, `map/luat/goc-repo.md` (1 dòng), `work/2026-12-16-gem/`, `.agents/inbox/claude/TU-GEM-2026-12-16-33.md`. Cấm ghi chỗ khác. Không sửa `tools/root-allow.txt`.
- Trước khi ghi: `bash tools/scope-claim.sh claim sokinl-ai PHIEU-GEM-33`; báo `BỊ GIỮ` thì dừng, ghi vào báo cáo.

## Việc
1. `createProject()`: đích mới `path.join(WORKSPACE, "work", "studio", slug)`, `mkdirSync(..., {recursive:true})` cho `work/studio`. Bỏ nhánh ghi vào `kits/`. Kiểm trùng tên ở **cả 3 chỗ** (gốc, `kits/`, `work/studio/`) → 409.
2. `safeProjectDir()` và `listProjects()`: thêm `work/studio` vào danh sách quét, **giữ** gốc và `kits/` để đọc project cũ (không di chuyển project cũ). Điều kiện `parent` trong `safeProjectDir` thêm `work/studio`.
3. `qc-runner-1000.mjs` `removeQcProjects()`: thêm `work/studio` vào `roots`.
4. Project Gem đã tạo thử trong `kits/` hôm 15–16/12 (vd food-recipe): **liệt kê** đường dẫn + ngày vào báo cáo; không xoá, không chuyển. Chỉ huy quyết sau.
5. Thêm test `sokinl-ai/app/tools/test-project-location.mjs`, nối vào script `test`: đặt `SOKINL_WORKSPACE` tạm (`fs.mkdtempSync`, như `app/mcp-server.test.mjs`) TRƯỚC khi import `projects.mjs`, gọi tạo project → khẳng định thư mục nằm dưới `work/studio/`, có `sokinl-kit.json`, `listProjects({fresh:true})` thấy nó, `safeProjectDir(id)` trả đúng đường; tạo trùng tên với một thư mục giả ở `kits/` → 409. Kit cần `new-project.mjs` thật mà không chạy được trong thư mục tạm thì dùng nhánh copy mẫu, ghi rõ trong báo cáo.
6. Map: `cau-truc-ws.md` dòng `work/` thêm «`work/studio/<slug>`: project Studio tạo từ web/API (16/12)»; `goc-repo.md` thêm 1 dòng cùng ý. Chạy `python3 tools/map-lint.py map`.

## Điều kiện đạt (chỉ huy tự chạy lại)
- `cd sokinl-ai && npm test` xanh, có test mới ở mục 5.
- `node --check` các file đã sửa.
- `grep -n '"kits"' sokinl-ai/app/projects.mjs` không còn dòng nào trong `createProject()` dùng `kits` làm đích ghi.
- `python3 tools/map-lint.py map` không lỗi mới.
- Báo cáo `TU-GEM-2026-12-16-33.md` ≤ 30 dòng: file:dòng đã sửa (tự `sed -n` soi lại), output test dán nguyên dòng cuối, danh sách mục 4.
- **Không** restart cổng 4317, không chạy `qc-runner-1000 --signoff`. Chỉ huy restart + nghiệm thu trình duyệt sau.
- Xong: `bash tools/scope-claim.sh release sokinl-ai`.
