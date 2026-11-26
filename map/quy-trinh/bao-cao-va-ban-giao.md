---
loai: quy-trinh
cap_nhat: 2026-11-26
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
- Trả hết khoá `scope-claim` (`release --all`).
- Lịch sử run DSH do máy ghi ở `.agents/state/run-ledger.csv`.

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
