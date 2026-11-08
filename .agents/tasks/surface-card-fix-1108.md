# Task: Sửa SURFACE-STUCK còn lại trong kits/ (nền khối trắng ở Style tối)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=120
risk=normal
approved_by=lead
resource=normal
depends_on=surface-card-gate-1108,kit-literal-noeffect-1108
subagents=allow
constitution=
approved_at=2026-11-08T09:30+07:00
write_scope=kits/
qc=node tools/kit-style-contrast.mjs --report
-->

## Mục tiêu

Sau khi nhánh A dựng xong phép đo SURFACE-STUCK và nhánh B sửa xong 8 kit của nó, xử lý **toàn bộ ca còn lại**:
phần tử khối có nền trắng tuyệt đối khi áp Style tối `midnight-launch`. Kết quả: `KIT-SURFACE-STUCK.json`
có `totals.stuck = 0` (hoặc danh sách ngoại lệ có lý do, ghi rõ).

## Input

- `sokinl-ai/docs/KIT-SURFACE-STUCK.json` (nhánh A sinh) — danh sách kit + ca + selector
- `tools/kit-style-contrast.mjs` — chạy `--only <kit> --style midnight-launch` để soi lại
- Tool sửa hàng loạt có sẵn: `sokinl-ai/app/tools/kit-css-vars.mjs` (đã có `surfaceize`: `background: #fff`
  → `var(--surface, #fff)`), chạy từ `sokinl-ai/`: `node app/tools/kit-css-vars.mjs --path ../kits/<kit> --write`

## Việc phải làm

1. Đọc danh sách STUCK. Chạy lại bulk script trước để phủ các ca CSS thuần; đo lại xem còn ca nào.
2. Với ca còn lại, sửa **đúng chỗ sinh ra nền trắng**, thường là:
   - `background: #fff` / `#ffffff` / `white` viết inline trong HTML hoặc JS scene → `var(--surface, #fff)`
   - `--card: #fff` khai báo riêng → `--card: var(--surface, #fff)`
   - `background-color: rgba(255,255,255,α)` (nền mờ trắng) → `rgb(var(--paper-rgb) / α)` nếu là nền giấy,
     hoặc `color-mix(in srgb, var(--card) α%, transparent)`
   - nền trắng trong `box-shadow`/gradient/`filter` thì **để nguyên** (điểm trộn màu, không phải nền khối)
3. Chạy lại phép đo cho từng kit đã sửa. Không sửa được bằng CSS (canvas/ảnh full-bleed) thì ghi vào
   danh sách ngoại lệ trong báo cáo, kèm lý do 1 dòng.
4. Quét lại toàn bộ để chốt số: `node tools/kit-style-contrast.mjs` (không có `--only`; ~20 phút, chạy nền).
5. Không đụng 8 kit của nhánh B: `option-compare-editors-9x16`, `tech-brief-wifi7-9x16`,
   `video-videoagent-kit-9x16`, `kit-website-build-reel`, `test6-product-promo-9x16`, `kit-mascot-3d`,
   `kit-documentary`, `kit-niche-explainer`.

## Acceptance (đo được)

- [ ] `KIT-SURFACE-STUCK.json` sau khi quét lại: `totals.stuck = 0`, hoặc mọi ca còn lại đều nằm trong
      danh sách ngoại lệ có lý do (canvas/3D/ảnh full-bleed), không có ngoại lệ "cũ rồi kệ"
- [ ] `node tools/kit-style-contrast.mjs --report` không xấu đi: 0 STYLE-BROKEN, 0 VANISHED,
      0 UNMEASURED (NO-TEXT giữ nguyên 10)
- [ ] Không sửa 8 kit của nhánh B
- [ ] Không `git add`, không commit
- [ ] Báo cáo ≤ 12 dòng: số trước/sau, kit đã sửa (tên + số ca), ngoại lệ kèm lý do, rủi ro

## Ràng buộc

- Chỉ `kits/`. Không sửa `tools/`, `sokinl-ai/`.
- Cấm mở rộng ngưỡng đo hay thêm cờ để lách. Cấm `!important` để đè.
- Giữ hiển thị y hệt khi **không** áp Style (fallback `var(--surface, #fff)` lo việc này; kiểm ít nhất 2 kit
  bằng cách render không Style hoặc so computed background = `rgb(255,255,255)`).
