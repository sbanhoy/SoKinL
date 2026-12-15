# PHIẾU 09/12/2026: sửa 3 bộ kiểm luật đang đỏ (anh Long «Giao»)

Chat gốc: `session_01PeAP36nH55kDeyhswsK7We`. Bộ kiểm do Claude viết, DSH không sửa (vung-cam §3), nên chat Claude làm.
R1, anh đã duyệt. Không nới luật, không hard-code ép xanh (Năm luật trung thực).

## 3 lỗi (chỉ huy đo 09/12 tối, HEAD `2c75649`)
1. `node tools/night/checks/check-rule-coverage.mjs` → CHUA-DU: `AGENTS.md` L25 (§0.2 «Task dài: script detached, mỗi turn đọc 1 dòng trạng thái, log /tmp/*.log…») chỉ có dấu vết `/tmp/*.log`, không có máy kiểm đứng sau. Hướng: chỉ ra máy kiểm thật đã có (vd cầu `run-task.sh` detached / hook) và nối vào bảng phủ luật theo đúng cơ chế file đó dùng; không có thì viết máy kiểm nhỏ thật sự đo được.
2. `node --test tools/night/checks/no-rule-lost.test.mjs` → 1 luật cũ khớp 87 %: «- Chỉ **Claude Pro cá nhân** (tài khoản cá nhân của anh; KHÔNG phải Claude Team chỉ huy, anh làm rõ 25/11/2026…». Luật này anh Long ĐÃ ĐỔI có chủ đích (§16 sửa 01/12 và 09/12: nay chỉ Claude Team sửa skill minimal; Pro/Gem/DSH dùng skill, đầu ra vào `work/`). Hướng: ghi nhận thay đổi có chủ đích theo cơ chế file test (danh sách luật đã thay/nguồn quyết định), kèm ngày + câu anh; KHÔNG hạ ngưỡng chung.
3. `node tools/night/checks/verify-chuan-harness.mjs` → `missing_strings: ["secrets.env"]`. Tìm commit/chat nào bỏ chữ đó (`git log -S secrets.env -- AGENTS.md AGENTS.local.md map/`), khôi phục dòng nhắc file khoá đúng chỗ (chỉ nêu tên file/biến, không giá trị, `map/luat/bi-mat.md`), giữ ngân sách byte (always-on ≤ 28000, AGENTS.md ≤ 16500, AGENTS.local.md ≤ 11000).

## Xong khi
- Cả 3 lệnh trên XANH; `rule-coverage-scope.test.mjs` vẫn xanh; `python3 tools/map-lint.py map` 0 lỗi.
- Sửa bộ kiểm có khoá → chụp lại: `node tools/night/gate-lock.mjs snapshot --out ~/claude-bridge/checks/gate-lock.json` rồi `verify --lock` OK.
- `git add` đúng file của việc (nhiều file M của chat khác). Thử `git commit`; auto-mode chặn thì để staged, ghi kết quả vào `.agents/handoff/HO-20261209-sua-3-bo-kiem-luat-ket-qua.md` và `send_message` chat cha, chat cha commit.
- Báo ≤ 8 dòng: mỗi lỗi sửa thế nào, số đo trước/sau.
