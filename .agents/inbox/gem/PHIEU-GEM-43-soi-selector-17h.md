# PHIEU-GEM-43: Soi selector mới của ca YouTube 17h trên trang dự án thật + trả claim GEM-38

- Bậc R0, mốc cha `M-NEN`. Nối GEM-38 (Gem đã đổi selector trong `tools/youtube/user-loop/steps-17h.mjs`, chưa ai chạy thật).
- Chỉ đọc trang, **không bấm nút dựng/sửa/tải**, không render, không sửa mã.

## Ghi được
`work/2026-12-16-gem/g43/` (script soi + ảnh + `BAO-CAO-GEM-43.md`), `.agents/inbox/claude/TU-GEM-2026-12-16-43.md`. Không ghi chỗ khác.

## Việc
1. Trả claim còn quên: `bash tools/scope-claim.sh release tools/youtube/user-loop`; dán output vào báo cáo.
2. Viết `work/2026-12-16-gem/g43/soi.mjs` (puppeteer-core như `tmp/eyes/e2e-pub-1216.mjs`, Chrome `/Applications/Google Chrome.app/...`, headless, 1440×900). Mở `http://127.0.0.1:4317/?project=giai-thich-ben-trong-chiec-dong`, chờ `networkidle2` + 3 s.
3. Với từng selector, in 1 dòng `SEL <selector> count=<n> visible=<true|false>`:
   `.fc-title`, `#fcBtnReviseBuild`, `#fcBtnDownload`, `#fcVideoEl`, `#bldResultVideo`.
   Thêm 1 dòng `HREF_DOWNLOAD <href của #fcBtnDownload hoặc none>` và `TITLE <innerText .fc-title, 80 ký tự đầu>`.
4. Mở trang chủ `http://127.0.0.1:4317/`, in `MODE "Làm nhanh" count=<n>` và `MODE "Edit chuyên sâu" count=<n>` (đếm phần tử hiển thị có chữ đó). Bước 1–2 của `steps-17h.mjs` dựa vào 2 chữ này.
5. Chụp `g43/du-an.png` và `g43/trang-chu.png`.

## Điều kiện đạt (chỉ huy tự chạy lại)
- `node work/2026-12-16-gem/g43/soi.mjs` exit 0, in đủ 5 dòng SEL + HREF_DOWNLOAD + TITLE + 2 dòng MODE.
- Báo đúng số đo, kể cả khi count=0 (count=0 là kết quả cần báo, không phải lý do tự sửa `steps-17h.mjs`).
- `bash tools/scope-claim.sh status | grep user-loop` không còn dòng nào.
- Báo cáo `BAO-CAO-GEM-43.md` ≤ 15 dòng, dán nguyên output; 1 dòng `.agents/inbox/claude/TU-GEM-2026-12-16-43.md`.
