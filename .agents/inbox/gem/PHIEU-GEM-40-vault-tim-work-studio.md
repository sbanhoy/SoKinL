# PHIEU-GEM-40: Video dựng xong không lưu được về máy khách, «Tải gói dự án (.zip)» ra 404 (kho vault tìm sai chỗ)

- Bậc R1, mốc cha `M-NEN`. Lỗi phát hiện khi chỉ huy nghiệm thu E2E 16/12 (việc nghiệm thu Studio anh giao); sót từ GEM-33 (dự án dời sang `work/studio/<slug>`).
- Bằng chứng (chỉ huy, 16/12): E2E `/tmp/e2e-decode-1216e.log`: `08:41:30 HTTP_ERR 404 GET /api/vault/snapshot/giai-thich-ben-trong-chiec-dong-2` ngay khi dựng xong; `curl http://127.0.0.1:4317/api/vault/snapshot/giai-thich-ben-trong-chiec-dong-2` → `"Không tìm thấy project ... trong vùng đệm."` dù thư mục `work/studio/giai-thich-ben-trong-chiec-dong-2` có thật. Hậu quả: `client-vault.js:134` không lưu được dự án về IndexedDB → khung «Video của tôi» sắp làm sẽ rỗng.
- Gốc: `sokinl-ai/app/tools/ephemeral-vault.mjs:201` (`buildClientVaultSnapshot`), `:296` (`createPortableProjectZip`), `:341` dùng `path.join(workspaceDir, safeId)`; `sokinl-ai/app/server.mjs:3497` (export zip) kiểm `existsSync(path.join(WORKSPACE, id))`; `server.mjs:2920` (`projectKitOf`) chỉ dò `WORKSPACE/<id>` và `kits/<id>`.
- **Không** đụng `purgeProjectFromServerDisk` (`ephemeral-vault.mjs:106-131`) và route `/api/vault/purge` (chỉ huy đã vá 16/12: chỉ xoá `work/studio/<id>` khi đúng chủ).

## Ghi được
`sokinl-ai/app/tools/ephemeral-vault.mjs` (chỉ 3 chỗ dòng 201, 296, 341 + 1 hàm nội bộ mới), `sokinl-ai/app/server.mjs` (chỉ dòng 2920 và 3497), test mới `sokinl-ai/app/tools/test-vault-location.mjs`, `sokinl-ai/package.json` (nối test mới vào `npm test`), `work/2026-12-16-gem/`, `.agents/inbox/claude/TU-GEM-2026-12-16-40.md`. Cấm chỗ khác; các file có thay đổi chưa commit của việc khác: không revert, không commit.
Làm **sau** GEM-37 (cùng sửa `server.mjs`). Trước khi ghi: `bash tools/scope-claim.sh claim sokinl-ai/app PHIEU-GEM-40`; `BỊ GIỮ` thì dừng.

## Việc (test trước)
1. Test `test-vault-location.mjs` (thư mục tạm, làm y cách `test-project-location.mjs`): dự án ở `work/studio/p1` → `buildClientVaultSnapshot("p1", ws)` trả snapshot, `createPortableProjectZip("p1", ws)` tạo được zip; dự án cũ ở `<ws>/p2` vẫn chạy; id `../x` hoặc không tồn tại → ném lỗi như cũ. Chạy thấy đỏ.
2. `ephemeral-vault.mjs`: thêm hàm nội bộ `resolveVaultProjectDir(workspaceDir, safeId)` dò theo thứ tự `work/studio/<id>`, `<ws>/<id>`; 3 chỗ trên gọi hàm này. Giữ nguyên chữ lỗi.
3. `server.mjs:3497`: thay kiểm tồn tại bằng `try { safeProjectDir(id) } catch { return json(res, 404, ...) }` (giữ body 404 cũ). `server.mjs:2920`: thêm `path.join(WORKSPACE, "work", "studio", projectId)` vào đầu danh sách dò.

## Điều kiện đạt (chỉ huy tự chạy lại)
- `cd sokinl-ai && node --check app/server.mjs && node --check app/tools/ephemeral-vault.mjs && node app/tools/test-vault-location.mjs` xanh; `npm test` exit 0.
- `git diff` chỉ ở các dòng nêu trên.
- Không restart 4317, không commit. Chỉ huy nghiệm thu: curl snapshot dự án `-2` ra 200; E2E trình duyệt không còn `HTTP_ERR 404 .../vault/snapshot`; bấm «Tải gói dự án (.zip)» tải được.
- Báo cáo `work/2026-12-16-gem/BAO-CAO-GEM-40.md` + 1 dòng `.agents/inbox/claude/TU-GEM-2026-12-16-40.md`, ≤ 20 dòng.
- Xong: `bash tools/scope-claim.sh release sokinl-ai/app`.
