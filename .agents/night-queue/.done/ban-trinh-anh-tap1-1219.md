# Task: Bản trình anh — tập 1 chưa quay, kênh chưa đổi tên, 2 đề xuất chờ duyệt (M1208-TAP1)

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
superpowers=off
constitution=
approved_at=2026-12-19T09:00+07:00
map_note=khong-doi: ban trinh anh, khong doi he thong
muc_tieu_cha=M1208-TAP1
write_scope=.agents/runs/ban-trinh-anh-tap1-1219/**
qc=test -s .agents/runs/ban-trinh-anh-tap1-1219/BAO-CAO.md
qc=grep -q "^## Việc anh cần quyết" .agents/runs/ban-trinh-anh-tap1-1219/BAO-CAO.md
-->

## Mục tiêu
Gom một bản trình ngắn cho anh về 3 việc đang chờ anh quyết của mốc M1208-TAP1:
tập 1 chưa quay, kênh chưa đổi tên, và 2 đề xuất đang chờ duyệt. Ghi vào
`.agents/runs/ban-trinh-anh-tap1-1219/BAO-CAO.md`. Chỉ đọc, không gửi Telegram,
không đăng bài, không sửa code.

## Input
- `map/kenh/lo-trinh.md` phần Hiện trạng (M1208-TAP1 chưa đạt)
- `NOW.md` mục 7 (đề xuất chờ anh duyệt)
- `.agents/state/team/ke-hoach-2026-12-19.json`
- `.agents/decisions/pending/` (danh mục phiếu chờ) và file đề xuất
  `.agents/decisions/proposals/2026-12-01-ba-viec-claude-team.md`,
  `AGENTS-md-v3.md` nếu tồn tại; thiếu thì ghi "không tìm thấy file", không đoán
- `work/2026-12-10-kin1/JOB.md` nếu tồn tại

## Việc phải làm
1. Mục "Tập 1": trạng thái chưa quay, hồ sơ liên quan, việc anh cần chốt (ngày
   public, xác nhận kênh) — ghi nguồn cụ thể.
2. Mục "Kênh": hiện trạng kênh `@sbanhoy`, tên hiển thị còn SoKinL, chưa đổi tên;
   việc cần anh xác nhận trước khi đổi/xoá video cũ.
3. Mục "2 đề xuất chờ duyệt": nêu tên, trạng thái phiếu/hồ sơ tìm được, ai cần
   quyết, và cái gì đang chặn (nêu rõ nếu thiếu file).
4. Mục `## Việc anh cần quyết`: gạch đầu dòng ngắn, mỗi việc 1 câu + mức độ gấp.
5. Không gọi mạng, không `launchctl`, không xoá file, không ghi ngoài `write_scope`.

## Acceptance (đo được)
- [ ] `.agents/runs/ban-trinh-anh-tap1-1219/BAO-CAO.md` tồn tại, không rỗng.
- [ ] Có mục `## Việc anh cần quyết` và đủ 3 nhóm việc trên.
- [ ] Tất cả `qc=` pass.
- [ ] Không ghi ngoài `write_scope`.

## Ràng buộc
- Chỉ đọc/ghi trong phạm vi trên; không chạy task nào khác.
- Thời gian tối đa: 15 phút.

## Lệch spec
- Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
