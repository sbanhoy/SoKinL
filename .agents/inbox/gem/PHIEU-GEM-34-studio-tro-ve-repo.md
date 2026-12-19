# PHIEU-GEM-34: Trang chủ Studio trỏ ngược về repo và trang giới thiệu (SEO)

- Bậc R1, mốc cha `M-NEN`. Anh Long duyệt 16/12/2026 ("Làm đi em, giao Gem làm").
- Bối cảnh: trang giới thiệu `https://sbanhoy.github.io/SoKinL/` và README repo `https://github.com/sbanhoy/SoKinL` đã trỏ về `https://studio.kimminso.com/`. Còn thiếu chiều ngược lại để Google thấy liên kết hai chiều.
- Trang chủ "/" đang chạy: `data/site.json` → `"home": "/studio-next.html"`, tức `sokinl-ai/web/studio-next.html` (+ `studio-next.js`, CSS kèm). Tự xác nhận lại bằng `sed -n 1,10p sokinl-ai/data/site.json` trước khi sửa.
- Ghi được: `sokinl-ai/web/studio-next.html`, CSS/JS của trang đó **chỉ khi thật cần** (ưu tiên style inline nhỏ trong HTML), `work/2026-12-16-gem/`, `.agents/tasks/gem-34-soi.md`, `.agents/inbox/gem-run/gem-34-soi.req`, `.agents/inbox/claude/TU-GEM-2026-12-16-34.md`. Cấm ghi chỗ khác. Không sửa `data/site.json`, `app/`.
- `web/studio-next.js`, `web/style.css`, `web/app.js` đang có thay đổi chưa commit của việc khác (GEM-33 và trước): **không** đụng, không revert, không commit.
- Trước khi ghi: `bash tools/scope-claim.sh claim sokinl-ai/web PHIEU-GEM-34`; báo `BỊ GIỮ` thì dừng, ghi vào báo cáo.

## Việc
1. Thêm một dòng chân trang nhỏ, gọn, cùng font và màu của trang, nằm cuối trang chủ (không che nút, không đè nội dung trên điện thoại 390 px):
   `Mã nguồn mở trên GitHub` → `https://github.com/sbanhoy/SoKinL` · `Giới thiệu SoKinL` → `https://sbanhoy.github.io/SoKinL/`
   Thẻ `<a>` thường (không `nofollow`), mở cùng tab.
2. Trong `<head>` thêm `<link rel="me" href="https://github.com/sbanhoy/SoKinL">`. Nếu trang đã có JSON-LD thì thêm `"sameAs": ["https://github.com/sbanhoy/SoKinL","https://sbanhoy.github.io/SoKinL/"]`; nếu chưa có thì **không** tự tạo khối mới.
3. Không đổi tiêu đề, mô tả, bố cục, chữ khác của trang.

## Điều kiện đạt (chỉ huy tự chạy lại)
- `grep -c 'github.com/sbanhoy/SoKinL' sokinl-ai/web/studio-next.html` ≥ 2; `grep -c 'sbanhoy.github.io/SoKinL' ...` ≥ 1.
- HTML hợp lệ: `python3 -c "import html.parser,sys;html.parser.HTMLParser().feed(open('sokinl-ai/web/studio-next.html').read())"` không lỗi.
- Soi bằng trình duyệt thật trên bản **tĩnh** (không đụng cổng 4317): sandbox Gem chặn Chrome nên viết phiếu DSH `.agents/tasks/gem-34-soi.md` chạy `node tools/browse.mjs file://<WS>/sokinl-ai/web/studio-next.html tmp/eyes/gem34-desk.png`, rồi tạo `.agents/inbox/gem-run/gem-34-soi.req` (README hộp Gem, bước 2). Đọc ảnh khi có `.done`: dòng chân trang nhìn thấy, không tràn ngang.
- `git diff --stat sokinl-ai/web/studio-next.html` chỉ là phần thêm (không xoá dòng cũ).
- Báo cáo `work/2026-12-16-gem/BAO-CAO-GEM-34.md` + 1 dòng `.agents/inbox/claude/TU-GEM-2026-12-16-34.md`, ≤ 20 dòng: `file:dòng` đã sửa (tự `sed -n` soi lại), output các lệnh trên dán nguyên, đường dẫn ảnh.
- **Không** restart cổng 4317, không deploy, không commit. Chỉ huy restart + nghiệm thu trình duyệt trên `studio.kimminso.com` (checklist `map/quy-trinh/bao-cao-va-ban-giao.md`) + commit sau.
- Xong: `bash tools/scope-claim.sh release sokinl-ai/web`.
