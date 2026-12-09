# Task: qc1000-p0-fix — vá 5 lỗi P0 và 1 lỗi P1 mà bộ QC-1000 bắt được

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-11-08T21:15+07:00
write_scope=sokinl-ai/app/server.mjs
write_scope=sokinl-ai/app/tools/ephemeral-vault.mjs
write_scope=sokinl-ai/web/studio-3d-live.js
write_scope=sokinl-ai/web/simple.css
write_scope=sokinl-ai/web/index.html
write_scope=tools/power-gate.mjs
write_scope=sokinl-ai/.gitignore
write_scope=.gitignore
qc=node --check sokinl-ai/app/server.mjs
qc=node --check sokinl-ai/app/tools/ephemeral-vault.mjs
qc=node tools/power-gate.mjs --check .
qc=bash tools/impeccable-agent.sh check sokinl-ai/web
qc=test -z "$(git ls-files sokinl-ai/.access-token)"
-->

## Mục tiêu

Vá đúng 6 lỗi mà bộ kiểm định 1000 tiêu chí (`sokinl-ai/QC.md`) đã bắt bằng log thật, để nhóm C hết 2 P0, nhóm A hết 2 lỗi, nhóm H hết 1 P0, nhóm F hết lỗi báo cáo sai. Không được sửa tiêu chí, không được nới ngưỡng, không được đánh N/A.

## Vũ khí bắt buộc

- `bash tools/skill-router.sh --for-task .agents/tasks/qc1000-p0-fix.md` rồi đọc các SKILL.md nó in ra. Task này đụng UI nên bắt buộc đọc `impeccable`.
- Trước khi sửa CSS/HTML: `bash tools/impeccable-agent.sh context sokinl-ai/web` và `bash tools/impeccable-agent.sh floor`.

## Input

- Biên bản: `sokinl-ai/QC.md` mục IV, và `sokinl-ai/data/qc-signoff.json` (danh sách fail kèm evidence).
- Bộ chấm: `sokinl-ai/app/tools/qc-runner-1000.mjs`, tiêu chí ở `sokinl-ai/app/tools/qc-criteria/`.

## Việc phải làm

1. **Nhóm C, P0: kit không tồn tại phải bị từ chối.** `sokinl-ai/app/server.mjs:1041` đang là `const pickedKit = KITS[String(body.kit)] ? String(body.kit) : null;` nên client gửi `kit` lạ thì server route ngầm và trả 200. Sửa: nếu `body.kit` có mặt mà không nằm trong `KITS` thì trả **400** kèm thông điệp tiếng Việt rõ (ví dụ `kit "<id>" không có`). Không đổi hành vi khi client không gửi `kit`.

2. **Nhóm C, P0: `product` phải bắt buộc với kit bán hàng.** Hiện UI ghi rõ "(không bắt buộc)" ở `sokinl-ai/web/studio-3d-live.js:1385` và `#wsName` không có `required`. Sửa: bỏ chữ "không bắt buộc" ở khối thông tin bán hàng, thêm `required` cho ô tên món khi kit đang chọn là kit bán hàng, và chặn submit nếu thiếu tên/giá với các kit đó. Giữ guard hiện có ở dòng ~1918-1930 (Bước 1 bắt buộc nhập ý tưởng hoặc chọn thẻ), không được làm yếu nó.

3. **Nhóm A, P2: route export phải trả 404 và không để rác `/tmp`.** `sokinl-ai/app/server.mjs:2690` là `route("GET", /^\/api\/vault\/export\/([a-zA-Z0-9_-]+)\.zip$/, ...)`. Sửa hai điểm: (a) project không tồn tại trả **404** (đối chiếu route snapshot ở ~2674 đã làm đúng, làm theo cùng kiểu); (b) sau khi stream xong thì xoá gói zip tạm, ví dụ `res.on("finish", () => { try { fs.unlinkSync(zipPath) } catch {} })`, cẩn thận không xoá trước khi stream xong và không vỡ `streamFileWithRange`.

