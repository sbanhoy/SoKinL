---
loai: quy-trinh
cap_nhat: 2026-11-27
nguon: $WS/AGENTS.md §0, §10, §13.2; $WS/.agents/result.schema.json; $WS/.agents/PROTOCOL.md §3, §6; $WS/.agents/WORKER.md
chu_so_huu: claude-team-pc
---
# Báo cáo và bàn giao

## RESULT (mỗi task DSH)
Nguồn sự thật: `$WS/.agents/result.schema.json` (RESULT v2).
- `RESULT.json` bắt buộc: `status` (`done|failed|blocked`), `files`, `qc` (≥1 phần tử `{cmd,status}`, thêm `evidence`).
- `lech_spec` (≤10 mục): schema để tùy chọn, nhưng `WORKER.md` và AGENTS.md §10 bắt DSH luôn ghi (mảng rỗng nếu không lệch).
- Tùy chọn: `summary` (≤600 ký tự), `assumptions`, `risks`, `needs_user`, `next`.
- `RESULT.md` (≤40 dòng) có mục **Lệch spec**; không lệch thì ghi đúng chữ `không`.
- Vị trí: `$WS/.agents/runs/<id>/RESULT.md` + `QC.json`.
- Hợp đồng RESULT thiếu hoặc sai: wrapper tự ghi RESULT `failed` (`tools/night/fallback-result.mjs`); bản sai đổi tên `RESULT.invalid.json`, không xoá.

## Độ dài
- Báo cáo DSH ≤150 dòng. RESULT.md đọc ≤40 dòng.
- Báo anh 1 lần mỗi task, ≤12 dòng.
- Câu ngắn. Đường dẫn thật. Bằng chứng nhìn được (ảnh, số đo).

## Chưa kiểm thì nói thẳng
- Chưa mở trình duyệt thật, chưa chạy lại `qc=`, chưa nghe tiếng: ghi "chưa nghiệm thu". Không ghi "xong".
- Video: có MP4 + sha256 + `QC.json` + anh đã nghe.
- UI web: mở trình duyệt thật bấm thử + ảnh `tmp/eyes/*.png` + JSON kiểm. curl và `/health` 200 không phải bằng chứng.
- Render có phiên bản: `<id>.vN-<nhãn>.mp4`. Nói rõ bản nào là bản giao, bản nào là mốc.

## Handoff cuối phiên chat
- `bash tools/chat-handoff.sh new "<tiêu đề>"`, ≤60 dòng, ghi: trạng thái, đã xong, next, verify, file.
- File: `$WS/.agents/state/HANDOFF-<DSH_SESSION_ID>.md`. Cấm tên chung `HANDOFF-chat.md`.
- `HANDOFF-LATEST.md` là bảng 8 phiên gần nhất, máy dựng, không sửa tay.
- Trả hết khoá `scope-claim` (`release --mine`). Bàn giao trả khoá bằng `release --mine`, tức khoá của **mọi danh tính của chat này**, không chỉ đúng một chuỗi. Thứ tự SID: `DSH_SESSION_ID` → `session-cc-<8 ký tự đầu CLAUDE_CODE_SESSION_ID>` (chat Claude Code quên đặt biến vẫn có SID ổn định qua các shell) → `session-<giờ>` kèm cảnh báo stderr. Khoá của thư mục bắt đầu bằng dấu chấm (`.agents/*`, slug `.agents__...`) nay cũng được trả và cũng hiện trong `status` (27/11 có 15 khoá mồ côi vì hai gốc này).
- Lịch sử run DSH do máy ghi ở `.agents/state/run-ledger.csv`.

## Gậy chỉ huy (P2.1)
- Gậy là `$WS/.agents/state/baton.json` dạng `{holder, until}`: tại một thời điểm chỉ một bên giao việc cho DSH.
- Lệnh: `node tools/brain/baton.mjs take|renew|release|status --as <tên>` (đường thoát 0 xong · 1 bị giữ · 2 tham số sai · 3 khoá bận).
- Im 30 phút thì gậy tự nhả (hết hạn = trống); `renew` sau khi mất gậy phải `take` lại.
- `chat-handoff.sh new` tự nhả gậy của chat (`BATON_AS`, mặc định `chi-huy`), lỗi baton chỉ cảnh báo chứ không chặn bàn giao.
- `run-task.sh` v2 đọc gậy khi nhận việc (hiện chỉ cảnh báo; `RUNTASK_ENFORCE=1` mới chặn thật).

## Cổng bản đồ (từ 26/11, plan `docs/superpowers/plans/2026-11-26-cong-ban-do.md`)
- `chat-handoff.sh new` CHẶN khi 8 giờ qua có file hệ thống đổi (`tools/`, `sokinl-ai/`, `kits/`, `hypit-lab/`, `.agents/config/`, PROTOCOL/WORKER/MODEL-ROUTING/task-template, `AGENTS.md`; trừ test, fixtures, `tools/night/checks`) mà `map/` không đổi gì. Máy in gợi ý ghi chú cần sửa.
- Cách qua: sửa ghi chú liên quan (đổi `cap_nhat`, chạy `python3 tools/map-lint.py map`), hoặc `--map-ok "<lý do>"` khi thật sự không có gì cần ghi. Lý do được chép vào file handoff.
- Lúc bàn giao, graphify tự dựng lại nếu code đổi sau lần dựng cuối. Lỗi graphify chỉ cảnh báo, không chặn.
- Hằng ngày `sre-daemon` tự quét ghi chú cũ ra `.agents/state/map-stale.md`; bảng `HANDOFF-LATEST` có dòng "Bản đồ cũ: N ghi chú". Chat mới thấy dòng đó thì sửa ghi chú trước khi nhận việc mới.
- Task DSH đổi hệ thống: quản lý ghi `map_note=<ghi chú>` trong meta và thêm ghi chú đó vào `write_scope`.
- Kiểm tay: `node tools/map-gate.mjs check` (0 sạch, 1 thiếu map) · `node tools/map-gate.mjs stale`.

## Giao file cho anh
- `present` trong chat (1–4 file kèm mô tả) và `bash tools/tg.sh file <path> "chú thích"`. File nằm trong workspace, không để `/tmp`.

## Sổ và chi phí
- Sổ chạy: `run-ledger.csv`, `token-usage.csv`, `llm-usage.jsonl`, `spend-log.jsonl`.
- Ghi `get_usage` (hạn mức Claude) đầu và cuối phiên.
- Báo chi phí tăng nhanh ngay.

## Brief và báo cáo tuần
- Brief sáng: `.agents/reports/brief-<ngày>.md` (ca đêm).
- Báo cáo tuần: 1 artifact vẽ từ sổ (kế hoạch, chưa có).
- Kiểm ngẫu nhiên mỗi tuần: mở lại 1 RESULT "xanh".
- Sau sự cố S1/S2: 5 dòng vào `.agents/reports/incidents.md`.

Liên quan: [[giao-viec-dsh]], [[r0-r3]], [[chi-huy]].
