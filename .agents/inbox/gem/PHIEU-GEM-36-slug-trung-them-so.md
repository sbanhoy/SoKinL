# PHIEU-GEM-36: Gõ lại câu gần giống → «<slug> đã tồn tại», không tự thêm -2, -3

- Bậc R1, mốc cha `M-NEN`. Anh Long duyệt 16/12/2026 («oke đồng ý thêm -2,-3»).
- Bằng chứng (chỉ huy, trình duyệt cổng 4317, 16/12): gõ «Giải thích bên trong chiếc đồng hồ cơ tự động vận hành ra sao» → «Chưa tạo được dự án — giai-thich-ben-trong-chiec-dong đã tồn tại» (ảnh `tmp/eyes/e2e-decode-1216-1.png`).
- Gốc (chỉ huy đọc mã, tự soi lại): `sokinl-ai/app/server.mjs:1518` và `:1612` có vòng `while (existsSync(path.join(WORKSPACE, slug))) slug = \`${base}-${n++}\`` nhưng chỉ dò **gốc workspace**; từ GEM-33 project nằm ở `work/studio/<slug>`. `createProject` (`app/projects.mjs:467-470`) dò 3 chỗ: `work/studio/<slug>`, `<WS>/<slug>`, `<WS>/kits/<slug>` → ném 409.

## Ghi được
`sokinl-ai/app/projects.mjs` (thêm 1 hàm xuất), `sokinl-ai/app/server.mjs` (**chỉ** 2 vòng ở dòng ~1516-1518 và ~1610-1612), file test mới `sokinl-ai/app/tools/test-slug-unique.mjs`, `work/2026-12-16-gem/`, `.agents/inbox/claude/TU-GEM-2026-12-16-36.md`. Cấm chỗ khác.
`server.mjs`, `projects.mjs` đang có thay đổi chưa commit của việc khác: không đụng phần khác, không revert, không commit.
Trước khi ghi: `bash tools/scope-claim.sh claim sokinl-ai/app PHIEU-GEM-36`; `BỊ GIỮ` thì dừng, báo.

## Việc
1. `projects.mjs`: thêm `export function slugTaken(slug)` dùng **đúng** 3 điều kiện ở `createProject` (tách ra, rồi `createProject` gọi lại hàm này, hành vi 409 giữ nguyên) và `export function uniqueSlug(base)` trả `base`, `base-2`, `base-3`… đầu tiên chưa bị chiếm; giữ khớp regex slug `^[a-z0-9][a-z0-9-]{0,60}$` (cắt bớt `base` nếu thêm hậu tố làm quá 61 ký tự).
2. `server.mjs` 2 chỗ trên: thay vòng cũ bằng `const slug = uniqueSlug(base);` (import từ `./projects.mjs`). Không đổi `mcp-server.mjs` (đã có hậu tố ngẫu nhiên), không đổi `/api/projects` slug tay (vẫn 409 là đúng).
3. Test `test-slug-unique.mjs` (node, thư mục tạm qua biến workspace mà `test-project-location.mjs` đang dùng — đọc file đó làm y cách): (a) chưa có gì → trả `base`; (b) có `work/studio/base` → `base-2`; (c) có cả `base`, `base-2` → `base-3`; (d) `base` dài 61 ký tự → kết quả vẫn khớp regex. Thêm vào `npm test` nếu `package.json` liệt kê từng file test (chỉ thêm 1 mục, không sửa mục khác).

## Điều kiện đạt (chỉ huy tự chạy lại)
- `cd sokinl-ai && node --check app/server.mjs && node --check app/projects.mjs && node app/tools/test-slug-unique.mjs && node app/tools/test-project-location.mjs` xanh; `npm test` exit 0.
- `grep -n "existsSync(path.join(WORKSPACE, slug))" sokinl-ai/app/server.mjs` không còn dòng nào.
- `git diff sokinl-ai/app/server.mjs` phần mới chỉ ở 2 vòng trên + 1 dòng import.
- **Không** restart 4317, không chạy E2E thật, không commit. Chỉ huy nhờ anh restart + nghiệm thu trình duyệt (gõ lại cùng câu 2 lần → ra `-2`).
- Báo cáo `work/2026-12-16-gem/BAO-CAO-GEM-36.md` + 1 dòng `.agents/inbox/claude/TU-GEM-2026-12-16-36.md`, ≤ 20 dòng: `file:dòng`, output lệnh dán nguyên.
- Xong: `bash tools/scope-claim.sh release sokinl-ai/app`.
