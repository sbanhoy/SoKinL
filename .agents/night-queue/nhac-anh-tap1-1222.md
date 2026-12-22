# Task: Soạn bản nhắc anh 2 đề xuất chờ duyệt và mốc TAP1

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=10
risk=R0
approved_by=truc-ca
approved_at=2026-12-22T15:03:00+07:00
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: chỉ soạn ghi chú nhắc, không đổi hệ thống
muc_tieu_cha=M1208-TAP1
write_scope=.agents/reports/nhac-anh-tap1-1222/**
qc=test -s ".agents/reports/nhac-anh-tap1-1222/BAN-NHAC.md"
-->

## Mục tiêu
Soạn bản nhắc ngắn (tối đa 15 dòng) cho anh về 2 đề xuất đang chờ duyệt và hiện trạng mốc `M1208-TAP1`; chỉ ghi file nháp, không gửi tin ra ngoài.

## Input
- `NOW.md` mục 7 (2 đề xuất chờ duyệt) và mục Mốc.
- `map/kenh/lo-trinh.md` mốc `M1208-TAP1`.
- `work/2026-12-10-kin1/JOB.md` nếu tồn tại thì đọc để lấy trạng thái tập 1; không có thì ghi rõ thiếu.

## Việc phải làm
1. Tóm tắt tên 2 đề xuất đang chờ duyệt: `2026-12-01-ba-viec-claude-team.md` và `AGENTS-md-v3.md`.
2. Ghi rõ mốc `M1208-TAP1`: tập 1 chưa quay, đã quá mốc 08/12, ngày public do anh chốt.
3. Nếu `work/2026-12-10-kin1/JOB.md` có dữ liệu mới thì dẫn 1 dòng; không có thì ghi "chưa kiểm".
4. Ghi file `.agents/reports/nhac-anh-tap1-1222/BAN-NHAC.md`, không gửi Telegram/mạng.

## Acceptance (đo được)
- [ ] `.agents/reports/nhac-anh-tap1-1222/BAN-NHAC.md` tồn tại, tối đa 15 dòng.
- [ ] Có đủ tên 2 đề xuất và dòng trạng thái `M1208-TAP1`.
- [ ] Tất cả `qc=` pass.

## Ràng buộc
- Chỉ ghi trong `.agents/reports/nhac-anh-tap1-1222/**`.
- Không gửi tin ra ngoài, không sửa đề xuất, không xoá file.
- Thời gian tối đa 10 phút.

## Lệch spec
không

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
