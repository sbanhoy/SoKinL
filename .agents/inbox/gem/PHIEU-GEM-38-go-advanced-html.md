# PHIEU-GEM-38: Gỡ trang `advanced.html` + `app.js` (FrameJam và Claude/DSH đã thay)

- Bậc R1, mốc cha `M-NEN`. Anh Long duyệt 16/12/2026 «Xoá» (sau khi chỉ huy báo 4 việc FrameJam không thay: danh sách mọi dự án, kiểm công cụ, sửa file thô, chạy từng bước; các việc này Claude/DSH làm qua CLI/MCP).
- Làm **sau** PHIEU-GEM-37 (37 khoá API, phiếu này gỡ giao diện). Không đụng `sokinl-ai/app/server.mjs`.

## Ghi được
Xoá `sokinl-ai/web/advanced.html`, `sokinl-ai/web/app.js`. Sửa đúng các dòng trỏ tới chúng (chỉ huy grep 16/12):
- `sokinl-ai/web/studio-next.html:56` và `sokinl-ai/web/404.html:20` (link «Video của tôi»): **gỡ link**, không thay bằng gì (chỉ huy sẽ dựng khung «Video của tôi» đọc `client-vault.js` ở phiếu sau).
- `sokinl-ai/web/index.html:30,44,432,443,471`, `sokinl-ai/web/simple.js:349,832`, `sokinl-ai/web/studio-scroll-demo.html:844`: gỡ link/nút tới `/advanced.html` (gỡ cả phần tử bao nếu chỉ còn rỗng; `simple.js:349` gỡ dòng gán `#advanced-link` cùng phần tử `#advanced-link` ở `index.html:471`).
- `sokinl-ai/web/workmap.html:314,380,431`: sửa chữ mô tả cho đúng (bỏ dòng `/advanced.html`, ghi «đã gỡ 16/12, thay bằng FrameJam»).
- Bộ kiểm (anh duyệt xoá kéo theo): `sokinl-ai/app/tools/qc-criteria/g-web.mjs:747-749` gỡ ca «trang advanced.html tải được»; `sokinl-ai/QC.md:603` gỡ dòng TC-0926; `tools/studio-ci/checks/check-next.mjs:64-65` gỡ ca a05 (lối vào «Video của tôi»). Không sửa ca nào khác.
- `tools/youtube/user-loop/steps-17h.mjs:355` và `:433` (ca YouTube 17h, mở trang Project để dựng lại và chụp bằng chứng): đổi sang trang công khai `/?project=<id>` (E2E 16/12 thấy URL dạng `/?type=<kiểu>&project=<id>` hiện «Video đã xong», trình phát và nút tải). Đọc `sokinl-ai/web/studio-next.js` lấy selector thật cho tiêu đề dự án, nút dựng lại (gọi `/versions/revise`), nút tải MP4, trình phát; sửa `SEL` (`steps-17h.mjs:41-68`) chỉ ở các khoá `projectTitle`, `reviseBtn`, `projectDownload` và chỗ `#fjVideoPlayer`. Ghi rõ selector cũ → mới vào báo cáo.
- `work/2026-12-16-gem/`, `.agents/inbox/claude/TU-GEM-2026-12-16-38.md`.
Cấm chỗ khác. Các file trên có thay đổi chưa commit của việc khác: chỉ sửa đúng dòng nêu, không revert, không commit.
Trước khi ghi: `bash tools/scope-claim.sh claim sokinl-ai/web PHIEU-GEM-38` và `bash tools/scope-claim.sh claim tools/youtube/user-loop PHIEU-GEM-38`; `BỊ GIỮ` thì dừng, báo.

## Điều kiện đạt (chỉ huy tự chạy lại)
- `grep -rn "advanced\.html\|/app\.js" sokinl-ai/web sokinl-ai/app tools/studio-ci tools/youtube sokinl-ai/QC.md` không còn dòng nào (trừ chữ «đã gỡ» trong `workmap.html`).
- `node --check` xanh cho `sokinl-ai/web/simple.js`, `sokinl-ai/app/tools/qc-criteria/g-web.mjs`, `tools/studio-ci/checks/check-next.mjs`, `tools/youtube/user-loop/steps-17h.mjs`; `cd sokinl-ai && npm test` exit 0.
- Không restart 4317, không chạy ca YouTube thật, không commit. Chỉ huy sẽ: chụp lại gate-lock (`node tools/night/gate-lock.mjs snapshot --out ~/claude-bridge/checks/gate-lock.json`), mở trình duyệt kiểm trang chủ + `/advanced.html` ra 404, chạy thử selector mới của `steps-17h` trên dự án `giai-thich-ben-trong-chiec-dong`.
- Báo cáo `work/2026-12-16-gem/BAO-CAO-GEM-38.md` + 1 dòng `.agents/inbox/claude/TU-GEM-2026-12-16-38.md`, ≤ 25 dòng: `file:dòng`, output lệnh dán nguyên.
- Xong: `bash tools/scope-claim.sh release sokinl-ai/web` và `release tools/youtube/user-loop`.
