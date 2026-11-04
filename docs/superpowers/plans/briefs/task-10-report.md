# Task 10 report — Deploy config + export API + README sync

**Status:** DONE  
**Commit:** `154c7ee` — `feat: deploy config, export endpoint, docs` (branch `main`, chưa push)  
**Tests:** worker 42/42 passed (40 cũ + 2 mới) · root 57/57 passed · `npm run build` xanh · `check_pwa.py` exit 0 · `verify_ui.py` exit 0 (45 assert, không lỗi trang, không tràn ngang)

## Đã làm

| File | Thay đổi |
|---|---|
| `worker/test/export.test.ts` (mới) | Viết test trước (red → green): (1) Không cookie → 401 `{ error: "unauthorized" }`; (2) Có cookie hợp lệ và DB có 2 task (1 `deleted=1`) → 200 `{ tasks: Task[] }`, `Cache-Control: no-store`, đủ 12 trường của `Task`, có tombstone `deleted === true`. |
| `worker/src/export.ts` (mới) | Triển khai `handleExport(req, env)`: kiểm tra `requireAuth(req, env)`, đọc toàn bộ bảng `tasks` chuyển đổi qua `rowToTask`, trả về JSON danh sách tasks với header `Cache-Control: no-store`. |
| `worker/src/index.ts` | Đăng ký route `route("GET", "/api/export", handleExport)`. |
| `worker/wrangler.toml` | Thêm `routes = [{ pattern = "viec.kimminso.com", custom_domain = true }]` và block `[assets]` (`directory = "../dist"`, `not_found_handling = "single-page-application"`, `run_worker_first = ["/api/*"]`). Giữ nguyên `compatibility_date` và `[[d1_databases]]`. |
| `package.json` | Thêm script `"deploy": "npm run build && wrangler deploy --config worker/wrangler.toml"`, cài đặt `wrangler` devDependency qua `--cache ./.npm-cache`. |
| `src/components/icons.tsx` | Thêm `DownloadIcon` chuẩn SVG 24x24 strokeWidth 1.7. |
| `src/App.tsx` | Thêm nút "Xuất JSON" tại `masthead__actions`: gọi `fetch("/api/export")`, nếu 401 hiển thị thông báo "Đăng nhập lại để xuất dữ liệu" dạng banner trạng thái, nếu 200 tải file `viec-YYYY-MM-DD.json` bằng Blob + `URL.createObjectURL` (thu hồi sau khi click). Vùng chạm ≥ 44×44px, không ảnh hưởng Playwright selector. |
| `src/styles.css` | Định kiểu `.export-btn` với `min-width: 44px; min-height: 44px`, bo tròn 999px, hỗ trợ hover, active, touch-action manipulation, không gây tràn ngang trên mobile 390px. |
| `README-sync.md` (mới) | Tài liệu vận hành chi tiết gồm 6 mục: (1) Kiến trúc + sơ đồ ASCII; (2) Cài đặt & Triển khai lần đầu (`login`, `d1 create`, dán `database_id`, migrate remote, 2 secret `SETUP_TOKEN`/`SESSION_KEY`, `npm run deploy`); (3) Đặt mật khẩu lần đầu; (4) Đổi/quên mật khẩu (xoá `meta`); (5) Sao lưu (`d1 export` + Time Travel 30 ngày); (6) Xuất JSON (nút trên UI và curl kèm cookie). Mọi lệnh wrangler chạy từ root đều có `--config worker/wrangler.toml`. |

## Kết quả kiểm thử & QC

1. `cd react-todo/worker && npx vitest run --silent` -> 42/42 tests pass (4 test suites: health, auth, sync, export).
2. `cd react-todo && npm test --silent` -> 57/57 tests pass.
3. `cd react-todo && npm run build` -> build thành công bundle tĩnh và PWA Service Worker.
4. `grep -q "custom_domain" worker/wrangler.toml && grep -q "run_worker_first" worker/wrangler.toml` -> pass.
5. `grep -q "handleExport" worker/src/export.ts && grep -q "Xuất JSON" src/App.tsx` -> pass.
6. `test -f README-sync.md` -> pass.
7. `python3 scripts/check_pwa.py` -> exit 0 (manifest, service worker, viewport 390x844).
8. `python3 scripts/verify_ui.py` -> exit 0 (45 assert UI, không có lỗi trang, `mobile_no_h_overflow: true`).

## An toàn

- KHÔNG thực hiện deploy ra Cloudflare.
- KHÔNG tạo tài nguyên hay kết nối Cloudflare remote.
- Giữ nguyên toàn bộ cấu hình dev cục bộ.

## Việc còn lại cần anh Long làm

1. Chạy `npx wrangler login` từ thư mục `react-todo` để xác thực tài khoản Cloudflare.
2. Tạo D1 database: `npx wrangler d1 create todo --config worker/wrangler.toml` và dán `database_id` thật vào `worker/wrangler.toml`.
3. Khởi tạo schema remote: `npx wrangler d1 execute todo --remote --file worker/migrations/0001_init.sql --config worker/wrangler.toml`.
4. Cấu hình 2 secret:
   - `npx wrangler secret put SETUP_TOKEN --config worker/wrangler.toml`
   - `npx wrangler secret put SESSION_KEY --config worker/wrangler.toml`
5. Triển khai ứng dụng: `npm run deploy` (tự động build dist và publish worker + assets lên `viec.kimminso.com`).

## Fix sau QC (Task 11: Header overflow 390px)

- **Commit:** `ee82c84` — `fix(web): keep header controls inside 390px viewport`
- **Vấn đề:** Trên mobile viewport 390×844 (iPhone 12/13/14), header bị tràn mép phải khi sync chip hiển thị cùng nút Xuất JSON dài 109.8px, khiến nút theme `.icon-button` bị đẩy ra x=403.2, right=445.2 > 390.
- **Thay đổi thực hiện:**
  - `src/App.tsx`: bọc nhãn text nút xuất trong `<span className="export-btn__label">Xuất JSON</span>` (giữ nguyên `aria-label` và `title`).
  - `src/styles.css`: trong `@media (max-width: 430px)`, ẩn nhãn nút xuất `.export-btn__label { display: none; }`, đưa nút xuất về kích thước chuẩn chạm 44×44px (`width: 44px; min-width: 44px; padding: 0;`), thêm `flex-wrap: wrap; gap: 10px 12px;` cho `.masthead` và `margin-left: auto;` cho `.masthead__actions`.
  - `scripts/verify_ui.py`: thêm tự động khởi động preview server khi cần, assert toàn bộ controls `.masthead button, .masthead .sync-chip` có `x >= 0` và `x + width <= 390.5`, kiểm tra `.icon-button` hiển thị trong viewport.
- **Số đo thực tế sau fix (viewport 390×844):**
  - `.masthead`: `x=14.0`, `w=362.0`, `right=376.0`
  - `.masthead__actions`: `x=110.9`, `w=265.1`, `right=376.0`
  - `.sync-chip`: `x=111.1`, `w=158.9`, `right=270.0`
  - `.export-btn`: `x=280.0`, `w=44.0`, `h=44.0`, `right=324.0` (vùng chạm 44×44px)
  - `.icon-button`: `x=334.0`, `w=42.0`, `h=42.0`, `right=376.0` (cách mép phải 14px, an toàn)
- **Kết quả QC:**
  - `python3 scripts/verify_ui.py` -> exit 0 (pass toàn bộ, `mobile_header_fits: true`).
  - `python3 scripts/check_pwa.py` -> exit 0.
  - `npm test --silent` -> 57/57 tests pass.
  - `npm run build` -> exit 0.
