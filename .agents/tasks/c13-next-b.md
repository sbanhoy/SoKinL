# Task: studio-next (B) — trang kit gọn, nút dựng ở màn đầu, tiến trình có % + ETA + huỷ, kết quả rõ

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=normal
approved_by=anh Long (qua Claude, lệnh 13/11/2026 — xem .agents/inbox/claude/LENH-ANH-LONG-2026-11-13.md)
approved_at=2026-11-13T07:00+07:00
resource=normal
depends_on=c13-next-a
subagents=no
write_scope=sokinl-ai/web/studio-next.html
write_scope=sokinl-ai/web/studio-next.js
write_scope=sokinl-ai/web/studio-next.css
write_scope=tmp/eyes/c13/**
write_scope=.agents/runs/c13-next-b/**
qc=node --check sokinl-ai/web/studio-next.js
qc=git diff --quiet refs/claude/pre-night-20261113 -- sokinl-ai/web/studio-3d-live.html sokinl-ai/web/studio-3d-live.js sokinl-ai/web/studio-3d-live.css
qc=node tools/studio-ci/checks/check-next.mjs --base http://127.0.0.1:4317 --home /studio-next.html --stage b --shots tmp/eyes/c13
-->

## Mục tiêu
Trang kit hiện có 16–18 điều khiển trước ô nhập, nút dựng nằm ở 2,8 màn hình bên dưới, đầy thuật ngữ (Playbook, Project, đóng gói), thẻ ý tưởng hiện rỗng, chờ dựng không có %, không ETA, không huỷ. Task này làm trang kit của `studio-next` thành: nhìn là gõ, gõ là dựng, chờ là biết còn bao lâu. Thiết kế đã được Claude duyệt: thi công thẳng, không brainstorming.

## Việc phải làm (chỉ trong studio-next.*; trang cũ không đụng)
1. **Bố cục trang kit** (`viewTypeWorkspace`): thứ tự từ trên xuống
   (a) thanh quay lại + tên kiểu + 1 dòng mô tả + 3 nhãn (tỉ lệ · thời lượng · cần ảnh hay không);
   (b) **khung soạn** ngay dưới: `#wsPrompt` (ô nhiều dòng, tự focus, placeholder là ví dụ thật của kit), hàng đính tệp gọn (`#wsFileInput`, `#wsFileList`; kit cần ảnh thì vùng thả tệp mở sẵn, kit không cần thì chỉ là nút "Thêm ảnh/clip"), hai tab chế độ `.su-persona-tab` dạng nút gạt nhỏ, nút chính `#wsBuild` chữ **"Dựng video"** + dòng phụ "Khoảng <ETA> · miễn phí";
   (c) `#wsReply` ngay dưới nút;
   (d) trên màn ≥ 1024px: hai cột, cột phải là video mẫu của kit (ghim khi cuộn), cột trái là khung soạn. Dưới 1024px: video mẫu nằm dưới khung soạn.
   (e) MỌI thứ còn lại gập vào các khối `<details class="ws-adv">` ĐÓNG mặc định, theo thứ tự: "Gợi ý ý tưởng", "Công thức kịch bản", "Phong cách hình ảnh", "Thông tin sản phẩm" (nếu kit có các ô tên/giá/đơn vị/kênh), "Lưu và mở dự án từ máy bạn", "Cần chuẩn bị gì · Cách làm", "Góp ý cho kiểu video này". Lựa chọn bên trong vẫn hoạt động như cũ (giá trị mặc định giữ nguyên khi người dùng không mở).
   Yêu cầu đo được: ở 1440×900, khi mở `?type=tech`, cả `#wsPrompt` và `#wsBuild` nằm trọn trong màn đầu; ở 390×844 `#wsBuild` ghim đáy như hiện tại.
2. **Lời lẽ cho người thường**: "Tạo Video & Đóng Gói Project Riêng" → "Dựng video"; "Project" → "dự án"; "Playbook" → "Công thức kịch bản"; "Kit Visual Style" → "Phong cách hình ảnh"; bỏ chữ "đóng gói". Khối "Thẻ Ý Tưởng Tức Thì": chỉ hiện thẻ nào có nội dung thật; không còn thẻ nào thì ẩn cả khối (hiện đang in `“”` và "Hook:" trống).
3. **Thẻ tiến trình** trong `#wsReply` khi đang dựng (giữ `#bldHead`, `.bld-project code`, `.bld-fail`, link `/review/rev_…` đúng như cũ vì ca tự động đọc):
   - danh sách bước `.bld-step` (ví dụ: Viết kịch bản → Thu giọng đọc → Ghép nhạc → Dựng hình → Kiểm tra → Xuất MP4; lấy theo bước thật mà job trả về, đọc `app/jobs.mjs`/phản hồi `/api/jobs/:id` để ánh xạ), mỗi bước `data-state="done|current|pending"`, luôn đúng 1 bước `current` khi đang chạy;
   - thanh `#bldProgress` (`role="progressbar"`, `aria-valuemin=0`, `aria-valuemax=100`, `aria-valuenow`): % = số bước xong/tổng bước, trong một bước thì nhích dần theo thời gian (không vượt mốc bước kế);
   - `#bldEta`: "Đã chạy mm:ss · còn khoảng N phút" — ETA lấy từ `GET /api/eta?kit=<id>` (`p50Sec`); endpoint chưa có/lỗi thì dùng 150 giây; quá ETA thì ghi "lâu hơn thường lệ, vẫn đang chạy";
   - nút `#bldCancel` ("Huỷ"): hỏi xác nhận, gọi `POST /api/jobs/<id>/cancel`, rồi hiện "Đã huỷ" + nút "Dựng lại";
   - lỗi: thẻ `.bld-fail` nói bằng tiếng người (bước nào hỏng, làm gì tiếp), nút "Thử lại" (dùng cơ chế tự cứu/resume sẵn có nếu có) và "Dựng lại từ đầu".
4. **Chế độ demo cho nghiệm thu giao diện** (không gọi mạng): `?type=<kit>&demo=progress` vẽ thẻ tiến trình ở trạng thái mẫu (bước 3/6 đang chạy, 42%, đã chạy 01:05, còn khoảng 2 phút); `&demo=fail` vẽ thẻ lỗi mẫu. Chỉ là dựng DOM bằng cùng hàm render với dữ liệu giả.
5. **Thẻ kết quả** khi dựng xong: video phát được ngay; nút chính "Tải MP4" (giữ nguyên selector tải hiện có); nút phụ "Chỉnh sửa chi tiết" (mở trình dựng `/review/rev_<id>` như link cũ), "Dựng bản khác" (giữ câu, cho sửa rồi dựng lại), "Sao chép liên kết" (`#bldShare`, chép URL có `?type=&project=`). Ghi chú nhỏ: "Video lưu tạm trên máy chủ — hãy tải về máy bạn." (project là tạm, có hạn).
6. **Video gần đây** (đã làm ở task A): mục nào `GET /api/projects/<id>` trả 404 thì hiện mờ + nhãn "đã hết hạn lưu".

## Acceptance
- [ ] 3 lệnh `qc=` pass (bộ kiểm của Claude stage a+b; KHÔNG sửa file kiểm).
- [ ] Tự soi bằng `read_image` 3 ảnh do bộ kiểm chụp: `tmp/eyes/c13/next-kit-1440.png`, `next-kit-390.png`, `next-progress-1440.png` → ghi 1 dòng nhận xét/ảnh (bố cục cân, không chồng chữ, không tràn).
- [ ] Chạy thêm `bash tools/impeccable-agent.sh check sokinl-ai/web/studio-next.html` và ghi kết quả vào RESULT (FAIL do nợ cũ của trang gốc thì liệt kê, không cần sửa hết; lỗi do task này gây ra thì phải sửa).
- [ ] Hợp đồng ca tự động giữ nguyên (stage a kiểm lại).

## Ràng buộc
- Không sửa `sokinl-ai/app/**`, `advanced.html`, `app.js`. Không dựng video thật khi tự kiểm (dùng `dry=1` và `demo=`).
- Không thêm thư viện. Tôn trọng `prefers-reduced-motion`. Chữ tiếng Việt đúng dấu.
- Thời gian tối đa 45 phút.
