# Task: studio-next (E) — thẻ tiến trình nói tiếng người, đồng hồ liền mạch, ETA thật

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=30
risk=normal
approved_by=anh Long (qua Claude, lệnh 13/11/2026)
approved_at=2026-11-13T11:05+07:00
resource=normal
depends_on=c13-next-d
subagents=no
write_scope=sokinl-ai/web/studio-next.html
write_scope=sokinl-ai/web/studio-next.js
write_scope=sokinl-ai/web/studio-next.css
write_scope=tmp/eyes/c13/**
write_scope=.agents/runs/c13-next-e/**
qc=node --check sokinl-ai/web/studio-next.js
qc=git diff --quiet refs/claude/pre-night-20261113 -- sokinl-ai/web/studio-3d-live.html sokinl-ai/web/studio-3d-live.js sokinl-ai/web/studio-3d-live.css
qc=node tools/studio-ci/checks/check-next.mjs --base http://127.0.0.1:4317 --home /studio-next.html --stage c --shots tmp/eyes/c13
qc=node tools/studio-ci/lib/ui-contract.mjs --base http://127.0.0.1:4317 --home /studio-next.html
qc=node .agents/runs/c13-next-e/progress-sim.mjs
-->

## Mục tiêu
Claude vừa dựng một video THẬT trên `studio-next` (project `giai-thich-wi-fi-7-khac-2`, kit tech: viết kịch bản 89 giây + dựng 739 giây, thành công). Luồng chạy đúng, nhưng thẻ tiến trình còn 5 chỗ thô. Sửa thẳng, không brainstorming.

## Quan sát thật (lấy từ DOM lúc đang dựng)
- `#bldHead` in nhãn kỹ thuật: "Đang dựng video · Gate B — UI frames (review-ui, HyperFrames pinned)", "Render + verify (không stamp nếu gate fail)".
- Danh sách bước bị TRÙNG nhãn: `done: Kiểm khuôn nháp, Thu giọng đọc, Khớp phụ đề, Ghép nhạc, Dựng hình · current: Kiểm tra · pending: Dựng hình, Kiểm tra, Xuất MP4`.
- Đồng hồ nhảy lùi: pha viết kịch bản đang "Đã chạy 01:17" thì sang pha dựng lại về "Đã chạy 01:15" (đếm lại từ 0).
- "lâu hơn thường lệ, vẫn đang chạy" hiện ngay từ 02:57, trong khi lần dựng này mất 739 giây là bình thường với kit tech 60 giây.
- Trong lúc viết kịch bản, thẻ hiện tiêu đề mẫu không liên quan: "Vì sao model nhỏ phân loại nhanh và rẻ hơn chatbot lớn" (người dùng gõ câu về Wi-Fi 7).

## Việc phải làm (chỉ trong studio-next.*)
1. **Nhãn bước cho người thường, không trùng**: ánh xạ id bước thật của job (đọc `sokinl-ai/app/kits.mjs` `steps` của các kit và phản hồi `/api/jobs/:id`) sang bộ nhãn cố định, mỗi nhãn chỉ xuất hiện MỘT lần theo đúng thứ tự: `Viết kịch bản → Kiểm kịch bản → Thu giọng đọc → Khớp phụ đề → Ghép nhạc → Dựng khung hình → Duyệt khung hình → Xuất MP4 → Kiểm tra cuối` (kit nào không có bước nào thì bỏ nhãn đó; id lạ thì gom vào nhãn gần nhất, không in nguyên label kỹ thuật). Pha "quickstart/viết kịch bản" và pha "auto-build" phải nằm trong CÙNG một danh sách bước, liền mạch.
2. **`#bldHead` thân thiện**: "Đang dựng video · <nhãn bước hiện tại>" (dùng nhãn ở mục 1). Không còn chữ `Gate`, `HyperFrames`, `review-ui`, `stamp`, `verify`, `(AI)` trong `#bldHead` và `.bld-step`.
3. **Đồng hồ liền mạch**: "Đã chạy mm:ss" tính từ lúc người dùng bấm dựng (bắt đầu pha viết kịch bản) tới hiện tại, không đặt lại khi chuyển pha; tải lại trang giữa chừng thì lấy mốc từ `startedAt` của job sớm nhất của project nếu có.
4. **ETA trung thực**: tổng ETA = ETA viết kịch bản (mặc định 75 giây) + `p50Sec` của `/api/eta?kit=`. Thanh % không được đứng im: trong bước dài (dựng khung hình, xuất MP4) nhích chậm dần theo thời gian tới sát mốc bước kế. Câu "lâu hơn thường lệ, vẫn đang chạy" chỉ hiện khi tổng thời gian vượt `p90Sec` + 75 giây (không có `p90Sec` thì 3 × p50). Dòng phụ cạnh nút "Dựng video" ("Khoảng 2–4 phút") lấy theo cùng số liệu: `khoảng <p50> – <p90> phút` làm tròn lên phút.
5. **Tiêu đề trong thẻ**: khi chưa có kịch bản thật thì hiện đúng câu người dùng gõ (cắt 80 ký tự) thay cho tiêu đề mẫu của kit; có kịch bản thì hiện tiêu đề thật.
6. **Thanh `#routeBar`**: nếu `/api/route` trả `reason` thì thêm dòng nhỏ bên dưới: lý do bằng chữ thường (cắt 140 ký tự).

## Bằng chứng tự động (task này tự viết `.agents/runs/c13-next-e/progress-sim.mjs`)
Script dùng Chrome thật (puppeteer-core như `tools/browse.mjs`), CHẶN mọi request ghi (`POST /api/quickstart`, `/auto-build`, `/schematic`, `/cancel`) và trả lời GIẢ cho đúng luồng: quickstart → job viết kịch bản `running` rồi `done` → auto-build với lần lượt các `currentStep` thật của kit tech (lấy id + label từ `kits.mjs`) → `done`. Đẩy thời gian bằng cách trả lời nhanh (mỗi poll một trạng thái). Kiểm và exit ≠ 0 nếu sai:
(a) suốt quá trình, tập nhãn `.bld-step` không có nhãn trùng; luôn đúng 1 `current` khi đang chạy;
(b) `#bldHead` và `.bld-step` không chứa `Gate|HyperFrames|review-ui|stamp|verify|\(AI\)`;
(c) số giây trong `#bldEta` không bao giờ giảm giữa hai lần đọc liên tiếp;
(d) `aria-valuenow` của `#bldProgress` không bao giờ giảm và kết thúc ở 100;
(e) trước khi có kịch bản, thẻ chứa đúng câu đã gõ và KHÔNG chứa "Vì sao model nhỏ";
(f) kết thúc có `#bldResult`, nút tải khớp ít nhất một selector của ca tự động: `#fcBtnDownload`, `#wsReply a[download][href*=".mp4"]`, `#wsReply a[href*="/file?path="][href*=".mp4"]`.
In bảng PASS/FAIL từng mục. Không tạo project thật, không dựng thật.

## Acceptance
- [ ] 5 lệnh `qc=` pass. RESULT dán bảng PASS/FAIL của `progress-sim.mjs` và danh sách ánh xạ id bước → nhãn.

## Ràng buộc
- Giữ nguyên mọi id/class/chữ mà ca tự động và bộ kiểm bám vào (`#bldHead`, `.bld-project code`, `.bld-fail`, `#bldProgress`, `#bldEta`, `#bldCancel`, `.bld-step[data-state]`, link `/review/rev_…`). Không sửa trang cũ, không sửa `sokinl-ai/app/**`.
- Thời gian tối đa 30 phút.
