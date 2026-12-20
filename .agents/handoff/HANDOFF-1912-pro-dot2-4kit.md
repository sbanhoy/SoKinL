> **Đã xong 20/12/2026:** cả 4 mục «Còn lại» đã làm, xem `.agents/inbox/claude/TU-PRO-20261219-dot2-xu-ly-tron.md`.

# Bàn giao Pro đợt 2 (4 kit #45-#48), 19/12/2026, dừng vì hết hạn mức

Anh Long cho phép sửa sokinl-ai lượt này. Không commit.

## Xong (đã render ở work/studio/_test-<id>, check, render, qc PASS, soi lưới 1 fps, cài vào kit)
- factory-sim-3d: out/master-9x16.mp4 25 s, thumbnail ở web/thumbs, bản cũ ở out/archive/*.v0-gem-2d.*
- anatomy-3d: 30 s, đã cài như trên
- anima-science: 24 s, đã cài (sha 8d70420a59ae). Đã thêm máy đẩy chậm từng pha trong layout-vi.html, vì hạt nhỏ nên qc bắt đứng hình.
- kits.mjs khối #45-#48 trỏ sang scripts/kit.sh, render.sh (node --check OK); 4 kit.json; _shared/engines/README.md
- theme-gate --strict PASS 48/48, self-test-kits 25/25 PASS (chạy trước khi sửa roadmap)

## Còn lại
1. tinycharts-video: CHƯA cài. Bản quay 28 s qc PASS nhưng lưới sai: trong film thật truyện xong ở ~21 s, từ 22 s trang quay về cảnh đầu. Ảnh tĩnh (--stills) cho mốc khác (~26 s). Cách sửa: đo mốc `body.dataset.played` trong film thật, đặt SECS = mốc + khoảng 2 s, chỉnh thời điểm đẩy máy `#sheet animation delay` trong layout-vi.html (đang 25.4 s), cùng EXPECT_SEC trong scripts/kit.sh và outputLength trong kits.mjs (đang 28). Rồi runkit, soi lưới, install.sh tinycharts-video <giây>.
2. Studio phụ: `cd sokinl-ai && SOKINL_SMOKE=1 PORT=4327 node app/server.mjs`, rồi node <scratchpad>/smoke.mjs factory-sim-3d anatomy-3d anima-science tinycharts-video (script đã viết, chưa chạy), tắt server.
3. Roadmap dòng 60-63 `.agents/state/kit-roadmap.md`: `live (G3 2D tạm)` thành `live`, thêm ghi chú pipeline thật như dòng 57. Chạy lại theme-gate, self-test.
4. Trả claim sokinl-ai (đã trả ở lượt này, chat sau claim lại), viết `.agents/inbox/claude/TU-PRO-20261219-dot2-xu-ly-tron.md` (giong-check 0 CẤM, không gạch dài). Ghi rõ tinycharts PolyForm NC: dùng cho kênh kiếm tiền cần anh Long quyết; font Noteworthy chỉ dùng khi render trên macOS.

Scratchpad (có thể bị dọn): /private/tmp/claude-501/-Users-luongthanhvanlong-VScode-Content-Creater/110b881a-b5a3-4ff3-992d-8da2080b274f/scratchpad (install.sh, runkit.sh, smoke.mjs)
