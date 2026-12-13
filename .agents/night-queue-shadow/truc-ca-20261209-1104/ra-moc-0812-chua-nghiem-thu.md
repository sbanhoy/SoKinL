# Task: Rà trạng thái 7 mốc 08/12, ghi rõ mốc nào chưa nghiệm thu

<!-- meta
mode=accept-edits
# depth: mô tả độ sâu bằng lời (spec 1 trang | 3 trang | full). KHÔNG dùng effort= (không ai đọc).
depth=spec 1 trang
model=
timeout_min=30
# risk: R0|R1|R2|R3 (PROTOCOL §2). R3 = chỉ anh duyệt; ca đêm tự chặn R3/high
risk=R0
approved_by=truc-ca
# resource: normal | render (render = độc quyền 1/lúc; tự bật nếu write_scope chứa .claims/render)
resource=normal
# depends_on: tên task phải xong trước (vd: kit6-demo-ready); để trống nếu độc lập
depends_on=
# subagents: yes = cho worker chia subagent song song khi task lớn (tối đa 4; run-task.sh chỉ nhận đúng chữ yes); no = 1 agent
subagents=no
# constitution: đường dẫn hiến pháp dự án + điều nào ràng buộc task này
constitution=
approved_at=2026-12-09T04:10+07:00
# map_note: ghi chú bản đồ phải sửa trong map/, hoặc khong-doi: <lý do>
map_note=map/kenh/lo-trinh.md: mục "Hiện trạng so với mốc 08/12" đang đo 25/11, cần cập nhật ngày đo
# muc_tieu_cha: ID mốc ở cột ID bảng "Mốc" trong map/kenh/lo-trinh.md
muc_tieu_cha=M1208-TAP1
# write_scope: đường dẫn tương đối trong $WS
write_scope=.agents/runs/ra-moc-0812-chua-nghiem-thu/**
# qc=: biến đường dẫn phải bọc "..."
qc=test -s .agents/runs/ra-moc-0812-chua-nghiem-thu/BANG-MOC.md
qc=grep -c "M1208-" .agents/runs/ra-moc-0812-chua-nghiem-thu/BANG-MOC.md
-->

## Mục tiêu
Đo lại 7 mốc 08/12 (`M1208-TAP1`, `M1208-O40`, `M1208-DRIVE`, `M1208-NHANAI`, `M1208-TREND`, `M1208-LONG16`, `M1208-KALLAWAY`) theo trạng thái thật hôm nay, mỗi mốc một dòng đạt/chưa đạt kèm bằng chứng đo được.

## Input
- `map/kenh/lo-trinh.md` mục "Mốc" và "Hiện trạng so với mốc 08/12 (đo 25/11)" (chỉ đọc).
- `NOW.md`, `.agents/state/run-ledger.csv`, `tools/vfx/long16/`, `tools/trends/pull.mjs` nếu cần kiểm tồn tại.

## Việc phải làm
1. Lập bảng 7 dòng: mốc · trạng thái (`đạt`/`chưa đạt`/`không đo được`) · bằng chứng (lệnh đã chạy hoặc file đã xem) · ngày đo.
2. Mốc nào đo bằng lệnh được thì ghi lệnh và kết quả, không đoán.
3. Ghi rõ mốc nào cần anh quyết (`M1208-TAP1` đổi tên kênh, `M1208-KALLAWAY` duyệt luật) để không ai tự làm thay.

## Acceptance (đo được)
- [ ] `BANG-MOC.md` có đủ 7 dòng, mỗi dòng có chuỗi `M1208-` tương ứng.
- [ ] Không sửa `map/kenh/lo-trinh.md`, không đổi tên kênh, không xoá video, không đụng skill `minimal-talking-head`.
- [ ] Không đụng file ngoài `write_scope`.

## Ràng buộc
- Chỉ đọc hệ thống, ghi trong `.agents/runs/ra-moc-0812-chua-nghiem-thu/`.
- Không mạng, không xoá, không push, không launchctl.
- Thời gian tối đa: 30 phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
