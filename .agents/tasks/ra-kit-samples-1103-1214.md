# Task: Rà kits/kit-samples-1103 (1,1G): phần nào còn dùng, phần nào dọn được

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R0
superpowers=off
approved_by=anh-long-14-12
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-14T11:20+07:00
map_note=map/du-lieu/o-dia-va-don-dep.md
muc_tieu_cha=M-NEN
write_scope=work/2026-12-14-ra-kit-samples/**
qc=test -f work/2026-12-14-ra-kit-samples/BAO-CAO.md
qc=test -f work/2026-12-14-ra-kit-samples/bang.tsv
qc=test $(grep -c . work/2026-12-14-ra-kit-samples/bang.tsv) -ge 15
qc=git diff --quiet -- kits/
-->

## Mục tiêu
Báo cáo Gem dọn workspace mục 3.3b (anh Long duyệt 14/12): biết `kits/kit-samples-1103` còn dùng không trước khi dọn. Phiếu CHỈ ĐỌC: không xoá, không sửa gì trong `kits/`, không `npm install`.

## Việc phải làm
1. Với 14 thư mục con của `kits/kit-samples-1103/`: đo `du -sk` (cả phần `node_modules` riêng), số file git theo dõi (`git ls-files <dir> | wc -l`), ngày sửa file mới nhất ngoài `node_modules`.
2. Tìm chỗ trỏ tới: `grep -rIn "kit-samples-1103" tools/ sokinl-ai/ bench/ map/ skills/ docs/ --exclude-dir=node_modules`. Với mỗi chỗ trong `tools/`: đọc 10 dòng quanh đó, ghi rõ trỏ thư mục con nào, và script đó còn chạy không (có trong `~/Library/LaunchAgents/com.sokinl.*.plist` hoặc bị file khác gọi không: `grep -rln "<tên script>" tools/ ~/Library/LaunchAgents`).
3. `kinetic-type/node_modules`: có `package.json` + lockfile không (tạo lại được bằng `npm ci`), có bị git theo dõi không (`git ls-files kits/kit-samples-1103/kinetic-type/node_modules | wc -l`).
4. Ghi `bang.tsv`: cột `thu_muc  kb  kb_node_modules  git_files  moi_nhat  bi_tro_boi  de_xuat` (de_xuat ∈ GIU / XOA_NODE_MODULES / LUU_TRU_DRIVE / CHUA_RO), 1 dòng tiêu đề + 14 dòng.
5. `BAO-CAO.md` ≤ 25 dòng: tổng GB thu hồi được theo từng đề xuất, bằng chứng (lệnh + kết quả), cái gì còn bị tool sống trỏ tới thì GIU.

## Điều kiện dừng
- Không ghi ngoài `work/2026-12-14-ra-kit-samples/`. Lệnh nào cần ghi vào `kits/` thì dừng, ghi vào báo cáo.

## Acceptance
- [ ] Mọi `qc=` xanh. RESULT.md ≤ 15 dòng.
