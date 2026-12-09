# Task: Kiểm kê `.agents/backup/` (chỉ đọc), lập bảng tuổi + dung lượng + đường dẫn còn tham chiếu

<!-- meta
mode=accept-edits
depth=spec 1 trang
timeout_min=12
risk=R1
approved_by=truc-ca
resource=normal
subagents=no
approved_at=2026-12-09T01:05+07:00
map_note=map/luat/vung-cam.md
muc_tieu_cha=M-NEN
write_scope=.agents/runs/kiem-ke-backup-chi-doc-0912/**
qc=test -s .agents/runs/kiem-ke-backup-chi-doc-0912/BACKUP.md
qc=node -e 'const t=require("fs").readFileSync(".agents/runs/kiem-ke-backup-chi-doc-0912/BACKUP.md","utf8");const rows=t.split("\n").filter(l=>/^\| `/.test(l));if(!t.includes("TONG_BACKUP_MB="))throw new Error("thieu TONG_BACKUP_MB");if(rows.length<8)throw new Error("duoi 8 dong bang, co "+rows.length);console.log("PASS rows="+rows.length)'
-->

## Mục tiêu
Có bảng số đo từng thư mục trong `.agents/backup/` (dung lượng, ngày tạo, còn được file nào tham chiếu không) để lần sau xoá được mà không đoán. Chỉ đọc, tuyệt đối không xoá.

## Input
- `.agents/backup/` (11 thư mục + 6 file lẻ)
- `map/luat/vung-cam.md` §3 (tầng đóng băng, quy tắc giữ bản cũ)

## Việc phải làm
1. Với mỗi mục trong `.agents/backup/`: đo `du -sk`, lấy mtime, đếm số file.
2. Với mỗi mục: `grep -rl` tên mục đó trong `map/`, `.agents/*.md`, `tools/` (bỏ qua chính `.agents/backup/`) để biết còn ai tham chiếu. Ghi số lần khớp.
3. Ghi `.agents/runs/kiem-ke-backup-chi-doc-0912/BACKUP.md`:
   - dòng `TONG_BACKUP_MB=<số>`
   - một bảng markdown, mỗi mục một dòng bắt đầu bằng `| \`` (tên), cột: tên, KB, mtime, số file, số tham chiếu, "giữ/xem lại".
4. Xếp hạng 3 mục cũ nhất theo mtime, kèm 1 dòng nhận xét về mục nào chắc chắn còn dùng.

## Acceptance (đo được)
- [ ] `BACKUP.md` có `TONG_BACKUP_MB=` và ≥8 dòng bảng
- [ ] Không chạy `rm`, `mv`, `launchctl`, `git push`; không gọi mạng; không ghi ngoài `write_scope`
- [ ] Báo cáo: RESULT.json đúng schema `tools/night/result-check.mjs`

## Ràng buộc
- Chỉ đọc `.agents/backup/`. Muốn xoá thì để người quyết định, không tự làm.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- không

## Báo cáo cần có
- Tóm tắt; tổng MB; 3 mục cũ nhất; QC (lệnh + kết quả); lệch spec; việc tiếp theo (đề xuất xoá mục nào, cần phiếu ai duyệt).
