# PHIEU-GEM-37: Khách lạ trên studio.kimminso.com xem, sửa, chạy được mọi dự án (khoá API theo chủ)

- Bậc R1, mốc cha `M-NEN`. Anh Long duyệt 16/12/2026 «Phương án 1» (khoá bảo mật Studio).
- Bằng chứng (chỉ huy, 16/12): từ ngoài `curl https://studio.kimminso.com/api/projects` trả 52 dự án kèm `dir` (đường dẫn trên máy). Đọc mã: `GET /api/projects?includeAll=1` (`sokinl-ai/app/server.mjs:1404`) bỏ qua lọc chủ; không route `/api/projects/:id/*` nào kiểm chủ; route quản trị (`/open`, `/raw/:file`, `/edit`, `/api/preflight`, `/api/jobs`, `/api/queue`, `/mcp`, `/api/mcp`) mở cho mọi người. Cookie danh tính `sokinl_client` (`server.mjs:3603-3608`) không có `HttpOnly`, `Secure`.
- Danh tính chủ: `<project>/data/intake.json` trường `clientId`, chỉ ghi ở quickstart (`server.mjs:1642`, `:1673`).
- Rà soát trang công khai đã có ở `.agents/state/HANDOFF-session-cc-b637ccb7.md` mục «Rà soát API»: đọc mục đó trước khi làm.

## Ghi được
File mới `sokinl-ai/app/owner-guard.mjs`, test mới `sokinl-ai/app/tools/test-owner-guard.mjs`, `sokinl-ai/package.json` (chỉ nối thêm test mới vào `npm test`), `sokinl-ai/app/server.mjs` (**chỉ** 3 chỗ: dòng cookie ~3606, lọc list ~1401-1416, và **một** lời gọi guard ngay trước vòng `for (const r of routes)` trong `http.createServer`; cộng 1 dòng import), `work/2026-12-16-gem/`, `.agents/inbox/claude/TU-GEM-2026-12-16-37.md`. Cấm chỗ khác, cấm sửa `web/**` (nút «Video của tôi» là phiếu sau).
`server.mjs`, `package.json` đang có thay đổi chưa commit của việc khác: không đụng phần khác, không revert, không commit.
Trước khi ghi: `bash tools/scope-claim.sh claim sokinl-ai/app PHIEU-GEM-37`; `BỊ GIỮ` thì dừng, báo.

## Việc (TDD: viết test trước, chạy thấy đỏ, rồi mới viết mã)
1. `owner-guard.mjs`, hàm thuần, không đọc mạng:
   - `isLocalAdmin(req)`: `true` khi `req.socket.remoteAddress` là `127.0.0.1` / `::1` / `::ffff:127.0.0.1` **và** không có header `cf-connecting-ip`, `cf-ray`, `x-forwarded-for` (request qua tunnel Cloudflare luôn có `cf-connecting-ip`).
   - `classifyPath(method, pathname)` → `"public"` | `"admin"` | `"project"` (kèm `id`) | `"vault"`. Admin = danh sách «Chỉ admin» và «Không trang nào gọi» trong mục Rà soát API (gồm `/mcp`, `/api/mcp`, `/api/jobs*`, `/api/queue*`, `/api/reviews/*`, `/api/preflight`, `/api/current-job`, `POST /api/projects`, `/api/projects/:id/open|raw/*|edit|facts|capture|stamp|auto-cut|scene-shotcard|drive|draft|refine-script|intake`, `/api/route/create`, `/api/ideate`, `/api/crawl-product`). Viết danh sách thành hằng số rõ ràng ở đầu file.
   - `canAccessProject({ method, intake, isSample, clientId })`: dự án mẫu (`isSample`) → chỉ `GET`/`HEAD`; có `intake.clientId` → chỉ khi bằng `clientId`; không có chủ → `false` (dự án nội bộ).
   - `guard(req, res, { readIntake, isSampleId })` trả `true` nếu đã chặn (đã gửi 403 JSON `{ ok:false, error:"forbidden" }`; dự án không tồn tại hoặc không phải của mình → 404 `{ ok:false, error:"not found" }` để không lộ tên). Admin local đi qua mọi nhánh. `readIntake(id)` và `isSampleId(id)` truyền vào để test được, không import `server.mjs`.
2. `server.mjs`:
   - Gọi `if (guard(req, res, {...})) return;` ngay trước vòng dispatch, sau rate limit. Truyền `readIntake` dùng `findProject`/thư mục dự án có sẵn (đọc cách `GET /api/projects/:id` tìm dự án) và `isSampleId` theo đúng điều kiện `projects.mjs:247`.
   - List `/api/projects`: `includeAll=1` chỉ có tác dụng khi `isLocalAdmin(req)`; người ngoài chỉ thấy dự án mẫu + dự án có `intake.clientId === req.clientId`; **bỏ trường `dir`** khỏi kết quả cho người ngoài.
   - Cookie: thêm `HttpOnly; Secure` (giữ `SameSite=Lax`). Trước khi sửa, `grep -rn "sokinl_client" sokinl-ai/web` — nếu JS phía trang đọc cookie này thì **không** thêm `HttpOnly`, ghi lý do vào báo cáo.
3. `test-owner-guard.mjs` (node thuần, req/res giả): mỗi nhánh 1 ca tối thiểu: (a) khách có `cf-connecting-ip` gọi `/mcp`, `POST /api/projects/x/open`, `GET /api/queue` → 403; (b) local không header cf → qua; (c) khách A `GET /api/projects/p1/versions` với `p1` của A → qua, của B → 404, không chủ → 404; (d) dự án mẫu: `GET` qua, `POST /run` → 403/404; (e) `/api/kits`, `/health`, `POST /api/quickstart` → public qua; (f) giả `x-forwarded-for` từ 127.0.0.1 → không phải admin.

## Điều kiện đạt (chỉ huy tự chạy lại)
- `cd sokinl-ai && node --check app/server.mjs && node --check app/owner-guard.mjs && node app/tools/test-owner-guard.mjs` xanh; `npm test` exit 0.
- `git diff sokinl-ai/app/server.mjs` phần mới chỉ ở 3 chỗ trên + import.
- **Không** restart 4317, không curl ra ngoài, không commit. Chỉ huy nạp + nghiệm thu: curl từ ngoài (`/api/projects` không còn `dir`, không lộ dự án người khác; `/mcp` 403) và trình duyệt trang chủ: tạo dự án, xem bản dựng, tải MP4 vẫn chạy.
- Báo cáo `work/2026-12-16-gem/BAO-CAO-GEM-37.md` + 1 dòng `.agents/inbox/claude/TU-GEM-2026-12-16-37.md`, ≤ 25 dòng: `file:dòng`, output lệnh dán nguyên, danh sách route xếp vào từng nhóm.
- Xong: `bash tools/scope-claim.sh release sokinl-ai/app`.
