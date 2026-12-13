# Task: Truy nguồn dòng báo "exit ≠ 0" trong NOW.md và đề xuất bỏ báo động giả (chỉ đọc, shadow)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=15
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-13T09:20+07:00
map_note=khong-doi: chỉ đọc mã sinh NOW và 3 bản chẩn đoán cũ, đề xuất trong tmp/; không sửa mã
muc_tieu_cha=M2412-NIGHT10
write_scope=tmp/m2412-nguon-exit15-1213/**
qc=test -s tmp/m2412-nguon-exit15-1213/PHAT-HIEN.md
qc=grep -q "^## Nguồn sinh" tmp/m2412-nguon-exit15-1213/PHAT-HIEN.md
qc=grep -q "^## Đề xuất" tmp/m2412-nguon-exit15-1213/PHAT-HIEN.md
-->

## Mục tiêu
Dòng "LaunchAgent com.sokinl.* có exit ≠ 0" trong `NOW.md` mục 5 đã gây **3 run chẩn đoán liên tiếp**
(`chan-doan-launchagent-1210`, `chan-doan-launchagent-1211`, `dieu-tra-launchagent-exit-15`) và cả ba
kết luận cùng một điều: `-15` là mã thoát **lần trước**, dịch vụ đang chạy. Báo động lặp này ăn ngân
sách đêm, đúng thứ mốc `M2412-NIGHT10` phải giữ. Cần chỉ ra **dòng mã nào sinh ra nó** và đề xuất cách
sửa nhãn, ở mức đề xuất (không sửa mã).

## Input (chỉ đọc)
- `NOW.md` mục 5 và `.agents/state/sre-status.json`.
- Mã sinh NOW: tìm trong `tools/` (gợi ý `grep -rln "exit ≠ 0\|LastExitStatus\|last exit" tools/`),
  bỏ qua `tools/night/checks/`.
- 3 bản chẩn đoán cũ: `.agents/runs/<id>/RESULT.md` của `chan-doan-launchagent-1210`,
  `chan-doan-launchagent-1211`, `dieu-tra-launchagent-exit-15`.
- **Không** quét `.agents/tasks/`, **không** đọc file khoá, **không** đọc `tools/night/checks/`.

## Việc phải làm
1. Tìm đúng file + số dòng sinh khối mục 5 của `NOW.md`; dán 5-15 dòng mã quanh đó.
2. Ghi bảng: 3 run chẩn đoán · ngày · kết luận 1 dòng · nguồn đọc (log nào).
3. Nêu vì sao nó là báo động giả (mã thoát lần trước vs trạng thái hiện tại), kèm bằng chứng 1 dòng.
4. Đề xuất 2 phương án sửa, **chỉ là văn bản**: (a) đổi nhãn mục 5 thành "mã thoát lần trước" kèm
   điều kiện chỉ báo khi không có pid; (b) bỏ hẳn dòng khỏi NOW, đưa vào báo cáo tuần. Mỗi phương án:
   sửa ở file nào, tốn gì, rủi ro gì.
5. Ghi `tmp/m2412-nguon-exit15-1213/PHAT-HIEN.md` với mục `## Nguồn sinh`, `## Vì sao báo động giả`,
   `## Đề xuất`.

## Acceptance (đo được)
- [ ] `PHAT-HIEN.md` có `## Nguồn sinh` ghi `đường/dẫn:dòng` và có trích mã.
- [ ] `## Đề xuất` có đúng 2 phương án, mỗi phương án nêu file phải sửa + rủi ro.
- [ ] Không sửa file mã nào; không ghi ngoài `write_scope`.

## Ràng buộc
- Chỉ đọc; không sửa `NOW.md`, không sửa mã sinh NOW, không đụng dịch vụ.
- Không gọi mạng, không đọc `.agents/config/*`, `.env*`, `secrets*`.
- Quá 15 phút thì ghi phần đã tìm được (tối thiểu `## Nguồn sinh`) rồi dừng.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
