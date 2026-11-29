---
loai: quy-trinh
cap_nhat: 2026-11-29
nguon: $WS/AGENTS.md §13 (bản đầy đủ 29/11, tách khỏi always-on cho vừa ngân sách); $WS/.agents/PROTOCOL.md; $WS/.agents/WORKER.md; $WS/.agents/roles/*/CARD.md
chu_so_huu: chi-huy
---
# Cổng quy trình bắt buộc (§13)

Luật gốc là §13 trong `AGENTS.md`; đây là bản đầy đủ, cùng chữ, tách ra cho vừa ngân sách
always-on. Sửa luật thì sửa cả hai nơi.

> Chuyển từ `AGENTS.local.md` lên ngày 03/11/2026, vì luật quy trình phải nằm trong git.
> Clone repo sang máy khác vẫn phải còn. §13 chỉ áp cho chat có người: DSH headless theo
> `.agents/WORKER.md`, trực ca và Team nền theo `.agents/roles/<vai>/CARD.md`.

> Chuyển từ `AGENTS.local.md` lên ngày 03/11/2026, vì luật quy trình phải nằm trong git. Clone repo sang máy khác vẫn phải còn. §13 chỉ áp cho chat có người: DSH headless theo `.agents/WORKER.md`, trực ca và Team nền theo `.agents/roles/<vai>/CARD.md`.

## 13.1 Superpowers (bắt buộc)

- Yêu cầu tạo/xây/sửa một thứ mới (feature, tool, video, campaign, quy trình): gọi `skill brainstorming` **trước khi** write/edit/build/render, kể cả brief rõ hay task nhỏ. Ra design doc (ngắn cho small change, đầy đủ cho project), anh duyệt trước khi build.
- Nhiều bước → `writing-plans`; xong → `verification-before-completion`. Kế hoạch thi công phải tick `- [x]` khi xong bước; plan dùng SDD phải có `<plan>.progress.md`.
- Miễn gate chỉ khi anh nói rõ trong tin nhắn đó ("bỏ qua quy trình", "làm nhanh"). Việc không sáng tạo (đọc, kiểm tra, sửa config) không cần brainstorming.

## 13.2 Handoff theo session (không đè)

- Tên file `.agents/state/HANDOFF-<DSH_SESSION_ID>.md`; cấm tên chung `HANDOFF-chat.md`, tên cũ còn sót thì đổi, không xoá. `HANDOFF-LATEST.md` do `bash tools/chat-handoff.sh new|registry` dựng, không sửa tay.
- Chat mới turn đầu: đọc `HANDOFF-LATEST.md` + file mới nhất, chạy `bash tools/scope-claim.sh status`.
- Cuối chat, hoặc khi context tới WARN/CRIT: `bash tools/chat-handoff.sh new "<tiêu đề>"`, ≤ 60 dòng (trạng thái, đã xong, next, verify, file). Lịch sử run DSH do máy ghi ở `.agents/state/run-ledger.csv`.

## 13.3 Khoá phạm vi khi ghi (chống 2 chat dẫm chân)

- Trước khi ghi một thư mục: `bash tools/scope-claim.sh claim <thư-mục> "<việc>"`. Thấy `BỊ GIỮ` thì **dừng, báo anh**, không ghi đè. Chỉ đọc thì không cần khoá.
- Xong việc: `release <thư-mục>` hoặc `release --all`. Kết thúc chat: `chat-handoff.sh new` tự trả hết khoá. Khoá quá 8h coi là chết, chat khác được tiếp quản.

## 13.4 Giọng trả lời

- Luật giọng nằm ở `~/.dsh/AGENTS.md` (global, DSH tự nạp cho mọi workspace). Kiểm bằng `bash tools/giong-check.sh <file>`.
- Mâu thuẫn: luật workspace (mục 2, mục 11) thắng luật global. Footer context vẫn bắt buộc.

## 13.5 Giao file cho anh

- Hai đường, không chọn một: `present` trong chat (1-4 file, kèm mô tả) và `bash tools/tg.sh file <path> "chú thích"`. Chỉ dùng `present` khi anh đang mở GUI, còn lại thì Telegram.
- File phải nằm trong workspace, không để `/tmp`; ngoại lệ là log tạm đã ghi chú đường dẫn ở `tmp/`. Ảnh kèm markdown inline `![mô tả](đường/dẫn.png)`.

## 13.6 Phân loại luật: file nào giữ gì

`AGENTS.md` (vào git) giữ cách làm, chất lượng, vai trò, cổng kiểm, quy trình; phép thử là clone sang máy khác còn đúng không. `AGENTS.local.md` (gitignored) giữ đường dẫn tuyệt đối, ngưỡng token, skill đã cài, endpoint local. Luật quy trình mới phải vào `AGENTS.md` (cần anh duyệt), không nằm lại local.


Liên quan: [[chuan-harness]] · [[giao-viec-dsh]] · [[bao-cao-va-ban-giao]] · [[vung-cam]].
