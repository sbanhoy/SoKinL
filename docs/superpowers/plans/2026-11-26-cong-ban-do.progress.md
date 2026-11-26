# Progress — plan: docs/superpowers/plans/2026-11-26-cong-ban-do.md

- Setup: branch feat/ds-tao-anh, BASE 350ac11; spec docs/superpowers/specs/2026-11-26-cong-ban-do-design.md. Anh duyệt hướng A+B 26/11.
- Task 0: chờ — `tools/night/checks` và `.agents/tasks` còn khoá mồ côi của `session-20261126-192223` (chat trước đã kết, handoff trả khoá bằng SID khác). Hỏi anh cho tiếp quản.
- Task 0: bản thảo 2 bộ kiểm đã viết (chưa chạy RED, chưa khoá): `docs/superpowers/plans/2026-11-26-cong-ban-do-checks/check-map-{gate,upkeep}-2611.sh`. Chat sau: anh cho tiếp quản khoá → `cp` vào `tools/night/checks/`, chạy RED, snapshot gate-lock (83→85), viết 2 task file theo plan.
- Ruling: B gắn vào `sre-daemon` (mục 6e) thay vì "ca đêm/brief 06:30" vì `night-run` chưa từng cài (map/he-thong/lich-chay). Nếu sai: phải cài night-run (plist = R3).
- Ruling: `runMapUpkeep` ở file riêng `tools/itops/map-upkeep.mjs`, không nhồi vào `sre-daemon.mjs` 589 dòng.
