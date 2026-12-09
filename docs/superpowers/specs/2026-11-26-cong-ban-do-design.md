# Cổng bản đồ: giữ `map/` (Obsidian) và graphify luôn mới — design ngắn

- Ngày: 2026-11-26 · Anh Long duyệt hướng A+B trong chat (19:5x) · Cỡ: thay đổi nhỏ
- Người viết: Claude (Mac) · Thi công: DSH theo 2 task, bộ kiểm do quản lý viết trước

## Vì sao
Anh Long: "ít khi thấy tụi em cập nhật bộ nhớ vào graphify hay obsidian, làm việc cho có đội nhóm". Bằng chứng 26/11: `map/cong-cu/trend.md` ghi "CHƯA CÓ" trong khi `tools/trends` đã qua 4 commit; đồ thị graphify dựng lần cuối 25/11. Luật "đổi hệ thống thì sửa ghi chú cùng ngày" (map/00-bat-dau §6) có, nhưng không cổng nào chặn, còn graphify chỉ dựng tay. Hệ quả: Claude PC, Claude Pro cá nhân và DSH làm việc trên bản đồ cũ.

## Mục tiêu / không làm / phản mục tiêu
- Mục tiêu: (A) chat không bàn giao được khi đã đổi hệ thống mà chưa sửa `map/`, trừ khi ghi lý do; graphify tự dựng lại lúc bàn giao nếu code đổi. (B) mỗi ngày máy tự dựng graphify và lập danh sách ghi chú cũ; chat mới thấy danh sách này ngay ở turn đầu.
- Không làm: không tự viết nội dung ghi chú bằng LLM; không thêm plist/launchd mới; không sửa `AGENTS.md`.
- Phản mục tiêu: cổng ồn tới mức ai cũng `--map-ok` theo phản xạ; Telegram báo mỗi ngày; cổng làm hỏng việc bàn giao khi graphify lỗi.

## Ràng buộc
- `graph-build.sh` nằm ngoài WS (`~/claude-bridge/`), có thể không có trên máy khác: thiếu thì bỏ qua và in một dòng báo, không chặn.
- `graph-build.sh` trả exit 3 khi WS đổi trong lúc dựng. Vì vậy phải dựng TRƯỚC khi ghi file handoff (`.agents/state` đã bị gitignore, nhưng giữ thứ tự cho chắc).
- Ca đêm `night-run` CHƯA CÀI (map/he-thong/lich-chay), brief 06:30 chưa chạy. B gắn vào `sre-daemon` (launchd, chạy liên tục, đã có khuôn "backup khi cũ hơn 24h" ở `runIdleDeepPatrol` mục 6d). Đây là quyết định của em, sửa lại so với câu "ca đêm, brief 06:30" đã báo anh.
- Đổi `sre-daemon.mjs` thì phải khởi động lại dịch vụ (`launchctl kickstart -k`), không sửa plist: R1, lùi bằng `git revert` + kickstart.

## Các hướng đã cân nhắc
- A. Cổng ở `chat-handoff.sh new` (giống cổng plan): chặn đúng lúc kết thúc chat. Nhược: chat không chạy handoff thì lọt. **Chọn.**
- B. Việc hằng ngày trong `sre-daemon`: dựng graphify + quét ghi chú cũ. Bắt được cả việc DSH và chat quên bàn giao. Nhược: trễ tới 1 ngày, chỉ báo, không sửa. **Chọn (bù lỗ của A).**
- C. Git hook post-commit: chỉ nhắc, dễ bị lờ, hook không nằm trong git. Loại.

