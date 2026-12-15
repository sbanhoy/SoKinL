# Task: Chốt danh sách việc anh phải làm cho tập 1 (chỉ đọc, không đăng)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-11T09:20:00.000Z
map_note=map/kenh/lo-trinh.md
muc_tieu_cha=M1208-TAP1
write_scope=out/1211-tap1-viec-anh/**
write_scope=.agents/runs/viec-anh-tap1-1211/**
qc=test -f out/1211-tap1-viec-anh/VIEC-ANH.md
qc=grep -q '^## Việc anh phải làm' out/1211-tap1-viec-anh/VIEC-ANH.md
qc=test "$(grep -c '^- \[ \]' out/1211-tap1-viec-anh/VIEC-ANH.md)" -ge 3
-->

## Mục tiêu
Từ hồ sơ tập 1 đã có trong máy, chốt một danh sách ngắn những việc chỉ anh Long làm được (đổi tên kênh, xoá video cũ, bật public, chốt gu), mỗi việc một dòng, kèm điều kiện đã đủ hay còn thiếu. Không đăng, không xoá, không đổi gì trên kênh.

## Bối cảnh
Mốc `M1208-TAP1` (08/12) chưa đạt; hàng đợi thật đã có task rà trạng thái 7 mốc, nhưng chưa có bản danh sách việc dành riêng cho anh. Mọi thao tác trên kênh là R3b, chỉ anh quyết.

## Việc phải làm
1. Đọc `work/2026-12-10-kin1/JOB.md` (và file cùng thư mục nếu JOB.md trỏ tới), chỉ đọc.
2. Tách việc thành 3 nhóm: (a) chỉ anh làm được (R3b: đổi tên kênh, xoá video, public), (b) máy làm được ngay (R0–R1), (c) còn thiếu dữ kiện nên chưa làm.
3. Nhóm (a) viết dạng checklist `- [ ]`, mỗi dòng nêu rõ nút bấm/việc làm và điều kiện trước khi bấm.
4. Ghi rõ chỗ nào hồ sơ mâu thuẫn với `NOW.md`/`map/kenh/lo-trinh.md`.

## Acceptance (đo được)
- [ ] `out/1211-tap1-viec-anh/VIEC-ANH.md` tồn tại, có mục `## Việc anh phải làm`.
- [ ] Checklist `- [ ]` có ≥ 3 dòng, mỗi dòng một việc anh làm được trong ≤ 10 phút.
- [ ] Không có lệnh gọi mạng, không upload, không đăng, không xoá.
- [ ] RESULT.md + RESULT.json trong `.agents/runs/viec-anh-tap1-1211/`.

## Ràng buộc
- Chỉ đọc ngoài `write_scope`; không sửa `work/`, không sửa `AGENTS.md`.
- Không đọc file khoá; không dán token/khoá vào output.
- Không gọi Telegram, không gọi API kênh.
- Thời gian tối đa 20 phút; hồ sơ thiếu thì ghi thiếu, không đoán.

## Lệch spec
- Ghi mọi chỗ làm khác spec; không lệch ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; việc còn lại cho anh.
