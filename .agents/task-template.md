# Task: <tiêu đề ngắn>

<!-- meta
mode=accept-edits
# depth: mô tả độ sâu bằng lời (spec 1 trang | 3 trang | full). KHÔNG dùng effort= (không ai đọc).
depth=spec 1 trang
model=
timeout_min=45
# risk: R0|R1|R2|R3 (PROTOCOL §2). R3 = chỉ anh duyệt; ca đêm tự chặn R3/high
risk=R1
approved_by=lead
# resource: normal | render (render = độc quyền 1/lúc; tự bật nếu write_scope chứa .claims/render)
resource=normal
# depends_on: tên task phải xong trước (vd: kit6-demo-ready); để trống nếu độc lập
depends_on=
# subagents: yes = cho worker chia subagent song song khi task lớn (tối đa 4; run-task.sh chỉ nhận đúng chữ yes); no = 1 agent
subagents=no
superpowers=off
# constitution: đường dẫn hiến pháp dự án + điều nào ràng buộc task này (vd .agents/state/CONSTITUTION-sokinl.md#II,III)
# để trống nếu dự án chưa có; task phải ghi kết quả kiểm từng điều vào báo cáo
constitution=
approved_at=2026-11-05T10:00+07:00
# map_note: ghi chú bản đồ phải sửa trong map/ (vd map/cong-cu/trend.md), hoặc khong-doi: <lý do> nếu không đổi hệ thống
map_note=
# muc_tieu_cha: ID mốc ở cột ID bảng "Mốc" trong map/kenh/lo-trinh.md (vd M1208-TAP1, M2412-NIGHT10; việc nền không gắn ngày: M-NEN). Bắt buộc, kiểm bằng tools/night/checks/check-parent-goal.mjs
muc_tieu_cha=
# write_scope: đường dẫn tương đối trong $WS; cấm đường dẫn ngoài $WS (vd ~/, /tmp, ~/claude-bridge) — GEM-06
write_scope=duong/dan/**
write_scope=path/khac/**
# qc=: biến đường dẫn phải bọc "..." ($WS có dấu cách: "$WS/tools/x.py"); script trong qc= phải TỒN TẠI trước khi giao (test -f) — GEM-06
qc=python3 tools/map-lint.py map
qc=node tools/power-gate.mjs --check duong/dan
qc=node tools/gsap-gate/check.mjs --path duong/dan --strict
qc=bash tools/impeccable-agent.sh check duong/dan
qc=test -f duong/dan/out/master-9x16.mp4
qc=node tools/kit-gate/qc-kit.mjs duong/dan/out/master-9x16.mp4 --kit <kit_id> --aspect 9:16
-->

## Mục tiêu
<1 tới 3 câu, kết quả cuối cùng phải có>

## Vũ khí bắt buộc (Power Bundle — sinh từ `bash tools/skill-router.sh --for-task <task.md>`)
- **Motion & GSAP**: `motion-design`, `gsap-core`, `gsap-timeline`, `gsap-plugins` (`SplitText`, `DrawSVGPlugin`, `Flip`), `gsap-utils`, `gsap-performance`, `MotionTiers` (`enterHero`, `enterCard`, `enterText`, `sheen`, `rhythm`, `sharedElement`).
- **Thẩm mỹ & UI**: `impeccable`, `emil-design-eng`, `find-animation-opportunities`, `review-animations`, `break-ui`.
- **Kịch bản & Hook Việt**: `quy-luat-content-viet`, `ds-viet-writing`.
- **3D (nếu có)**: `threejs-webgl`, `design-dna`, `tools/blender-turntable.sh`.

## Input
- <file/asset/link/kit cần dùng>

## Việc phải làm
1. Đọc Power Bundle (`bash tools/skill-router.sh --for-task <task.md>`) và chốt nhịp/choreography trước khi code.
2. ...

## Acceptance (đo được)
- [ ] Artifact: `<path>` tồn tại; thông số: ...
- [ ] Tất cả `qc=` pass (bao gồm `power-gate.mjs`, `gsap-gate`, `impeccable-agent.sh`, `qc-kit.mjs` có `motionEnergy: true`)
- [ ] Constitution: mọi điều ghi ở meta `constitution=` đã kiểm, kết quả từng điều ghi trong báo cáo
- [ ] Không đụng file ngoài `write_scope`
- [ ] Báo cáo: JSON đúng schema

## Ràng buộc
- Brand: SoKinL AI (nếu video). 9:16 · 1080×1920 · 30fps · tiếng Việt đúng dấu.
- Không đổi/cài lại kit; không sửa studio nếu task không yêu cầu.
- Song song: task sẽ chạy cùng lúc với task khác nếu write_scope không giao nhau; render độc quyền.
- Task lớn chia được ≥2 phần độc lập: đặt `subagents=yes` để worker dùng subagent CLI.
- Thời gian tối đa: `timeout_min` phút.
- Cỡ lô: mỗi task ≤ 5–10 video hoặc ≤ 15 ảnh/tờ khung; to hơn thì tách nhiều task (GEM-06: #7, #11 hết giờ vì quá to).
- Tách lập kế hoạch khỏi dựng/render: task lập plan ghi file plan, task sau mới dựng + render theo plan đó.
- Chỉ làm đúng các bước trong phiếu: cần bước mới (ổn định hình, zoom, lọc màu…) thì dừng và ghi vào RESULT, không tự thêm. Không chỉnh tay dữ liệu đầu vào của bộ kiểm (transcript, mốc) để cổng xanh (fail2 vid1214-p1-cat-v2, 15/12).

## Gợi ý kỹ thuật (worker được tự do hơn)
- Tra cứu thêm tool trong pipeline bằng: `node tools/tool-registry/registry.mjs list` hoặc `plan "<ý định>"`.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec (đổi cách làm, bỏ bước, thêm file, giả định khi thiếu thông tin), mỗi chỗ một dòng kèm lý do.
- Không lệch chỗ nào thì ghi đúng chữ `không`. Thiếu mục này, quản lý coi là chưa nghiệm thu.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
