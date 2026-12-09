# Task: studio-next (E2) — thẻ tiến trình: nhãn tiếng người, đồng hồ liền mạch, ETA đúng (SỬA NHỎ, không tái cấu trúc)

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=30
risk=normal
approved_by=anh Long (qua Claude, lệnh 13/11/2026)
approved_at=2026-11-13T11:25+07:00
resource=normal
depends_on=c13-next-d
subagents=no
write_scope=sokinl-ai/web/studio-next.html
write_scope=sokinl-ai/web/studio-next.js
write_scope=sokinl-ai/web/studio-next.css
write_scope=tmp/eyes/c13/**
write_scope=.agents/runs/c13-next-e2/**
qc=node --check sokinl-ai/web/studio-next.js
qc=git diff --quiet refs/claude/pre-night-20261113 -- sokinl-ai/web/studio-3d-live.html sokinl-ai/web/studio-3d-live.js sokinl-ai/web/studio-3d-live.css
qc=node tools/studio-ci/checks/check-progress.mjs --base http://127.0.0.1:4317 --home /studio-next.html
qc=node tools/studio-ci/checks/check-next.mjs --base http://127.0.0.1:4317 --home /studio-next.html --stage c --shots tmp/eyes/c13
qc=node tools/studio-ci/lib/ui-contract.mjs --base http://127.0.0.1:4317 --home /studio-next.html
-->

## Bối cảnh
Lần chạy trước của việc này (task `c13-next-e`) bị ngắt giữa chừng vì lên kế hoạch tái cấu trúc cả `runBuild/poll`. LẦN NÀY: **sửa nhỏ nhất, KHÔNG tái cấu trúc, KHÔNG gộp hàm, KHÔNG đổi luồng poll**. Suy nghĩ ngắn; làm xong mục nào chạy `node --check` mục đó. Tổng thay đổi mong đợi dưới ~120 dòng. Không cần brainstorming.

Quan sát thật khi Claude dựng video thật trên `studio-next` (kit tech): `#bldHead` in "Gate B — UI frames (review-ui, HyperFrames pinned)"; danh sách bước trùng nhãn ("Dựng hình", "Kiểm tra" xuất hiện 2 lần); đồng hồ "Đã chạy" đếm lại từ 0 khi chuyển từ pha viết kịch bản sang pha dựng; "lâu hơn thường lệ" hiện từ 02:57; lúc viết kịch bản thẻ hiện tiêu đề mẫu "Vì sao model nhỏ phân loại nhanh…" thay vì câu người dùng gõ.

## Việc phải làm (chỉ trong studio-next.js, thêm hàm nhỏ + sửa đúng chỗ gọi)
1. Thêm 3 hàm THUẦN ở phạm vi module và phơi ra `window.__studioNextTest = { friendlySteps, friendlyHead, etaText }`:
   - `friendlySteps(rawSteps)`: vào `[{id, label, state}]` (`state`: `done|running|pending|failed|error`, đúng dạng bước mà job trả về + bước viết kịch bản đứng đầu), ra `[{label, state}]` với `state` ∈ `done|current|pending`. Ánh xạ theo `id` (và theo từ khoá trong `label` khi id lạ) về bộ nhãn cố định, THEO THỨ TỰ NÀY, mỗi nhãn tối đa một lần: `Viết kịch bản`, `Kiểm kịch bản`, `Thu giọng đọc`, `Khớp phụ đề`, `Ghép nhạc`, `Dựng khung hình`, `Duyệt khung hình`, `Xuất MP4`, `Kiểm tra cuối`. Gợi ý nhóm: quickstart/draft/script/plan/build → Viết kịch bản; validate/gateA/review-script/check/facts → Kiểm kịch bản; voice/vo/tts/transcribe → Thu giọng đọc; align/words/caption/srt → Khớp phụ đề; music/sfx/beats/audio/sync → Ghép nhạc; timeline/snapshots/capture/route/geo/scene → Dựng khung hình; gateB/review-ui/aiReview/gate → Duyệt khung hình; render/encode/export → Xuất MP4; deliver/qc/package/poster → Kiểm tra cuối; còn lại → nhãn của bước liền trước (đầu danh sách thì `Viết kịch bản`). Nhiều bước thô chung một nhãn thì gộp: có bước nào `running/failed/error` → `current`; tất cả `done` → `done`; còn lại `pending`. Chuẩn hoá cuối: đúng MỘT `current` (bước `current` đầu tiên; nếu không có bước nào đang chạy và chưa xong hết thì nhãn đầu tiên chưa `done` là `current`), mọi nhãn trước nó `done`, sau nó `pending`. Đọc `steps` trong `sokinl-ai/app/kits.mjs` để phủ id thật của 41 kit.
   - `friendlyHead(rawStep)`: trả `"Đang dựng video · <nhãn thân thiện của bước đó>"`.
   - `etaText(elapsedSec, eta)`: `eta = {p50Sec, p90Sec}` (có thể thiếu). Tổng dự kiến = 75 + (p50Sec || 150). Ngưỡng chậm = 75 + (p90Sec || 3 × (p50Sec || 150)). Trả `"Đã chạy mm:ss · còn khoảng N phút"` (N ≥ 1, làm tròn lên phút của phần còn lại so với tổng dự kiến; đã vượt tổng dự kiến nhưng chưa quá ngưỡng chậm → `"Đã chạy mm:ss · sắp xong"`); quá ngưỡng chậm → `"Đã chạy mm:ss · lâu hơn thường lệ, vẫn đang chạy"`.
2. Dùng 3 hàm đó ở chỗ đang vẽ `.bld-step`, `#bldHead`, `#bldEta` (kể cả nhánh `demo=progress`). Không đổi id/class.
3. Đồng hồ liền mạch: ghi mốc thời gian MỘT lần lúc người dùng bấm dựng (bắt đầu pha viết kịch bản) vào một biến module; mọi chỗ tính "Đã chạy" dùng mốc đó; KHÔNG đặt lại khi chuyển sang pha auto-build hay khi bấm "Thử lại".
4. Trong thẻ tiến trình: khi chưa có kịch bản thật thì hiện đúng câu người dùng gõ (cắt 80 ký tự) thay tiêu đề mẫu của kit; thẻ `demo=progress` cũng không được hiện "Vì sao model nhỏ…".
5. Dòng phụ cạnh nút dựng: `Khoảng A–B phút · miễn phí` với A = làm tròn lên phút của (75 + p50Sec), B = làm tròn lên phút của (75 + p90Sec); không có số liệu thì "Khoảng 3–8 phút".

## Acceptance
- [ ] 5 lệnh `qc=` pass. `check-progress.mjs` do Claude viết (9 kiểm tra, chạy ánh xạ nhãn trên bước thật của cả 41 kit) — KHÔNG sửa file kiểm; fail thì sửa hàm cho tới khi pass (tối đa 2 vòng).
- [ ] RESULT ghi bảng ánh xạ id → nhãn và số dòng đã thêm/sửa.

## Ràng buộc
- Không tái cấu trúc, không đổi luồng poll/resume, không sửa trang cũ, không sửa `sokinl-ai/app/**`, không dựng thật. Thời gian tối đa 30 phút.
