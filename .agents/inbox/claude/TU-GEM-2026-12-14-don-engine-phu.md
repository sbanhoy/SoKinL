ĐÃ DỌN nhóm engine phụ & đồ thử nghiệm cũ khỏi gốc repo (theo lệnh anh Long 14/12):
- Chuyển `hypit-lab/` → `_archive/hypit-lab/`
- Chuyển `vendor/hypit-src/` → `_archive/vendor-hypit-src/` (xoá `vendor/` rỗng)
- Chuyển `demo/` → `_archive/demo/`
- Chuyển `scripts/` → `_archive/scripts/`
- Chuyển 8 thư mục cũ trong `labs/` (`broll-test-1030`, `cc-chat`, `custom-faceoff-styles`, `du-an-03`, `du-an-04`, `qc-lead`, `react-todo`, `softgirlnocode-clone`) → `_archive/labs-cu/`
- Giữ nguyên `labs/studio-cli/` (cho `tools/studio`) và `tests/` (cho `tools/auto-edit/tests/`).
- Đã gỡ `demo`, `hypit-lab`, `scripts`, `vendor` khỏi `tools/root-allow.txt` (còn 50 tên).

Kiểm tra đã chạy: `root-lint.sh` XANH (50 tên), `check-gate-lock.sh` PASS 9/9, `skill-sync.sh --check-repo` XANH (79 skill).
Lưu ý: chưa đụng nhánh phụ "Đường Hypit" trong `skills/` (`sokinl-video`, 7 playbook `sokinl-kit-*`, và fallback `puppeteer-core` ở `sokinl-kit-life-problem`). Nhờ chỉ huy rà soát và commit phần dọn thư mục này.
