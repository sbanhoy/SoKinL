# Task: Điều tra com.sokinl.studio và sre-daemon thoát mã -15

<!-- meta
mode=accept-edits
# depth: mô tả độ sâu bằng lời (spec 1 trang | 3 trang | full). KHÔNG dùng effort= (không ai đọc).
depth=spec 1 trang
model=
timeout_min=25
# risk: R0|R1|R2|R3 (PROTOCOL §2). R3 = chỉ anh duyệt; ca đêm tự chặn R3/high
risk=R1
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
map_note=khong-doi: chỉ đọc log, chưa sửa dịch vụ
# muc_tieu_cha: ID mốc ở cột ID bảng "Mốc" trong map/kenh/lo-trinh.md
muc_tieu_cha=M-NEN
# write_scope: đường dẫn tương đối trong $WS
write_scope=.agents/runs/dieu-tra-launchagent-exit-15/**
# qc=: biến đường dẫn phải bọc "..."
qc=test -s .agents/runs/dieu-tra-launchagent-exit-15/BAO-CAO.md
qc=grep -q "^## Nguyên nhân khả dĩ" .agents/runs/dieu-tra-launchagent-exit-15/BAO-CAO.md
-->

## Mục tiêu
Tìm nguyên nhân hai LaunchAgent `com.sokinl.studio` và `com.sokinl.sre-daemon` thoát mã -15 (SIGTERM), có phải do ổ đầy (đang dưới 10 GB) hay do launchd/user dừng tay. Chỉ chẩn đoán, không khởi động lại.

## Input
- `.agents/state/sre-status.json`, `.agents/inbox/sre/sre-to-dsh.md` (chỉ đọc).
- Log trong `~/Library/Logs/` nếu tên file không chứa khoá; ưu tiên log trong `tmp/` và `.agents/state/`.

## Việc phải làm
1. Xác định thời điểm hai tiến trình nhận SIGTERM, so với thời điểm ổ tụt dưới ngưỡng.
2. Đọc dòng cuối log của từng dịch vụ, ghi nguyên văn dòng lỗi (không chép khoá/token).
3. Nêu 2-3 nguyên nhân khả dĩ kèm bằng chứng, xếp theo xác suất; nêu bước xác minh tiếp theo.

## Acceptance (đo được)
- [ ] `BAO-CAO.md` có `## Nguyên nhân khả dĩ` và `## Bước xác minh tiếp theo`.
- [ ] Không chạy `launchctl`, không restart, không kill tiến trình, không sửa plist.
- [ ] Không đụng file ngoài `write_scope`.

## Ràng buộc
- Chỉ đọc log và ghi trong `.agents/runs/dieu-tra-launchagent-exit-15/`.
- Không mạng, không xoá, không push, không launchctl.
- Thời gian tối đa: 25 phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