## Thiết kế
1. `tools/map-gate.mjs` (Node thuần, không thư viện), `--root <dir>` (mặc định gốc repo theo vị trí script):
   - `check [--since <ISO>] [--json]`: tập file đổi = commit từ `--since` (mặc định 8 giờ trước, khớp luật khoá 8h) ∪ `git status --porcelain`. "Đổi hệ thống" = có file thuộc `tools/`, `sokinl-ai/`, `kits/`, `hypit-lab/`, `.agents/config/`, `.agents/PROTOCOL.md`, `.agents/WORKER.md`, `.agents/MODEL-ROUTING.md`, `.agents/task-template.md`, `AGENTS.md`; bỏ `*.test.*`, `**/fixtures/**`, `tools/night/checks/**`. Có đổi hệ thống mà không file nào trong `map/` đổi → exit 1, in ≤10 file + gợi ý ≤3 ghi chú có nhắc tới thư mục cha (2 cấp, vd `tools/trends`). Ngược lại exit 0.
   - `graph-due [--log <file>]`: exit 0 + in `due` khi có commit đụng `sokinl-ai|tools|kits|hypit-lab` sau mtime của `--log` (mặc định `~/BAN_DO/graph/build-log.txt`; thiếu log = due), exit 1 khi không cần dựng. Dùng chung cho mục 2 và 3.
   - `stale [--out <file>] [--json]`: với mỗi `map/**/*.md`, đọc `cap_nhat`, lấy các đường dẫn repo được nhắc (trong `nguon:` và trong cặp backtick, bỏ tiền tố `$WS/`), chỉ giữ đường dẫn git đang theo dõi, bỏ `.agents/state|runs|tasks|logs`. Commit cuối của đường dẫn (`git log -1 --format=%cs`) sau ngày `cap_nhat` → ghi chú cũ. `--out` ghi bảng markdown (ghi chú · cap_nhat · đường dẫn · ngày · commit). Luôn exit 0.
2. `tools/chat-handoff.sh new`: đọc cờ theo vòng lặp (`--force "<lý do>"` giữ nguyên nghĩa cũ, thêm `--map-ok "<lý do>"`). Sau cổng plan: chạy `map-gate.mjs check`; exit 1 mà không có `--map-ok` → in danh sách và CHẶN (exit 1); có `--map-ok` → ghi dòng `- cổng bản đồ: bỏ qua có lý do — <lý do>` vào handoff. Rồi nếu có `graph-build.sh` (biến `GRAPH_BUILD`, mặc định `~/claude-bridge/graph-build.sh`) và có commit đụng `sokinl-ai|tools|kits|hypit-lab` sau lần dựng cuối (mtime `~/BAN_DO/graph/build-log.txt`, biến `GRAPH_LOG`) → chạy, in 1 dòng kết quả; lỗi chỉ cảnh báo. `MAP_GATE_NO_GRAPH=1` thì bỏ qua graphify. `write_registry` thêm dòng "Bản đồ cũ: N ghi chú (xem `.agents/state/map-stale.md`)" khi file đó có mục.
3. `tools/itops/map-upkeep.mjs` (file riêng, không nhồi thêm vào `sre-daemon.mjs` 589 dòng): export `runMapUpkeep(state, workspaceRoot, opts)`; `sre-daemon.mjs` chỉ import và gọi trong `runIdleDeepPatrol` (mục 6e). Mỗi 24h (`state.lastMapUpkeepAt`): chạy `map-gate.mjs stale --out .agents/state/map-stale.md`; chạy graphify như trên; ghi `recordAction(..., "MAP_UPKEEP", ...)`. Không Telegram. Timeout mỗi lệnh 120s. `opts` cho phép thay `graphBuild`/`now` để test.
4. `.agents/task-template.md`: thêm meta `map_note=` (đường dẫn ghi chú phải sửa, hoặc `khong-doi: <lý do>`) + dòng `qc=python3 tools/map-lint.py map`; `map/quy-trinh/bao-cao-va-ban-giao.md` + `map/cong-cu/do-thi-code.md`: ghi cổng mới (Claude tự sửa sau khi nghiệm thu).

## Để thợ tự quyết
Regex trích đường dẫn, định dạng bảng, cách đọc cờ trong bash, cấu trúc test — miễn qua bộ kiểm.

## Nghiệm thu
Bộ kiểm có khoá `tools/night/checks/check-map-gate-2611.sh` (task 1) và `check-map-upkeep-2611.sh` (task 2) chạy trên repo git tạm, không đụng repo thật. Sau đó Claude chạy thật: `map-gate.mjs stale` trên repo thật, một lần `chat-handoff.sh new` thật, kickstart `sre-daemon` và đọc `sre-status.json`.
