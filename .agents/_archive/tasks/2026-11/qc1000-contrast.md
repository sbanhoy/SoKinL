# Task: qc1000-contrast — đưa contrast 12 kit STYLE-BROKEN và 3 ALREADY-BROKEN về 0

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=120
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-11-08T21:20+07:00
write_scope=kits/**
write_scope=sokinl-ai/docs/KIT-STYLE-CONTRAST.json
write_scope=sokinl-ai/docs/KIT-STYLE-PIXELS.json
qc=node tools/kit-style-contrast.mjs --both-styles --surface-report
qc=node tools/kit-style-contrast.mjs --lint
qc=node --test tools/kit-style-contrast.test.mjs
-->

## Mục tiêu

Cổng QC-1000 (nhóm G, 2 tiêu chí P0) đang đỏ vì báo cáo contrast có 12 kit STYLE-BROKEN và 3 kit ALREADY-BROKEN, cộng 39 vi phạm tương phản chữ. Task này phải đưa cả hai về 0, đo lại bằng chính script thật, và để lại số liệu trước/sau.

## Vũ khí bắt buộc

- `bash tools/skill-router.sh --for-task .agents/tasks/qc1000-contrast.md` rồi đọc SKILL.md nó in.
- Đụng CSS kit nên bắt buộc: `bash tools/impeccable-agent.sh context <thư mục kit>` trước khi sửa, và `bash tools/impeccable-agent.sh check <thư mục kit>` sau khi sửa.

## Input

- Báo cáo hiện tại: `sokinl-ai/docs/KIT-STYLE-CONTRAST.json` (đo lúc 2026-11-08 17:14).
- Danh sách kit hỏng: đọc từ chính file JSON trên, trường `summary` cho số, danh sách chi tiết ở `kits`.
- Công cụ đo: `tools/kit-style-contrast.mjs` (đo đủ 2 style mất khoảng 39 phút, chấp nhận được trong task này).

## Việc phải làm

1. Chạy `node tools/kit-style-contrast.mjs --both-styles --surface-report` để có số của chính mình, ghi lại `summary`.
2. Từ kết quả, lập danh sách chính xác kit × style thuộc `STYLE-BROKEN` và `ALREADY-BROKEN`, kèm phần tử vi phạm (script in ra element/ratio).
3. Sửa CSS của từng kit để tương phản đạt ngưỡng trong `thresholds` của file JSON. Nguyên tắc: đổi màu chữ/nền theo palette Style của kit (biến CSS), không đổi nội dung, không đổi bố cục, không ẩn phần tử, không hạ ngưỡng trong script.
4. Với `ALREADY-BROKEN` (kit vốn đã hỏng cả trước khi áp Style): sửa như nhau, vì mục tiêu là 0.
5. Chạy lại đo, lặp tới khi `styleBroken = 0` và `alreadyBroken = 0`.
6. Chạy `node tools/kit-style-contrast.mjs --lint` để không còn màu literal trùng palette gốc.
7. Ghi lại báo cáo trước/sau vào `.agents/runs/<run>/` như schema yêu cầu.

## Acceptance (đo được)

- [ ] `node tools/kit-style-contrast.mjs --both-styles --surface-report` ra `summary.styleBroken = 0` và `summary.alreadyBroken = 0`, `pass` bằng `sample`.
- [ ] `node tools/kit-style-contrast.mjs --lint` ra 0 kit còn màu literal trùng palette gốc.
- [ ] `node --test tools/kit-style-contrast.test.mjs` pass hết.
- [ ] Mọi `qc=` pass.
- [ ] Không sửa `tools/kit-style-contrast.mjs` để hạ ngưỡng, không sửa tiêu chí QC, không sửa `sokinl-ai/QC.md`.
- [ ] Báo cáo JSON ghi rõ: danh sách kit đã sửa, file CSS đã đụng, số đo trước và sau.

## Ràng buộc

- Không restart, không dừng studio `:4317`, không đụng Cloudflare Tunnel.
- Không render video trong task này.
- Không đụng `sokinl-ai/web/**` (trang studio là task khác), chỉ kit CSS.
- Không commit, không `git push`.
