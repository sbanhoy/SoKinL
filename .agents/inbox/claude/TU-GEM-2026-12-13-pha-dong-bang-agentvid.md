# Đề xuất phá đóng băng & khử tên `agentvid` còn lại (lệnh anh Long 13/12)

- **Đã sửa ngay**: `map/quy-trinh/giao-viec-dsh.md:56` (`agentvid-kits-2026-10/.claims/render` → `.claims/render`).
- **Lý do Gem không tự sửa phần còn lại**: Sandbox chỉ kết nối `VScode/Content Creater`, không chạm được `~/.claude/skills/agentvid-motion-*` và `~/.agentvid/`, đồng thời phạm vi đụng `sokinl-ai/app/kits.mjs`, `tools/studio-ci/checks/` (khoá `gate-lock`) và `QC-1000` (~688 dòng: `tools/` 78, `skills/` 412, `sokinl-ai/` 187, `map/` 11).

## Kế hoạch đề xuất cho chỉ huy (2 chặng)
1. **Chặng 1 — Đổi tên phần nằm hoàn toàn trong repo**:
   - Đổi `tools/agentvid-icons.sh` → `tools/sokinl-icons.sh` + cập nhật `tools/tool-registry/{registry,intents}.json` và các skill gọi tới.
   - Đổi 5 thư mục `skills/agentvid-{book-summary,food-recipe,house-review,kids-story,map}-9x16` → `sokinl-*` + chạy `bash tools/skill-sync.sh` + cập nhật `tools/house-review/`, `tools/map-video/`.
2. **Chặng 2 — Phá đóng băng tầng engine ngoài repo (`~/.claude/skills/agentvid-motion-*` & `~/.agentvid/`)**:
   - Đổi tên hoặc tạo symlink/chuyển hẳn `~/.claude/skills/agentvid-motion-*` → `sokinl-motion-*` và `~/.agentvid/` → `~/.sokinl/`.
   - Mở `DENY_PREFIX` ở `tools/skill-sync.sh`, cập nhật `sokinl-ai/app/kits.mjs`, `tools/voice-{verify,qc}.py`, `tools/product-url-to-shorts.py`, `tools/disk-top.sh`, `tools/studio-ci/checks/check-board-contract.mjs`.
   - Chụp lại `gate-lock` (`node tools/night/gate-lock.mjs snapshot --out ~/claude-bridge/checks/gate-lock.json`) và chạy lại `QC-1000` + `skill-sync --check`.
