# Task: <tiêu đề ngắn>

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=normal
approved_by=lead
# resource: normal | render (render = độc quyền 1/lúc; tự bật nếu write_scope chứa .claims/render)
resource=normal
# depends_on: tên task phải xong trước (vd: kit6-demo-ready); để trống nếu độc lập
depends_on=
# subagents: allow = cho worker chia subagent song song khi task lớn (tối đa 3); no = 1 agent
subagents=no
# constitution: đường dẫn hiến pháp dự án + điều nào ràng buộc task này (vd .agents/state/CONSTITUTION-sokinl.md#II,III)
# để trống nếu dự án chưa có; task phải ghi kết quả kiểm từng điều vào báo cáo
constitution=
approved_at=2026-10-23T12:00+07:00
write_scope=duong/dan/**
write_scope=path/khac/**
qc=test -f duong/dan/out/master.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 duong/dan/out/master.mp4 | grep -q '^1080,1920$'
-->

## Mục tiêu
<1 tới 3 câu, kết quả cuối cùng phải có>

## Input
- <file/asset/link/kit cần dùng>

## Việc phải làm
1. ...
2. ...

## Acceptance (đo được)
- [ ] Artifact: `<path>` tồn tại; thông số: ...
- [ ] Tất cả `qc=` pass
- [ ] Constitution: mọi điều ghi ở meta `constitution=` đã kiểm, kết quả từng điều ghi trong báo cáo
- [ ] Không đụng file ngoài `write_scope`
- [ ] Báo cáo: JSON đúng schema

## Ràng buộc
- Brand: SoKinL AI (nếu video). 9:16 · 1080×1920 · 30fps · tiếng Việt đúng dấu.
- Không đổi/cài lại kit; không sửa studio nếu task không yêu cầu.
- Song song: task sẽ chạy cùng lúc với task khác nếu write_scope không giao nhau; render độc quyền.
- Task lớn chia được ≥2 phần độc lập: đặt `subagents=allow` để worker dùng subagent CLI.
- Thời gian tối đa: `timeout_min` phút.

## Gợi ý kỹ thuật (worker được tự do hơn)
- ...

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); rủi ro; việc tiếp theo.
