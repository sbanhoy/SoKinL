# Task: qc1000-p0-code — vá P0 code (không render) của bộ QC-1000

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=60
risk=R1
approved_by=lead
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-08T23:00+07:00
map_note=khong-doi: vá lỗi code, không đổi hệ thống
muc_tieu_cha=M-NEN
write_scope=sokinl-ai/app/**
write_scope=sokinl-ai/web/studio-3d-live.js
write_scope=sokinl-ai/web/index.html
qc=test -f sokinl-ai/app/tools/qc-runner-1000.mjs
qc=node --check sokinl-ai/app/server.mjs
qc=bash -c 'cd sokinl-ai && node app/tools/qc-runner-1000.mjs --prio P0 --json | grep -E "TC-(0106|0113|0114|0202|0245|0252|0318|0771)" | grep -c FAIL | grep -x 0'
-->

## Mục tiêu
Đưa 8 tiêu chí P0 sau về PASS, không sửa tiêu chí/test cho xanh, chỉ sửa mã sản phẩm: TC-0106 (STDIO tools/call trả content + structuredContent), TC-0113/0114 (`studio_list_kits` trả đủ 41 kit, hiện 35), TC-0202 (`#say` rỗng thì focus, không gửi request), TC-0245 (server phục vụ `/studio-3d-live.html` ở gốc, đọc `data/site.json`), TC-0252 (đầu `framejam-bridge.mjs` khai "FrameJam v7"), TC-0318 (snapshot video nằm trong review và versions), TC-0771 (`test-pipeline-upgrade.mjs` exit 0).

## Việc phải làm
1. Chạy `cd sokinl-ai && node app/tools/qc-runner-1000.mjs --prio P0` lấy bằng chứng từng tiêu chí, đọc định nghĩa trong `app/tools/qc-criteria/*.mjs`.
2. Sửa nguyên nhân gốc từng cái; nếu tiêu chí lỗi thời so với sản phẩm (vd TC-0245: `site.json` home đã là `/studio-next.html`) thì KHÔNG sửa tiêu chí, ghi vào RESULT để chỉ huy quyết.
3. Chạy lại runner P0, dán số fail trước/sau.

## Không làm
Không đụng `kits/**`, `out/**`, `docs/KIT-STYLE-*`, CSS (phần thẩm mỹ do chỉ huy). Không render. Không sửa `qc-criteria`.

## Báo cáo
`RESULT.md` ≤ 40 dòng: bảng 8 tiêu chí trước/sau, tiêu chí nào để lại và vì sao.
