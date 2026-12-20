# TU-PRO 19/12/2026: xử lý trọn đợt 1 big update Studio

- **Quyền:** anh Long cho phép trực tiếp trong chat Pro, lượt này: «em xử lý luôn toàn bộ mà không cần đợi lệnh chỉ huy, note lại là anh Long cho phép». Nhờ quyền này, Pro được ghi `sokinl-ai/**` (claim `sokinl-ai`, session-cc-0437fa93).
- **Nghiệm thu PHIẾU-GEM-58:** Pro tự chạy lại, kết quả đạt. Mã băm video và ảnh đại diện khớp, qc-kit đạt cả 3, theme-gate đạt, bản 2D cũ còn trong archive.

## Đã làm

| Việc | Kết quả kiểm |
|---|---|
| Engine MIT dùng chung `sokinl-ai/kits/_shared/engines/{seecode,machine-skill,teardown,bin}` (README ghi nguồn, LICENSE gốc, chỗ sửa) | `node_modules` không vào git; bước check báo thiếu |
| Mỗi kit #42 tới #44 có `scripts/render.sh` và `scripts/kit.sh check\|qc`, tìm gốc workspace qua `SOKINL_WORKSPACE` hoặc `git rev-parse` | Chạy trong `work/studio/_pro-test-*`: cả 3 PASS qc-kit |
| `kits.mjs`: check, render và qc của 3 kit trỏ sang script thật. Render gộp luôn qc; bước qc chỉ chạy khi đã có `out/master-9x16.mp4` (pipeline Studio cố ý bỏ bước render) | `node --check` OK. Studio phụ cổng 4327 (`SOKINL_SMOKE=1`): cả 3 kit pipeline xong, render xong, qc PASS (dự án `work/studio/pro-nghiemthu-*`) |
| seecode: cảnh 2D giả cất vào `out/archive/scene.v0-gem-2d.html`; thêm `spec.json`, `bbox.py` (cắt sát vùng sơ đồ), `title.mjs` (tiêu đề lớn từ spec) | Soi lưới: đủ 6 nút, chữ đọc rõ |
| Video mẫu seecode thay bằng bản do pipeline kit dựng; bản Pro v1 cất `archive/*.v1-pro-mau.*`; ảnh đại diện làm lại | qc PASS 16 s |
| `kit-roadmap.md`: #42 tới #44 `live`, #45 tới #48 `live (G3 2D tạm)`, thêm mục ghi quyền anh Long | `self-test-kits.mjs` từ FAIL (48 khác 41) thành PASS |

## Còn lại

1. **#45 tới #48 (đợt 2) vẫn giả:** video G3 là bảng 2D tiếng Anh (factory "3D" chỉ là thẻ phẳng, anatomy là hình người que), nút dựng dùng `html-skill-render.mjs --html scene.html` nhưng trong kit không có `scene.html`. Engine thật có sẵn ở `work/2026-12-19-gem/skills-3d-hoa-hoc/{factory-skill,anatomy,anima,tinycharts}`. Đã chuyển sang chat mới.
2. **Giao diện web công khai:** 7 kit mới không hiện ở trang chủ (10 việc, 33 phong cách). Soi trên Chrome thật: `tmp/eyes/pro-1219-kits.png`, `pro-1219-search.png`. Đưa lên UI cần anh duyệt (§14.1).
3. **tinycharts (PolyForm NC):** đã gắn cờ `nonCommercial`, tên kit có "(Phi thương mại)". Dùng kit này cho kênh kiếm tiền là dùng thương mại, cần anh quyết.
4. Studio chính ở cổng 4317 (chạy từ 16:28) chưa nạp `kits.mjs` mới, cần khởi động lại khi không còn job nào. Pro không tắt tiến trình đó.
5. Chưa commit.
