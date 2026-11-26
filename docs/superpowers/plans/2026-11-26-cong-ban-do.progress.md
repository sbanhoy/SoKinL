# Progress — plan: docs/superpowers/plans/2026-11-26-cong-ban-do.md

- Setup: branch feat/ds-tao-anh, BASE 350ac11; spec docs/superpowers/specs/2026-11-26-cong-ban-do-design.md. Anh duyệt hướng A+B 26/11.
- Task 0: chờ — `tools/night/checks` và `.agents/tasks` còn khoá mồ côi của `session-20261126-192223` (chat trước đã kết, handoff trả khoá bằng SID khác). Hỏi anh cho tiếp quản.
- Task 0: bản thảo 2 bộ kiểm đã viết (chưa chạy RED, chưa khoá): `docs/superpowers/plans/2026-11-26-cong-ban-do-checks/check-map-{gate,upkeep}-2611.sh`. Chat sau: anh cho tiếp quản khoá → `cp` vào `tools/night/checks/`, chạy RED, snapshot gate-lock (83→85), viết 2 task file theo plan.
- Ruling: B gắn vào `sre-daemon` (mục 6e) thay vì "ca đêm/brief 06:30" vì `night-run` chưa từng cài (map/he-thong/lich-chay). Nếu sai: phải cài night-run (plist = R3).
- Ruling: `runMapUpkeep` ở file riêng `tools/itops/map-upkeep.mjs`, không nhồi vào `sre-daemon.mjs` 589 dòng.
- Task 0: complete — anh duyệt tiếp quản khoá mồ côi 26/11 20:1x; 2 bộ kiểm vào `tools/night/checks/`, RED đúng (cả 2 FAIL vì thiếu file), gate-lock OK 85; task `map-gate-2611`, `map-upkeep-2611` đã viết.
- Task 1: bắt đầu — `run-task.sh map-gate-2611` detached, log /tmp/run-map-gate-2611.log.
- Task 1: complete — DSH 20:14-20:3x, verify-task 2/2 PASS (14 test). Task 2: complete — chạy SONG SONG (anh bảo tăng tốc), DSH 20:15-20:24, verify 2/2 PASS (7 test), test-itops 11/11.
- Task 3: Ruling (quản lý tự sửa, nhỏ): chạy thật thấy `check` đếm 868 file hệ thống, 845 là đồ dở chưa commit >8h của chat khác → cổng sẽ chặn mọi chat. Sửa `changedSince`: file chưa commit chỉ tính khi mtime >= since; file đã xoá bỏ qua. Thêm test `porcelain cũ` (15/15) + mục 7b bộ kiểm, gate-lock snapshot lại 85. Repo thật: 868 → 19. Nếu sai: xoá uncommitted cũ trong `tools/` sẽ không bị cổng bắt cho tới khi commit.
- Task 3: `stale` repo thật 1 s, 7 ghi chú cũ. `sre-daemon.mjs` trước đây KHÔNG có trong git: commit bản gốc dựng lại (`92b6334`) rồi mới commit khối 6e, để lùi bằng `git revert`. Xoá thư mục bản thảo bộ kiểm (đã vào `tools/night/checks`).
- Task 3: complete — push 35a26ed; kickstart sre-daemon → `MAP_UPKEEP ok` 20:28:40 (map-stale 7 ghi chú, graphify 4.112 file 20:29). Plan đóng.
