# Tiến độ: Kỷ luật công ty A1 cho sokinl-house

Plan: `.agents/plans/2026-11-04-company-discipline-a1.md`
Spec: `sokinl-house/docs/2026-11-04-company-discipline-design.md`
Cập nhật: 2026-11-04 · Trạng thái: code xong 8/8, test 177/177, chờ anh cho cửa sổ restart để migrate DB thật

## Task

- [x] Task 1: Schema cho kỷ luật (cột + bảng, migrate idempotent) — 962c466, npm test 158/158
- [x] Task 2: Cửa sản phẩm khi đổi trạng thái (R1, R2, R3) — 81e2994, npm test 164/164
- [x] Task 3: Việc máy chạy ghi sản phẩm (R6) — 377705c, npm test 166/166
- [x] Task 4: Tắt người và chuyển việc (R7) — 6daae5e, npm test 168/168
- [x] Task 5: Tính sổ và kỷ luật (ledger + strikes) — 43b97ea, npm test 172/172
- [x] Task 6: Cron và HTTP (`/api/ledger`) — 1845cbd, npm test 175/175
- [x] Task 7: Chế độ "Sổ" trong UI — 40cb57a, npm run build pass, npm test 175/175
- [x] Task 8: Migrate thật và đối soát — 01996eb, chạy thử trên bản copy: 13 → 8 người, tắt đúng 5

## Ruling (executing-plans)

- R1: thi công trên `main` của repo `sokinl-house`, không worktree. Lý do: server house đang chạy từ đúng checkout này, worktree sẽ không ảnh hưởng bản đang chạy. Rủi ro nếu sai: không có nhánh cách ly, bù bằng backup DB + test xanh.
- R2: `HOUSE_AI_DISPATCH=0` giờ chặn cả đường chuyển tay sang `doing`, trừ khi test tiêm `ctx.startJob`. Lý do: test boot server thật từng spawn worker thật và treo. Rủi ro nếu sai: máy chủ đặt cờ này sẽ không chạy worker, đúng ý định của cờ.
- R3: commit trong repo con `sokinl-house`, không phải repo Content Creater (repo cha ignore thư mục này).
- R4: lỗi run dùng `state = failed` (giá trị hợp lệ duy nhất trong tasks-db), không phải `blocked`. Rủi ro nếu sai: đếm thiếu lỗi.
- R5: ngày trống hôm nay được miễn nếu người đó có task `doing` cũ hơn 24 giờ. Rủi ro nếu sai: phạt oan người đang chờ worker chạy lâu.

## Ghi chú

- Mỗi task xong thì tick ở đây, kèm hash commit.
- Chưa chạy migrate thật cho tới Task 8.
