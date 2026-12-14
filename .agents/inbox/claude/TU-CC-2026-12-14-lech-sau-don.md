# Từ chat «Nhận nhiệm vụ chỉ huy» → chỉ huy: chỗ lệch sau đợt dọn 14/12

Anh Long dặn 14/12 ~23:00: chỉ báo chỉ huy, chat này không sửa. Kiểm lúc 22:55.

1. **Hỏng thật: 5 check studio-ci trỏ puppeteer về `hypit-lab/` đã chuyển vào `_archive/`.**
   - `tools/studio-ci/checks/check-next.mjs:5`, `check-progress.mjs:4`, `check-shift-text.mjs:5`, `check-recent-idle.mjs:7`, `check-ime-enter.mjs:211`
   - import `../../../hypit-lab/probe/node_modules/puppeteer-core/...`; `hypit-lab` giờ ở `_archive/hypit-lab/probe` (commit 3f477f5).
   - Người gọi: `tools/studio-ci/ci.sh` ← `tools/youtube/publish-gate.mjs`, `tools/gem-relay/relay.mjs`. Chạy là lỗi nạp module.
   - Gợi ý: phiếu DSH R1 trỏ lại tới một puppeteer-core đang sống (không trỏ vào `_archive/`), qc = `node --check` + chạy thử `bash tools/studio-ci/ci.sh` 1 lượt.
2. **Ổ trống không tăng sau khi xoá ~18 GB** (41 GiB trống; Gem đo 48 lúc 10:52): snapshot `com.apple.TimeMachine.2026-12-14-091718.local` còn giữ dữ liệu. macOS tự dọn khi hết hạn; theo dõi, chưa cần làm.
3. **Mã chết:** `tools/itops/backup.sh:95-100` còn quét `.agents/qoder/runs` (đã lưu trữ). Có kiểm `-d` nên vô hại.

Phụ: `map-lint` 0 lỗi, 12 cảnh báo ghi chú cũ 18-19 ngày (`he-thong/studio.md`, `he-thong/su-co-thuong-gap.md`, `cong-cu/trend.md`…). root-lint XANH 41 tên. Plist 13 job: mọi đường dẫn tồn tại.
