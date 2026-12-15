# Task: studio-next (D) — sửa 6 điểm Claude thấy khi soi ảnh thật

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=30
risk=normal
approved_by=anh Long (qua Claude, lệnh 13/11/2026)
approved_at=2026-11-13T08:00+07:00
resource=normal
depends_on=c13-next-c
subagents=no
write_scope=sokinl-ai/web/studio-next.html
write_scope=sokinl-ai/web/studio-next.js
write_scope=sokinl-ai/web/studio-next.css
write_scope=sokinl-ai/web/thumbs/sm/**
write_scope=tmp/eyes/c13/**
write_scope=.agents/runs/c13-next-d/**
qc=node --check sokinl-ai/web/studio-next.js
qc=git diff --quiet refs/claude/pre-night-20261113 -- sokinl-ai/web/studio-3d-live.html sokinl-ai/web/studio-3d-live.js sokinl-ai/web/studio-3d-live.css
qc=node tools/studio-ci/checks/check-next.mjs --base http://127.0.0.1:4317 --home /studio-next.html --stage c --shots tmp/eyes/c13
qc=node tools/studio-ci/lib/ui-contract.mjs --base http://127.0.0.1:4317 --home /studio-next.html
-->

## Mục tiêu
Claude (người duy nhất xem được ảnh) đã soi ảnh chụp thật của `studio-next` và thấy 6 điểm cần sửa. Việc nhỏ, sửa thẳng, không brainstorming. Phiên này không xem được ảnh nên mỗi điểm có tiêu chí ĐO ĐƯỢC bằng DOM.

## Việc phải làm
1. **Nhãn nhóm bị thanh ghim che ở trang kiểu (desktop)**: dòng nhãn nhỏ phía trên tên kiểu (ví dụ "DẠY & GIẢI THÍCH", "BÁN HÀNG & SẢN PHẨM") đang nằm dưới thanh "Chọn kiểu khác" nên bị cắt nửa chữ. Sửa khoảng cách để nhãn nằm trọn dưới thanh. Đo: ở 1440×900, `?type=tech` và `?type=product-promo`, `top` của nhãn ≥ `bottom` của thanh ghim + 8px.
2. **Ảnh thẻ nhóm bị cắt ngang chữ**: khung ảnh của `button.vcard[data-group]` đổi sang tỉ lệ 4:5 (`aspect-ratio: 4 / 5`), `object-fit: cover`, `object-position: center 35%`; lưới giữ 5/3/2 cột. Đo: khung ảnh mỗi thẻ có `height/width` trong khoảng 1,2–1,3.
3. **Nút gạt chế độ ở trang kiểu trên mobile đang xếp dọc**: hai `.su-persona-tab` phải nằm ngang, chia đôi 50/50, cùng một hàng ở 390px. Đo: hai tab có cùng `top` (lệch ≤ 2px) ở 390×844.
4. **Hai thẻ chế độ ở trang chủ**: GIỮ NGUYÊN chữ nhãn "Làm nhanh đăng MXH" và "Edit chuyên sâu Marketing" (ca tự động khớp theo chữ này) và giữ `.home-persona-btn[data-home-persona]` + class `on`. Chỉ đổi dòng phụ cho dễ hiểu: casual → "Gõ một câu, studio dựng luôn video"; marketer → "Dựng xong mở trình chỉnh từng cảnh". Ở ≤ 480px hai thẻ nằm ngang một hàng (2 cột), ẩn dòng phụ để gọn. Đo: ở 390px hai nút cùng `top`; tổng chiều cao cụm ≤ 70px.
5. **Ảnh thẻ nhẹ hơn**: tạo bản thu nhỏ cho 10 ảnh đang dùng ở thẻ nhóm bằng `sips` (rộng 480px, JPEG chất lượng 70) vào `sokinl-ai/web/thumbs/sm/<tên>.jpg` (file MỚI, không xoá/ghi đè ảnh gốc) và cho thẻ nhóm dùng bản nhỏ (`loading="lazy"`, có `width`/`height`). Đo: tổng byte 10 ảnh thẻ ≤ 350 KB; trang chủ không lỗi 404.
6. **Thanh `#routeBar`**: khi hiện, không được che thanh "Chọn kiểu khác" hay tên kiểu; có nút đóng (×) `#routeClose`; tự ẩn khi người dùng bấm chip phong cách khác. Đo: `bottom` của `#routeBar` ≤ `top` của thanh ghim, hoặc thanh ghim tự dời xuống dưới nó.

## Acceptance
- [ ] 4 lệnh `qc=` pass (bộ kiểm của Claude stage a+b+c vẫn 100%; cổng hợp đồng ca tự động pass trên trang mới).
- [ ] RESULT ghi số đo của cả 6 điểm (trước → sau) lấy bằng Chrome thật (`tools/browse.mjs --js` hoặc script tạm trong `.agents/runs/c13-next-d/`).

## Ràng buộc
- Không đổi id/class/chữ mà ca tự động và bộ kiểm bám vào. Không sửa trang cũ, không sửa `sokinl-ai/app/**`. Không xoá ảnh gốc.
- Không dựng video thật. Thời gian tối đa 30 phút.
