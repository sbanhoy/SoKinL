# Task: Xác nhận job tự dọn đã chạy dry-run

<!-- meta
mode=accept-edits
# depth: mô tả độ sâu bằng lời (spec 1 trang | 3 trang | full). KHÔNG dùng effort= (không ai đọc).
depth=spec 1 trang
model=
timeout_min=20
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
map_note=khong-doi: việc chỉ đọc bằng chứng, không đổi hệ thống
# muc_tieu_cha: ID mốc ở cột ID bảng "Mốc" trong map/kenh/lo-trinh.md
muc_tieu_cha=M1208-O40
# write_scope: đường dẫn tương đối trong $WS
write_scope=.agents/runs/kiem-job-tu-don-dryrun/**
# qc=: biến đường dẫn phải bọc "..."
qc=test -s .agents/runs/kiem-job-tu-don-dryrun/BAO-CAO.md
qc=grep -q "^## Bằng chứng" .agents/runs/kiem-job-tu-don-dryrun/BAO-CAO.md
-->

## Mục tiêu
Chốt có hay không bằng chứng job tự dọn ổ đã chạy dry-run, và nếu có thì lần chạy gần nhất là khi nào, log ở đâu, quét bao nhiêu GB. Mốc `M1208-O40` yêu cầu "Job tự dọn chạy dry-run" nhưng chưa có biên bản nghiệm thu.

## Input
- Log job tự dọn trong `tmp/`, `.agents/state/`, `.agents/inbox/` (chỉ đọc).
- `NOW.md` mục 4 (đĩa) và `.agents/state/run-ledger.csv` nếu cần đối chiếu thời điểm.

## Việc phải làm
1. Tìm log/biên bản dry-run của job tự dọn (mẫu tên có "don", "clean", "dry").
2. Ghi rõ: chạy lúc nào, ai/cron nào chạy, tham số dry-run, số GB sẽ giải phóng, kết quả.
3. Không tìm thấy bằng chứng thì kết luận thẳng "chưa có bằng chứng dry-run", không suy đoán.

## Acceptance (đo được)
- [ ] `BAO-CAO.md` có mục `## Bằng chứng` (đường dẫn log + thời điểm + tham số) và mục `## Kết luận` (một trong hai: "đã dry-run" hoặc "chưa có bằng chứng").
- [ ] Không xoá, không di chuyển, không chạy job tự dọn, không restart dịch vụ.
- [ ] Không đụng file ngoài `write_scope`.

## Ràng buộc
- Chỉ đọc và ghi trong `.agents/runs/kiem-job-tu-don-dryrun/`.
- Không mạng, không xoá, không push, không launchctl.
- Thời gian tối đa: 20 phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
