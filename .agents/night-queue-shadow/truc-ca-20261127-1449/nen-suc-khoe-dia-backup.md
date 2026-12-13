# Task: Ảnh chụp sức khoẻ nền (đĩa, backup, SRE) — chỉ đọc

<!-- meta
mode=accept-edits
effort=medium
timeout_min=15
risk=R1
approved_by=truc-ca
resource=normal
subagents=no
approved_at=2026-11-27T07:49:43.523Z
map_note=map/phong-ban/truc-ca.md
muc_tieu_cha=M-NEN
write_scope=.agents/runs/nen-suc-khoe-dia-backup-2711/**
qc=test -s .agents/runs/nen-suc-khoe-dia-backup-2711/REPORT.md
qc=grep -Eq '^(DIA_TRONG_GB|BACKUP_TUOI_GIO|SRE_PATROL_PHUT)=' .agents/runs/nen-suc-khoe-dia-backup-2711/REPORT.md
-->

## Mục tiêu
Có một ảnh chụp số đo nền hằng ngày để phát hiện sớm đĩa đầy, backup quá cũ, SRE ngừng canh. Chỉ đọc, không xoá, không restart gì.

## Input
- `.agents/state/sre-status.json` (khoá `lastPatrolAt`, `healedCount`)
- `NOW.md` mục 4 (Đĩa) nếu file có số
- Thư mục backup theo `map/he-thong/` (đọc, không sửa)

## Việc phải làm
1. Đo dung lượng trống (`df -g` hoặc `df -h`), ghi `DIA_TRONG_GB=<số>`.
2. Tìm bản backup mới nhất, tính tuổi giờ, ghi `BACKUP_TUOI_GIO=<số>`.
3. Tính số phút từ `lastPatrolAt` tới lúc chạy, ghi `SRE_PATROL_PHUT=<số>`.
4. Ghi `.agents/runs/nen-suc-khoe-dia-backup-2711/REPORT.md` gồm 3 dòng khoá trên + 1 dòng nhận xét (dưới 60 từ).

## Acceptance (đo được)
- [ ] `REPORT.md` tồn tại, có đúng 3 dòng khoá `DIA_TRONG_GB=`, `BACKUP_TUOI_GIO=`, `SRE_PATROL_PHUT=`
- [ ] Không chạy `rm`, `launchctl`, `git push`, không gọi mạng, không sửa file ngoài `write_scope`
- [ ] Báo cáo: RESULT.json đúng schema

## Ràng buộc
- Chỉ đọc hệ thống; mọi hành động sửa chữa để lại cho phiếu/người quyết.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- không

## Báo cáo cần có
- Tóm tắt; 3 số đo; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
