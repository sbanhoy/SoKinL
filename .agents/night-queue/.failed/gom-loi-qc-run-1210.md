# Task: Gom nguyên nhân 6 QC đỏ + 6 run không done trong 24h thành ≤3 cụm sửa được (chỉ đọc)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-10T05:14+07:00
map_note=khong-doi: chỉ ghi trong .agents/runs/, không sửa map/
muc_tieu_cha=M-NEN
write_scope=.agents/runs/gom-loi-qc-run-1210/**
qc=test -s .agents/runs/gom-loi-qc-run-1210/NGUYEN-NHAN.md
qc=grep -c "^- " .agents/runs/gom-loi-qc-run-1210/NGUYEN-NHAN.md
-->

## Mục tiêu
`NOW.md` mục 1 ghi 29 run/24h với **3 failed + 3 blocked**, mục 2 ghi **6 QC đỏ**. Hiện mỗi run đỏ là một sự kiện rời, không ai biết chúng có chung một nguyên nhân. Ca này gom chúng thành **≤3 cụm nguyên nhân**, mỗi cụm kèm một việc sửa cụ thể để ca sau giao 1-2 task thay vì 6 phiếu.

## Input (chỉ đọc)
- `.agents/state/run-ledger.csv`, `NOW.md` mục 1-2, mục 6 (CI gần nhất).
- `.agents/runs/*/QC.json` và `.agents/runs/*/RESULT.md` của run có mtime trong 24h.
- `.agents/tasks/<id>.md` của đúng các run đỏ (chỉ các run đó, không quét cả thư mục tasks).
- Không đọc `.agents/config/*.yml`, `.env*`, `**/secrets*`.

## Việc phải làm
1. Lập danh sách run có `QC.json` chứa `status` khác `PASS`, hoặc `RESULT.json` có `status` khác `done`, trong 24h.
2. Với mỗi run: trích **tối đa 2 dòng** lỗi gốc (không dán cả log), gán vào một cụm nguyên nhân.
3. Ghi bảng `| run | qc | lỗi gốc (≤2 dòng) | cụm |`.
4. Mỗi cụm một dòng `- <tên cụm> · <số run> · <file/hàm phải sửa> · <qc đề xuất> · <trong 1 task ≤45 phút: được/không>`.
5. Kết luận cụm nào sửa được ngay ở R0-R1, cụm nào cần vượt R1 (khi đó ghi rõ, không tự lập phiếu).

## Acceptance (đo được)
- [ ] `.agents/runs/gom-loi-qc-run-1210/NGUYEN-NHAN.md` tồn tại, có ≥3 dòng bắt đầu bằng `- `.
- [ ] Mỗi run đỏ trong danh sách bước 1 xuất hiện đúng một lần trong bảng, không bỏ sót, không bịa run mới.
- [ ] Mỗi cụm có qc đề xuất chạy bằng máy (không phải "xem bằng mắt").
- [ ] Không sửa file nào ngoài `write_scope`, không chạy lại test, không sửa bộ kiểm.

## Ràng buộc
- Chỉ đọc. Không sửa code, không sửa `tools/night/checks/**`, không chạy lại task đỏ.
- Không mạng, không push, không launchctl, không restart dịch vụ.
- Thời gian tối đa: 30 phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
