# Task: studio-next (A) — một câu ra video, URL/history, lối vào dự án, video gần đây

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=normal
approved_by=anh Long (qua Claude, lệnh 13/11/2026 — xem .agents/inbox/claude/LENH-ANH-LONG-2026-11-13.md)
approved_at=2026-11-13T06:30+07:00
resource=normal
depends_on=
subagents=no
write_scope=sokinl-ai/web/studio-next.html
write_scope=sokinl-ai/web/studio-next.js
write_scope=sokinl-ai/web/studio-next.css
write_scope=tmp/eyes/c13/**
write_scope=.agents/runs/c13-next-a/**
qc=node --check sokinl-ai/web/studio-next.js
qc=git diff --quiet refs/claude/pre-night-20261113 -- sokinl-ai/web/studio-3d-live.html sokinl-ai/web/studio-3d-live.js sokinl-ai/web/studio-3d-live.css
qc=node tools/studio-ci/checks/check-next.mjs --base http://127.0.0.1:4317 --home /studio-next.html --stage a --shots tmp/eyes/c13
-->

## Mục tiêu
Người dùng gõ MỘT câu ở trang chủ, bấm MỘT nút, là studio tự chọn kiểu, tự vào trang dựng và tự bắt đầu dựng. Hiện tại phải 4 cú bấm, gõ lại câu, và sinh 2 project trùng. Thiết kế đã được Claude duyệt thay anh Long: KHÔNG cần brainstorming/design doc, thi công thẳng theo spec này.

## Cách làm an toàn (bắt buộc)
- KHÔNG sửa `studio-3d-live.html|js|css` (đó là trang đang chạy và là đường lùi). Tạo bản mới bằng cách SAO CHÉP:
  `studio-3d-live.html → studio-next.html`, `studio-3d-live.js → studio-next.js`; thêm `studio-next.css` (chỉ chứa luật mới/ghi đè, nạp SAU các CSS cũ). `studio-next.html` nạp `studio-next.js` + `studio-next.css`, giữ đúng cơ chế `?v=` đang dùng cho file tĩnh. Kiểm `sw.js`: nếu service worker có danh sách cache theo tên file thì KHÔNG sửa `sw.js` trong task này, chỉ ghi nhận vào RESULT.
- Trang mới mở ở `http://127.0.0.1:4317/studio-next.html` (server phục vụ file tĩnh từ đĩa, không cần restart, không sửa `app/`).
- Không gọi API tạo project/dựng video khi tự kiểm. Dùng chế độ `?dry=1` mô tả bên dưới.

## Việc phải làm (trong studio-next.*)
1. **Chế độ dry cho kiểm thử**: nếu URL có `dry=1` thì hàm dựng ở trang kit (`runBuild` trong `bindWorkspaceControls`) KHÔNG gọi mạng; thay vào đó đặt `document.body.dataset.dryBuild = JSON.stringify({ kit, prompt, files: <số tệp>, auto: <true nếu được gọi tự động từ trang chủ, false nếu người bấm> })` rồi dừng. Tham số `dry` phải được giữ khi chuyển màn trong trang.
2. **Một câu → dựng luôn** (chế độ `casual`, tức "Làm nhanh"): sửa `sayVideo()`:
   - Không gọi `/api/quickstart` ở trang chủ nữa (tránh project trùng). Chọn kit: thử `POST /api/route` body `{prompt, hasFiles}` (endpoint này sẽ có sau; nếu trả lỗi/404 thì im lặng dùng `guessKitFor(v)`). Nhận `kit` từ `data.kit`.
   - Chuyển sang trang kit: `render(kit)` nhưng MANG THEO câu đã gõ + tệp đã đính (`pendingFiles`) — hiện `render()` đang xoá chúng (xem `bindJump`, đoạn xoá `pendingFiles` và `localStorage sokinlDraft:<kit>`). `#wsPrompt` phải có sẵn đúng câu người dùng gõ.
   - Nếu kit không cần ảnh (`okNoAsset`) HOẶC người dùng đã đính ≥ 1 tệp: tự gọi đúng đường dựng của nút `#wsBuild` (cùng hàm, đánh dấu `auto:true`), cuộn `#wsReply` vào tầm nhìn. Chỉ MỘT project được tạo (do `runBuild`).
   - Nếu kit cần ảnh mà chưa có tệp: KHÔNG tự dựng; hiện khối `#needAssets` ngay trên ô nhập, chữ: "Kiểu «<tên kit>» cần 3–5 ảnh thật của bạn. Thêm ảnh rồi bấm Dựng video." kèm nút "Chọn kiểu khác" (về trang chủ, giữ câu đã gõ trong `#say`).
   - Ở trang kit, khi đi từ ô nhập trang chủ, hiện thanh `#routeBar`: "Studio đã chọn kiểu «<tên kit>» cho câu của bạn." + nút `#routeChange` ("Đổi kiểu") quay về trang chủ, giữ nguyên câu trong `#say`.
   - Chế độ `marketer` ("Edit chuyên sâu"): giữ hành vi hiện tại (tạo Project rồi hiện link), không đổi.
3. **URL + history**: mở kit thì `history.pushState` với `?type=<kit>` (giữ các tham số khác như `dry`, `mode`); về trang chủ thì URL bỏ `type`. Thêm `popstate` để nút Back/Forward của trình duyệt chuyển đúng màn (Back từ trang kit về trang chủ, KHÔNG rời site). Lần nạp đầu dùng `replaceState`. Khi một video dựng xong: `replaceState` thêm `&project=<id>`.
4. **Lối vào dự án**: đầu trang thêm link `a.hdr-link` chữ "Video của tôi" trỏ `/advanced.html` (và một link "Kiểu video" cuộn tới danh mục). Trên 390px vẫn thấy được, không tràn ngang.
5. **Video gần đây**: khối `#recentStrip` trên trang chủ (ngay dưới khung nhập), tiêu đề "Video gần đây của bạn". Dữ liệu CHỈ từ `localStorage` khoá `sokinlRecent` (mảng tối đa 6 `{id, kit, title, ts, state}`); KHÔNG lấy từ `/api/projects` (trang công khai, không lộ dự án người khác). Mỗi mục là `a.recent-item[data-project="<id>"]` trỏ `?type=<kit>&project=<id>`, hiện tiêu đề (≤ 60 ký tự), tên kiểu, trạng thái (đang dựng / xong / lỗi), thời gian tương đối. Rỗng thì ẩn hẳn khối (`hidden`). `runBuild` ghi một mục khi tạo project và cập nhật `state` khi xong/lỗi.
6. Giữ nguyên MỌI selector mà ca tự động bám vào (xem `.agents/reports/claude-2026-11-13/ux-audit.md` mục 3): `.home-persona-btn[data-home-persona]` (bấm phải nhận class `on` hoặc `aria-pressed="true"`), `button.vcard[data-open]`, `.krow[data-open]`, nút chữ đúng "Danh sách", `#wsPrompt`, `#wsFileInput`, `#wsFileList`, `#wsBuild`, `#wsReply`, `.bld-project code`, `#bldHead`, `.bld-fail`, `.su-persona-tab[data-persona-mode]` (class `on`), các link tải MP4.

## Acceptance (đo được)
- [ ] 3 lệnh `qc=` pass. Lệnh thứ 3 là bộ nghiệm thu độc lập của Claude (26 kiểm tra stage a) — KHÔNG được sửa file `tools/studio-ci/checks/check-next.mjs`; fail thì sửa giao diện cho tới khi pass (tối đa 2 vòng sửa lớn, sau đó ghi `status=failed` kèm dòng FAIL).
- [ ] Ảnh `tmp/eyes/c13/next-home-1440.png`, `next-flow-1440.png`, `next-home-390.png` do bộ kiểm sinh ra; tự mở xem bằng `read_image` 2 ảnh desktop để chắc không vỡ bố cục, ghi nhận xét 1 dòng/ảnh vào RESULT.
- [ ] Chữ tiếng Việt đúng dấu; không thêm thư viện ngoài; không sửa file ngoài `write_scope`.

## Ràng buộc
- Không sửa `sokinl-ai/app/**`, `advanced.html`, `app.js`, `tools/**`. Không bấm dựng thật, không tạo project trên máy live.
- Không cần `scope-claim` cho 3 file mới (chưa ai giữ); vẫn chạy `bash tools/scope-claim.sh claim sokinl-ai/web "c13 studio-next"` đầu task và `release` cuối task.
- Thời gian tối đa 45 phút.
