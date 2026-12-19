# Task: Lập hồ sơ trình anh duyệt dọn đĩa (chỉ đọc)

<!-- meta
mode=accept-edits
depth=spec 1 trang
timeout_min=20
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-16T00:18:24+07:00
map_note=khong-doi: task chỉ đọc và ghi hồ sơ trong .agents/runs, không đổi hệ thống
muc_tieu_cha=M-NEN
write_scope=.agents/runs/ho-so-don-dia-1216/**
qc=test -s .agents/runs/ho-so-don-dia-1216/BAO-CAO.md
qc=test -s .agents/runs/ho-so-don-dia-1216/TRINH-ANH.md
qc=grep -q "GB" .agents/runs/ho-so-don-dia-1216/TRINH-ANH.md
-->

## Mục tiêu
Chuyển kết quả rà đĩa 15/12 (`do-o-dia-ung-vien-don-1215`) thành hồ sơ ngắn để anh duyệt bước dọn đĩa tiếp theo, vì đĩa còn ~24.8 GB dưới ngưỡng 40 GB của M-NEN.

## Input
- `.agents/runs/do-o-dia-ung-vien-don-1215/` (RESULT.md và báo cáo kèm theo nếu có)
- `NOW.md` mục "Đĩa"
- Chỉ đọc thêm metadata/kích thước các mục đã nêu trong báo cáo; không đọc nội dung file khoá/bí mật.

## Việc phải làm
1. Đọc báo cáo 15/12, lập bảng 7 mục `can-duyet`, 1 mục `an-toan` (~/Library/Caches 3.59 GB), 2 mục `cam`: đường dẫn, kích thước, vì sao đáng dọn, rủi ro khi dọn.
2. Kiểm nhanh bằng `du -sk` (chỉ đọc) kích thước hiện tại của mục an toàn và các mục can-duyet để xác nhận số khớp báo cáo 15/12.
3. Ghi `BAO-CAO.md`: bảng dữ liệu + phân loại bậc risk cho từng mục (R1/R2/R3) + mục `## Kết luận`.
4. Ghi `TRINH-ANH.md` ≤ 25 dòng: `## Xin anh chốt`, danh sách mục đề nghị duyệt kèm GB, phương án an toàn nhất nếu anh chưa trả lời.
5. Chỉ đọc và ghi trong `write_scope`; không dọn, không di chuyển, không gọi mạng, không bật/tắt dịch vụ.

## Acceptance (đo được)
- [ ] `BAO-CAO.md` có bảng dữ liệu, phân loại risk và kết luận
- [ ] `TRINH-ANH.md` có mục "## Xin anh chốt" và số liệu GB
- [ ] Không sửa file ngoài `write_scope`

## Lệch spec
- Liệt kê chỗ làm khác spec (nếu có); không lệch ghi đúng chữ `không`.