4. **Nhóm A, P2: purge thiếu `workspaceDir` không được ném TypeError.** `sokinl-ai/app/tools/ephemeral-vault.mjs:109` gọi `path.join(undefined, safeId)` **ngoài** khối try (try mở ở :112). Sửa: kiểm `typeof workspaceDir === "string" && workspaceDir` trước, sai thì trả `{ ok:false, purged:false, message:... }`, không ném.

5. **Nhóm H, P0: gỡ passcode khỏi git.** `sokinl-ai/.access-token` đang bị track. Làm: `git rm --cached sokinl-ai/.access-token`, thêm dòng ignore vào `sokinl-ai/.gitignore` (và `.gitignore` gốc nếu cần), giữ file trên đĩa nguyên vẹn, **không in nội dung file ra log/báo cáo**. Không đổi nội dung passcode, việc xoay passcode là của chủ máy.

6. **Nhóm F, P1: power-gate báo sai số lỗi GSAP.** `tools/power-gate.mjs:82` đọc `gJson.summary?.error` (số ít) trong khi `gsap-gate` phát `summary.errors`. Sửa thành đọc `gJson.summary?.errors ?? gJson.errors ?? 0`, rồi chạy `node tools/gsap-gate/check.mjs --json` và đối chiếu con số power-gate in ra với số gsap-gate đo thật. Lưu ý: `gsap-gate` cắt cụt output khi ghi ra pipe, hãy ép nó ghi ra file tạm rồi đọc.

7. **Nhóm G, P1: index tràn ngang 139px ở bề rộng 360.** Đo bằng browser probe: `node -e "import('./sokinl-ai/app/tools/qc-browser-probe.mjs').then(async m=>console.log(await m.checkViewport({url:'http://127.0.0.1:4317/index.html',width:360,height:800})))"`. Phần tử tràn: `div.showcase-viewport-col`, `div.preset-chips`, `div.stage-wrapper` (scrollWidth 499 > clientWidth 360). Sửa CSS trong `sokinl-ai/web/simple.css` (hoặc index.html nếu là lỗi markup) để 360 không tràn. Không được ẩn bớt nội dung quan trọng, không dùng `overflow:hidden` để che lỗi bố cục.

## Acceptance (đo được)

- [ ] server trả 400 khi `POST /api/quickstart` với `kit:"khong-ton-tai"` và có prompt (kiểm bằng curl sau khi Lead restart studio; worker kiểm bằng đọc code + `node --check`).
- [ ] `#wsName` có `required` và không còn chuỗi "(không bắt buộc)" ở khối thông tin bán hàng.
- [ ] `GET /api/vault/export/<id-không-tồn-tại>.zip` trả 404; gói `/tmp/<id>.sokinl-project.zip` không còn sau khi export thành công.
- [ ] `purgeProjectFromServerDisk("x")` trả object, không ném.
- [ ] `git ls-files sokinl-ai/.access-token` rỗng; file vẫn tồn tại trên đĩa.
- [ ] power-gate in số lỗi GSAP khớp số gsap-gate đo được.
- [ ] index.html ở 360 không tràn ngang (checkViewport trả ok true).
- [ ] Mọi `qc=` pass.
- [ ] Không đụng file ngoài `write_scope`. Không sửa `sokinl-ai/app/tools/qc-criteria/**`, không sửa `sokinl-ai/QC.md`, không sửa ngưỡng 985.
- [ ] Báo cáo: JSON đúng `.agents/result.schema.json`, mỗi việc ghi file:line đã sửa và số đo trước/sau.

## Ràng buộc

- **Không restart, không dừng studio** `:4317` và không đụng Cloudflare Tunnel. Studio đang phục vụ thật cho người dùng; Lead sẽ restart sau khi review.
- Không commit. Không `git push`.
- Không in nội dung `.access-token` hay bất kỳ passcode/key nào vào output.
- Chỉ sửa đúng những dòng liên quan tới 7 việc trên; không refactor lan.
- Nếu một việc không tự tin sửa được, ghi rõ trong báo cáo là chưa làm, đừng sửa mò.
