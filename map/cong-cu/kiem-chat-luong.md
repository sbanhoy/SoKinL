---
loai: cong-cu
cap_nhat: 2026-12-08
nguon: kiểm Mac 25/11 (~/claude-bridge, tools/studio-ci, tools/gsap-gate); gate-lock.json, fallback-result.mjs, AGENTS.md §10 (26/11); CLAUDE.md (PC), kế hoạch v3 mục 3.6 và 6; plan sokinl-tu-chay mục 3 "CI" (27/11, cổng fable-gate + anthropic-boundary); ghi chú 28/11: chuyển cổng kit G0-G3 + đường vòng web_search từ AGENTS.local.md trước khi dọn
chu_so_huu: chi-huy
---
# Kiểm chất lượng (QC)

Nguyên tắc: Claude viết bộ kiểm TRƯỚC, DSH không được sửa. "Xong" chỉ khi có bằng chứng thật. Luật nghiệm thu gốc: `$WS/AGENTS.md` (v3) và `$WS/.agents/PROTOCOL.md`.

## Bộ kiểm có khoá băm (trong workspace)
- `tools/night/checks/`, `tools/studio-ci/checks/`, `tools/kit-gate/` (AGENTS.md §10). Khoá băm 73 file, kiểm 26/11.
- Bản khoá: `~/claude-bridge/checks/gate-lock.json`. Bộ kiểm lệch băm thì `verify-task.sh` báo FAIL (DSH sửa gate = `qc_failed`).
- Sửa bộ kiểm thì chụp lại: `node tools/night/gate-lock.mjs snapshot --out ~/claude-bridge/checks/gate-lock.json`.

## Bộ kiểm riêng của Claude (ngoài workspace, ngoài khoá băm)
- Thư mục: `~/claude-bridge/checks/`.
- Có: `check-f1-prep.py`, `check-f1-plan.py`, `check-f1-render.py`, `check-price-card.py`, `check-f0-v2.py`, `check-f0-v4.py`, `check-f2-*.py`, `check-brand.py`, `check-backup-retention.sh`, `check-p09.sh`.
- `check-mth-sync`: hồ sơ 24/11 nói đã viết cho skill minimal, nhưng 25/11 không tìm thấy file tên đó trong `~/claude-bridge` và `$WS/tools`. Chưa xác minh. Vùng minimal: không đụng.
- Thư mục `~/claude-bridge/gates/` mà kế hoạch v3 nhắc: CHƯA có (25/11).

## Chạy lại độc lập
```bash
bash ~/claude-bridge/verify-task.sh <task-id> [--only N]
```
- Chạy lại mọi lệnh `qc=` trong meta task, không tin lời worker. Ghi `.agents/runs/<id>/QC.json`.
- Cầu giao việc: `~/claude-bridge/run-task.sh` (đã gắn fallback-result, ledger-sync, token-log). `result-check` chạy gián tiếp qua `fallback-result.mjs`: RESULT sai khung thì đổi tên `RESULT.invalid.json`, thay bằng RESULT `failed` (kiểm 26/11). Xem schema RESULT v2 `$WS/.agents/result.schema.json`.

## Bộ kiểm studio
- `$WS/tools/studio-ci/`: `ci.sh`, `release.sh`, `rollback.sh`, `checks/` (40 file `check-*.mjs`, thêm `_tmp.mjs` và `fixtures/`), `known-debt.json`.
```bash
bash tools/studio-ci/ci.sh --base http://127.0.0.1:4317 --home /
node tools/studio-ci/checks/check-publish-gate.mjs        # cổng duyệt đăng YouTube
node tools/studio-ci/checks/check-board-fill.mjs          # điền bảng hình kit K1
node tools/studio-ci/checks/check-core.mjs                # golden lõi pipeline
```
- Cổng `fable-gate`: `tools/studio-ci/checks/check-fable-gate.mjs` (4 mã việc, trần ngân sách, client giả 0 token).
- Cổng `anthropic-boundary`: `tools/night/checks/check-anthropic-ranh-gioi-2711.mjs`. Luật: gọi API Anthropic chỉ được nằm trong `tools/llm/fable-gate.mjs`; tên model `claude-fable-<số>` chỉ được ở allowlist trong luật quét, allowlist do quản lý giữ (thợ không tự thêm).
- Cổng GSAP: `node tools/gsap-gate/check.mjs --path <dir|file>`. Xem [[studio-kits]].
- Check của F1 (render có `--regress-f0`): xem [[engine-footage-f1]].
- Trạng thái ca đêm của studio-ci 25/11: 14 PASS, 1 FAIL `llm-direct` (do check của phiên khác). Chưa xác minh lại.

## Chuẩn QC video
- Lệch tiếng-hình dưới 40 ms; −14 LUFS; true peak ≤ −1,5 dBTP.
- Nhạc thấp hơn giọng 8–10 dB. Xem [[am-thanh]].
- Phụ đề khớp whisper, ≥7:1 tương phản (chữ to ≥4,5:1).
- Số liệu và claim có nguồn công khai. Không lộ khoá, token, RM, tên user macOS trong ảnh quay màn hình.
- Bản dọc: phụ đề đặt ngang ngực, tránh dải y≈1610–1718 (vùng chữ mô tả của TikTok).
- Mỗi nền tảng một bản sạch, không watermark chéo.

## Soi mắt và tai
- Bộ kiểm xanh chưa đủ. Claude soi lưới khung hình (`<tag>-sheet.jpg`).
- Web/UI: mở trình duyệt thật bấm thử, có ảnh (AGENTS.md §15). `curl 200` không phải bằng chứng.
- Anh nghe hết trước khi đăng. Chưa kiểm thì ghi "chưa nghiệm thu".
- Mỗi tuần mở lại 1 RESULT "xanh" để kiểm ngẫu nhiên.

## Cổng kit G0–G3
- Chi tiết cổng: `sokinl-ai/docs/KIT-FORMATION-RULE.md`.
- Gate chạy: `node tools/kit-gate/theme-gate.mjs --strict` (exit 1 khi thiếu slot hoặc research).
- Luật đầy đủ ở `AGENTS.md` §14.1. Cổng không có ngoại lệ `legacy`.

## Khi `web_search` hỏng
- Triệu chứng: thiếu `DEEPSEEK_API_KEY`, tool trả lỗi thay vì kết quả.
- Đường vòng: `web_fetch` trên `https://html.duckduckgo.com/html/?q=<từ khoá>` để lấy danh sách kết quả, rồi `web_fetch` trang gốc.
- Không dùng đường vòng này để thay `web_search` khi tool còn chạy.

## Liên quan
[[engine-footage-f1]] · [[long16]] · [[studio-kits]] · [[dang-bai-youtube]] · [[chuan-harness]]
