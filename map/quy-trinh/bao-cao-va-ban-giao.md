---
loai: quy-trinh
cap_nhat: 2026-12-21
nguon: $WS/AGENTS.md §0, §10, §13.2; $WS/.agents/result.schema.json; $WS/.agents/PROTOCOL.md §3, §6; $WS/.agents/WORKER.md; ghi chú 28/11: chuyển luật auto-archive house-review từ AGENTS.local.md trước khi dọn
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

## Nghiệm thu bằng trình duyệt thật (luật cứng 2026-11-09, chi tiết của `AGENTS.md` §15)

Báo "xong" chỉ được tính khi **đã mở trình duyệt bấm thử như người dùng thật**. Script terminal, curl, unit test, `/health` 200 đều **không** phải bằng chứng.

- Công cụ tối thiểu: `node tools/browse.mjs <url> <out.png> [--wait 3000] [--click "sel"] [--js "expr"]` (Chrome thật qua puppeteer-core trong `hypit-lab/probe/node_modules`) hoặc Chrome thật của máy. Ảnh chụp để trong `tmp/eyes/`.
- Checklist bắt buộc cho mọi thay đổi UI `studio.sokinl.io.vn`:
  1. **Video mẫu**: bấm Play 4 thẻ ở trang chủ (Dạy con tiếng Anh, Bán nông sản, Giải thích công nghệ, So sánh lựa chọn) → phải có hình, có tiếng, `video.currentTime` chạy, `readyState ≥ 3`, không iframe YouTube, không "Lỗi 153".
  2. **Danh sách Projects**: sạch, chỉ còn project thật; project rác kiểu `qc1000-*`, `fixture-*`, `probe-*`, `test<N>-*`, `verify-fix-*` phải bị xoá.
  3. **Cửa sổ FrameJam**: tạo 1 project → bấm "Mở cửa sổ FrameJam" → phải ra trình dựng (video hoặc bản nháp + timeline + ghim Pin + Transcript), **không** được hiện "This project isn't here" hay kẹt "Loading project".
- Bằng chứng phải nằm trong báo cáo: ảnh `tmp/eyes/*.png` + output JSON của lần kiểm (không mô tả suông).
- Nếu chưa kiểm được bằng trình duyệt thì nói thẳng "chưa nghiệm thu", không được nói "xong".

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

## Bản render có phiên bản
- Luật gốc: `AGENTS.md` §14.2 (bản đầy đủ trước 28/11: `.agents/backup/agents-chuan-7-khu-20261128/AGENTS.md.pre-trim-2811`).
- **Trước mỗi lần render, bản đang có phải được giữ lại.** Không có ngoại lệ "chắc cũng giống".
- Tên bản giao `<id>.vN-<nhãn>.mp4`; bản không hậu tố là bản mới nhất. Lưới an toàn `history/<id>__<timestamp>.mp4` là chốt chặn cuối, không thay cho đặt tên.
- Báo cáo phải nói rõ bản nào là bản giao, bản nào là mốc so sánh, khác nhau ở đâu. A/B lệch cặp phiên bản thì phải nói thẳng.
- `tools/house-review/build.mjs` tự chép bản cũ sang `<out>/history/<id>__YYYYMMDD-HHMMSS.mp4` trước khi encode. Lệnh và tham số: `tools/house-review/README.md`.
- Kit Review nhà từ 21/12/2026 chạy engine tour `tools/house-review/tour/scripts/tour.mjs` (footage → dừng hình → nhãn): `render` không ghi đè, bản mới đặt `--ban vN`. `build.mjs` cũ chỉ còn cho bản đồ/số liệu kiểu cũ.
- Engine khác (kit SoKinL, Remotion, ffmpeg tay) chưa tự archive thì `cp` tay trước khi chạy.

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
