# SDD ledger — plan: docs/superpowers/plans/2026-11-02-react-todo-sync.md

Spec: docs/superpowers/specs/2026-11-02-react-todo-design.md
Repo: `react-todo/` (git được khởi tạo trong Task 0; workspace gốc không phải git repo)
Ngày: 2026-11-02

## Rulings

- **Bridge miễn phí hỏng**: `gem-task health` báo "not logged into Antigravity" (và sandbox chặn ghi log của `agy`).
  Dùng subagent DSH cho mọi task. Chi phí: ~1 implementer/task, không dispatch lại trừ khi test đỏ.
  Nếu sai: tốn token hơn dự kiến, không ảnh hưởng code.
- **Review theo rủi ro**: task 1, 3, 4, 6, 8 (merge/auth/sync engine) có reviewer độc lập vì sai là mất dữ liệu.
  Task 0, 2, 5, 7, 9, 10 (scaffold/UI/PWA/deploy) do controller tự soi diff + chạy test làm bằng chứng.
  Lý do: AGENTS.md §0.2 ưu tiên ngân sách token hơn quy trình đầy đủ. Nếu sai: một lỗi UI lọt tới cuối, sửa rẻ.
- **Không worktree**: `react-todo/` là repo riêng, không có nhánh chung nào để bảo vệ; worktree chỉ thêm bước.

## Progress

- Task 0: complete (commits af7409d..7fb79ca, controller verified `npm test` 1/1 + build xanh)
  - Ruling: `npm i` phải thêm `--cache ./.npm-cache` (cache `~/.npm` thuộc root). Mọi task cài dep sau phải dùng cờ này.
  - Ruling: bỏ `describe` khỏi import trong id.test.ts vì `noUnusedLocals` bật; không nới tsconfig.
- Task 1: complete (commit 450008a, review Spec PASS / Quality APPROVED, 8/8 test controller-verified).
  - Note: `tsconfig.include` đã thêm `shared` để `tsc --noEmit` thật sự check merge code.
  - Ruling: reviewer bắt 2 lỗi Important, **không** bắt Task 1 sửa vì cả hai là lỗi cấp plan:
    (a) trùng `at` không tiebreak — server cấp `at` tuần tự nên không xảy ra; (b) client đóng dấu mili giây
    còn server cấp số nhỏ → event của máy khác không ghi đè được **sau lần sửa local đầu tiên**.
    Đã sửa bằng "rebase sau ack" trong brief Task 4 (thêm cột `events.op_id`) + Task 6 (bước 7) + spec §7.2.
  - Parked Minor: không có test đúng mốc `at >= fieldTs`; `applyOp` không kiểm `op.taskId === current.id`;
    `updatedBy` đổi cả khi mọi field bị từ chối. Không đáng một vòng sửa; nếu sai hậu quả cục bộ.
- Task 2: complete (commit aa06e1c, controller verified worker 3/3 + root 8/8).
  - Ruling: `@cloudflare/vitest-pool-workers@0.5` không chạy được trong path có dấu cách; đã lên 0.12.0
    (kèm vitest 3.2.7, wrangler 4.57.0). Brief ghi 0.5 là sai, ghi đè bằng version thật.
  - Thêm 2 file ngoài brief: `worker/test/env.d.ts`, `react-todo/vitest.config.ts` (loại `worker/**` khỏi vitest root).
  - Ruling: compatibility_date để `2025-12-01` khi Task 3 sờ vào wrangler.toml.
- Task 3: complete (commit b0d6470, controller verified worker 21/21).
  - Ruling: logout không thu hồi token (stateless, sống tới 90 ngày). Chấp nhận cho 1 người dùng;
    nếu cần thu hồi thì thêm `token_version` vào session payload, chưa làm.
  - Ruling: cookie `Secure` chỉ bật khi request là https, để dev localhost đăng nhập được. Đã giao trong Task 4.
- Task 4: implemented 686e5ed (35 test). Review: Spec PASS, Quality CHANGES_REQUESTED.
  - Fix round 1 (resume cùng implementer): (a) Critical — read-modify-write làm mất field khi 2 request chồng nhau
    → chuyển sang UPDATE từng field có điều kiện `json_extract(field_ts,'$.k') <= at`; (b) Important — retry
    trùng op trả 500 → coi là đã áp nếu `ops_seen` có dòng; (c) Important — `Secure` phải bật cho mọi host
    trừ localhost/127.0.0.1; (d) Minor — bỏ validate `op.ts`, prune events theo cửa sổ max-20000, prune ops_seen 90 ngày.
  - Fixed in 23e5838. Controller verified worker 40/40.
- Task 5: complete (commit 05e8dc5, controller verified web 14/14) + verify_ui xanh, không regression UI.
  - Note: giữ `meta.order` cho kéo-thả, và `deleteTasks` vì `bulkPut` một mình sẽ làm xoá bị "hồi sinh".
  - Ruling: xoá cứng ở tầng UI trong Task 5 (chưa tombstone); Task 6/8 chuyển sang op `deleted:true`.

- Task 6, 7: complete (307ed55, e074bba) — ledger ghi gộp ở handoff chat trước; test xanh.
- Task 8: complete (2d829c0). Review undo/tombstone **chưa làm** (nằm trong "nếu còn ngân sách").
- Task 9: complete (625497e, worker Gemini qua `gem-task`, QC wrapper 5/5 + controller verify lại).
  - Ruling: manifest `background_color`/`theme_color` = `#f2f1ec` (khớp `--bg` light), **không** dùng `#0f0f10`
    như brief vì app có light theme mặc định theo hệ thống.
  - Ruling: icon tái dùng đúng SVG favicon hiện có (nền `#3b5bfd` + tick trắng) thay vì thiết kế mới.
  - `check_pwa.py` tự bật/tắt `vite preview` để qc= chạy được 1 lệnh.
  - Offline chip: chip sync cũ giữ nguyên khi online; thêm nhánh `offline[ · N thay đổi chờ]` từ `engine.pending()`.
- Task 10: complete (154c7ee). Export gồm tombstone, `Cache-Control: no-store`, 401 khi thiếu cookie.
  - Fix sau QC (ee82c84): header tràn ở 390px, nút đổi theme mép phải 405.9 > 390 mà
    `mobile_no_h_overflow` vẫn true (đo `scrollWidth` không bắt được) → ẩn nhãn nút xuất ≤430px,
    masthead wrap, thêm assert `mobile_header_fits` đo từng control trong `verify_ui.py`.
  - **Chưa deploy**: `wrangler whoami` = not logged in. Còn anh Long: login + d1 create + 2 secret.
- Verify cuối (controller): worker 42/42, root 57/57, build xanh, `verify_ui.py` exit 0
  (`mobile_header_fits: true`, `page_errors []`), `check_pwa.py` exit 0.
