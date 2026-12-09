# PHIEU-PRO-03: bản Pro (một trong 3 bản từ một clip)

- **Model và effort (anh Long lệnh 08/12/2026): Claude Opus 5.5, effort `high` (cao).** Chỉ huy không đặt được model của phiên Pro; anh chọn trong app lúc mở phiên. Dòng đầu `BAO-CAO-PRO-03.md` ghi model + effort đang chạy thật; khác lệnh thì dừng và báo anh.
- Bậc R1. Mốc cha `M1208-KALLAWAY` (training skill `dsh-talking-head`). Chỉ huy: Claude Team (Sonnet điều phối).
- Đầu phiên: `get_usage` (xác nhận `plan: Pro`, ghi % tuần và % cửa sổ 5 giờ vào báo cáo); đọc `map/00-bat-dau.md`, rồi `work/2026-12-08-mth-3ban/BRIEF.md`, rồi `skills/minimal-talking-head/SKILL.md` + `HANDOFF.md`.

## Việc
Dựng MỘT bản video dọc 9:16 từ `work/2026-12-08-mth-3ban/nguon/VID_20261208_232341.mp4` theo skill `dsh-talking-head`, phần GU của P1→P4 (cấp 1 + cấp 2 trong BRIEF), phần cơ khí giao DSH qua phiếu (xem dòng «Phân việc» dưới), dừng chờ anh ở D2, D5, D6 như skill §4 (D1 và nhánh anh đã chọn, xem hai dòng dưới).
- **Nhánh: `minimal` gốc (anh Long chọn 09/12, nguyên văn «Nhánh gốc»):** không FS-T, không cắt thẳng A-roll → FS-T; theo luật nhánh gốc trong `SKILL.md`. Mỗi FS và B-roll vẽ bằng mã vẫn mang ≥ 1 trong 17 hiệu ứng (SKILL P2.3, anh chốt 07/12 và 08/12). B-roll nguồn `claude-ve` (Claude viết mã riêng từng cảnh); `gemini-flow` chỉ khi anh duyệt credit.
- Thư mục việc `J = work/2026-12-08-mth-3ban/pro/`. Dữ kiện chung ở `../nguon/` (cờ `S0-XONG` do DSH làm; chưa có thì chờ hoặc tự chạy bước thiếu trong J). Ghi vào `skills/minimal-talking-head/` theo §16: `scope-claim` trước, một render mỗi lúc (`bash tools/core/render-lock.sh status`), không xoá file, bản cũ giữ bằng hậu tố.
- **D1 đã chọn** (anh Long, 09/12, trả lời «1»: nền kem sáng + nhấn vàng chuyển sắc như video tác giả): chỉ huy đã ghi dòng `D1:` + lời anh vào `pro/work/look.md`; không sửa dòng đó. Em đo 4 token màu + màu phụ từ khung tác giả (SKILL P2.1) rồi ghi tiếp vào file, kèm nguồn đo. Vẫn dừng chờ anh ở KB, D2, D5, D6.
- **Phân việc (AGENTS.md §0.1, anh Long nhắc 09/12): Pro làm phần gu, DSH làm phần cơ khí.**
  - **Pro tự làm (gu):** chọn lời (KB), `nhip_*.json`, token màu, bảng cảnh P2, thiết kế FS và B-roll, viết mã Remotion và mã cảnh riêng, mẫu `QC.md`, soi lưới khung bằng mắt, đóng gói D2/D5/D6.
  - **Pro KHÔNG tự chạy** `ffmpeg`, `whisper`, `p1*`/`p4*`, `render-*.sh`, `remotion render`, chạy bộ kiểm hàng loạt, xuất lưới, kể cả khi cổng `tools/hooks/opus-co-khi-gate.sh` hỏi anh và anh gật (cổng chỉ chặn khi quên, không phải giấy phép). Mọi việc đó viết thành phiếu DSH (mẫu `.agents/task-template.md` và `.agents/tasks/kin2-p2b-mep-em.md`, bộ kiểm viết TRƯỚC, `write_scope` hẹp) vào `J/tasks/<id>.md` và để 1 dòng ở `.agents/inbox/claude/TU-PRO-2026-12-08-03.md` cho chỉ huy giao DSH. Pro không cầm gậy, không giao DSH.
  - **Một chỗ DSH không làm được:** lệnh phải chạy BÊN TRONG `skills/minimal-talking-head/` (§16 cấm DSH chạy ở đó, ví dụ `render/p3l2_render.sh`). Pro ghi sẵn đúng lệnh vào phiếu; chỉ huy hoặc Pro (có quyền §16) chạy đúng lệnh đó, vẫn qua cổng và anh bấm duyệt. Không dùng đường này cho ffmpeg, whisper hay bộ kiểm: DSH làm bằng script trong `J/`.
- Ghi `J/status.md` sau mỗi bước (chạm hạn mức 5 giờ thì chat khác tiếp được).
- Ổ đĩa chỉ còn ~8,8 GiB: `df -h .` trước file lớn, dưới 4 GiB thì dừng (BRIEF luật 8).

## Nộp
`work/2026-12-08-pro/BAO-CAO-PRO-03.md` (≤ 40 dòng: model + effort thật, hạn mức đã tốn, file ra + sha256, bộ kiểm + kết quả, lệch + lý do, thời gian) và 1 dòng `.agents/inbox/claude/TU-PRO-2026-12-08-03.md`. Chưa kiểm thì ghi «chưa nghiệm thu». Chỉ huy tự kiểm lại bằng số, không tin chữ «xong».
