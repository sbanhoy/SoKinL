# PHIEU-GEM-41: Dự án khách tên bắt đầu «demo/kit/test5» bị coi là mẫu (lộ cho người lạ, khoá chính chủ)

- Bậc R1, mốc cha `M-NEN`. Nối GEM-37 (anh Long duyệt «Phương án 1» 16/12/2026).
- Bằng chứng (chỉ huy đọc mã 16/12): `slugifyRequest` (`sokinl-ai/app/server.mjs:471`) biến câu «Demo sản phẩm mới» thành `demo-san-pham-moi`. `isSampleId` trong `server.mjs` (~dòng 3706, lời gọi `guard`) coi mọi id khớp `^(test5|demo|kit)-` là mẫu. `canAccessProject` (`sokinl-ai/app/owner-guard.mjs:123`) xét `isSample` **trước** chủ: người lạ GET được dự án khách, còn chính chủ POST `/run`, `/auto-build`… ra 403.

## Ghi được
`sokinl-ai/app/owner-guard.mjs` (chỉ `canAccessProject`), `sokinl-ai/app/tools/test-owner-guard.mjs` (thêm ca), `sokinl-ai/app/server.mjs` (**chỉ** thân `isSampleId` trong lời gọi `guard`, ~dòng 3706), `work/2026-12-16-gem/`, `.agents/inbox/claude/TU-GEM-2026-12-16-41.md`. Cấm chỗ khác; `server.mjs` có thay đổi chưa commit của việc khác: không đụng, không revert, không commit.
Trước khi ghi: `bash tools/scope-claim.sh claim sokinl-ai/app PHIEU-GEM-41`; `BỊ GIỮ` thì dừng, báo.

## Việc (TDD: viết ca test trước, chạy thấy đỏ, rồi sửa)
1. `canAccessProject`: nếu `intake.clientId` có giá trị thì **chỉ** xét chủ (đúng chủ → cho mọi method; sai → không), bỏ qua `isSample`. Chỉ khi không có `intake.clientId` mới xét `isSample` (GET/HEAD).
2. `isSampleId` trong `server.mjs`: trả `false` nếu `data/intake.json` có `clientId`; còn lại giữ luật cũ.
3. Ca test bắt buộc trong `test-owner-guard.mjs`:
   - id `demo-san-pham-moi`, intake `{clientId:"A"}`, isSample=true: người lạ `B` GET → không được; chủ `A` POST → được.
   - id `kit-documentary`, không intake, isSample=true: người lạ GET → được, POST → không.
   - Ca cũ vẫn xanh.

## Điều kiện đạt (chỉ huy tự chạy lại)
- `cd sokinl-ai && node --check app/server.mjs && node --check app/owner-guard.mjs && node app/tools/test-owner-guard.mjs` xanh; `npm test` exit 0.
- `git diff` phần mới chỉ ở 2 chỗ trên + file test.
- Không restart 4317, không curl ra ngoài, không commit. Chỉ huy nạp + nghiệm thu bằng dự án giả `work/studio/demo-zz-guard-test` (cookie chủ/lạ).
- Báo cáo `work/2026-12-16-gem/BAO-CAO-GEM-41.md` + 1 dòng `.agents/inbox/claude/TU-GEM-2026-12-16-41.md`, ≤ 15 dòng, output lệnh dán nguyên.
- Xong: `bash tools/scope-claim.sh release sokinl-ai/app`.
