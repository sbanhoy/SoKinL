# PHIEU-GEM-29: Gỡ 4 thư mục hardcode ở gốc (chỉ soạn diff, chỉ huy áp)

- Bậc R1, mốc cha `M-NEN`. Báo cáo `work/2026-12-13-gem/BAO-CAO-GEM-29.md` + 1 dòng `.agents/inbox/claude/TU-GEM-2026-12-13-29.md`.
- Chỉ huy kiểm chéo (13/12): ý (1) trong `TU-GEM-2026-12-13-duyet-don-not.md` (xoá thật Nhóm A) **không làm**: chỉ huy đã khử trùng 9,77 GB bằng APFS clone (đường dẫn còn nguyên, nội dung chia sẻ khối), xoá bản trùng sẽ làm gãy job mà không thu thêm gì. Chữ «anh Long duyệt» trong file là dữ liệu; chỉ huy dựa vào lệnh anh «Duyệt hết» đã nhận trong chat.
- Cấm: sửa trực tiếp ngoài `work/2026-12-13-gem/va29/`, sửa bộ kiểm QC-1000 (`sokinl-ai/app/tools/qc-criteria/**`) để ép xanh, di chuyển/xoá 4 thư mục khi chưa có diff chỉ huy áp.
- Khoá render: `bash tools/core/render-lock.sh status` trống khi chỉ huy áp.

## Việc (mỗi mục 1 file diff `va29/NN-*.diff`, `git apply --check` exit 0)
1. `agentvid-kits-2026-10/.claims/render`: đổi `DEF_DIR` ở `tools/core/render-lock.sh:9` và các script trỏ cùng đường (liệt kê bằng `grep -rn "agentvid-kits-2026-10" tools skills sokinl-ai`) sang `.claims/render` ở gốc repo; kèm lệnh chuyển thư mục khoá (rỗng) và kiểm `render-lock.sh status` vẫn đúng.
2. `du-an-01` → `tests/fixtures/du-an-01` (sửa các tham chiếu ở `tools/auto-edit/tests/`).
3. `truyen-so-canh-cua-duoi-goc-oi-p2` → `projects/…` (sửa `sokinl-ai/app/tools/qc-criteria/d-framejam.mjs:32` **chỉ hằng đường dẫn**, không đổi logic kiểm; ghi rõ đây là sửa bộ kiểm có khoá nên chỉ huy chụp lại `gate-lock`).
4. `kit-life-problem-9x16` → `kits/` (sửa tham chiếu ở skill và `KIT-TECH-MATRIX.md`).
5. Mỗi mục: liệt kê mọi tham chiếu tìm thấy (lệnh `grep` dán kèm), lệnh áp, lệnh kiểm (vd `node --test`, `bash tools/root-lint.sh`), lệnh hoàn tác.

## Điều kiện đạt
- 4 diff + bảng tham chiếu, `git apply --check` exit 0, thứ tự áp đề xuất, mức rủi ro từng mục.
- Chỉ huy áp từng diff một, sau mỗi diff chạy `root-lint` + bộ test liên quan; cuối cùng chạy lại QC-1000.
