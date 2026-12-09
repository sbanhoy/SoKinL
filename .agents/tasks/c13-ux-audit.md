# Task: Kiểm kê trải nghiệm studio (web + luồng tạo video) — chỉ đọc mã, ghi báo cáo

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=30
risk=normal
approved_by=anh Long (qua Claude, lệnh 13/11/2026)
approved_at=2026-11-13T00:40+07:00
resource=normal
depends_on=
subagents=no
write_scope=.agents/reports/claude-2026-11-13/**
write_scope=.agents/runs/c13-ux-audit/**
write_scope=tmp/eyes/claude-audit/**
qc=test -s .agents/reports/claude-2026-11-13/ux-audit.md
qc=test -s .agents/reports/claude-2026-11-13/ux-audit.json
-->

## Mục tiêu
Bản đồ chính xác của giao diện studio đang chạy (http://127.0.0.1:4317) để Claude thiết kế bản nâng cấp: người dùng đi qua những màn nào, bấm gì, chờ bao lâu, kẹt ở đâu; file web nào còn dùng, file nào chết; tự động hoá nào đang bám vào selector nào. Việc đọc + đo, không sửa mã, không cần brainstorming.

## Input (đọc)
- `sokinl-ai/web/**` (đặc biệt `studio-3d-live.html|js|css`, `index.html`, `simple.js`, `advanced.html`, `app.js`, `apple-create.*`, `sokinl-skin.*`, `sokinl-mobile.*`, `kit-videos.js`, `sw.js`, `manifest.json`)
- `sokinl-ai/app/server.mjs` (route), `sokinl-ai/app/router.mjs`, `sokinl-ai/PRODUCT.md`
- `tools/youtube/user-loop/steps-17h.mjs`, `kit-contract.mjs`, `kit-trigger.mjs`, `browser.mjs` (selector mà ca tự động bám vào)
- Được chạy: `node tools/browse.mjs <url> tmp/eyes/claude-audit/<tên>.png [--w --h --wait --click --js]`, `curl` tới 127.0.0.1:4317 (GET), `wc`, `grep`.

## Việc phải làm
1. **Bản đồ màn hình**: liệt kê từng màn/trạng thái người dùng thấy từ trang chủ tới lúc tải MP4 (trang chủ → chọn kiểu/nhập câu → trang kit/workspace → dựng → tiến trình → kết quả → chỉnh sửa/advanced → review FrameJam). Mỗi màn: URL/hash, file JS/CSS điều khiển, API gọi, số lần bấm tối thiểu, thời gian chờ điển hình (đọc từ log job gần đây trong `.studio/jobs/*.json` nếu có).
2. **File sống/chết**: file nào trong `sokinl-ai/web/` được trang chủ và luồng chính nạp (theo `<script>`, `<link>`, import, fetch), file nào không còn ai trỏ tới. Kèm số dòng, dung lượng. Tổng trọng lượng trang chủ (HTML+CSS+JS+ảnh/video nạp lúc đầu) và số request (đo bằng `--js "performance.getEntriesByType('resource').length"` và tổng `transferSize`).
3. **Hợp đồng tự động hoá**: bảng mọi selector/URL/văn bản mà `tools/youtube/user-loop/**` bám vào (ví dụ `button.vcard[data-open]`, `.krow[data-open]`, `#wsReply`, `#bldHead`, `/advanced.html?project=`, `#log-drawer`…). Đây là thứ giao diện mới PHẢI giữ nguyên hoặc cập nhật đồng bộ.
4. **Chỗ đau**: 10 vấn đề UX lớn nhất, có bằng chứng (ảnh `tmp/eyes/claude-audit/*.png`, dòng mã, log). Gợi ý nhìn: phân trang 9 trang cho 41 thẻ; hai chế độ "Làm nhanh/Edit chuyên sâu" có dễ hiểu không; lỗi hiển thị trên mobile 390px; trạng thái chờ dựng; thông báo lỗi; nút quay lại; tốc độ nạp; chữ tiếng Việt sai dấu; trợ năng (contrast, focus, aria).
5. Chụp tối thiểu 6 ảnh: trang chủ desktop 1440×900 và mobile 390×844, trang một kit (ví dụ `tech`) desktop + mobile, danh sách project nếu có, một trang lỗi/404.

## Output
- `.agents/reports/claude-2026-11-13/ux-audit.md` (≤ 140 dòng): 5 mục trên, bảng gọn.
- `.agents/reports/claude-2026-11-13/ux-audit.json`: `{ "screens":[...], "files":[{"path","lines","bytes","usedBy":[],"dead":bool}], "automationContract":[{"selector","usedIn","purpose"}], "painPoints":[{"rank","title","evidence","severity"}], "homeWeight":{"requests","bytes"} }`

## Ràng buộc
- KHÔNG tạo project mới, KHÔNG bấm nút dựng/render trên máy live (chỉ mở trang, chụp, đọc). Không sửa mã.
- Ảnh chỉ để trong `tmp/eyes/claude-audit/`.
- Không suy đoán: không đo được thì ghi "chưa đo".
- Thời gian tối đa 30 phút.
