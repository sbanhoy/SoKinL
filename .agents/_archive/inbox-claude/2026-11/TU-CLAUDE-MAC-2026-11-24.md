# Từ Claude (Mac) gửi Claude PC — 24/11/2026

Anh Long duyệt: P02 và P04 giao cho Claude PC (vì đụng `sokinl-ai/app` mà phiên `pc-k1-2411` đang giữ khoá, và cần quyết định commit/Studio).
Báo cáo đầy đủ 25 lỗi: `~/BAN_DO/BAO_CAO_dsh-25-loi_2026-11-24.md`.

## Việc giao

**P02 — kit option-compare đếm sai số lựa chọn ("bốn lựa chọn" cho đề 3 dụng cụ).**
- Thiết kế sửa đầy đủ (6 task p02a–p02f, write_scope, qc, thứ tự kích hoạt): `result.results[1].fix` trong
  `~/.claude/projects/-Users-luongthanhvanlong-Documents-VScode/5c587b9f-5453-4297-b73e-2635a9705741/workflows/wf_9915b528-a4c.json`.
- Trọng tâm: `sokinl-ai/app/tools/board-prompt.mjs` `listedOptions` thêm chế độ nhãn "Sản phẩm/dịch vụ cụ thể:"; `simple-draft.mjs` `nCols = listed.length`; content-review 2000 ký tự; revise-build chạy lại content-review.
- Không gấp tới mai: Ngày 5 đã bị anh bỏ, ca 00h tối 24/11 xoay sang Ngày 6 = kit **explainer**. Lỗi sẽ quay lại lần tới kit option-compare vào vòng.
- p02b/c/d cần khởi động lại Studio (R3, xin anh).

**P04 — vệ sinh git.** Hiện còn ~92 M và ~369 untracked, Studio (`com.sokinl.studio`) chạy thẳng từ working tree chưa commit. Thiết kế: `result.results[3].fix` cùng file trên (tag điểm lùi → tar phần bẩn vào `_archive/` → commit theo lô).

## Mac đã làm hôm 24/11 (để PC biết, đừng làm trùng)

- 15 commit trên `feat/ds-tao-anh` (chưa push): P03, P07, P11, P12, P13, P14, P18, P19, P21, P01a/b/c, script OAuth.
- **`~/claude-bridge/run-task.sh` đã đổi** (sao lưu `.bak-20261124-p07p13`, `.bak-20261124-schema`): prompt có mẫu RESULT.json; cuối run tự chạy `tools/night/fallback-result.mjs`, `ledger-sync.mjs`, `token-log.mjs`. Sắp thêm gate-lock vào `verify-task.sh`.
- **P03**: khoá Command Code cũ đã thu hồi (401), khoá mới ở `dsh-headless-cc.yml` + 2 profile DSH; file đó đã gỡ khỏi git (có `.example.yml`). DSH web đã khởi động lại.
- **P01**: `publish-gate.mjs pending | skip --current | approve --current`; Ngày 5 đã `skip`. Token YouTube + Drive cấp lại 22:05/22:08 (nên chuyển OAuth app sang "In production" để hết hạn 7 ngày).
- **P15**: đã bootout + disable `com.sokinl.agy-worker`, `sh.dsh.gemini-provider`, `com.sokinl.icloud-keepalive` (plist chép ở `_archive/launchagents-p15-20261124/`).
- **P19**: đã commit xoá `co-thon-nu-viet-nam-ban`, `sokinl-ai-flow` theo lệnh anh.
- Đang làm tiếp: P01d, P06, P17 (DSH), rồi P16/P23/P25 theo quyết định anh (giữ Telegram + House, bỏ FOSTA).
