# Task: Đo dung lượng theo thư mục gốc (chỉ đọc), lập bảng ứng viên dọn cho lô C

<!-- meta
mode=accept-edits
depth=spec 1 trang
timeout_min=15
risk=R1
approved_by=truc-ca
resource=normal
subagents=no
approved_at=2026-12-09T14:04+07:00
map_note=map/phong-ban/truc-ca.md
muc_tieu_cha=M1208-O40
write_scope=.agents/runs/do-dung-luong-theo-thu-muc-0912/**
qc=test -s .agents/runs/do-dung-luong-theo-thu-muc-0912/DUNG-LUONG.md
qc=node -e 'const t=require("fs").readFileSync(".agents/runs/do-dung-luong-theo-thu-muc-0912/DUNG-LUONG.md","utf8");const rows=t.split("\n").filter(l=>/^\| `/.test(l));if(!/^TRONG_CON_GB=/m.test(t))throw new Error("thieu TRONG_CON_GB=");if(rows.length<10)throw new Error("duoi 10 dong bang, co "+rows.length);console.log("PASS rows="+rows.length)'
-->

## Mục tiêu
Có bảng đo dung lượng thật theo từng thư mục con ở cấp 1–2 của workspace, xếp hạng chỗ đang ăn ổ, để lần sau lập được danh sách lô C (xoá) bằng số đo chứ không đoán. Chỉ đọc, tuyệt đối không xoá.

## Input
- Ổ hiện còn 6.0 GB trống (`df -h .`), dưới mức 40 GB của mốc `M1208-O40`.
- `.agents/backup/` đã có task kiểm kê riêng (`kiem-ke-backup-chi-doc`) — task này KHÔNG đo lại thư mục đó, chỉ ghi một dòng tham chiếu.
- `map/luat/vung-cam.md` §3 (tầng đóng băng: `agentvid-motion-*`, `sokinl-brand/`, bộ kiểm không được đề xuất xoá).

## Việc phải làm
1. Ghi `df -h .` lấy dòng `/System/Volumes/Data`, tính số GB trống, ghi dòng `TRONG_CON_GB=<số>`.
2. `du -sk` từng thư mục cấp 1 trong workspace (bỏ `.git` nếu quá chậm, ghi rõ đã bỏ). Với 5 thư mục lớn nhất, đo tiếp cấp 2.
3. Với mỗi thư mục đo được: đếm số file, lấy mtime mới nhất, và đánh dấu có thuộc tầng đóng băng hay không.
4. Ghi `.agents/runs/do-dung-luong-theo-thu-muc-0912/DUNG-LUONG.md`:
   - dòng `TRONG_CON_GB=<số>`
   - bảng markdown, mỗi dòng bắt đầu bằng `| \`` (tên thư mục), cột: KB, số file, mtime mới nhất, đóng băng?, "ứng viên lô C / giữ".
5. Xếp hạng 5 thư mục lớn nhất kèm 1 dòng nhận xét mỗi cái: dọn được ngay bằng tay, phải có bản sao trước, hay không được đụng.

## Acceptance (đo được)
- [ ] `DUNG-LUONG.md` có `TRONG_CON_GB=` và ≥10 dòng bảng
- [ ] Không chạy `rm`, `mv`, `launchctl`, `git push`; không gọi mạng; không ghi ngoài `write_scope`
- [ ] Báo cáo: RESULT.json đúng schema `tools/night/result-check.mjs`

## Ràng buộc
- Chỉ đọc. Muốn xoá là việc của người có quyền, không tự làm, không lập phiếu xoá nếu chưa có đường dẫn thật.
- Không đo/đụng `sokinl-ai/**`, `skills/minimal-talking-head/**`, `.agents/config/**`.
- Thời gian tối đa: `timeout_min` phút. Nếu `du` chậm quá, ghi phần đã đo được và dừng.

## Lệch spec
- không

## Báo cáo cần có
- Tóm tắt; GB trống; 5 thư mục lớn nhất; QC (lệnh + kết quả); lệch spec; việc tiếp theo (đề xuất lô C, cần phiếu ai duyệt).
